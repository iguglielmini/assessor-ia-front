"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { channelLabels } from "@/features/conversations/constants";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import { attentionKinds, eventHelp, eventResult, eventTone } from "../constants";
import { useChannelEvents } from "../hooks";

type Filter = "all" | "attention";

/**
 * Eventos recentes dos canais. Mostra o que o backend fez com cada entrega dos provedores,
 * inclusive o que foi ignorado (duplicado) ou bloqueado (assinatura inválida), com uma
 * explicação simples nos casos que costumam gerar dúvida.
 */
export function EventsList() {
  const { data: events = [], isPending, isError, refetch, isFetching } = useChannelEvents();
  const [filter, setFilter] = useState<Filter>("all");

  const attention = events.filter((e) => attentionKinds.includes(e.kind));
  const visible = filter === "attention" ? attention : events;

  return (
    <section aria-labelledby="events-title" className="overflow-hidden rounded-xl border bg-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 id="events-title" className="text-base font-semibold">
            Eventos recentes
          </h2>
          <p className="text-xs text-muted-foreground">Atualiza sozinho a cada 10 segundos.</p>
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Mostrar" className="flex rounded-lg bg-secondary p-0.5">
            {(
              [
                ["all", "Todos"],
                ["attention", `Pedem atenção (${attention.length})`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={cn(
                  "min-h-9 cursor-pointer rounded-md px-3 text-xs font-medium focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  filter === value ? "bg-card font-semibold shadow-sm" : "text-muted-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Atualizar eventos"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={cn(isFetching && "motion-safe:animate-spin")} />
          </Button>
        </div>
      </header>

      {isPending ? (
        <div className="flex flex-col gap-3 p-5" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : isError ? (
        <p role="alert" className="p-5 text-sm text-danger">
          Não foi possível carregar os eventos. Tentamos de novo em instantes.
        </p>
      ) : !visible.length ? (
        <p className="p-5 text-sm text-muted-foreground">
          {filter === "attention"
            ? "Nada pedindo atenção agora."
            : "Nenhum evento ainda. Eles aparecem quando chegar a primeira mensagem."}
        </p>
      ) : (
        <ul className="animate-reveal divide-y">
          {visible.map((event) => (
            <li
              key={event.id}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 px-5 py-3 text-sm sm:grid-cols-[4.5rem_7rem_minmax(0,1fr)_auto] sm:items-start"
            >
              <time dateTime={event.at} className="pt-0.5 text-muted-foreground tabular-nums">
                {formatTime(event.at)}
              </time>
              <span className="font-medium sm:pt-0.5">{channelLabels[event.channel]}</span>
              <div className="col-span-2 flex min-w-0 flex-col gap-1 sm:col-span-1 sm:pt-0.5">
                <span>{event.summary}</span>
                {eventHelp[event.kind] && (
                  <span className="text-xs leading-relaxed text-muted-foreground">{eventHelp[event.kind]}</span>
                )}
              </div>
              <span className="col-span-2 sm:col-span-1">
                <Badge variant={eventTone[event.kind]}>{event.result ?? eventResult[event.kind]}</Badge>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
