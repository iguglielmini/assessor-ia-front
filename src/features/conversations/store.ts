import { create } from "zustand";

import type { ConversationFilter } from "./types";

/**
 * Estado de tela da caixa de conversas (só do cliente).
 * As conversas em si ficam no cache do TanStack Query, nunca aqui.
 */
type ConversationsUiState = {
  filter: ConversationFilter;
  selectedId: string | null;
  /** No celular a lista e a conversa ocupam a tela inteira, uma de cada vez: true = conversa aberta. */
  detailOpen: boolean;
  /** Painel de detalhes do contato: fica recolhido abaixo de 2xl para a conversa ter a altura toda. */
  detailsOpen: boolean;
  handoffOpen: boolean;
  /** Rascunho da resposta por conversa, para não perder texto ao trocar de conversa. */
  drafts: Record<string, string>;

  setFilter: (filter: ConversationFilter) => void;
  select: (id: string | null) => void;
  /** Escolha da pessoa (toque ou clique): seleciona e, no celular, abre a conversa em tela cheia. */
  open: (id: string) => void;
  closeDetail: () => void;
  toggleDetails: () => void;
  setHandoffOpen: (open: boolean) => void;
  setDraft: (id: string, text: string) => void;
  clearDraft: (id: string) => void;
  reset: () => void;
};

const initial = {
  filter: "all" as ConversationFilter,
  selectedId: null,
  detailOpen: false,
  detailsOpen: false,
  handoffOpen: false,
  drafts: {},
};

export const useConversationsUi = create<ConversationsUiState>()((set) => ({
  ...initial,
  setFilter: (filter) => set({ filter }),
  select: (id) => set({ selectedId: id, handoffOpen: false }),
  open: (id) => set({ selectedId: id, detailOpen: true, handoffOpen: false }),
  closeDetail: () => set({ detailOpen: false, handoffOpen: false }),
  toggleDetails: () => set((s) => ({ detailsOpen: !s.detailsOpen })),
  setHandoffOpen: (open) => set({ handoffOpen: open }),
  setDraft: (id, text) => set((s) => ({ drafts: { ...s.drafts, [id]: text } })),
  clearDraft: (id) =>
    set((s) => {
      const drafts = { ...s.drafts };
      delete drafts[id];
      return { drafts };
    }),
  reset: () => set(initial),
}));

/** A apresentação de quem assume. Vai para o campo de mensagem como rascunho, nunca direto ao cliente. */
export function takeOverGreeting(name: string) {
  const firstName = name.trim().split(/\s+/)[0] || "alguém da equipe";
  return `Oi! Aqui é ${firstName}, da equipe de atendimento. A partir de agora eu sigo com você por aqui.`;
}

/** Põe a apresentação no campo, sem apagar o que a pessoa já tinha começado a escrever. */
export function suggestGreeting(conversationId: string, name: string) {
  const { drafts, setDraft } = useConversationsUi.getState();
  if (!drafts[conversationId]?.trim()) setDraft(conversationId, takeOverGreeting(name));
}
