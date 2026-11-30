"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/errors";

import { useCreateSpecialist, useSaveSpecialist } from "../hooks";
import { useAgentsUi } from "../store";
import {
  examplesToText,
  specialistFormSchema,
  textToExamples,
  type Specialist,
  type SpecialistDraft,
  type SpecialistForm,
} from "../types";
import { BasesMultiSelect } from "./bases-multi-select";
import { useDirtySync } from "./use-dirty-sync";

const empty: SpecialistForm = {
  name: "",
  intent: "",
  examples: "",
  instructions: "",
  baseIds: [],
  canHandoff: true,
  active: true,
};

function toForm(agent: Specialist): SpecialistForm {
  return {
    name: agent.name,
    intent: agent.intent,
    examples: examplesToText(agent.examples),
    instructions: agent.instructions,
    baseIds: agent.baseIds,
    canHandoff: agent.canHandoff,
    active: agent.active,
  };
}

function toDraft(form: SpecialistForm): SpecialistDraft {
  return {
    ...form,
    name: form.name.trim(),
    examples: textToExamples(form.examples),
  };
}

/** Editor de um especialista. Sem `agent`, cria um novo. */
export function SpecialistEditor({ agent }: { agent?: Specialist }) {
  const select = useAgentsUi((s) => s.select);
  const create = useCreateSpecialist();
  const save = useSaveSpecialist(agent?.id ?? "");
  const mutation = agent ? save : create;

  const defaults = agent ? toForm(agent) : empty;
  const form = useForm<SpecialistForm>({
    resolver: zodResolver(specialistFormSchema),
    defaultValues: defaults,
  });
  const { errors, isDirty } = form.formState;
  useDirtySync(isDirty);

  const onSubmit = form.handleSubmit((values) => {
    const draft = toDraft(values);
    if (agent) {
      save.mutate(draft, {
        onSuccess: () => form.reset(values),
        onError: () => {},
      });
    } else {
      create.mutate(draft, {
        onSuccess: (created) => {
          form.reset(values);
          select({ kind: "agent", id: created.id });
        },
        onError: () => {},
      });
    }
  });

  const baseIds = useWatch({ control: form.control, name: "baseIds" });
  const examplesCount = textToExamples(
    useWatch({ control: form.control, name: "examples" }),
  ).length;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {agent
          ? "A recepção chama este assistente quando o cliente fala sobre o assunto dele."
          : "Crie um assistente para cada tipo de assunto. Ele começa a atender quando você colocar as mudanças no ar."}
      </p>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <div className="flex flex-col gap-2">
          <Label htmlFor="agent-name">Nome</Label>
          <Input
            id="agent-name"
            placeholder="Entregas"
            aria-invalid={!!errors.name}
            {...form.register("name")}
          />
          {errors.name && (
            <p className="text-xs text-danger">{errors.name.message}</p>
          )}
        </div>
        <Controller
          control={form.control}
          name="active"
          render={({ field }) => (
            <Label className="min-h-11 cursor-pointer font-normal">
              <Checkbox
                checked={field.value}
                onCheckedChange={(v) => field.onChange(v === true)}
              />
              Atendendo
            </Label>
          )}
        />
      </div>

      <section
        aria-labelledby="intent-title"
        className="flex flex-col gap-4 rounded-lg bg-secondary/50 p-4"
      >
        <div>
          <h3 id="intent-title" className="text-sm font-semibold">
            Sobre o que ele atende
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            É o que a recepção lê para decidir se chama este assistente. Seja
            específico e evite repetir o assunto de outro assistente.
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="agent-intent">Assuntos</Label>
          <Textarea
            id="agent-intent"
            rows={2}
            placeholder="Prazo de entrega, valor do frete, rastreio e retirada de pedidos."
            aria-invalid={!!errors.intent}
            {...form.register("intent")}
          />
          {errors.intent && (
            <p className="text-xs text-danger">{errors.intent.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="agent-examples">
            Como os clientes costumam perguntar
          </Label>
          <Textarea
            id="agent-examples"
            rows={4}
            placeholder={
              "Quanto tempo demora para chegar?\nQual o frete para João Pessoa?"
            }
            {...form.register("examples")}
          />
          <p className="text-xs text-muted-foreground">
            Uma pergunta por linha ({examplesCount} de até 20), do jeito que o
            cliente escreveria. Ajuda a recepção a acertar.
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-2">
        <span id="agent-bases-label" className="text-sm font-semibold">
          O que ele pode consultar
        </span>
        <Controller
          control={form.control}
          name="baseIds"
          render={({ field }) => (
            <BasesMultiSelect
              labelledBy="agent-bases-label"
              value={field.value}
              onChange={field.onChange}
            />
          )}
        />
        {!baseIds.length && (
          <p className="flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-warning">
            <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" />
            Este assistente ainda não tem o que consultar. Ele vai passar todas
            as perguntas dele para a equipe.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="agent-instructions">Como ele deve responder</Label>
        <Textarea
          id="agent-instructions"
          rows={6}
          placeholder="Responda com o prazo e o valor do frete. Se o pedido estiver atrasado, peça desculpas e passe para a equipe."
          aria-invalid={!!errors.instructions}
          {...form.register("instructions")}
        />
        <p className="text-xs text-muted-foreground">
          O tom de voz geral vem da recepção e vale para todos.
        </p>
        {errors.instructions && (
          <p className="text-xs text-danger">{errors.instructions.message}</p>
        )}
      </div>

      <Controller
        control={form.control}
        name="canHandoff"
        render={({ field }) => (
          <Label className="cursor-pointer items-start font-normal leading-relaxed">
            <Checkbox
              checked={field.value}
              onCheckedChange={(v) => field.onChange(v === true)}
              className="mt-0.5"
            />
            <span>
              <span className="font-semibold">Pode passar para a equipe.</span>{" "}
              Segue as regras do bloco Precisa de uma pessoa quando não souber
              responder.
            </span>
          </Label>
        )}
      />

      {mutation.error && (
        <p
          role="alert"
          className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger"
        >
          {errorMessage(mutation.error)}
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
        {isDirty && (
          <span className="mr-auto text-sm text-warning">
            Alterações não salvas
          </span>
        )}
        {agent && (
          <Button
            type="button"
            variant="ghost"
            disabled={!isDirty}
            onClick={() => form.reset(defaults)}
          >
            Descartar
          </Button>
        )}
        <Button
          type="submit"
          disabled={(agent && !isDirty) || mutation.isPending}
        >
          {mutation.isPending
            ? "Salvando…"
            : agent
              ? "Salvar"
              : "Criar assistente"}
        </Button>
      </footer>
    </form>
  );
}
