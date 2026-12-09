"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";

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
import { suggestGreeting, useConversationsUi } from "../store";
import { handoffInputSchema, manualHandoffReasonSchema, type HandoffInput } from "../types";

// Sem motivo marcado: um padrão escolhido sem querer distorceria o Painel ("Transbordos por motivo").
// Avisar o cliente começa desmarcado: nada sai para o cliente sem a pessoa escolher, vendo o texto.
const defaults = { reason: undefined, note: "", assignTo: "queue", notifyCustomer: false } as unknown as HandoffInput;

/** Transbordo manual: a pessoa escolhe o motivo e para onde a conversa vai. */
/** De pessoa para pessoa, "Assessor sem resposta" e "Cliente pediu uma pessoa" já não descrevem a situação. */
const BETWEEN_PEOPLE = new Set(["complaint", "system_action", "negotiation", "other"]);

export function HandoffDialog({
  conversationId,
  fromMine = false,
  currentReason = null,
}: {
  conversationId: string;
  fromMine?: boolean;
  /** Por que a conversa chegou a quem está atendendo: contexto para escolher o próximo motivo. */
  currentReason?: string | null;
}) {
  const open = useConversationsUi((s) => s.handoffOpen);
  const setOpen = useConversationsUi((s) => s.setHandoffOpen);
  const { data: me } = useSession();
  const { data: assignees = [] } = useAssignees();
  const handoff = useHandoff(conversationId);

  const form = useForm<HandoffInput>({ resolver: zodResolver(handoffInputSchema), defaultValues: defaults });
  const chosenReason = useWatch({ control: form.control, name: "reason" });

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) form.reset(defaults);
  };

  const onSubmit = form.handleSubmit((values) => {
    handoff.mutate(values, {
      onSuccess: () => {
        // Para mim: a apresentação ao cliente fica pronta no campo, para revisar antes de enviar.
        if (values.assignTo === "me" && me) suggestGreeting(conversationId, me.name);
        close(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent
        // Fechar devolve o foco ao botão que abriu (o diálogo abre por estado, sem gatilho próprio).
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          document.getElementById("acao-transferir")?.focus();
        }}
        // No celular, gaveta que sobe de baixo, como o detalhe do documento.
        className="max-sm:top-auto max-sm:bottom-0 max-sm:left-0 max-sm:max-h-[92dvh] max-sm:w-full max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:overflow-y-auto max-sm:rounded-b-none sm:max-w-xl"
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{fromMine ? "Passar a conversa adiante" : "Transferir para a equipe"}</DialogTitle>
            <DialogDescription>
              {fromMine
                ? "A conversa sai das suas e vai para a fila ou para a pessoa que você escolher."
                : "O assessor para de responder assim que você confirmar."}
            </DialogDescription>
          </DialogHeader>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-semibold">Motivo</legend>
            {fromMine && currentReason && (
              <p className="-mt-1 mb-1 text-sm text-muted-foreground">Chegou até você por: {currentReason}.</p>
            )}
            <Controller
              control={form.control}
              name="reason"
              render={({ field }) => (
                <RadioGroup value={field.value} onValueChange={field.onChange} className="grid gap-1 sm:grid-cols-2">
                  {manualHandoffReasonSchema.options
                    .filter((reason) => !fromMine || BETWEEN_PEOPLE.has(reason))
                    .map((reason) => (
                      <Label key={reason} className="min-h-10 cursor-pointer font-normal">
                        <RadioGroupItem value={reason} />
                        {handoffReasonLabels[reason]}
                      </Label>
                    ))}
                </RadioGroup>
              )}
            />
            {form.formState.errors.reason && (
              <p role="alert" className="text-sm text-danger">
                {form.formState.errors.reason.message}
              </p>
            )}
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
                      {!fromMine && <SelectItem value="me">Para mim</SelectItem>}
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
                <span>
                  Avisar o cliente
                  <span className="mt-1 block rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                    “Vou te passar para alguém da nossa equipe, já te respondem por aqui.”
                  </span>
                </span>
              </Label>
            )}
          />

          {/* No celular o rodapé fica preso embaixo: Transferir e Cancelar sempre à vista. */}
          <DialogFooter className="max-sm:sticky max-sm:-bottom-6 max-sm:-mx-6 max-sm:border-t max-sm:bg-card max-sm:px-6 max-sm:py-3">
            <Button type="button" variant="ghost" onClick={() => close(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={handoff.isPending} disabled={!chosenReason}>
              {handoff.isPending ? "Transferindo…" : "Transferir"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
