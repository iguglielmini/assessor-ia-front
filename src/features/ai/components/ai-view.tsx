"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { useAiConfig } from "../hooks";
import { useAiUi, type AiTab } from "../store";
import { SetupTab } from "./setup-tab";
import { UsageTab } from "./usage-tab";

const tabs: { id: AiTab; label: string }[] = [
  { id: "usage", label: "Uso e custo" },
  { id: "setup", label: "Provedores e modelos" },
];

/** Duas abas: a do dia a dia (quanto está custando) e a de configuração (chaves e modelos). */
export function AiView() {
  const tab = useAiUi((s) => s.tab);
  const setTab = useAiUi((s) => s.setTab);
  const config = useAiConfig();

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label="Inteligência artificial" className="relative flex border-b">
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`ai-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`ai-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              const next = tab === "usage" ? "setup" : "usage";
              setTab(next);
              document.getElementById(`ai-tab-${next}`)?.focus();
            }}
            className={cn(
              "min-h-11 w-48 cursor-pointer text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
              tab === t.id ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
        <span
          aria-hidden="true"
          className={cn(
            "absolute -bottom-px left-0 h-0.5 w-48 rounded-full bg-primary transition-transform duration-200 ease-out motion-reduce:transition-none",
            tab === "setup" && "translate-x-full",
          )}
        />
      </div>

      <div
        id={`ai-panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`ai-tab-${tab}`}
        className="duration-200 animate-in fade-in"
        key={tab}
      >
        {tab === "usage" ? (
          <UsageTab />
        ) : config.isPending ? (
          <Skeleton className="h-96 rounded-xl" aria-busy="true" />
        ) : config.isError || !config.data ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 text-sm">
            Não foi possível carregar a configuração de IA.
            <Button variant="outline" size="sm" onClick={() => config.refetch()}>
              Tentar de novo
            </Button>
          </div>
        ) : (
          <div className="animate-reveal">
            <SetupTab config={config.data} />
          </div>
        )}
      </div>
    </div>
  );
}
