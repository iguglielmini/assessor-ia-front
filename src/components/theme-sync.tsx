"use client";

import { useEffect, useLayoutEffect } from "react";

import { applyTheme, DARK_QUERY, parseTheme, readTheme, THEME_KEY } from "@/lib/theme";
import { useThemeStore } from "@/stores/theme-store";

/**
 * Mantém a classe `dark` do `<html>` de acordo com a escolha. Não desenha nada.
 * - lê a escolha salva ao abrir (o script do `<head>` já aplicou antes da pintura);
 * - reaplica a cada troca, inclusive no remount do Strict Mode, que limpa as classes do `<html>`;
 * - em "Sistema", acompanha quando o sistema operacional muda de tema;
 * - acompanha a troca feita em outra aba.
 */
export function ThemeSync() {
  const theme = useThemeStore((s) => s.theme);

  useLayoutEffect(() => {
    useThemeStore.setState({ theme: readTheme() });
  }, []);

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== "system" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia(DARK_QUERY);
    const follow = () => applyTheme("system");
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [theme]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === THEME_KEY) useThemeStore.setState({ theme: parseTheme(event.newValue) });
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
