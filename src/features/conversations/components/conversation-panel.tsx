"use client";

import { ArrowLeft, ArrowRightLeft, Info, MessagesSquare, Send, Undo2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/features/auth/hooks";
import { formatTime, waitingText } from "@/lib/format";
import { cn, initials } from "@/lib/utils";

import { channelLabels, handoffReasonLabels, modeBadge, modeLabels } from "../constants";
import { useConversation, useReturnToBot, useSendMessage, useTakeOver } from "../hooks";
import { suggestGreeting, useConversationsUi } from "../store";
import type { ConversationDetail } from "../types";
import { isTyping } from "./conversation-list";
import { HandoffDialog } from "./handoff-dialog";

/** Segundos até o Devolver valer. A contagem fica na conversa, perto da ação, com "Desfazer". */
const UNDO_SECONDS = 8;
import { MessageBubble } from "./message-bubble";

export function ConversationPanel({ className }: { className?: string }) {
  const selectedId = useConversationsUi((s) => s.selectedId);
  const { data, isPending, isError, refetch } = useConversation(selectedId);

  if (!selectedId) {
    return (
      <EmptyState
        icon={MessagesSquare}
        title="Escolha uma conversa"
        description="Ela aparece aqui com o histórico."
        className={className}
      />
    );
  }
  if (isPending) return <Skeleton className={cn(threadHeight, "rounded-xl lg:h-full", className)} />;
  if (isError || !data) {
    return (
      <EmptyState
        title="Não foi possível abrir esta conversa"
        description="Pode ser a conexão. Tente de novo; se continuar, escolha outra conversa e volte depois."
        action={
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        }
        className={className}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 animate-reveal flex-col gap-4 2xl:grid 2xl:grid-cols-[minmax(0,1fr)_280px] 2xl:grid-rows-[minmax(0,1fr)]",
        className,
      )}
    >
      <Thread conversation={data} />
      <Details conversation={data} />
      <HandoffDialog
        conversationId={data.id}
        fromMine={data.mode === "human"}
        currentReason={data.handoff ? handoffReasonLabels[data.handoff.reason].toLowerCase() : null}
      />
    </div>
  );
}

const banners: Record<ConversationDetail["mode"], { text: string; className: string }> = {
  bot: {
    text: "O assessor está respondendo. Se precisar de uma pessoa, transfira e informe o motivo.",
    className: "bg-accent text-accent-foreground",
  },
  queue: { text: "Na fila da empresa. O assessor está pausado.", className: "bg-danger-soft text-danger" },
  human: {
    text: "Você está atendendo. O assessor fica em silêncio até você devolver a conversa.",
    className: "bg-warning-soft text-warning",
  },
  closed: { text: "Conversa encerrada.", className: "bg-secondary text-secondary-foreground" },
};

/** No celular a conversa ocupa a tela abaixo da barra do topo; no desktop, a altura vem do grid. */
const threadHeight = "h-[calc(100dvh-7rem)] min-h-[420px] lg:h-auto lg:min-h-0";

