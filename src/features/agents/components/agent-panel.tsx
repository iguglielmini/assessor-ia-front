"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { publishStateBadge, publishStateLabels } from "../constants";
import { useAgentsUi, type PanelTab } from "../store";
import type { AgentsConfig } from "../types";
import { RouterEditor } from "./router-editor";
import { Simulator } from "./simulator";
import { SpecialistEditor } from "./specialist-editor";

const tabs: { id: PanelTab; label: string }[] = [
  { id: "config", label: "Configurar" },
  { id: "test", label: "Testar" },
];

/**
 * Painel ao lado do fluxograma. Só existe enquanto um bloco ou o teste está aberto.
 *
 * As duas abas ficam montadas e empilhadas na mesma célula do grid: o painel tem sempre a altura
 * da maior, então trocar de aba não faz a tela pular, e a troca é um fade curto. Ficar montado
 * também evita perder o que foi digitado no editor.
 */
export function AgentPanel({ config }: { config: AgentsConfig }) {
  const selection = useAgentsUi((s) => s.selection);
  const tab = useAgentsUi((s) => s.panelTab);
  const setTab = useAgentsUi((s) => s.setPanelTab);
  const requestClose = useAgentsUi((s) => s.requestClose);
  const ref = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Ao abrir, o foco vai para o título do painel (teclado e leitor de tela chegam direto nele).
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  // Em telas estreitas o painel fica abaixo do fluxograma: rola até ele quando abre ou muda.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(min-width: 80rem)").matches) return;
    const top = el.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      el.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [selection, tab]);

  const agent =
    selection?.kind === "agent"
      ? config.specialists.find((s) => s.id === selection.id)
      : undefined;
  const { title, state } = !selection
    ? { title: "Testar uma mensagem", state: undefined }
    : selection.kind === "router"
      ? { title: "Recepção", state: config.router.state }
      : selection.kind === "fallback"
        ? { title: "Não entendeu o assunto", state: undefined }
        : selection.kind === "team"
          ? { title: "Precisa de uma pessoa", state: undefined }
          : selection.kind === "new"
            ? { title: "Novo assistente", state: undefined }
            : { title: agent?.name ?? "Assistente", state: agent?.state };

  // Sem bloco aberto, o painel só tem o teste.
  const current: PanelTab = selection ? tab : "test";

  return (
    <section
      ref={ref}
      aria-labelledby="panel-title"
      onKeyDown={(e) => {
        // Ignora o Esc de menus e selects (ficam num portal, fora do painel no DOM).
        if (e.key === "Escape" && ref.current?.contains(e.target as Node))
          requestClose();
      }}
      className="flex scroll-mt-4 flex-col gap-4 rounded-xl border bg-card p-4 duration-200 animate-in fade-in slide-in-from-right-4 sm:p-5 xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto"
    >
      <header className="flex items-center gap-3">
        <h2
          id="panel-title"
          ref={headingRef}
          tabIndex={-1}
          className="mr-auto rounded text-lg font-semibold focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {title}
        </h2>
        {state && state !== "published" && (
          <Badge variant={publishStateBadge[state]}>
            {publishStateLabels[state]}
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Fechar painel"
          onClick={requestClose}
        >
          <X />
        </Button>
      </header>

      {selection && (
        <div
          role="tablist"
          aria-label="O que fazer com este bloco"
          className="relative flex border-b"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`panel-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={current === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={current === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                e.preventDefault();
                const next = current === "config" ? "test" : "config";
                setTab(next);
                document.getElementById(`panel-tab-${next}`)?.focus();
              }}
              className={cn(
                "min-h-10 w-28 cursor-pointer text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                current === t.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
          {/* Indicador que desliza entre as abas. Com movimento reduzido, troca sem animar. */}
          <span
            aria-hidden="true"
            className={cn(
              "absolute -bottom-px left-0 h-0.5 w-28 rounded-full bg-primary transition-transform duration-200 ease-out motion-reduce:transition-none",
              current === "test" && "translate-x-full",
            )}
          />
        </div>
      )}

      <div className="grid">
        <TabPanel id="config" active={current === "config"}>
          {/* key: trocar de bloco monta um editor novo, com os valores daquele bloco. */}
          {selection?.kind === "router" && (
            <RouterEditor
              key="reception"
              section="reception"
              router={config.router}
            />
          )}
          {selection?.kind === "fallback" && (
            <RouterEditor
              key="fallback"
              section="fallback"
              router={config.router}
            />
          )}
          {selection?.kind === "team" && (
            <RouterEditor key="team" section="team" router={config.router} />
          )}
          {selection?.kind === "new" && <SpecialistEditor key="new" />}
          {selection?.kind === "agent" && agent && (
            <SpecialistEditor key={agent.id} agent={agent} />
          )}
        </TabPanel>

        <TabPanel id="test" active={current === "test"}>
          <p className="mb-3 text-xs text-muted-foreground">
            O teste passa pela recepção e por todos os assistentes, como uma
            conversa de verdade.
          </p>
          <Simulator
            threshold={config.router.confidenceThreshold}
            hasPublished={config.publishedVersion > 0}
          />
        </TabPanel>
      </div>
    </section>
  );
}

/** Aba empilhada na mesma célula do grid. A inativa fica invisível e fora do teclado (inert). */
function TabPanel({
  id,
  active,
  children,
}: {
  id: PanelTab;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      id={`panel-${id}`}
      role="tabpanel"
      aria-labelledby={`panel-tab-${id}`}
      inert={!active}
      className={cn(
        "[grid-area:1/1] min-w-0",
        // Só a aba que entra anima: a que sai some na hora, para as duas não se sobreporem.
        active
          ? "visible translate-y-0 opacity-100 transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none"
          : "invisible translate-y-1 opacity-0",
      )}
    >
      {children}
    </div>
  );
}
