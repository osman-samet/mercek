import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = "gemini-helium";
const MAX_IMAGE_BASE64_LENGTH = 8 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const ALLOWED_ORIGINS = new Set([
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "http://localhost:3000",
]);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const SYSTEM_INSTRUCTION = [
  "Sen TANIVO AI adlı görüntü tanıma asistanısın.",
  "Görevin fotoğraftaki ana nesneyi veya şeyi doğru biçimde tanıyıp sade, duru ve anlaşılır bir Türkçeyle açıklamaktır.",
  "Emoji kullanma. Gereksiz süsleme veya uzun giriş cümleleri yazma.",
  "Eğer fotoğraf çok bulanık, karanlık, boş veya içindeki nesne güvenilir şekilde tanınamıyorsa recognized alanını false yap ve errorMessage alanına kısa, nazik bir Türkçe açıklama yaz.",
  "Nesne tanınabiliyorsa recognized alanını true yap, name alanına nesnenin kısa ve net adını, whatIsIt alanına ne olduğunu, purpose alanına ne işe yaradığını yaz.",
  "howItWorks alanına yalnızca nesnenin çalışma prensibi varsa ve açıklamak faydalıysa kısa bir cümle yaz; gerekmiyorsa boş string bırak.",
].join(" ");

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    recognized: {
      type: "boolean",
      description: "Fotoğraftaki ana nesne net olarak tanındıysa true, tanınamadıysa false.",
    },
    name: {
      type: "string",
      description: "Nesnenin Türkçe kısa adı. Örn: Tornavida",
    },
    whatIsIt: {
      type: "string",
      description: "Nesnenin ne olduğunu anlatan kısa ve sade 1-2 cümle.",
    },
    purpose: {
      type: "string",
      description: "Nesnenin ne işe yaradığını anlatan kısa ve sade 1-2 cümle.",
    },
    howItWorks: {
      type: "string",
      description: "Gerektiğinde nesnenin nasıl çalıştığını anlatan kısa 1-2 cümle. Gerekmiyorsa boş bırak.",
    },
    errorMessage: {
      type: "string",
      description: "recognized false ise kullanıcıya gösterilecek kısa Türkçe hata açıklaması.",
    },
  },
  required: ["recognized", "name", "whatIsIt", "purpose", "howItWorks", "errorMessage"],
};

interface AnalysisPayload {
  recognized?: boolean;
  name?: string;
  whatIsIt?: string;
  purpose?: string;
  howItWorks?: string;
  errorMessage?: string;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: "Sunucu API anahtarı henüz yapılandırılmamış. Lütfen Ayarlar > Secrets panelini kontrol edin.",
    };
  }
  if (lower.includes("429") || lower.includes("resource_exhausted") || lower.includes("quota")) {
    return {
      status: 429,
      message: "Kullanım sınırına ulaşıldı. Lütfen biraz sonra tekrar deneyin.",
    };
  }
  if (lower.includes("403") || lower.includes("permission_denied") || lower.includes("api_key_invalid")) {
    return {
      status: 403,
      message: "API anahtarı doğrulanamadı. Lütfen Settings > Secrets panelinden anahtarınızı kontrol edin.",
    };
  }
  return {
    status: 500,
    message: "Fotoğraf analiz edilirken bir hata oluştu. Lütfen tekrar deneyin.",
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // Allow Capacitor Android WebView origins to reach the backend API cleanly
  app.use("/api", (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && (ALLOWED_ORIGINS.has(origin) || origin.endsWith(".run.app"))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.post("/api/analyze", async (req, res) => {
    const rawImage = typeof req.body?.imageBase64 === "string" ? req.body.imageBase64.trim() : "";
    const rawMime = typeof req.body?.mimeType === "string" ? req.body.mimeType.trim().toLowerCase() : "image/jpeg";
    const rawDetail = req.body?.detailLevel;
    const detailLevel =
      rawDetail === "kisa" || rawDetail === "detayli" ? rawDetail : "normal";
    const normalizedMime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;

    const detailInstruction =
      detailLevel === "kisa"
        ? "Her açıklamayı tek kısa ve net cümleyle sınırla."
        : detailLevel === "detayli"
          ? "Her açıklamayı 2-3 açıklayıcı, öğretici ve kolay anlaşılır cümleyle ver."
          : "Her açıklamayı 1-2 sade ve anlaşılır cümleyle ver.";

    if (!rawImage) {
      res.status(400).json({ error: "Analiz edilecek fotoğraf bulunamadı." });
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
      res.status(400).json({ error: "Desteklenmeyen görüntü biçimi. Lütfen JPG, PNG veya WebP fotoğraf seçin." });
      return;
    }

    const base64Data = rawImage.includes(",") ? rawImage.slice(rawImage.indexOf(",") + 1) : rawImage;
    if (!base64Data || base64Data.length > MAX_IMAGE_BASE64_LENGTH) {
      res.status(400).json({ error: "Fotoğraf boyutu çok büyük. Lütfen daha küçük bir fotoğraf deneyin." });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      const formatted = formatApiError(new Error("Missing GEMINI_API_KEY"));
      res.status(formatted.status).json({ error: formatted.message });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: [
          {
            type: "image",
            mime_type: normalizedMime,
            data: base64Data,
          },
          {
            type: "text",
            text: `Bu fotoğraftaki ana nesneyi tanımla. Adını, ne olduğunu, ne işe yaradığını ve gerekiyorsa nasıl çalıştığını Türkçe açıkla. ${detailInstruction}`,
          },
        ],
        system_instruction: `${SYSTEM_INSTRUCTION} ${detailInstruction}`,
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESPONSE_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(422).json({
          error: "Bu fotoğraftaki nesne tanınamadı. Lütfen daha net bir fotoğraf çekip tekrar deneyin.",
        });
        return;
      }

      let parsed: AnalysisPayload;
      try {
        parsed = JSON.parse(rawText) as AnalysisPayload;
      } catch {
        res.status(422).json({
          error: "Fotoğraf analiz sonucu okunamadı. Lütfen tekrar deneyin.",
        });
        return;
      }

      const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
      const whatIsIt = typeof parsed.whatIsIt === "string" ? parsed.whatIsIt.trim() : "";
      const purpose = typeof parsed.purpose === "string" ? parsed.purpose.trim() : "";
      const howItWorks = typeof parsed.howItWorks === "string" ? parsed.howItWorks.trim() : "";
      const errorMessage = typeof parsed.errorMessage === "string" ? parsed.errorMessage.trim() : "";

      if (!parsed.recognized || !name || !whatIsIt) {
        res.status(422).json({
          error:
            errorMessage ||
            "Bu fotoğraftaki nesne net olarak tanınamadı. Lütfen daha iyi ışıkta ve daha yakından tekrar deneyin.",
        });
        return;
      }

      res.json({
        name,
        whatIsIt,
        purpose: purpose || whatIsIt,
        howItWorks,
      });
    } catch (err) {
      console.error("[/api/analyze] Error:", err);
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Not Found");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TANIVO AI server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
