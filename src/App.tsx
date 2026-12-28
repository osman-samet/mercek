import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Cog,
  ImagePlus,
  Info,
  RotateCcw,
  ScanLine,
  Wrench,
} from "lucide-react";
import {
  AnalysisResult,
  AppPreferences,
  AppScreen,
  AppTab,
  CapturedPhoto,
  ScanRecord,
} from "./types";
import {
  captureNativePhoto,
  fileToCapturedPhoto,
  getAnalyzeEndpoint,
  isNativePlatform,
} from "./lib/camera";
import {
  clearScanHistory,
  createId,
  createThumbnail,
  loadPreferences,
  loadScanHistory,
  savePreferences,
  saveScanHistory,
} from "./lib/storage";
import { LiveCameraModal } from "./components/LiveCameraModal";
import { ViewfinderFrame } from "./components/ViewfinderFrame";
import { BottomNav } from "./components/BottomNav";
import { HistoryView } from "./components/HistoryView";
import { GuideView } from "./components/GuideView";
import { AboutView } from "./components/AboutView";

const HERO_IMAGE_PATH = "/src/assets/images/tanivo_hero_studio_1798478167195.jpg";

function BrandMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="8" fill="#0F172A" />
      <path
        d="M8.5 11.5V9.5C8.5 8.95 8.95 8.5 9.5 8.5H11.5M16.5 8.5H18.5C19.05 8.5 19.5 8.95 19.5 9.5V11.5M19.5 16.5V18.5C19.5 19.05 19.05 19.5 18.5 19.5H16.5M11.5 19.5H9.5C8.95 19.5 8.5 19.05 8.5 18.5V16.5"
        stroke="#FFFFFF"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="2.75" fill="#60A5FA" />
    </svg>
  );
}

