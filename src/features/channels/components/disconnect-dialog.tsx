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

import { useDisconnect } from "../hooks";

/** Confirma antes de desconectar: os clientes daquele canal param de ser atendidos na hora. */
export function DisconnectDialog({
  channel,
  name,
  open,
  onOpenChange,
}: {
  channel: "telegram" | "whatsapp";
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const disconnect = useDisconnect();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Desconectar o {name}?</DialogTitle>
          <DialogDescription>
            As mensagens que chegarem por esse canal deixam de ser respondidas a partir de agora. As conversas antigas
            continuam em Conversas. Para voltar, é preciso conectar de novo.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            disabled={disconnect.isPending}
            onClick={() =>
              disconnect.mutate(channel, {
                onSuccess: () => onOpenChange(false),
              })
            }
          >
            {disconnect.isPending ? "Desconectando…" : "Desconectar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
