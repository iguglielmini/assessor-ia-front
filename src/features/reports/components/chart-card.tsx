import { cn } from "@/lib/utils";

import { fill, type SeriesColor } from "../colors";

export type LegendItem = { label: string; color: SeriesColor };

/** Moldura comum dos gráficos: título, descrição, legenda e a tabela com os mesmos dados. */
export function ChartCard({
  title,
  description,
  legend,
  table,
  action,
  children,
  className,
}: {
  title: string;
  description?: string;
  legend?: LegendItem[];
  table?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>

      {legend && legend.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground" aria-label="Legenda">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-[3px]" style={fill(item.color)} />
              {item.label}
            </li>
          ))}
        </ul>
      )}

      {children}

      {table && (
        <details className="group text-sm">
          <summary className="cursor-pointer rounded-md py-1 font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
            Ver dados em tabela
          </summary>
          <div className="mt-3 overflow-x-auto">{table}</div>
        </details>
      )}
    </section>
  );
}

export function DataTable({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) {
  return (
    <table className="w-full min-w-[420px] border-collapse text-sm">
      <thead>
        <tr className="text-left text-xs tracking-wide text-muted-foreground uppercase">
          {headers.map((h, i) => (
            <th key={h} className={cn("border-b px-2 py-2 font-semibold", i > 0 && "text-right")}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className="border-b last:border-0">
            {row.map((cell, i) => (
              <td key={i} className={cn("px-2 py-1.5", i > 0 && "text-right tabular-nums")}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