function Thread({ conversation }: { conversation: ConversationDetail }) {
  const { data: me } = useSession();
  const setHandoffOpen = useConversationsUi((s) => s.setHandoffOpen);
  const detailOpen = useConversationsUi((s) => s.detailOpen);
  const closeDetail = useConversationsUi((s) => s.closeDetail);
  const detailsOpen = useConversationsUi((s) => s.detailsOpen);
  const toggleDetails = useConversationsUi((s) => s.toggleDetails);
  const takeOver = useTakeOver(conversation.id);
  const returnToBot = useReturnToBot(conversation.id);
  // Devolver espera alguns segundos antes de valer: o assessor volta a falar com o cliente na hora,
  // então o "Desfazer" precisa agir antes do pedido sair, e não depois.
  const [returnIn, setReturnIn] = useState<number | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const giveBackMutate = returnToBot.mutate;
  useEffect(() => {
    if (returnIn === null) return;
    const timer = setTimeout(() => {
      if (returnIn > 1) return setReturnIn(returnIn - 1);
      setReturnIn(null);
      giveBackMutate();
    }, 1000);
    // Trocar de conversa ou sair da tela desmonta isto e cancela: nada volta ao assessor por engano.
    return () => clearTimeout(timer);
  }, [returnIn, giveBackMutate]);
  const giveBack = useCallback(() => {
    setReturnIn(UNDO_SECONDS);
    requestAnimationFrame(() => undoRef.current?.focus());
  }, []);
  const cancelGiveBack = useCallback(() => setReturnIn(null), []);

  // Assumir não fala com o cliente: a apresentação fica no campo, pronta para revisar e enviar.
  const assume = useCallback(() => {
    takeOver.mutate(undefined, {
      onSuccess: () => {
        if (me) suggestGreeting(conversation.id, me.name);
        requestAnimationFrame(() => document.getElementById("resposta")?.focus());
      },
    });
  }, [takeOver, me, conversation.id]);
  const isMine = conversation.mode === "human" && conversation.assignee?.id === me?.id;
  const logRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Mantém a última mensagem visível quando chegam novas.
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [conversation.id, conversation.messages.length]);

  // Atalho A: assume a conversa da fila aberta (fora de campos de texto).
  useEffect(() => {
    if (conversation.mode !== "queue") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "a" || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (takeOver.isPending) return;
      e.preventDefault();
      assume();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [conversation.mode, takeOver, assume]);

  // No celular, abrir uma conversa troca de tela: volta ao topo e leva o foco ao nome do contato.
  useEffect(() => {
    if (!detailOpen || !isCompact()) return;
    window.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
  }, [detailOpen, conversation.id]);

  const banner = banners[conversation.mode];
  const bannerText =
    conversation.mode === "human" && conversation.assignee && !isMine
      ? `Em atendimento com ${conversation.assignee.name}.`
      : conversation.mode === "queue"
        ? queueBanner(conversation)
        : banner.text;

  // A ação principal (transferir ou assumir) fica no topo no desktop e embaixo no celular, ao alcance do
  // polegar. É o mesmo elemento: `order-last` o leva para o fim da coluna; no desktop ele volta ao cabeçalho.
  // Conversa sua: a saída principal é passar adiante (fila ou colega); devolver ao assessor é secundário.
  const primary =
    conversation.mode === "bot" || isMine ? (
      <Button
        id="acao-transferir"
        variant="outline-primary"
        onClick={() => setHandoffOpen(true)}
        className="max-lg:w-full"
      >
        <ArrowRightLeft aria-hidden="true" />
        {isMine ? "Transferir" : "Transferir para a equipe"}
      </Button>
    ) : conversation.mode === "queue" ? (
      <Button onClick={assume} loading={takeOver.isPending} className="max-lg:w-full">
        Assumir conversa
      </Button>
    ) : null;

  return (
    <section
      aria-labelledby="conversa-titulo"
      className={cn(
        // No celular a conversa vai de ponta a ponta: sem cartão recuado, mais espaço para as mensagens.
        "relative flex min-w-0 flex-col overflow-hidden border-y bg-card max-md:-mx-4 md:rounded-xl md:border lg:flex-1",
        threadHeight,
      )}
    >
      {/* No desktop, cabeçalho e ação principal dividem a mesma faixa ("Detalhes" fica ao lado da ação).
          No celular o invólucro some (`contents`) e a ação desce para o fim da coluna, perto do polegar. */}
      <div className="contents lg:flex lg:min-h-16 lg:items-center lg:border-b">
        <header className="flex items-center justify-between gap-3 border-b px-2 py-2.5 lg:min-w-0 lg:flex-1 lg:border-b-0 lg:px-4 lg:py-3">
          <div className="flex min-w-0 items-center gap-2 lg:gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={closeDetail}
              aria-label="Voltar para a lista"
              className="lg:hidden"
            >
              <ArrowLeft />
            </Button>
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary-soft-foreground"
            >
              {initials(conversation.contactName)}
            </span>
            <div className="min-w-0">
              <h2
                id="conversa-titulo"
                ref={titleRef}
                tabIndex={-1}
                className="truncate font-semibold focus:outline-none"
              >
                {conversation.contactName}
              </h2>
              <p className="text-sm text-muted-foreground">{channelLabels[conversation.channel]}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleDetails}
              aria-expanded={detailsOpen}
              aria-controls="detalhes"
              className="max-sm:size-11 max-sm:px-0 2xl:hidden"
            >
              <Info aria-hidden="true" />
              <span className="max-sm:sr-only">Detalhes</span>
            </Button>
            {isMine && (
              <Button
                // Secundária e neutra: cobalto é do assessor e da ação principal (Transferir).
                variant="outline"
                size="sm"
                onClick={giveBack}
                disabled={returnIn !== null}
                loading={returnToBot.isPending}
                aria-label="Devolver ao assessor"
                className="max-sm:h-11 lg:h-10 lg:px-4"
              >
                <Undo2 aria-hidden="true" />
                {/* No celular, "Devolver" curto e com nome: um ícone sozinho era ambíguo. */}
                <span aria-hidden="true" className="sm:hidden">
                  Devolver
                </span>
                <span aria-hidden="true" className="max-sm:hidden">
                  Devolver ao assessor
                </span>
              </Button>
            )}
          </div>
        </header>

        {primary && (
          <div className="order-last border-t p-3 lg:order-none lg:shrink-0 lg:border-0 lg:py-0 lg:pr-4 lg:pl-0">
            {primary}
          </div>
        )}
      </div>

      {returnIn !== null ? (
        <div className="flex items-center justify-between gap-3 bg-accent px-4 py-1.5 text-sm text-accent-foreground">
          <p>
            <span aria-hidden="true">Devolvendo ao assessor em {returnIn} s</span>
            <span role="status" className="sr-only">
              A conversa volta ao assessor em {UNDO_SECONDS} segundos. Use Desfazer para continuar atendendo.
            </span>
          </p>
          <Button ref={undoRef} size="sm" variant="outline" onClick={cancelGiveBack} className="max-sm:h-11">
            Desfazer
          </Button>
        </div>
      ) : (
        <p className={cn("px-4 py-2.5 text-sm", banner.className)}>{bannerText}</p>
      )}

      {/* `relative`: os textos sr-only dos balões (position: absolute) ficam presos a esta área e são
          cortados pela rolagem dela. Sem isso, eles se posicionam pela página e a esticam para baixo. */}
      <div
        ref={logRef}
        role="log"
        aria-label="Mensagens"
        aria-live="polite"
        className="relative flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-muted/40 px-4 py-5"
      >
        {conversation.messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>

      {isMine ? (
        <Composer conversationId={conversation.id} />
      ) : (
        // No celular o botão de ação logo abaixo já diz o que fazer; a frase fica para o desktop.
        <p className={cn("border-t px-4 py-3.5 text-sm text-muted-foreground", primary && "max-lg:sr-only")}>
          {conversation.mode === "queue"
            ? "Assuma a conversa para responder."
            : conversation.mode === "bot"
              ? "Para responder pessoalmente, transfira para a equipe."
              : "Somente quem está atendendo pode responder."}
        </p>
      )}
    </section>
  );
}

