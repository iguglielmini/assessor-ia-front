"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

import { Brand } from "./brand";

/**
 * Estrutura comum aos painéis da empresa e do admin:
 * menu lateral fixo no desktop e gaveta no celular.
 */
export function ShellFrame({
  sidebar,
  children,
  sidebarClassName,
}: {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  sidebarClassName: string;
}) {
  const open = useUiStore((s) => s.mobileNavOpen);
  const setOpen = useUiStore((s) => s.setMobileNavOpen);
  // Abaixo de lg o menu é uma gaveta: fechada, sai da ordem do Tab e do leitor de tela (`inert`);
  // aberta, vira um diálogo modal (o resto da página fica inerte), fecha com Esc e devolve o foco.
  const compact = useMediaQuery("(max-width: 1023px)");
  const drawerOpen = compact && open;
  const asideRef = useRef<HTMLElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    asideRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
    const opener = openerRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [drawerOpen, setOpen]);

  return (
    <div className="flex min-h-dvh">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-md bg-card px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>

      {/* Fundo escuro da gaveta no celular */}
      {open && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        id="menu-principal"
        ref={asideRef}
        inert={compact && !open}
        role={drawerOpen ? "dialog" : undefined}
        aria-modal={drawerOpen || undefined}
        aria-label={drawerOpen ? "Menu" : undefined}
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col gap-5 overflow-y-auto px-3.5 py-5 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          sidebarClassName,
        )}
      >
        <div className="flex items-center justify-between lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto text-current hover:bg-white/10 hover:text-white"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
          >
            <X />
          </Button>
        </div>
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col" inert={drawerOpen}>
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-card px-4 py-2 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            ref={openerRef}
            aria-label="Abrir menu"
            aria-expanded={open}
            aria-controls="menu-principal"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </Button>
          <Brand className="px-0 [&_span]:text-foreground" />
        </header>
        <main id="conteudo" className="flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
