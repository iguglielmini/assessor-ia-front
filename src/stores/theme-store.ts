import { create } from "zustand";

import { applyTheme, saveTheme, type Theme } from "@/lib/theme";

/**
 * Tema escolhido (claro, escuro ou sistema). A fonte da verdade é o localStorage; este store só
 * deixa os componentes reagirem à troca. Começa em "system" para o HTML do servidor e o da primeira
 * renderização no navegador serem iguais; o `ThemeSync` lê a escolha salva logo depois.
 */
type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export const useThemeStore = create<ThemeState>()((set) => ({
  theme: "system",
  setTheme: (theme) => {
    saveTheme(theme);
    applyTheme(theme);
    set({ theme });
  },
}));
