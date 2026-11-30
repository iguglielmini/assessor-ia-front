import { create } from "zustand";

/** Janela aberta na tela de equipe. A pessoa é guardada pelo id; os dados vêm do cache. */
export type TeamDialog =
  | { type: "create" }
  | { type: "role"; memberId: string }
  | { type: "password"; memberId: string }
  | { type: "access"; memberId: string };

type TeamUiState = {
  search: string;
  dialog: TeamDialog | null;
  setSearch: (search: string) => void;
  open: (dialog: TeamDialog) => void;
  close: () => void;
  reset: () => void;
};

const initial = { search: "", dialog: null as TeamDialog | null };

export const useTeamUi = create<TeamUiState>()((set) => ({
  ...initial,
  setSearch: (search) => set({ search }),
  open: (dialog) => set({ dialog }),
  close: () => set({ dialog: null }),
  reset: () => set(initial),
}));
