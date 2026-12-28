import { Capacitor } from "@capacitor/core";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { CapturedPhoto } from "../types";

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.84;

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

export async function normalizeDataUrl(dataUrl: string, fallbackMime = "image/jpeg"): Promise<CapturedPhoto> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
          const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          const base64 = dataUrl.includes(",") ? dataUrl.slice(dataUrl.indexOf(",") + 1) : dataUrl;
          resolve({ dataUrl, base64, mimeType: fallbackMime });
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
        const base64 = compressedUrl.slice(compressedUrl.indexOf(",") + 1);
        resolve({
          dataUrl: compressedUrl,
          base64,
          mimeType: "image/jpeg",
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error("Görüntü işlenemedi."));
    img.src = dataUrl;
  });
}

export async function fileToCapturedPhoto(file: File): Promise<CapturedPhoto> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Dosya okunamadı."));
      }
    };
    reader.onerror = () => reject(new Error("Dosya okunamadı."));
    reader.readAsDataURL(file);
  });

  return normalizeDataUrl(dataUrl, file.type || "image/jpeg");
}

export async function captureNativePhoto(source: "camera" | "gallery"): Promise<CapturedPhoto | null> {
  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: source === "camera" ? CameraSource.Camera : CameraSource.Photos,
      correctOrientation: true,
    });

    if (!photo.dataUrl) {
      return null;
    }

    return normalizeDataUrl(photo.dataUrl, `image/${photo.format || "jpeg"}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : "";
    if (msg.includes("cancel") || msg.includes("dismiss")) {
      return null;
    }
    throw new Error(
      source === "camera"
        ? "Kamera açılamadı. Lütfen kamera iznini kontrol edin."
        : "Galeri açılamadı. Lütfen depolama iznini kontrol edin.",
    );
  }
}

export function getAnalyzeEndpoint(): string {
  const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || "";
  if (!base) return "/api/analyze";
  return `${base.replace(/\/+$/, "")}/api/analyze`;
}
