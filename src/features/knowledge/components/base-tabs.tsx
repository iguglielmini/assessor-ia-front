"use client";

import { Lock, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Can } from "@/features/auth/components/can";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { useBases } from "../hooks";
import { useKnowledgeUi } from "../store";

export function BaseTabs() {
  const { data: bases, isPending } = useBases();
  const current = useKnowledgeUi((s) => s.baseId);
  const setBase = useKnowledgeUi((s) => s.setBase);
  const openNewBase = useKnowledgeUi((s) => s.openNewBase);

  if (isPending) return <Skeleton className="h-10 w-full max-w-xl rounded-full" />;

  const total = bases?.reduce((n, b) => n + b.documentCount, 0) ?? 0;
  const tabs = [{ id: "all", name: "Todas", documentCount: total, internal: false }, ...(bases ?? [])];

  return (
    <div role="group" aria-label="Bases de conhecimento" className="flex animate-reveal flex-wrap gap-2">
      {tabs.map((tab) => {
        const active = tab.id === current;
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={active}
            onClick={() => setBase(tab.id)}
            className={cn(
              "flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
              active
                ? "border-primary bg-primary font-semibold text-primary-foreground"
                : "border-input bg-card text-foreground hover:bg-accent",
            )}
          >
            {tab.internal && <Lock aria-hidden="true" className="size-3.5" />}
            {tab.name}
            {tab.internal && <span className="sr-only">(base interna)</span>}
            <span className={cn("tabular-nums", active ? "opacity-85" : "text-muted-foreground")}>
              {tab.documentCount}
            </span>
          </button>
        );
      })}
      <Can permission="knowledge:manage">
        <Button
          variant="ghost"
          className="min-h-10 rounded-full border border-dashed border-input"
          onClick={openNewBase}
        >
          <Plus aria-hidden="true" />
          Nova base
        </Button>
      </Can>
    </div>
  );
}
