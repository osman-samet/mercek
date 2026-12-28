import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { CapturedPhoto } from "../types";
import { normalizeDataUrl } from "../lib/camera";
import { ViewfinderFrame } from "./ViewfinderFrame";

interface LiveCameraModalProps {
  onCapture: (photo: CapturedPhoto) => void;
  onClose: () => void;
  onFallbackToFile: () => void;
}

export function LiveCameraModal({
  onCapture,
  onClose,
  onFallbackToFile,
}: LiveCameraModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function startCamera() {
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
        onFallbackToFile();
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsReady(true);
        }
      } catch {
        if (active) {
          setError("Kameraya erişilemedi. Tarayıcı iznini kontrol edebilir veya galeriden fotoğraf seçebilirsiniz.");
        }
      }
    }

    startCamera();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [onFallbackToFile]);

  const handleSnap = async () => {
    const video = videoRef.current;
    if (!video || !isReady) return;

    const width = video.videoWidth;
    const height = video.videoHeight;
    if (!width || !height) return;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;

    const normalized = await normalizeDataUrl(dataUrl, "image/jpeg");
    onCapture(normalized);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5 pt-safe">
        <span className="text-[16px] font-semibold tracking-tight text-[#0F172A]">
          Kamerayla Yakala
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Kamerayı kapat"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F4F6F9] text-[#475569] transition-colors hover:bg-[#EAEFF5] hover:text-[#0F172A]"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center bg-white px-5 py-6">
        {error ? (
          <div className="max-w-sm rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] p-6 text-center">
            <p className="text-[15px] leading-relaxed text-[#475569]">{error}</p>
            <button
              type="button"
              onClick={onFallbackToFile}
              className="mt-6 inline-flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#2563EB] px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              Dosya ile Fotoğraf Seç
            </button>
          </div>
        ) : (
          <div className="flex w-full max-w-md flex-col items-center">
            <ViewfinderFrame className="aspect-[3/4] w-full">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
            </ViewfinderFrame>

            <button
              type="button"
              onClick={handleSnap}
              disabled={!isReady}
              className="mt-6 flex min-h-[58px] w-full max-w-xs items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-6 text-[16px] font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.22)] transition-colors hover:bg-[#1D4ED8] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] disabled:shadow-none"
            >
              <Camera className="h-5 w-5" strokeWidth={2} />
              <span>{isReady ? "Fotoğraf Çek" : "Kamera açılıyor..."}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
