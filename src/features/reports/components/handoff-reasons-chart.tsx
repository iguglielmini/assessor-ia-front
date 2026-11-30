import { handoffReasonLabels } from "@/features/conversations/constants";

import { fill } from "../colors";
import { formatInt } from "../format";
import type { Overview } from "../types";

/** Barras horizontais por motivo: automático (bot decidiu) e manual (a equipe transferiu). */
export function HandoffReasonsChart({ data }: { data: Overview["handoffReasons"] }) {
  const rows = [...data].sort((a, b) => b.auto + b.manual - (a.auto + a.manual));
  const max = Math.max(...rows.map((r) => r.auto + r.manual), 1);

  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => {
        const total = r.auto + r.manual;
        return (
          <li
            key={r.reason}
            tabIndex={0}
            aria-label={`${handoffReasonLabels[r.reason]}: ${total} no total, ${r.auto} automáticos e ${r.manual} manuais`}
            className="group grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)_3rem] items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="truncate text-sm">{handoffReasonLabels[r.reason]}</span>
            <span className="relative flex h-5 items-center">
              <span className="flex h-full items-stretch" style={{ width: `${(total / max) * 100}%` }}>
                {r.auto > 0 && (
                  <span
                    className="h-full first:rounded-l-[2px] last:rounded-r-[4px]"
                    style={{ ...fill("auto"), flexGrow: r.auto }}
                  />
                )}
                {r.auto > 0 && r.manual > 0 && <span className="w-[2px] shrink-0" />}
                {r.manual > 0 && (
                  <span
                    className="h-full first:rounded-l-[2px] last:rounded-r-[4px]"
                    style={{ ...fill("human"), flexGrow: r.manual }}
                  />
                )}
              </span>
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-0 z-10 mb-1.5 hidden w-max rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg group-hover:block group-focus-visible:block"
              >
                Automático <b className="tabular-nums">{formatInt(r.auto)}</b> · Manual{" "}
                <b className="tabular-nums">{formatInt(r.manual)}</b>
              </span>
            </span>
            <span className="text-right text-sm font-semibold tabular-nums">{formatInt(total)}</span>
          </li>
        );
      })}
    </ul>
  );
}
