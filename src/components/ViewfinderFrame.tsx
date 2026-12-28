interface ViewfinderFrameProps {
  children: React.ReactNode;
  scanning?: boolean;
  className?: string;
}

export function ViewfinderFrame({
  children,
  scanning = false,
  className = "",
}: ViewfinderFrameProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] shadow-[0_8px_28px_rgba(15,23,42,0.06)] ${className}`}
    >
      {children}

      {/* Crisp optical corner brackets */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-6 w-6 rounded-tl-md border-t-2 border-l-2 border-[#0F172A]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-6 w-6 rounded-tr-md border-t-2 border-r-2 border-[#0F172A]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 rounded-bl-md border-b-2 border-l-2 border-[#0F172A]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 rounded-br-md border-b-2 border-r-2 border-[#0F172A]/45"
      />

      {scanning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="tanivo-scan-beam h-14 w-full bg-gradient-to-b from-transparent via-[#2563EB]/25 to-[#2563EB]/55" />
        </div>
      )}
    </div>
  );
}
