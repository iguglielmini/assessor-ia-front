"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSession } from "@/features/auth/hooks";

import { handoffReasonLabels } from "../constants";
import { useAssignees, useHandoff } from "../hooks";
import { useConversationsUi } from "../store";
import { handoffInputSchema, manualHandoffReasonSchema, type HandoffInput } from "../types";

const defaults: HandoffInput = { reason: "no_answer", note: "", assignTo: "queue", notifyCustomer: true };

/** Transbordo manual: a pessoa escolhe o motivo e para onde a conversa vai. */
export function HandoffDialog({ conversationId }: { conversationId: string }) {
  const open = useConversationsUi((s) => s.handoffOpen);
  const setOpen = useConversationsUi((s) => s.setHandoffOpen);
  const { data: me } = useSession();
  const { data: assignees = [] } = useAssignees();
  const handoff = useHandoff(conversationId);

  const form = useForm<HandoffInput>({ resolver: zodResolver(handoffInputSchema), defaultValues: defaults });

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) form.reset(defaults);
  };

  const onSubmit = form.handleSubmit((values) => {
    handoff.mutate(values, { onSuccess: () => close(false) });
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Transferir para atendimento humano</DialogTitle>
            <DialogDescription>O bot para de responder assim que você confirmar.</DialogDescription>
          </DialogHeader>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-semibold">Motivo</legend>
            <Controller
              control={form.control}
              name="reason"
              render={({ field }) => (
                <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-1 sm:grid-cols-2">
                  {manualHandoffReasonSchema.options.map((reason) => (
                    <Label key={reason} className="min-h-10 cursor-pointer font-normal">
                      <RadioGroupItem value={reason} />
                      {handoffReasonLabels[reason]}
                    </Label>
                  ))}
                </RadioGroup>
              )}
            />
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="handoff-assign">Encaminhar para</Label>
              <Controller
                control={form.control}
                name="assignTo"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="handoff-assign">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="queue">Fila da empresa</SelectItem>
                      <SelectItem value="me">Eu mesmo</SelectItem>
                      {assignees
                        .filter((a) => a.id !== me?.id)
                        .map((a) => (
                          <SelectItem key={a.id} value={a.id}>
                            {a.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="handoff-note">Observação para a equipe</Label>
              <Input
                id="handoff-note"
                placeholder="Opcional"
                aria-invalid={!!form.formState.errors.note}
                {...form.register("note")}
              />
              {form.formState.errors.note && (
                <p className="text-xs text-danger">{form.formState.errors.note.message}</p>
              )}
            </div>
          </div>

          <Controller
            control={form.control}
            name="notifyCustomer"
            render={({ field }) => (
              <Label className="cursor-pointer items-start font-normal leading-relaxed">
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                  className="mt-0.5"
                />
                Avisar o cliente: “Vou te passar para alguém da nossa equipe, já te respondem por aqui.”
              </Label>
            )}
          />

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => close(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={handoff.isPending}>
              {handoff.isPending ? "Transferindo…" : "Transferir"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
