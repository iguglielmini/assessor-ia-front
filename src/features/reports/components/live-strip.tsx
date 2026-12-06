"use client";

import Link from "next/link";

import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { formatTime } from "@/lib/format";

import { formatDuration, formatInt } from "../format";
import { useLive } from "../hooks";

/** Situação da fila agora, atualizada a cada 10 segundos. */
export function LiveStrip() {
  const { data, isPending } = useLive();

  if (isPending || !data) return <Skeleton className="h-[88px] rounded-xl" />;

  const items = [
    { label: "Na fila", value: formatInt(data.inQueue), alert: data.inQueue > 0 },
    { label: "Em atendimento humano", value: formatInt(data.inProgress) },
    { label: "Com o bot agora", value: formatInt(data.botActive) },
    { label: "Maior espera na fila", value: data.inQueue ? formatDuration(data.longestWaitSec) : "—" },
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
      <dl className="flex flex-1 flex-wrap gap-x-8 gap-y-3" aria-live="polite">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className="font-display text-xl font-semibold tabular-nums">
              {item.value}
              {item.alert && (
                <Link
                  href={routes.conversations}
                  className="ml-2 align-middle text-xs font-semibold text-primary hover:underline"
                >
                  Abrir fila
                </Link>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <span className="text-xs text-muted-foreground">Atualizado às {formatTime(data.updatedAt)}</span>
    </section>
  );
}
