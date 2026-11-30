"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

import { useAgentsConfig } from "../hooks";
import { useAgentsUi } from "../store";
import { AgentPanel } from "./agent-panel";
import { FlowMap } from "./flow-map";
import { PublishBar } from "./publish-bar";

export function AgentsView() {
  const { data: config, isPending, isError, refetch } = useAgentsConfig();
  const panelOpen = useAgentsUi((s) => s.panelOpen);

  if (isPending) {
    return (
      <div
        className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]"
        aria-busy="true"
      >
        <Skeleton className="h-[520px] rounded-xl" />
      </div>
    );
  }

  if (isError || !config) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 text-sm"
      >
        Não foi possível carregar os agentes.
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PublishBar config={config} />

      {/* O fluxograma ocupa a largura toda. O painel só aparece quando a pessoa abre um bloco ou o teste. */}
      <div
        className={
          panelOpen
            ? "grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]"
            : "grid items-start gap-5"
        }
      >
        <FlowMap config={config} />
        {panelOpen && <AgentPanel config={config} />}
      </div>

      <DiscardDialog />
    </div>
  );
}

/** Confirma antes de trocar de item com alterações não salvas. */
function DiscardDialog() {
  const pending = useAgentsUi((s) => s.pending);
  const confirm = useAgentsUi((s) => s.confirmDiscard);
  const cancel = useAgentsUi((s) => s.cancelDiscard);

  return (
    <Dialog open={!!pending} onOpenChange={(open) => !open && cancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Descartar alterações?</DialogTitle>
          <DialogDescription>
            O que você mudou neste bloco ainda não foi salvo e vai se perder.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={cancel}>
            Continuar editando
          </Button>
          <Button variant="destructive" onClick={confirm}>
            Descartar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
