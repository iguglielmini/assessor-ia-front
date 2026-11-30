import { create } from "zustand";

import type { ConversationFilter } from "./types";

/**
 * Estado de tela da caixa de conversas (só do cliente).
 * As conversas em si ficam no cache do TanStack Query, nunca aqui.
 */
type ConversationsUiState = {
  filter: ConversationFilter;
  selectedId: string | null;
  handoffOpen: boolean;
  /** Rascunho da resposta por conversa, para não perder texto ao trocar de conversa. */
  drafts: Record<string, string>;

  setFilter: (filter: ConversationFilter) => void;
  select: (id: string | null) => void;
  setHandoffOpen: (open: boolean) => void;
  setDraft: (id: string, text: string) => void;
  clearDraft: (id: string) => void;
  reset: () => void;
};

const initial = { filter: "all" as ConversationFilter, selectedId: null, handoffOpen: false, drafts: {} };

export const useConversationsUi = create<ConversationsUiState>()((set) => ({
  ...initial,
  setFilter: (filter) => set({ filter }),
  select: (id) => set({ selectedId: id, handoffOpen: false }),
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
