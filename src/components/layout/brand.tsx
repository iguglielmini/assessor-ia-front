import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

/** Logo: um azulejo (o mesmo desenho que identifica cada assistente) e o nome em Archivo expandida. */
export function Brand({ subtitle, className }: { subtitle?: string; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 px-2", className)}>
      <Tile seed="AssessorIA" size={30} className="rounded-[4px] ring-white/25" />
      <span className="flex flex-col leading-tight">
        <span className="font-display text-lg font-semibold text-white">AssessorIA</span>
        {subtitle && <span className="text-xs text-current/80">{subtitle}</span>}
      </span>
    </div>
  );
}
