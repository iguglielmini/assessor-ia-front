import { cn } from "@/lib/utils";

export function Brand({ subtitle, className }: { subtitle?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 px-2", className)}>
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-lg bg-teal-500 font-display text-lg font-bold text-teal-950"
      >
        A
      </span>
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-semibold text-white">AssessorIA</span>
        {subtitle && <span className="text-[11px] tracking-wider text-current/80 uppercase">{subtitle}</span>}
      </span>
    </div>
  );
}
