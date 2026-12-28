import { useState } from "react";
import { AppPreferences, DetailLevel } from "../types";

interface AboutViewProps {
  preferences: AppPreferences;
  historyCount: number;
  onChangePreferences: (next: AppPreferences) => void;
  onClearHistory: () => void;
}

const DETAIL_OPTIONS: Array<{
  value: DetailLevel;
  label: string;
  description: string;
}> = [
  {
    value: "kisa",
    label: "Kısa",
    description: "Her başlık altında tek cümlelik hızlı özet.",
  },
  {
    value: "normal",
    label: "Normal",
    description: "Dengeli ve kolay anlaşılır 1-2 cümlelik açıklama.",
  },
  {
    value: "detayli",
    label: "Detaylı",
    description: "Daha kapsamlı ve öğretici anlatım.",
  },
];

export function AboutView({
  preferences,
  historyCount,
  onChangePreferences,
  onClearHistory,
}: AboutViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <p className="text-[13px] font-medium text-[#2563EB]">Tercihler & Bilgi</p>
        <h1 className="mt-1 text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[32px]">
          Hakkında
        </h1>
        <p className="mt-1.5 text-[15px] leading-[1.6] text-[#475569]">
          Açıklama ayrıntısını ayarlayabilir ve cihaz içi tarama kayıtlarınızı yönetebilirsiniz.
        </p>
      </div>

      {/* Explanation detail level */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">
          Açıklama ayrıntı düzeyi
        </h2>
        <p className="mt-1 text-[13px] text-[#475569]">
          Sonraki fotoğraf analizlerinde yapay zekânın ne kadar kapsamlı açıklama yapacağını seçin.
        </p>

        <div className="mt-4 divide-y divide-[#E2E8F0] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          {DETAIL_OPTIONS.map((option) => {
            const isActive = preferences.detailLevel === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  onChangePreferences({ ...preferences, detailLevel: option.value })
                }
                className="flex min-h-[64px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-[#F8FAFC]"
              >
                <div>
                  <div className="text-[14px] font-semibold text-[#0F172A]">
                    {option.label}
                  </div>
                  <div className="mt-0.5 text-[13px] text-[#475569]">
                    {option.description}
                  </div>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isActive
                      ? "border-[#2563EB] bg-[#2563EB]"
                      : "border-[#CBD5E1] bg-white"
                  }`}
                >
                  {isActive && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Storage & Privacy */}
      <section className="divide-y divide-[#E2E8F0] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9]">
        <div className="flex min-h-[76px] items-center justify-between gap-4 p-5 sm:px-6">
          <div>
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Tarama geçmişini otomatik kaydet
            </h2>
            <p className="mt-0.5 text-[13px] text-[#475569]">
              Analiz edilen nesneler yalnızca bu cihazda tutulur.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.autoSave}
            aria-label="Tarama geçmişini otomatik kaydet"
            onClick={() =>
              onChangePreferences({ ...preferences, autoSave: !preferences.autoSave })
            }
            className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-150 ${
              preferences.autoSave
                ? "border-[#2563EB] bg-[#2563EB]"
                : "border-[#CBD5E1] bg-[#E2E8F0]"
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.16)] transition-transform duration-150 ${
                preferences.autoSave ? "translate-x-[22px]" : "translate-x-[3px]"
              }`}
            />
          </button>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Tarama geçmişini temizle
            </h2>
            <p className="mt-0.5 text-[13px] text-[#475569]">
              Cihazdaki <span className="tabular-nums font-medium">{historyCount}</span> kaydı kalıcı olarak kaldırır.
            </p>
          </div>

          {confirmClear ? (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[40px] rounded-xl border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#475569] hover:text-[#0F172A] whitespace-nowrap"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[40px] rounded-xl bg-[#0F172A] px-4 text-[13px] font-medium text-white hover:bg-[#1E293B] whitespace-nowrap"
              >
                Silmeyi onayla
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={historyCount === 0}
              onClick={() => setConfirmClear(true)}
              className={`min-h-[40px] self-start rounded-xl border px-4 text-[13px] font-medium whitespace-nowrap transition-colors sm:self-auto ${
                historyCount === 0
                  ? "border-[#E2E8F0] bg-[#EAEFF5] text-[#94A3B8] cursor-not-allowed"
                  : "border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]"
              }`}
            >
              Geçmişi temizle
            </button>
          )}
        </div>
      </section>

      {/* About card */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6">
        <h2 className="text-[16px] font-semibold text-[#0F172A]">TANIVO AI nedir?</h2>
        <p className="mt-2 text-[14px] leading-[1.65] text-[#475569]">
          TANIVO AI, çevrenizdeki nesneleri hızlıca tanımanızı ve işlevlerini öğrenmenizi sağlayan Türkçe yapay zekâ asistanıdır. Fotoğraf çekin veya galeriden seçin; nesnenin adı, tanımı, kullanım alanı ve çalışma biçimi saniyeler içinde karşınıza gelsin.
        </p>
        <p className="mt-3 text-[13px] text-[#64748B]">
          Android APK uyumlu · Güvenli sunucu taraflı analiz
        </p>
      </section>
    </div>
  );
}
