"use client";

import { Lock, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Can } from "@/features/auth/components/can";
import { Skeleton } from "@/components/ui/skeleton";
import { Tile } from "@/components/ui/tile";
import { cn } from "@/lib/utils";

import { useBases } from "../hooks";
import { useKnowledgeUi } from "../store";

export function BaseTabs() {
  const { data: bases, isPending } = useBases();
  const current = useKnowledgeUi((s) => s.baseId);
  const setBase = useKnowledgeUi((s) => s.setBase);
  const openNewBase = useKnowledgeUi((s) => s.openNewBase);

  if (isPending) return <Skeleton className="h-10 w-full max-w-xl rounded-md" />;

  const total = bases?.reduce((n, b) => n + b.documentCount, 0) ?? 0;
  const tabs = [{ id: "all", name: "Todas", documentCount: total, internal: false }, ...(bases ?? [])];

  return (
    // Uma linha: no celular rola na horizontal em vez de empilhar as bases.
    <div
      role="group"
      aria-label="Bases de conhecimento"
      className="flex w-fit max-w-full animate-reveal gap-1 overflow-x-auto rounded-md bg-muted p-1 [scrollbar-width:none] max-sm:[mask-image:linear-gradient(to_right,black_85%,transparent)] sm:flex-wrap"
    >
      {tabs.map((tab) => {
        const active = tab.id === current;
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={active}
            onClick={() => setBase(tab.id)}
            className={cn(
              "flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[5px] px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:min-h-9",
              active
                ? "bg-card font-semibold text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.id !== "all" && <Tile seed={tab.name} size={16} />}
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
          className="min-h-11 shrink-0 rounded-[5px] border border-dashed border-input sm:min-h-9"
          onClick={openNewBase}
        >
          <Plus aria-hidden="true" />
          Nova base
        </Button>
      </Can>
    </div>
  );
}
