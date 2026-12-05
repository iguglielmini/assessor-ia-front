import "@test/mock-api";
import { act, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "@jest/globals";

import AppLayout from "@/app/(app)/layout";
import RootLayout from "@/app/layout";
import { ThemeSync } from "@/components/theme-sync";
import { applyTheme, parseTheme, readTheme, saveTheme, THEME_KEY, themeScript } from "@/lib/theme";
import { useThemeStore } from "@/stores/theme-store";
import { navigation } from "@test/navigation";
import { renderApp } from "@test/render";

/** matchMedia que dá para trocar no meio do teste, como o sistema operacional mudando de tema. */
function fakeSystemTheme(dark: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    get matches() {
      return dark;
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  const original = window.matchMedia;
  window.matchMedia = (() => media) as unknown as typeof window.matchMedia;
  return {
    set(next: boolean) {
      dark = next;
      listeners.forEach((fn) => fn());
    },
    listeners,
    restore: () => (window.matchMedia = original),
  };
}

const html = () => document.documentElement;

beforeEach(() => {
  localStorage.clear();
  html().classList.remove("dark");
  useThemeStore.setState({ theme: "system" });
});

let system: ReturnType<typeof fakeSystemTheme> | undefined;
afterEach(() => {
  system?.restore();
  system = undefined;
});

describe("tema", () => {
  it("valor salvo inválido ou ausente vale Sistema", () => {
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("roxo")).toBe("system");
    expect(parseTheme(null)).toBe("system");
    expect(readTheme()).toBe("system");
    saveTheme("light");
    expect(readTheme()).toBe("light");
  });

  it("sem localStorage, vale Sistema e a escolha fica só na aba", () => {
    const getItem = Storage.prototype.getItem;
    const setItem = Storage.prototype.setItem;
    Storage.prototype.getItem = () => {
      throw new Error("bloqueado");
    };
    Storage.prototype.setItem = () => {
      throw new Error("bloqueado");
    };
    try {
      expect(readTheme()).toBe("system");
      expect(() => saveTheme("dark")).not.toThrow();
    } finally {
      Storage.prototype.getItem = getItem;
      Storage.prototype.setItem = setItem;
    }
  });

  it("o script do <head> chega ao mesmo resultado que o app", () => {
    system = fakeSystemTheme(true);
    const cases: [string | null, boolean][] = [
      [null, true],
      ["system", true],
      ["dark", true],
      ["light", false],
      ["roxo", true],
    ];
    for (const [saved, dark] of cases) {
      localStorage.clear();
      if (saved) localStorage.setItem(THEME_KEY, saved);
      html().classList.remove("dark");
      new Function(themeScript)();
      expect(html().classList.contains("dark")).toBe(dark);
      applyTheme(readTheme());
      expect(html().classList.contains("dark")).toBe(dark);
    }
  });

  it("o layout raiz põe o script do tema no <head>", () => {
    const markup = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>oi</p>
      </RootLayout>,
    );
    expect(markup).toMatch(/<head><script>\(function\(\)\{try\{var t=localStorage\.getItem\("assessoria\.theme"\)/);
  });

  it("lê a escolha salva ao abrir e acompanha o sistema só em Sistema", () => {
    system = fakeSystemTheme(false);
    localStorage.setItem(THEME_KEY, "dark");
    const { unmount } = render(<ThemeSync />);
    expect(useThemeStore.getState().theme).toBe("dark");
    expect(html()).toHaveClass("dark");
    expect(system.listeners.size).toBe(0);

    act(() => useThemeStore.getState().setTheme("system"));
    expect(localStorage.getItem(THEME_KEY)).toBe("system");
    expect(html()).not.toHaveClass("dark");
    act(() => system?.set(true));
    expect(html()).toHaveClass("dark");
    act(() => system?.set(false));
    expect(html()).not.toHaveClass("dark");

    unmount();
    expect(system.listeners.size).toBe(0);
  });

  it("acompanha a troca feita em outra aba", () => {
    render(<ThemeSync />);
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "outra.chave", newValue: "dark" }));
    });
    expect(useThemeStore.getState().theme).toBe("system");
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: THEME_KEY, newValue: "dark" }));
    });
    expect(useThemeStore.getState().theme).toBe("dark");
    expect(html()).toHaveClass("dark");
  });

  it("troca o tema pelo menu do usuário", async () => {
    navigation.setPath("/conversas");
    const { user } = await renderApp(
      <AppLayout params={Promise.resolve({})}>
        <ThemeSync />
        <p>conteúdo</p>
      </AppLayout>,
      { as: "carlos" },
    );
    await user.click(await screen.findByRole("button", { name: /Carlos Nunes/ }));
    expect(await screen.findByRole("menuitemradio", { name: "Sistema" })).toBeChecked();

    await user.click(screen.getByRole("menuitemradio", { name: "Escuro" }));
    expect(html()).toHaveClass("dark");
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");

    await user.click(screen.getByRole("button", { name: /Carlos Nunes/ }));
    expect(await screen.findByRole("menuitemradio", { name: "Escuro" })).toBeChecked();
    await user.click(screen.getByRole("menuitemradio", { name: "Claro" }));
    await waitFor(() => expect(html()).not.toHaveClass("dark"));
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
  });
});
