"use client";

import { useEffect } from "react";

export const UNSAVED_MESSAGE = "Você tem alterações que não foram salvas. Sair e perder essas alterações?";

/**
 * Protege um formulário com alterações não salvas: pede confirmação ao fechar ou recarregar a aba
 * (beforeunload) e ao clicar num link interno do painel. O botão "voltar" do navegador não tem como
 * ser interceptado no App Router; esse caso fica sem aviso.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    // Captura antes do onClick do <Link>: se a pessoa desistir, o Next nem chega a navegar.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname) return;
      if (!window.confirm(UNSAVED_MESSAGE)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}
