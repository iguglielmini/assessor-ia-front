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
import { errorMessage } from "@/lib/api/errors";

import { useCreateBase } from "../hooks";
import { useKnowledgeUi } from "../store";
import { newBaseInputSchema, type NewBaseInput } from "../types";

export function NewBaseDialog() {
  const open = useKnowledgeUi((s) => s.dialog === "base");
  const close = useKnowledgeUi((s) => s.closeDialog);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent>
        <NewBaseForm />
      </DialogContent>
    </Dialog>
  );
}

function NewBaseForm() {
  const close = useKnowledgeUi((s) => s.closeDialog);
  const setBase = useKnowledgeUi((s) => s.setBase);
  const create = useCreateBase();

  const form = useForm<NewBaseInput>({
    resolver: zodResolver(newBaseInputSchema),
    defaultValues: { name: "", description: "", internal: false },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    create.mutate(values, {
      onSuccess: (base) => {
        setBase(base.id);
        close();
      },
      onError: () => {},
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Nova base</DialogTitle>
        <DialogDescription>
          Agrupe documentos por assunto. Cada agente escolhe quais bases pode consultar.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="base-name">Nome</Label>
        <Input
          id="base-name"
          aria-invalid={!!errors.name}
          placeholder="Ex.: Entregas e frete"
          {...form.register("name")}
        />
        {errors.name && <p className="text-xs text-danger">{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="base-description">
          Descrição <span className="font-normal text-muted-foreground">(opcional)</span>
        </Label>
        <Input id="base-description" {...form.register("description")} />
        {errors.description && <p className="text-xs text-danger">{errors.description.message}</p>}
      </div>

      <Controller
        control={form.control}
        name="internal"
        render={({ field }) => (
          <Label className="cursor-pointer items-start font-normal leading-relaxed">
            <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} className="mt-0.5" />
            <span>
              <span className="font-semibold">Base interna.</span> Só para consulta da equipe. Nunca é usada em
              respostas a clientes no WhatsApp ou Telegram.
            </span>
          </Label>
        )}
      />

      {create.error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(create.error)}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Criando…" : "Criar base"}
        </Button>
      </DialogFooter>
    </form>
  );
}
