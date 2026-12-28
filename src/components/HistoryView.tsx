import { useMemo, useState } from "react";
import { Camera, ChevronRight, Search, Trash2 } from "lucide-react";
import { ScanRecord } from "../types";
import { formatRelativeDate } from "../lib/storage";

interface HistoryViewProps {
  records: ScanRecord[];
  onOpenRecord: (record: ScanRecord) => void;
  onDeleteRecord: (id: string) => void;
  onStartScan: () => void;
}

export function HistoryView({
  records,
  onOpenRecord,
  onDeleteRecord,
  onStartScan,
}: HistoryViewProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    if (!q) return records;
    return records.filter(
      (item) =>
        item.result.name.toLocaleLowerCase("tr-TR").includes(q) ||
        item.result.whatIsIt.toLocaleLowerCase("tr-TR").includes(q) ||
        item.result.purpose.toLocaleLowerCase("tr-TR").includes(q),
    );
  }, [records, query]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#2563EB]">Cihazınızda saklanır</p>
          <h1 className="mt-1 text-[28px] font-bold tracking-[-0.025em] text-[#0F172A] sm:text-[32px]">
            Tarama Geçmişi
          </h1>
          <p className="mt-1.5 text-[15px] leading-[1.6] text-[#475569]">
            Daha önce fotoğraflayıp tanımladığınız nesnelere buradan tekrar ulaşabilirsiniz.
          </p>
        </div>
        <span className="text-[13px] font-medium tabular-nums text-[#64748B]">
          {records.length} kayıt
        </span>
      </div>

      {records.length > 0 && (
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            strokeWidth={1.9}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nesne adı veya açıklamada ara..."
            aria-label="Tarama geçmişinde ara"
            className="h-12 w-full rounded-2xl border border-[#E2E8F0] bg-[#F4F6F9] pr-4 pl-11 text-[14px] text-[#0F172A] placeholder:text-[#64748B] transition-colors focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-14 text-center">
          <p className="text-[17px] font-semibold text-[#0F172A]">
            {records.length === 0
              ? "Henüz taranmış bir nesne yok"
              : "Aramanızla eşleşen kayıt bulunamadı"}
          </p>
          <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-[#475569]">
            {records.length === 0
              ? "Bir nesnenin fotoğrafını çektiğinizde açıklamasıyla birlikte burada saklanır."
              : "Farklı bir kelime yazarak tekrar arayabilirsiniz."}
          </p>
          {records.length === 0 && (
            <button
              type="button"
              onClick={onStartScan}
              className="mt-6 inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-2xl bg-[#2563EB] px-6 text-[15px] font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.2)] transition-colors hover:bg-[#1D4ED8]"
            >
              <Camera className="h-[18px] w-[18px]" strokeWidth={2} />
              <span>İlk Fotoğrafı Tara</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((record) => (
            <div
              key={record.id}
              className="flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-[0_2px_8px_rgba(15,23,42,0.03)] transition-colors hover:border-[#CBD5E1]"
            >
              <button
                type="button"
                onClick={() => onOpenRecord(record)}
                className="flex min-w-0 flex-1 items-center gap-4 rounded-xl p-1.5 text-left"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F4F6F9]">
                  <img
                    src={record.thumbnail}
                    alt={record.result.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
                    <span className="tabular-nums">{formatRelativeDate(record.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 truncate text-[16px] font-semibold text-[#0F172A]">
                    {record.result.name}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-[#475569]">
                    {record.result.whatIsIt}
                  </p>
                </div>

                <ChevronRight className="h-4 w-4 shrink-0 text-[#94A3B8]" />
              </button>

              <button
                type="button"
                onClick={() => onDeleteRecord(record.id)}
                aria-label={`${record.result.name} kaydını sil`}
                className="mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#64748B] transition-colors hover:bg-[#F4F6F9] hover:text-[#0F172A]"
              >
                <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
