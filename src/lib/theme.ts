/**
 * Tema claro ou escuro. A escolha é desta pessoa neste navegador: fica no localStorage e não
 * passa pelo backend. "Sistema" segue o tema do sistema operacional (e acompanha quando ele muda).
 *
 * O tema escuro é a classe `dark` no `<html>`, que liga os tokens de `.dark` do globals.css.
 */

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_KEY = "assessoria.theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

export const themeLabels: Record<Theme, string> = {
  light: "Claro",
  dark: "Escuro",
  system: "Sistema",
};

/** Valor salvo inválido (ou nenhum) vale "Sistema". */
export function parseTheme(value: unknown): Theme {
  return THEMES.includes(value as Theme) ? (value as Theme) : "system";
}

export function readTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY));
  } catch {
    // localStorage bloqueado (modo privado restrito, política do navegador).
    return "system";
  }
}

export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Sem localStorage o tema vale só nesta aba.
  }
}

function systemPrefersDark(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches;
}

export function isDark(theme: Theme): boolean {
  return theme === "dark" || (theme === "system" && systemPrefersDark());
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", isDark(theme));
}

/**
 * Roda no `<head>` antes da primeira pintura, para a tela não piscar em claro antes de ficar
 * escura. Precisa dar o mesmo resultado que `readTheme` + `applyTheme`.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="dark"||(t!=="light"&&matchMedia(${JSON.stringify(DARK_QUERY)}).matches))document.documentElement.classList.add("dark")}catch(e){}})()`;
