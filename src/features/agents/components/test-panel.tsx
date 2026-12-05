"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

import { simulatorSuggestions } from "../constants";
import { useAgentsUi } from "../store";
import type { AgentsConfig } from "../types";
import { Simulator } from "./simulator";

/** Painel de teste ao lado do fluxograma. O caminho de cada mensagem acende no fluxograma. */
export function TestPanel({ config }: { config: AgentsConfig }) {
  const close = useAgentsUi((s) => s.closeTest);
  const ref = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Ao abrir, o foco vai para o título (teclado e leitor de tela chegam direto nele).
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    const el = ref.current;
    // Em telas estreitas o painel fica abaixo do fluxograma: rola até ele.
    if (!el || window.matchMedia("(min-width: 80rem)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  // Em tela larga o painel tem a altura da janela e acompanha a rolagem: só a conversa rola dentro
  // dele, e a caixa de digitar fica sempre à vista. Sem isso, a coluna cresce a cada mensagem.
  return (
    <section
      ref={ref}
      aria-labelledby="test-title"
      onKeyDown={(e) => {
        if (e.key === "Escape" && ref.current?.contains(e.target as Node)) close();
      }}
      className="flex scroll-mt-4 flex-col gap-3 rounded-xl border bg-card p-4 duration-200 xl:sticky xl:top-6 xl:h-[calc(100dvh-3rem)] xl:self-start animate-in fade-in slide-in-from-right-4 sm:p-5"
    >
      <header className="flex items-center gap-3">
        <h2
          id="test-title"
          ref={headingRef}
          tabIndex={-1}
          className="mr-auto rounded text-lg font-semibold focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Testar uma mensagem
        </h2>
        <Button variant="ghost" size="icon-sm" aria-label="Fechar teste" onClick={close}>
          <X />
        </Button>
      </header>
      <p className="text-xs text-muted-foreground">
        O teste passa pelas regras de conduta, pela recepção e pelos assistentes, como uma conversa de verdade.
      </p>
      <Simulator
        threshold={config.router.confidenceThreshold}
        hasPublished={config.publishedVersion > 0}
        suggestions={simulatorSuggestions(config.specialists)}
      />
    </section>
  );
}
