import { create } from "zustand";

/** Estado visual global, que não vem do servidor e não precisa sobreviver a um recarregamento. */
type UiState = {
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
};

export const useUiStore = create<UiState>()((set) => ({
  mobileNavOpen: false,
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
}));