const STEPS_GUIDE = [
  {
    number: "01",
    title: "Fotoğrafla",
    description: "Çevrendeki herhangi bir nesneyi kamerayla çek veya galeriden seç.",
    Icon: Camera,
  },
  {
    number: "02",
    title: "Onayla",
    description: "Görüntünün net olduğundan emin ol ve analizi tek dokunuşla başlat.",
    Icon: CheckCircle2,
  },
  {
    number: "03",
    title: "Öğren",
    description: "Nesnenin adını, ne işe yaradığını ve nasıl çalıştığını saniyeler içinde gör.",
    Icon: ScanLine,
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("scan");
  const [screen, setScreen] = useState<AppScreen>("home");
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLiveCamera, setShowLiveCamera] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const [history, setHistory] = useState<ScanRecord[]>(() => loadScanHistory());
  const [preferences, setPreferences] = useState<AppPreferences>(() => loadPreferences());

  const cameraFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveScanHistory(history);
  }, [history]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  const resetToHome = () => {
    setActiveTab("scan");
    setScreen("home");
    setPhoto(null);
    setResult(null);
    setError(null);
  };

  const handlePhotoReady = (captured: CapturedPhoto) => {
    setShowLiveCamera(false);
    setPhoto(captured);
    setResult(null);
    setError(null);
    setActiveTab("scan");
    setScreen("preview");
  };

  const handleOpenCamera = async () => {
    setError(null);
    if (isNativePlatform()) {
      try {
        const captured = await captureNativePhoto("camera");
        if (captured) handlePhotoReady(captured);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Kamera açılamadı.");
      }
      return;
    }

    if (typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function") {
      setShowLiveCamera(true);
    } else {
      cameraFileInputRef.current?.click();
    }
  };

  const handleOpenGallery = async () => {
    setError(null);
    if (isNativePlatform()) {
      try {
        const captured = await captureNativePhoto("gallery");
        if (captured) handlePhotoReady(captured);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Galeri açılamadı.");
      }
      return;
    }

    galleryFileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      const processed = await fileToCapturedPhoto(file);
      handlePhotoReady(processed);
    } catch {
      setError("Seçilen fotoğraf okunamadı. Lütfen başka bir fotoğraf deneyin.");
    }
  };

  const handleAnalyze = async () => {
    if (!photo) return;
    setScreen("analyzing");
    setError(null);

    try {
      const response = await fetch(getAnalyzeEndpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: photo.base64,
          mimeType: photo.mimeType,
          detailLevel: preferences.detailLevel,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || typeof data.name !== "string") {
        setError(
          data.error ||
            "Bu fotoğraftaki nesne tanınamadı. Lütfen daha net bir fotoğraf çekip tekrar deneyin.",
        );
        setScreen("preview");
        return;
      }

      const nextResult: AnalysisResult = {
        name: data.name,
        whatIsIt: data.whatIsIt || "",
        purpose: data.purpose || "",
        howItWorks: data.howItWorks || "",
      };

      setResult(nextResult);
      setScreen("result");

      if (preferences.autoSave) {
        const thumb = await createThumbnail(photo.dataUrl);
        const record: ScanRecord = {
          id: createId(),
          thumbnail: thumb,
          result: nextResult,
          createdAt: Date.now(),
        };
        setHistory((prev) => [record, ...prev]);
      }
    } catch {
      setError("Sunucuyla bağlantı kurulamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.");
      setScreen("preview");
    }
  };

  const handleOpenRecord = (record: ScanRecord) => {
    setPhoto({
      dataUrl: record.thumbnail,
      base64: "",
      mimeType: "image/jpeg",
    });
    setResult(record.result);
    setError(null);
    setActiveTab("scan");
    setScreen("result");
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    clearScanHistory();
    setHistory([]);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-white text-[#0F172A]">
      {/* Hidden file inputs for web camera fallback and gallery selection */}
      <input
        ref={cameraFileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />
      <input
        ref={galleryFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Clean framed header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white pt-safe">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-8 px-5 sm:px-8">
          <button
            type="button"
            onClick={resetToHome}
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <BrandMark />
            <span className="text-[17px] font-bold tracking-[0.03em] text-[#0F172A]">
              TANIVO AI
            </span>
          </button>

          {activeTab === "scan" && screen !== "home" && (
            <button
              type="button"
              onClick={resetToHome}
              className="inline-flex min-h-[36px] shrink-0 items-center rounded-xl border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 py-1.5 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#EAEFF5] whitespace-nowrap"
            >
              Yeni tarama
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pt-7 pb-24 sm:px-8 sm:pt-10">
        {/* TAB 1: SCAN / HOME FLOW */}
        {activeTab === "scan" && screen === "home" && (
          <div className="flex flex-1 flex-col justify-center gap-12 sm:gap-14">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
                <p className="text-[13px] font-medium text-[#2563EB]">
                  Çek · Onayla · Öğren
                </p>

                <h1 className="mt-3 text-[32px] font-bold leading-[1.15] tracking-[-0.03em] text-[#0F172A] sm:text-[42px] [text-wrap:balance]">
                  Merak ettiğin şeyi fotoğrafla, hemen öğren.
                </h1>

                <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-[#475569]">
                  Elinin altındaki aletlerden günlük eşyalara kadar herhangi bir nesnenin fotoğrafını çek. Ne olduğunu, ne işe yaradığını ve nasıl çalıştığını anında açıklar.
                </p>

                <div className="mt-8 w-full max-w-md rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] p-4">
                  <button
                    type="button"
                    onClick={handleOpenCamera}
                    className="flex min-h-[60px] w-full items-center justify-center gap-3 rounded-2xl bg-[#2563EB] px-6 text-[16px] font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.22)] transition-colors hover:bg-[#1D4ED8]"
                  >
                    <Camera className="h-5 w-5" strokeWidth={2} />
                    <span>Fotoğraf Çek</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenGallery}
                    className="mt-3 flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#D8E0EB] bg-white px-6 text-[15px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC]"
                  >
                    <ImagePlus className="h-[18px] w-[18px] text-[#475569]" strokeWidth={1.85} />
                    <span>Galeriden Fotoğraf Seç</span>
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#F4F6F9] px-4 py-3 text-[14px] leading-relaxed text-[#0F172A]"
                  >
                    {error}
                  </div>
                )}
              </div>

              <div className="order-1 lg:order-2 lg:col-span-6">
                <ViewfinderFrame className="aspect-[4/3] w-full">
                  {heroImgError ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#F4F6F9] p-8 text-center">
                      <ScanLine className="h-12 w-12 text-[#2563EB]" strokeWidth={1.5} />
                      <p className="mt-3 text-[14px] font-medium text-[#475569]">
                        Görüntü tanımaya hazır
                      </p>
                    </div>
                  ) : (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Tornavida, büyüteç ve gözlük gibi günlük nesneler"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  )}
                </ViewfinderFrame>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-8 sm:grid-cols-3">
              {STEPS_GUIDE.map(({ number, title, description, Icon }) => (
                <div
                  key={number}
                  className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#2563EB]">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                    </span>
                    <span className="text-[12px] font-semibold tabular-nums text-[#64748B]">
                      {number}
                    </span>
                  </div>
                  <h2 className="mt-4 text-[16px] font-semibold text-[#0F172A]">
                    {title}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-[#475569]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "scan" && screen === "preview" && photo && (
          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center">
            <div className="mb-6 flex items-center gap-2 text-[13px] font-medium text-[#64748B]">
              <span>Fotoğraf</span>
              <span aria-hidden="true">→</span>
              <span className="text-[#2563EB]">Onay</span>
              <span aria-hidden="true">→</span>
              <span>Sonuç</span>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ViewfinderFrame className="flex h-full min-h-[280px] items-center justify-center">
                  <img
                    src={photo.dataUrl}
                    alt="Çekilen fotoğraf"
                    className="max-h-[56dvh] w-full object-contain"
                  />
                </ViewfinderFrame>
              </div>

              <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] p-6 lg:col-span-5">
                <div>
                  <h2 className="text-[22px] font-bold tracking-tight text-[#0F172A]">
                    Fotoğraf hazır
                  </h2>
                  <p className="mt-2 text-[15px] leading-[1.6] text-[#475569]">
                    Nesne net ve aydınlık görünüyorsa onayla; yapay zekâ hemen analiz etsin.
                  </p>

                  {error && (
                    <div
                      role="alert"
                      className="mt-5 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-3.5 text-[14px] leading-relaxed text-[#0F172A]"
                    >
                      {error}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-6 text-[16px] font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.22)] transition-colors hover:bg-[#1D4ED8]"
                  >
                    <ScanLine className="h-5 w-5" strokeWidth={2} />
                    <span>Fotoğrafı Onayla</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenCamera}
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D8E0EB] bg-white px-4 text-[14px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap"
                    >
                      <RotateCcw className="h-4 w-4 text-[#475569]" strokeWidth={1.9} />
                      <span>Yeniden Çek</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenGallery}
                      className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#D8E0EB] bg-white px-4 text-[14px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap"
                    >
                      <ImagePlus className="h-4 w-4 text-[#475569]" strokeWidth={1.9} />
                      <span>Galeri</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "scan" && screen === "analyzing" && photo && (
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 text-center">
            <ViewfinderFrame scanning className="w-full">
              <img
                src={photo.dataUrl}
                alt="Analiz edilen fotoğraf"
                className="aspect-[4/3] w-full object-cover"
              />
            </ViewfinderFrame>

            <div className="flex flex-col items-center gap-3">
              <div
                aria-hidden="true"
                className="tanivo-spinner h-8 w-8 rounded-full border-[2.5px] border-[#E2E8F0] border-t-[#2563EB]"
              />
              <h2 className="text-[20px] font-semibold tracking-tight text-[#0F172A]">
                Fotoğraf analiz ediliyor...
              </h2>
              <p className="text-[14px] text-[#64748B]">
                Nesne tanımlanıyor ve açıklama hazırlanıyor.
              </p>
            </div>
          </div>
        )}

        {activeTab === "scan" && screen === "result" && photo && result && (
          <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center">
            <div className="mb-6 flex items-center gap-2 text-[13px] font-medium text-[#64748B]">
              <span>Fotoğraf</span>
              <span aria-hidden="true">→</span>
              <span>Onay</span>
              <span aria-hidden="true">→</span>
              <span className="text-[#2563EB]">Sonuç</span>
            </div>

            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-5">
                <ViewfinderFrame className="w-full">
                  <img
                    src={photo.dataUrl}
                    alt={result.name}
                    className="max-h-[48dvh] w-full object-contain"
                  />
                </ViewfinderFrame>

                <button
                  type="button"
                  onClick={handleOpenCamera}
                  className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-6 text-[16px] font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.22)] transition-colors hover:bg-[#1D4ED8]"
                >
                  <Camera className="h-5 w-5" strokeWidth={2} />
                  <span>Yeni Fotoğraf Çek</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenGallery}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F6F9] px-6 text-[14px] font-medium text-[#0F172A] transition-colors hover:bg-[#EAEFF5]"
                >
                  <ImagePlus className="h-4 w-4 text-[#475569]" strokeWidth={1.9} />
                  <span>Galeriden Fotoğraf Seç</span>
                </button>
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-8">
                  <p className="text-[13px] font-medium text-[#2563EB]">Nesne</p>
                  <h2 className="mt-1 text-[30px] font-bold leading-tight tracking-[-0.025em] text-[#0F172A] sm:text-[36px]">
                    {result.name}
                  </h2>

                  <div className="mt-6 space-y-4">
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB]">
                          <Info className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <h3 className="text-[15px] font-semibold text-[#0F172A]">
                          Nedir?
                        </h3>
                      </div>
                      <p className="mt-2.5 text-[15px] leading-[1.65] text-[#334155]">
                        {result.whatIsIt}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB]">
                          <Wrench className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <h3 className="text-[15px] font-semibold text-[#0F172A]">
                          Ne işe yarar?
                        </h3>
                      </div>
                      <p className="mt-2.5 text-[15px] leading-[1.65] text-[#334155]">
                        {result.purpose}
                      </p>
                    </div>

                    {result.howItWorks && (
                      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#2563EB]">
                            <Cog className="h-4 w-4" strokeWidth={2} />
                          </span>
                          <h3 className="text-[15px] font-semibold text-[#0F172A]">
                            Nasıl çalışır?
                          </h3>
                        </div>
                        <p className="mt-2.5 text-[15px] leading-[1.65] text-[#334155]">
                          {result.howItWorks}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HISTORY */}
        {activeTab === "history" && (
          <HistoryView
            records={history}
            onOpenRecord={handleOpenRecord}
            onDeleteRecord={handleDeleteRecord}
            onStartScan={resetToHome}
          />
        )}

        {/* TAB 3: GUIDE */}
        {activeTab === "guide" && <GuideView onStartScan={resetToHome} />}

        {/* TAB 4: ABOUT / PREFERENCES */}
        {activeTab === "about" && (
          <AboutView
            preferences={preferences}
            historyCount={history.length}
            onChangePreferences={setPreferences}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        historyCount={history.length}
        onSelect={setActiveTab}
      />

      {showLiveCamera && (
        <LiveCameraModal
          onCapture={handlePhotoReady}
          onClose={() => setShowLiveCamera(false)}
          onFallbackToFile={() => {
            setShowLiveCamera(false);
            cameraFileInputRef.current?.click();
          }}
        />
      )}
    </div>
  );
}
