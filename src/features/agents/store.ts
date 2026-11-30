import { create } from "zustand";

import type { TestReply, TestVersion } from "./types";

/**
 * Bloco aberto no painel. "router", "fallback" e "team" editam partes da mesma configuração da
 * recepção (o roteador): tom de voz, o que fazer quando não entender e quando passar para a equipe.
 */
export type Selection =
  | { kind: "router" }
  | { kind: "fallback" }
  | { kind: "team" }
  | { kind: "agent"; id: string }
  | { kind: "new" };

export type PanelTab = "config" | "test";

export type NewSimMessage =
  { role: "customer"; text: string } | { role: "assistant"; reply: TestReply };
export type SimMessage = NewSimMessage & { id: number };

/** O que estava pedido quando havia alterações não salvas: abrir outro bloco ou fechar o painel. */
export type PendingAction =
  { type: "select"; selection: Selection } | { type: "close" };

/** Estado de tela dos agentes. A configuração fica no cache do TanStack Query. */
type AgentsUiState = {
  /** Bloco aberto no painel. null: nenhum (o painel pode estar aberto só para testar). */
  selection: Selection | null;
  /** O painel lateral só aparece quando a pessoa clica num bloco ou em Testar. */
  panelOpen: boolean;
  /** O editor aberto tem alterações não salvas. */
  dirty: boolean;
  /** Ação pedida enquanto havia alterações não salvas (abre a confirmação). */
  pending: PendingAction | null;
  publishOpen: boolean;
  panelTab: PanelTab;

  simVersion: TestVersion;
  simMessages: SimMessage[];

  requestSelect: (selection: Selection) => void;
  requestClose: () => void;
  openTest: () => void;
  confirmDiscard: () => void;
  cancelDiscard: () => void;
  setDirty: (dirty: boolean) => void;
  select: (selection: Selection) => void;
  setPublishOpen: (open: boolean) => void;
  setPanelTab: (tab: PanelTab) => void;

  setSimVersion: (version: TestVersion) => void;
  addSimMessage: (message: NewSimMessage) => void;
  resetSim: () => void;
  reset: () => void;
};

let nextId = 1;

const initial = {
  selection: null as Selection | null,
  panelOpen: false,
  dirty: false,
  pending: null as PendingAction | null,
  publishOpen: false,
  panelTab: "config" as PanelTab,
  simVersion: "draft" as TestVersion,
  simMessages: [] as SimMessage[],
};

export const useAgentsUi = create<AgentsUiState>()((set, get) => ({
  ...initial,
  // Clicar num bloco abre o painel na configuração dele, mesmo se estava no teste.
  requestSelect: (selection) => {
    if (get().dirty) set({ pending: { type: "select", selection } });
    else set({ selection, panelOpen: true, panelTab: "config" });
  },
  requestClose: () => {
    if (get().dirty) set({ pending: { type: "close" } });
    else set({ panelOpen: false, selection: null });
  },
  // Testar não troca o bloco aberto: o teste passa pelo fluxo inteiro.
  openTest: () => set({ panelOpen: true, panelTab: "test" }),
  confirmDiscard: () => {
    const next = get().pending;
    if (!next) return;
    if (next.type === "close")
      set({ pending: null, dirty: false, panelOpen: false, selection: null });
    else
      set({
        pending: null,
        dirty: false,
        selection: next.selection,
        panelOpen: true,
        panelTab: "config",
      });
  },
  cancelDiscard: () => set({ pending: null }),
  setDirty: (dirty) => set({ dirty }),
  select: (selection) => set({ selection, dirty: false, panelOpen: true }),
  setPublishOpen: (open) => set({ publishOpen: open }),
  setPanelTab: (tab) => set({ panelTab: tab }),

  // Trocar entre rascunho e publicado começa uma conversa nova, para não misturar as duas.
  setSimVersion: (version) => set({ simVersion: version, simMessages: [] }),
  addSimMessage: (message) =>
    set((s) => ({
      simMessages: [...s.simMessages, { ...message, id: nextId++ }],
    })),
  resetSim: () => set({ simMessages: [] }),
  reset: () => set(initial),
}));
