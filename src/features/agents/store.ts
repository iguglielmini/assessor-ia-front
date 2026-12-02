import { create } from "zustand";

import type { TestReply, TestVersion } from "./types";

/**
 * Bloco clicado no fluxograma. Abre um resumo (modal); editar leva para uma tela própria.
 * "rules" são as regras de conduta; "router", "fallback" e "team" são partes da recepção.
 */
export type Selection =
  { kind: "rules" } | { kind: "router" } | { kind: "fallback" } | { kind: "team" } | { kind: "agent"; id: string };

export type NewSimMessage = { role: "customer"; text: string } | { role: "assistant"; reply: TestReply };
export type SimMessage = NewSimMessage & { id: number };

/** Estado de tela dos agentes. A configuração fica no cache do TanStack Query. */
type AgentsUiState = {
  /** Bloco com o resumo aberto. null: nenhum. */
  summary: Selection | null;
  /** Painel de teste ao lado do fluxograma. */
  testOpen: boolean;
  publishOpen: boolean;

  simVersion: TestVersion;
  simMessages: SimMessage[];

  openSummary: (selection: Selection) => void;
  closeSummary: () => void;
  openTest: () => void;
  closeTest: () => void;
  setPublishOpen: (open: boolean) => void;

  setSimVersion: (version: TestVersion) => void;
  addSimMessage: (message: NewSimMessage) => void;
  resetSim: () => void;
  reset: () => void;
};

let nextId = 1;

const initial = {
  summary: null as Selection | null,
  testOpen: false,
  publishOpen: false,
  simVersion: "draft" as TestVersion,
  simMessages: [] as SimMessage[],
};

export const useAgentsUi = create<AgentsUiState>()((set) => ({
  ...initial,
  openSummary: (selection) => set({ summary: selection }),
  closeSummary: () => set({ summary: null }),
  // Testar a partir do resumo fecha o resumo: o teste passa pelo fluxo inteiro.
  openTest: () => set({ testOpen: true, summary: null }),
  closeTest: () => set({ testOpen: false }),
  setPublishOpen: (open) => set({ publishOpen: open }),

  // Trocar entre rascunho e publicado começa uma conversa nova, para não misturar as duas.
  setSimVersion: (version) => set({ simVersion: version, simMessages: [] }),
  addSimMessage: (message) => set((s) => ({ simMessages: [...s.simMessages, { ...message, id: nextId++ }] })),
  resetSim: () => set({ simMessages: [] }),
  reset: () => set(initial),
}));