/** Abaixo do breakpoint `lg` a tela é mestre/detalhe. */
function isCompact() {
  return typeof window !== "undefined" && window.matchMedia?.("(max-width: 1023px)").matches;
}

/** "Na fila há 6 min · Cliente pediu uma pessoa. Assuma para responder. O assessor está pausado." */
function queueBanner(conversation: ConversationDetail) {
  const handoff = conversation.handoff;
  const waiting = handoff ? waitingText("Na fila", handoff.at) : "Na fila da empresa";
  const reason = handoff ? ` · ${handoffReasonLabels[handoff.reason]}` : "";
  return `${waiting}${reason}. Assuma para responder. O assessor está pausado.`;
}

function Composer({ conversationId }: { conversationId: string }) {
  const draft = useConversationsUi((s) => s.drafts[conversationId] ?? "");
  const setDraft = useConversationsUi((s) => s.setDraft);
  const clearDraft = useConversationsUi((s) => s.clearDraft);
  const send = useSendMessage(conversationId);

  const submit = () => {
    const text = draft.trim();
    if (!text || send.isPending) return;
    send.mutate(text, { onSuccess: () => clearDraft(conversationId) });
  };

  return (
    <form
      className="flex items-end gap-2 border-t p-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <label htmlFor="resposta" className="sr-only">
        Sua resposta
      </label>
      <Textarea
        id="resposta"
        rows={2}
        value={draft}
        onChange={(e) => setDraft(conversationId, e.target.value)}
        onKeyDown={(e) => {
          // Enter envia; Shift + Enter quebra linha. Ignora o Enter que confirma acentuação/IME.
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        aria-describedby="resposta-dica"
        placeholder="Escreva sua resposta"
        className="min-h-11 resize-none"
      />
      <Button type="submit" size="icon" aria-label="Enviar resposta" disabled={!draft.trim()} loading={send.isPending}>
        <Send />
      </Button>
      <p id="resposta-dica" className="sr-only">
        Enter envia. Shift + Enter quebra a linha.
      </p>
    </form>
  );
}

function Details({ conversation }: { conversation: ConversationDetail }) {
  const open = useConversationsUi((s) => s.detailsOpen);
  const owner =
    conversation.mode === "bot"
      ? "Assessor"
      : conversation.mode === "queue"
        ? "Fila da empresa"
        : conversation.assignee?.name;

  return (
    <aside
      id="detalhes"
      aria-labelledby="detalhes-titulo"
      className={cn("flex h-fit shrink-0 flex-col gap-4 rounded-lg border bg-card p-4", !open && "max-2xl:hidden")}
    >
      <h2 id="detalhes-titulo" className="text-sm font-semibold">
        Detalhes
      </h2>
      <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 2xl:grid-cols-1">
        <Item label="Contato">{conversation.contactHandle}</Item>
        <Item label="Situação">
          <Badge variant={modeBadge[conversation.mode]}>{modeLabels[conversation.mode]}</Badge>
        </Item>
        <Item label="Responsável">{owner ?? "Sem responsável"}</Item>
        <Item label="Último transbordo">
          {conversation.handoff ? (
            <span className="flex flex-col gap-0.5">
              <span>
                {conversation.handoff.origin === "auto"
                  ? "Automático"
                  : `Manual, por ${conversation.handoff.requestedBy}`}
              </span>
              <span className="text-muted-foreground">
                {handoffReasonLabels[conversation.handoff.reason]} · {formatTime(conversation.handoff.at)}
              </span>
              {conversation.handoff.note && (
                <span className="text-muted-foreground">“{conversation.handoff.note}”</span>
              )}
            </span>
          ) : (
            "Nenhum"
          )}
        </Item>
      </dl>
    </aside>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
