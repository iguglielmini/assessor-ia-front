"use client";

import { CircleCheck, CloudUpload } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { errorMessage } from "@/lib/api/errors";
import { formatRelative } from "@/lib/format";

import { publishStateBadge, publishStateLabels } from "../constants";
import { usePublish } from "../hooks";
import { useAgentsUi } from "../store";
import type { AgentsConfig } from "../types";

/** Estado da publicação. Recepção e assistentes vão ao ar juntos, numa versão do conjunto (o número fica só por trás). */
export function PublishBar({ config }: { config: AgentsConfig }) {
  const open = useAgentsUi((s) => s.publishOpen);
  const setOpen = useAgentsUi((s) => s.setPublishOpen);
  const publish = usePublish();

  const pending = [
    // A recepção e as regras de conduta são salvas juntas (o mesmo bloco).
    ...(config.router.state !== "published" ? [{ name: "Regras e recepção", state: config.router.state }] : []),
    ...config.specialists.filter((s) => s.state !== "published").map((s) => ({ name: s.name, state: s.state })),
  ];

  return (
    <>
      <div
        role="status"
        className={
          pending.length
            ? "flex flex-wrap items-center gap-3 rounded-xl border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-warning"
            : "flex flex-wrap items-center gap-3 rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground"
        }
      >
        {pending.length ? (
          <span className="flex-1">
            <strong className="font-semibold">Ainda não está no ar: {listNames(pending.map((p) => p.name))}.</strong> Os
            clientes continuam sendo atendidos como antes até você colocar as mudanças no ar.
          </span>
        ) : (
          <span className="flex flex-1 items-center gap-2">
            <CircleCheck aria-hidden="true" className="size-4 text-success" />
            Tudo no ar
            {config.publishedAt && ` (atualizado ${formatRelative(config.publishedAt)} por ${config.publishedBy})`}.
          </span>
        )}
        <Button onClick={() => setOpen(true)} disabled={!pending.length}>
          <CloudUpload aria-hidden="true" />
          Colocar no ar
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Colocar as mudanças no ar?</DialogTitle>
            <DialogDescription>
              Os clientes passam a ser atendidos com estas mudanças assim que você confirmar.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col divide-y rounded-lg border">
            {pending.map((p) => (
              <li key={p.name} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                {p.name}
                <Badge variant={publishStateBadge[p.state]}>{publishStateLabels[p.state]}</Badge>
              </li>
            ))}
          </ul>
          {publish.error && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {errorMessage(publish.error)}
            </p>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button
              loading={publish.isPending}
              onClick={() =>
                publish.mutate(undefined, {
                  onSuccess: () => setOpen(false),
                })
              }
            >
              {publish.isPending ? "Colocando no ar…" : "Colocar no ar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** “A”, “A” e “B”, “A”, “B” e “C”: com aspas, nomes como “Trocas e devoluções” não se confundem. */
function listNames(names: string[]) {
  return new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(names.map((n) => `“${n}”`));
}
