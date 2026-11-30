import { fill } from "@/features/reports/colors";
import { cn } from "@/lib/utils";

import { PROVIDERS, providerColor, providerNames } from "../constants";
import { formatBRL } from "../format";
import type { Usage } from "../types";

function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= value) ?? 10;
  return step * power;
}

const dayLabel = (date: string) => {
  const [, m, d] = date.split("-");
  return `${d}/${m}`;
};

/**
 * Custo por dia, empilhado por provedor, no mesmo padrão do gráfico do Painel: HTML puro,
 * cada barra recebe foco e mostra os valores, 2px de respiro entre os blocos.
 */
export function CostChart({ data }: { data: Usage["byDay"] }) {
  const totals = data.map((d) => PROVIDERS.reduce((acc, p) => acc + d.costs[p], 0));
  const max = niceMax(Math.max(...totals, 0));
  const ticks = [max, max / 2, 0];
  const labelEvery = data.length > 14 ? Math.ceil(data.length / 10) : 1;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-56">
        {ticks.map((t) => (
          <div
            key={t}
            aria-hidden="true"
            className="absolute right-0 left-0 flex items-center gap-2"
            style={{ bottom: `${(t / max) * 100}%`, transform: "translateY(50%)" }}
          >
            <span className="w-12 text-right text-xs text-muted-foreground tabular-nums">R$ {Math.round(t)}</span>
            <span className={cn("h-px flex-1", t === 0 ? "bg-border" : "bg-border/60")} />
          </div>
        ))}

        <ol className="absolute top-0 right-0 bottom-0 left-14 flex items-end gap-[3px]" aria-label="Custo por dia">
          {data.map((d, i) => {
            const present = PROVIDERS.filter((p) => d.costs[p] > 0);
            return (
              <li
                key={d.date}
                tabIndex={0}
                aria-label={`${dayLabel(d.date)}: ${formatBRL(totals[i])}. ${present
                  .map((p) => `${providerNames[p]} ${formatBRL(d.costs[p])}`)
                  .join(", ")}`}
                className="group relative isolate flex h-full min-w-0 flex-1 cursor-default flex-col-reverse outline-none"
              >
                {present.map((p, idx) => (
                  <span
                    key={p}
                    className={cn(
                      "block w-full shrink-0",
                      idx === present.length - 1 && "rounded-t-[4px]",
                      idx > 0 && "mb-[2px]",
                    )}
                    style={{ ...fill(providerColor[p]), height: `${(d.costs[p] / max) * 100}%` }}
                  />
                ))}
                <span className="pointer-events-none absolute inset-y-0 -inset-x-px -z-10 rounded-sm bg-foreground/6 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-visible:ring-2 group-focus-visible:ring-ring/60" />
                <span
                  role="tooltip"
                  className={cn(
                    "pointer-events-none absolute bottom-full z-10 mb-2 hidden w-max rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg group-hover:block group-focus-visible:block",
                    i > data.length * 0.7 ? "right-0" : i < data.length * 0.3 ? "left-0" : "left-1/2 -translate-x-1/2",
                  )}
                >
                  <strong className="mb-1 block text-sm">
                    {dayLabel(d.date)} · {formatBRL(totals[i])}
                  </strong>
                  {[...PROVIDERS].reverse().map((p) => (
                    <span key={p} className="flex items-center gap-2">
                      <span aria-hidden="true" className="size-2.5 rounded-[2px]" style={fill(providerColor[p])} />
                      {providerNames[p]}
                      <b className="ml-auto pl-3 tabular-nums">{formatBRL(d.costs[p])}</b>
                    </span>
                  ))}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="ml-14 flex gap-[3px]" aria-hidden="true">
        {data.map((d, i) => (
          <span key={d.date} className="min-w-0 flex-1 text-center text-[11px] leading-tight text-muted-foreground">
            {i % labelEvery === 0 ? dayLabel(d.date) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
