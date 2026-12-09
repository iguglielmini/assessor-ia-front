"use client";

import { Inbox } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { TileWall } from "@/components/ui/tile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/features/auth/hooks";
import { formatRelative, formatTime, waitingText, waitingMinutes } from "@/lib/format";
import { cn } from "@/lib/utils";

import { attentionLabels, channelLabels, filterLabels, handoffReasonLabels, modeBadge, modeLabels } from "../constants";
import { useAttention, useConversations } from "../hooks";
import { useConversationsUi } from "../store";
import type { AttentionItem, ConversationFilter, ConversationSummary } from "../types";

const FILTERS: ConversationFilter[] = ["all", "queue", "mine", "bot"];

export function ConversationList({ className }: { className?: string }) {
  const filter = useConversationsUi((s) => s.filter);
  const setFilter = useConversationsUi((s) => s.setFilter);
  const selectedId = useConversationsUi((s) => s.selectedId);
  const select = useConversationsUi((s) => s.select);
  const open = useConversationsUi((s) => s.open);
  const { data: raw, isPending, isError, refetch } = useConversations(filter);
  // Contagens dos filtros: a lista completa (o mesmo cache de "Todas").
  const { data: everything, dataUpdatedAt } = useConversations("all");
  const { data: me } = useSession();
  const counts = useMemo(() => filterCounts(everything ?? [], me?.id), [everything, me?.id]);
  const announcement = useQueueAnnouncement(everything);
  const listRef = useRef<HTMLUListElement>(null);
  const { data: attention } = useAttention(true);
  const needs = useMemo(
    () => new Map((attention?.items ?? []).map((item) => [item.conversationId, item])),
    [attention],
  );
  const data = useMemo(() => (raw ? queueFirst(raw, needs) : raw), [raw, needs]);

  // Abre a primeira conversa quando nada está selecionado.
  useEffect(() => {
    if (!selectedId && data?.[0]) select(data[0].id);
  }, [data, selectedId, select]);

  // Atalhos de teclado (fora de campos de texto): J e K andam pela lista, como em caixas de e-mail.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target) || !data?.length) return;
      const key = e.key.toLowerCase();
      if (key !== "j" && key !== "k") return;
      e.preventDefault();
      const index = data.findIndex((c) => c.id === selectedId);
      const next = data[Math.min(data.length - 1, Math.max(0, index + (key === "j" ? 1 : -1)))];
      select(next.id);
      listRef.current?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.scrollIntoView({ block: "nearest" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [data, selectedId, select]);

  return (
    <section
      aria-label="Lista de conversas"
      className={cn("flex min-h-0 flex-col overflow-hidden rounded-xl border bg-card", className)}
    >
      {/* Uma linha só: no celular rola na horizontal em vez de quebrar. */}
      {/* A borda direita esmaece no celular: sinal de que a linha continua ao rolar. */}
      <div className="overflow-x-auto border-b p-2.5 [scrollbar-width:none] max-sm:[mask-image:linear-gradient(to_right,black_85%,transparent)]">
        <div
          role="group"
          aria-label="Filtrar conversas"
          className="flex w-max min-w-full gap-1 rounded-md bg-muted p-1"
        >
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(f)}
                className={cn(
                  "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[5px] px-2 text-sm sm:min-h-9 font-medium whitespace-nowrap transition-colors",
                  "focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  active
                    ? "bg-card font-semibold text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {filterLabels[f]}
                {f !== "all" && counts[f] > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "min-w-5 rounded-full px-1.5 text-xs font-semibold",
                      f === "queue"
                        ? "bg-danger text-white dark:text-danger-soft"
                        : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {counts[f]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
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

      {data && data.length === 0 && <EmptyState icon={Inbox} title="Nenhuma conversa aqui" className="m-3 border-0" />}

      {data && data.length > 0 && (
        <ul ref={listRef} className="min-h-0 animate-reveal overflow-y-auto">
          {data.map((c) => {
            const selected = c.id === selectedId;
            return (
              <li key={c.id} data-id={c.id}>
                <button
                  type="button"
                  onClick={() => open(c.id)}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1.5 border-b px-4 py-3 text-left transition-colors hover:bg-secondary/60 focus-visible:bg-accent focus-visible:outline-none",
                    selected && "bg-accent",
                  )}
                >
                  <span className="flex w-full items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{c.contactName}</span>
                    {c.mode === "queue" ? (
                      // Na fila, o que importa é há quanto tempo a pessoa espera: o número cresce com a espera.
                      <span
                        className={cn(
                          "shrink-0 font-display font-semibold text-danger",
                          waitingMinutes(queuedSince(c, needs.get(c.id))) >= 10 ? "text-lg" : "text-sm",
                        )}
                      >
                        {waitShort(queuedSince(c, needs.get(c.id)))}
                      </span>
                    ) : (
                      <span className="shrink-0 text-xs text-muted-foreground">{formatRelative(c.lastMessageAt)}</span>
                    )}
                  </span>
                  {c.mode === "queue" ? (
                    <span className="w-full truncate text-sm font-medium text-danger">
                      {queueLine(c, needs.get(c.id))}
                    </span>
                  ) : (
                    <span className="w-full truncate text-sm text-muted-foreground">{c.lastMessage}</span>
                  )}
                  <span className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">{channelLabels[c.channel]}</Badge>
                    <Badge variant={modeBadge[c.mode]}>
                      {c.mode === "human" && c.assignee
                        ? c.assignee.id === me?.id
                          ? "Com você"
                          : `Com ${c.assignee.name.split(" ")[0]}`
                        : modeLabels[c.mode]}
                    </Badge>
                    {c.handoff?.reason === "complaint" && c.mode !== "bot" && (
                      <Badge variant="danger">Reclamação</Badge>
                    )}
                    {c.mode === "human" && needs.get(c.id) && (
                      <Badge variant="danger">{attentionLabels[needs.get(c.id)!.kind]}</Badge>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {/* Fila vazia: o espaço que sobra vira um painel de azulejos, o sinal de "tudo em dia". Com alguém
          esperando ele não aparece, para nada competir com a espera. */}
      {data && data.length > 0 && counts.queue === 0 && (
        <div className="hidden min-h-0 flex-1 flex-col overflow-hidden lg:flex">
          <p className="px-4 pt-4 pb-3 text-sm font-medium text-muted-foreground">Ninguém na fila. Tudo em dia.</p>
          <div
            aria-hidden="true"
            className="min-h-0 flex-1 [mask-image:linear-gradient(to_bottom,transparent,black_40%)]"
          >
            <TileWall seed="AssessorIA" className="opacity-80" />
          </div>
        </div>
      )}

      {/* Leitor de tela: só as novidades da fila (quem entrou), uma vez por atualização. */}
      <p role="status" className="sr-only">
        {announcement}
      </p>

      <p className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t px-4 py-2 text-xs text-muted-foreground">
        {/* Ao voltar ao celular no meio de outra tarefa, a pessoa sabe se a lista está em dia. */}
        {dataUpdatedAt > 0 && <span>Atualizada às {formatTime(new Date(dataUpdatedAt).toISOString())}</span>}
        <span className="hidden lg:inline">
          Atalhos: <kbd className="font-semibold">J</kbd> e <kbd className="font-semibold">K</kbd> trocam de conversa,{" "}
          <kbd className="font-semibold">A</kbd> assume da fila.
        </span>
      </p>
    </section>
  );
}

/** Quantas conversas há em cada filtro, para o número ao lado do nome. */
function filterCounts(list: ConversationSummary[], meId: string | undefined): Record<ConversationFilter, number> {
  return {
    all: list.length,
    queue: list.filter((c) => c.mode === "queue").length,
    mine: list.filter((c) => c.mode === "human" && c.assignee?.id === meId).length,
    bot: list.filter((c) => c.mode === "bot").length,
  };
}

/** "12 min", "1 h 5 min": a espera em poucos caracteres, para o canto da linha. */
function waitShort(since: string) {
  const minutes = waitingMinutes(since);
  if (minutes < 1) return "agora";
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** Atalho não dispara enquanto a pessoa escreve. */
export function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/** Quando entrou na fila: pelo aviso da API (que já desconta quem voltou para a fila) ou pelo transbordo. */
function queuedSince(c: ConversationSummary, item: AttentionItem | undefined) {
  return item?.since ?? c.handoff?.at ?? c.lastMessageAt;
}

/** "Esperando há 6 min · Cliente pediu uma pessoa": o que decide quem assume primeiro. */
function queueLine(c: ConversationSummary, item: AttentionItem | undefined) {
  const since = waitingText("Esperando", queuedSince(c, item));
  return c.handoff ? `${since} · ${handoffReasonLabels[c.handoff.reason]}` : since;
}

/** A fila vem primeiro, da espera mais antiga para a mais nova; o resto segue a ordem da API. */
function queueFirst(list: ConversationSummary[], needs: Map<string, AttentionItem>) {
  const queue = list
    .filter((c) => c.mode === "queue")
    .sort((a, b) => queuedSince(a, needs.get(a.id)).localeCompare(queuedSince(b, needs.get(b.id))));
  return [...queue, ...list.filter((c) => c.mode !== "queue")];
}

/** Texto para anunciar quem entrou na fila desde a última atualização. Na primeira carga não anuncia nada. */
function useQueueAnnouncement(list: ConversationSummary[] | undefined) {
  const seen = useRef<Set<string> | null>(null);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!list) return;
    const queued = list.filter((c) => c.mode === "queue");
    const ids = new Set(queued.map((c) => c.id));
    if (seen.current) {
      const fresh = queued.filter((c) => !seen.current!.has(c.id));
      if (fresh.length === 1) {
        const c = fresh[0];
        const why = c.handoff ? `, ${handoffReasonLabels[c.handoff.reason].toLowerCase()}` : "";
        setText(`Nova conversa na fila: ${c.contactName}${why}.`);
      } else if (fresh.length > 1) {
        setText(`${fresh.length} novas conversas na fila.`);
      }
    }
    seen.current = ids;
  }, [list]);
  return text;
}
