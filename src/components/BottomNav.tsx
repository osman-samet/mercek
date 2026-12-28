import { BookOpen, Clock, Info, ScanLine } from "lucide-react";
import { AppTab } from "../types";

interface BottomNavProps {
  activeTab: AppTab;
  historyCount: number;
  onSelect: (tab: AppTab) => void;
}

const ITEMS: Array<{
  id: AppTab;
  label: string;
  Icon: typeof ScanLine;
}> = [
  { id: "scan", label: "Tara", Icon: ScanLine },
  { id: "history", label: "Geçmiş", Icon: Clock },
  { id: "guide", label: "Rehber", Icon: BookOpen },
  { id: "about", label: "Hakkında", Icon: Info },
];

export function BottomNav({ activeTab, historyCount, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="Alt gezinme"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#E2E8F0] bg-white pb-safe"
    >
      <div className="mx-auto grid h-16 max-w-2xl grid-cols-4 px-2">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-150 ${
                isActive
                  ? "text-[#2563EB]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-1.5 h-0.5 w-6 rounded-full transition-opacity ${
                  isActive ? "bg-[#2563EB] opacity-100" : "opacity-0"
                }`}
              />
              <Icon className="h-[21px] w-[21px]" strokeWidth={isActive ? 2.1 : 1.75} />
              <span
                className={`whitespace-nowrap text-[11px] leading-none tracking-tight ${
                  isActive ? "font-semibold" : "font-medium"
                }`}
              >
                {id === "history" && historyCount > 0 ? `${label} (${historyCount})` : label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
