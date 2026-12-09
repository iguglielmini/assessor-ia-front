"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import { formatInt } from "../format";
import { useLive } from "../hooks";

/** Situação da fila agora, atualizada a cada 10 segundos. */
export function LiveStrip() {
  const { data, isPending } = useLive();

  if (isPending || !data) return <Skeleton className="h-[88px] rounded-xl" />;

  const items = [
    { label: "Na fila", value: formatInt(data.inQueue), alert: data.inQueue > 0 },
    { label: "Com a equipe agora", value: formatInt(data.inProgress) },
    { label: "Com o assessor agora", value: formatInt(data.botActive) },
    { label: "Maior espera na fila", value: data.inQueue ? waitMinutes(data.longestWaitSec) : "—" },
  ];

  return (
    <section
      aria-labelledby="agora"
      className="flex animate-reveal flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border bg-card px-5 py-4"
    >
      <h2 id="agora" className="flex w-full items-center gap-2 text-sm font-semibold sm:w-auto">
        <span aria-hidden="true" className="relative flex size-2.5">
          <span className="absolute inline-flex size-full rounded-full bg-success/60 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2.5 rounded-full bg-success" />
        </span>
        Agora
      </h2>
      <dl
        className="grid w-full grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:w-auto sm:flex-1 sm:flex-wrap sm:gap-x-8"
        aria-live="polite"
      >
        {items.map((item) => (
          <div key={item.label} className="flex flex-col">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className={cn("font-display text-xl font-semibold tabular-nums", item.alert && "text-danger")}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      <span className="flex w-full items-center justify-between gap-3 sm:w-auto">
        <span className="text-xs text-muted-foreground">Atualizado às {formatTime(data.updatedAt)}</span>
        {data.inQueue > 0 && (
          <Button asChild size="sm">
            <Link href={routes.conversations}>Abrir fila</Link>
          </Button>
        )}
      </span>
    </section>
  );
}

/** "12 min", "menos de 1 min", "1 h 05 min": a mesma precisão da lista de conversas, sem segundos. */
function waitMinutes(sec: number) {
  const min = Math.floor(sec / 60);
  if (min < 1) return "menos de 1 min";
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
}
