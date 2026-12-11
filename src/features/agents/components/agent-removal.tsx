"use client";

import { Trash2, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { routes } from "@/config/routes";
import { errorMessage } from "@/lib/api/errors";

import { useKeepSpecialist, useRemoveSpecialist } from "../hooks";
import type { Specialist } from "../types";

/**
 * Excluir um assistente. O que nunca foi ao ar some na hora. O que está no ar só sai na próxima
 * publicação, junto com as outras mudanças, e até lá dá para desfazer.
 */
export function RemoveAgentButton({ agent }: { agent: Specialist }) {
  const [open, setOpen] = useState(false);
  const remove = useRemoveSpecialist();
  const navigate = useRouter();
  const live = agent.state !== "new";

  function close(next: boolean) {
    setOpen(next);
    if (!next) remove.reset();
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        Excluir assistente
      </Button>
      <Dialog open={open} onOpenChange={close}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir “{agent.name}”?</DialogTitle>
            <DialogDescription>
              {live
                ? "Ele continua atendendo os clientes até você colocar as mudanças no ar. Até lá, dá para desfazer."
                : "Ele ainda não foi ao ar, então é apagado agora e não dá para desfazer."}
            </DialogDescription>
          </DialogHeader>
          {remove.error && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {errorMessage(remove.error)}
            </p>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => close(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              loading={remove.isPending}
              onClick={() =>
                remove.mutate(agent, {
                  onSuccess: (config) => {
                    setOpen(false);
                    // Apagado de vez: a tela dele não existe mais.
                    if (!config.specialists.some((s) => s.id === agent.id)) navigate.push(routes.agents);
                  },
                })
              }
            >
              {remove.isPending ? "Excluindo…" : "Excluir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Aviso na tela de um assistente que vai sair, com o botão para desfazer. */
export function RemovalNotice({ agent }: { agent: Specialist }) {
  const keep = useKeepSpecialist();
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
    >
      <span className="min-w-0 flex-1">
        <strong className="font-semibold">Este assistente vai sair do atendimento</strong> quando você colocar as
        mudanças no ar. Até lá, ele continua respondendo os clientes e não pode ser editado.
      </span>
      <Button variant="outline" size="sm" loading={keep.isPending} onClick={() => keep.mutate(agent)}>
        <Undo2 aria-hidden="true" />
        Manter assistente
      </Button>
      {keep.error && (
        <p role="alert" className="w-full">
          {errorMessage(keep.error)}
        </p>
      )}
    </div>
  );
}
