"use client";

import { Menu, X } from "lucide-react";

import { Button } from "@/components/ui/button";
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
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col gap-5 overflow-y-auto px-3.5 py-5 transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          sidebarClassName,
        )}
      >
        <div className="flex items-center justify-between lg:hidden">
          <span className="sr-only">Menu</span>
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

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-card px-4 py-2 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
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
