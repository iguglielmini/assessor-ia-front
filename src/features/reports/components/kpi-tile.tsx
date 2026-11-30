import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import { delta, formatPercent } from "../format";

/**
 * Número de destaque com a variação em relação ao período anterior.
 * A variação fica em cor de texto neutra: subir nem sempre é bom (transbordos, latência),
 * e cores de status ficam reservadas para alertas.
 */
export function KpiTile({
  label,
  value,
  current,
  previous,
  hint,
}: {
  label: string;
  value: string;
  current: number;
  previous: number;
  hint?: string;
}) {
  const change = delta(current, previous);
  const Icon = change === null || Math.abs(change) < 0.005 ? Minus : change > 0 ? ArrowUp : ArrowDown;
  const changeText =
    change === null ? "sem período anterior" : `${change > 0 ? "+" : ""}${formatPercent(change)} vs período anterior`;

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-display text-3xl font-semibold tabular-nums">{value}</span>
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon aria-hidden="true" className="size-3.5" />
        {changeText}
      </span>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}
