import { useState } from "react";
import {
  Camera,
  ChevronDown,
  Cpu,
  Focus,
  Leaf,
  Maximize2,
  Sun,
  Utensils,
  Wrench,
} from "lucide-react";

interface GuideViewProps {
  onStartScan: () => void;
}

const CATEGORIES = [
  {
    title: "El Aletleri",
    examples: "Tornavida, pense, anahtar, matkap ucu ve atölye ekipmanları.",
    Icon: Wrench,
  },
  {
    title: "Elektronik Cihazlar",
    examples: "Kablolar, adaptörler, sensörler, kumandalar ve küçük donanımlar.",
    Icon: Cpu,
  },
  {
    title: "Mutfak & Ev Eşyaları",
    examples: "Mutfak gereçleri, küçük ev aletleri, temizlik ve bakım ürünleri.",
    Icon: Utensils,
  },
  {
    title: "Bitki & Doğal Nesneler",
    examples: "Yapraklar, çiçekler, taşlar, kabuklar ve günlük doğa örnekleri.",
    Icon: Leaf,
  },
];

const TIPS = [
  {
    title: "İyi ışık kullanın",
    description: "Gölge ve karanlık yerine gün ışığı veya aydınlık bir ortamda çok daha doğru sonuç alırsınız.",
    Icon: Sun,
  },
  {
    title: "Nesneyi ortalayın",
    description: "Tanımak istediğiniz nesneyi kadraj köşelerinin içine alıp arka planı olabildiğince sade tutun.",
    Icon: Focus,
  },
  {
    title: "Yeterince yaklaşın",
    description: "Çok uzaktan çekilen küçük nesneler yerine ayrıntıların net göründüğü orta-yakın mesafeyi seçin.",
    Icon: Maximize2,
  },
];

const FAQ_ITEMS = [
  {
    question: "TANIVO AI fotoğrafımı nasıl analiz eder?",
    answer:
      "Çektiğiniz veya galeriden seçtiğiniz fotoğraf onayınızın ardından güvenli sunucu bağlantısıyla görüntü tanıma yapay zekâsına gönderilir. Nesnenin adı, ne olduğu, ne işe yaradığı ve gerekiyorsa nasıl çalıştığı sade Türkçeyle hazırlanır.",
  },
  {
    question: "Fotoğraf tanınamazsa ne olur?",
    answer:
      "Görüntü çok bulanık, karanlık veya belirsiz olduğunda TANIVO AI yanlış bilgi vermek yerine net bir hata mesajı gösterir. Daha iyi ışıkta tekrar fotoğraf çekerek yeniden deneyebilirsiniz.",
  },
  {
    question: "Çektiğim fotoğraflar nerede saklanır?",
    answer:
      "Otomatik kayıt açıksa geçmişiniz yalnızca kendi tarayıcınızda/cihazınızda saklanır. Hakkında sekmesinden otomatik kaydı kapatabilir veya tüm geçmişi tek dokunuşla temizleyebilirsiniz.",
  },
  {
    question: "Açıklamaların uzunluğunu değiştirebilir miyim?",
    answer:
      "Evet. Alt menüdeki Hakkında sekmesinden açıklama düzeyini Kısa, Normal veya Detaylı olarak seçtiğinizde sonraki tüm analizler seçiminize göre hazırlanır.",
  },
];

export function GuideView({ onStartScan }: GuideViewProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10">
      {/* Header */}
      <div className="flex flex-col gap-5 rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-xl">
          <p className="text-[13px] font-medium text-[#2563EB]">Kullanım Rehberi</p>
          <h1 className="mt-1 text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[32px]">
            TANIVO AI nasıl çalışır?
          </h1>
          <p className="mt-2.5 text-[15px] leading-[1.65] text-[#475569]">
            Çevrenizde adını bilmediğiniz veya ne işe yaradığını merak ettiğiniz bir nesneyi fotoğraflayın; birkaç saniye içinde anlaşılır Türkçe açıklamasını okuyun.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartScan}
          className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-6 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.2)] transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
        >
          <Camera className="h-[18px] w-[18px]" strokeWidth={2} />
          <span>Hemen Tara</span>
        </button>
      </div>

      {/* What you can scan */}
      <section>
        <h2 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
          Neleri tarayabilirsiniz?
        </h2>
        <p className="mt-1 text-[14px] text-[#475569]">
          Günlük hayatta karşılaştığınız pek çok nesne kategorisini kolayca tanır.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CATEGORIES.map(({ title, examples, Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.03)]"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F4F6F9] text-[#2563EB]">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
              </span>
              <h3 className="mt-3.5 text-[16px] font-semibold text-[#0F172A]">{title}</h3>
              <p className="mt-1 text-[14px] leading-[1.6] text-[#475569]">{examples}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Photography tips */}
      <section>
        <h2 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
          Daha iyi sonuç için ipuçları
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TIPS.map(({ title, description, Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5"
            >
              <Icon className="h-5 w-5 text-[#2563EB]" strokeWidth={2} />
              <h3 className="mt-3 text-[15px] font-semibold text-[#0F172A]">{title}</h3>
              <p className="mt-1.5 text-[14px] leading-[1.55] text-[#475569]">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Expandable FAQ */}
      <section>
        <h2 className="text-[20px] font-bold tracking-tight text-[#0F172A]">
          Sık sorulan sorular
        </h2>

        <div className="mt-4 divide-y divide-[#E2E8F0] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F8FAFC]"
                >
                  <span className="text-[15px] font-semibold text-[#0F172A]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-150 ${
                      isOpen ? "rotate-180 text-[#2563EB]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 text-[14px] leading-[1.65] text-[#475569]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
