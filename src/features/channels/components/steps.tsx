import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

/** open: passo de orientação, sempre aberto, que não depende do sistema (ex.: criar o bot). */
export type StepState = "done" | "current" | "open" | "todo";

/** Passo a passo guiado. Só o passo atual mostra o conteúdo completo; os outros ficam resumidos. */
export function Steps({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <ol aria-label={label} className="flex flex-col gap-4">
      {children}
    </ol>
  );
}

export function Step({
  number,
  state,
  title,
  summary,
  children,
}: {
  number: number;
  state: StepState;
  title: string;
  /** Linha curta mostrada quando o passo não é o atual. */
  summary?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <li className="flex gap-3" aria-current={state === "current" ? "step" : undefined}>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
          state === "done" && "bg-primary text-primary-foreground",
          (state === "current" || state === "open") && "border-2 border-primary bg-card text-primary",
          state === "todo" && "border border-input bg-card text-muted-foreground",
        )}
      >
        {state === "done" ? <Check className="size-3.5" strokeWidth={3} /> : number}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className={cn("text-sm font-semibold", state === "todo" && "text-muted-foreground")}>
          {title}
          <span className="sr-only">
            {state === "done"
              ? " (concluído)"
              : state === "todo"
                ? " (a fazer)"
                : state === "open"
                  ? " (orientação)"
                  : " (passo atual)"}
          </span>
        </p>
        {state === "open" && <div className="text-sm leading-relaxed">{summary}</div>}
        {(state === "done" || state === "todo") && summary && (
          <div className="text-sm text-muted-foreground">{summary}</div>
        )}
        {state === "current" && children}
      </div>
    </li>
  );
}
