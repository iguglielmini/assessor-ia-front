import { cn } from "@/lib/utils";

import { fill } from "../colors";
import { formatInt } from "../format";
import type { Overview } from "../types";

/** Escala "redonda" para o eixo: 1, 2, 2,5 ou 5 vezes uma potência de 10. */
function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= value) ?? 10;
  return step * power;
}

/**
 * Barras empilhadas por dia: resolvidas pelo assessor (embaixo) e transferidas para humano (em cima).
 * Feito com elementos HTML, sem biblioteca de gráfico. Cada barra recebe foco e mostra o valor.
 */
export function TimelineChart({ data }: { data: Overview["timeline"] }) {
  const max = niceMax(Math.max(...data.map((d) => d.botResolved + d.handedOff), 0));
  const ticks = [max, max / 2, 0];
  const labelEvery = data.length > 14 ? Math.ceil(data.length / 10) : 1;

  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-60">
        {/* Grade e eixo Y, discretos */}
        {ticks.map((t) => (
          <div
            key={t}
            className="absolute right-0 left-0 flex items-center gap-2"
            style={{ bottom: `${(t / max) * 100}%`, transform: "translateY(50%)" }}
            aria-hidden="true"
          >
            <span className="w-8 text-right text-xs text-muted-foreground tabular-nums">{formatInt(t)}</span>
            <span className={cn("h-px flex-1", t === 0 ? "bg-border" : "bg-border/60")} />
          </div>
        ))}

        <ol
          className="absolute top-0 right-0 bottom-0 left-10 flex items-end gap-[3px]"
          aria-label="Conversas por período"
        >
          {data.map((d) => {
            const total = d.botResolved + d.handedOff;
            const botPct = (d.botResolved / max) * 100;
            const humanPct = (d.handedOff / max) * 100;
            return (
              <li
                key={d.label}
                tabIndex={0}
                aria-label={`${d.label}: ${d.botResolved} resolvidas pelo assessor, ${d.handedOff} transferidas, ${total} no total`}
                className="group relative isolate flex h-full min-w-0 flex-1 cursor-default flex-col justify-end outline-none"
              >
                {d.handedOff > 0 && (
                  <span className="block w-full rounded-t-[4px]" style={{ ...fill("human"), height: `${humanPct}%` }} />
                )}
                {d.handedOff > 0 && d.botResolved > 0 && <span className="block h-[2px] w-full shrink-0" />}
                {d.botResolved > 0 && (
                  <span
                    className={cn("block w-full", d.handedOff === 0 && "rounded-t-[4px]")}
                    style={{ ...fill("bot"), height: `${botPct}%` }}
                  />
                )}
                {/* Realce e dica ao passar o mouse ou focar com o teclado */}
                <span className="pointer-events-none absolute inset-y-0 -inset-x-px -z-10 rounded-sm bg-foreground/6 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-focus-visible:ring-2 group-focus-visible:ring-ring/60" />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg group-hover:block group-focus-visible:block"
                >
                  <strong className="mb-1 block text-sm">{d.label}</strong>
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="size-2.5 rounded-[2px]" style={fill("bot")} />
                    Bot resolveu <b className="ml-auto pl-3 tabular-nums">{formatInt(d.botResolved)}</b>
                  </span>
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="size-2.5 rounded-[2px]" style={fill("human")} />
                    Transferidas <b className="ml-auto pl-3 tabular-nums">{formatInt(d.handedOff)}</b>
                  </span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="ml-10 flex gap-[3px]" aria-hidden="true">
        {data.map((d, i) => (
          <span
            key={d.label}
            className="min-w-0 flex-1 text-center text-xs leading-tight break-words text-muted-foreground"
          >
            {i % labelEvery === 0 ? d.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}
