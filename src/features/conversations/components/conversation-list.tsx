"use client";

import { Inbox } from "lucide-react";
import { useEffect } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";

import { channelLabels, filterLabels, modeBadge, modeLabels } from "../constants";
import { useConversations } from "../hooks";
import { useConversationsUi } from "../store";
import type { ConversationFilter } from "../types";

const FILTERS: ConversationFilter[] = ["all", "queue", "mine", "bot"];

export function ConversationList() {
  const filter = useConversationsUi((s) => s.filter);
  const setFilter = useConversationsUi((s) => s.setFilter);
  const selectedId = useConversationsUi((s) => s.selectedId);
  const select = useConversationsUi((s) => s.select);
  const { data, isPending, isError, refetch } = useConversations(filter);

  // Abre a primeira conversa quando nada está selecionado.
  useEffect(() => {
    if (!selectedId && data?.[0]) select(data[0].id);
  }, [data, selectedId, select]);

  return (
    <section aria-label="Lista de conversas" className="flex max-h-96 min-h-0 flex-col overflow-hidden rounded-xl border bg-card lg:max-h-none">
      <div role="group" aria-label="Filtrar conversas" className="flex flex-wrap gap-1.5 border-b p-3">
        {FILTERS.map((f) => (
          <Button
            key={f}
            size="sm"
            variant={f === filter ? "default" : "outline"}
            aria-pressed={f === filter}
            onClick={() => setFilter(f)}
            className="rounded-full"
          >
            {filterLabels[f]}
          </Button>
        ))}
      </div>

      {isPending && (
        <div className="flex flex-col gap-2 p-3" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      )}

      {isError && (
        <div className="p-4 text-sm">
          <p className="mb-2 text-danger">Não foi possível carregar as conversas.</p>
          <Button size="sm" variant="outline" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        </div>
      )}

      {data && data.length === 0 && (
        <EmptyState icon={Inbox} title="Nenhuma conversa aqui" className="m-3 border-0" />
      )}

      {data && data.length > 0 && (
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {data.map((c) => {
            const selected = c.id === selectedId;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => select(c.id)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1.5 border-b px-4 py-3 text-left transition-colors hover:bg-secondary/60 focus-visible:bg-accent focus-visible:outline-none",
                    selected && "bg-accent",
                  )}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{c.contactName}</span>
                    <span className="text-xs text-muted-foreground">{formatRelative(c.lastMessageAt)}</span>
                  </span>
                  <span className="w-full truncate text-sm text-muted-foreground">{c.lastMessage}</span>
                  <span className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">{channelLabels[c.channel]}</Badge>
                    <Badge variant={modeBadge[c.mode]}>
                      {c.mode === "human" && c.assignee ? `Com ${c.assignee.name.split(" ")[0]}` : modeLabels[c.mode]}
                    </Badge>
                    {c.handoff && c.mode !== "bot" && (
                      <Badge variant="info">{c.handoff.origin === "auto" ? "Automático" : "Manual"}</Badge>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
