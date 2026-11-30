"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRight } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { useSaveRouter } from "../hooks";
import { routerFormSchema, type AgentsConfig, type RouterForm } from "../types";
import { useDirtySync } from "./use-dirty-sync";

/** Parte da configuração da recepção que o bloco clicado mostra. */
export type RouterSection = "reception" | "fallback" | "team";

/**
 * Editor da recepção (o roteador). Os três blocos do fluxograma (Recepção, Não entendeu o assunto e
 * Precisa de uma pessoa) editam partes desta mesma configuração, salva inteira no PUT /agents/router.
 */
export function RouterEditor({
  router,
  section,
}: {
  router: AgentsConfig["router"];
  section: RouterSection;
}) {
  const save = useSaveRouter();
  const { state: _state, ...values } = router;
  const form = useForm<RouterForm>({
    resolver: zodResolver(routerFormSchema),
    defaultValues: values,
  });
  const { errors, isDirty } = form.formState;
  useDirtySync(isDirty);

  const onSubmit = form.handleSubmit((data) => {
    save.mutate(data, {
      onSuccess: (config) => {
        const { state: _s, ...saved } = config.router;
        form.reset(saved);
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      {section === "reception" && (
        <>
          <p className="text-sm leading-relaxed text-muted-foreground">
            A recepção lê cada mensagem do cliente, entende o assunto e chama o
            assistente certo. Se a mensagem tiver mais de um assunto, chama mais
            de um e junta as respostas.
          </p>

          <div className="flex flex-col gap-2">
            <Label htmlFor="router-guidelines">
              Tom de voz e regras gerais
            </Label>
            <Textarea
              id="router-guidelines"
              rows={5}
              placeholder="Seja cordial e objetivo. Trate o cliente por você. Nunca prometa prazos que não estão na base."
              aria-invalid={!!errors.guidelines}
              {...form.register("guidelines")}
            />
            <p className="text-xs text-muted-foreground">
              Vale para todos os assistentes.
            </p>
            {errors.guidelines && (
              <p className="text-xs text-danger">{errors.guidelines.message}</p>
            )}
          </div>

          <details className="group rounded-lg border">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
              <ChevronRight
                aria-hidden="true"
                className="size-4 transition-transform group-open:rotate-90 motion-reduce:transition-none"
              />
              Configurações avançadas
            </summary>
            <div className="grid gap-4 border-t p-3 @container sm:grid-cols-2">
              <p className="text-xs text-muted-foreground sm:col-span-2">
                Os valores padrão servem para a maioria das empresas.
              </p>
              <div className="flex flex-col gap-2">
                <Label htmlFor="router-threshold">
                  Certeza mínima para responder
                </Label>
                <Controller
                  control={form.control}
                  name="confidenceThreshold"
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <SelectTrigger id="router-threshold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[0.5, 0.6, 0.7, 0.8].map((v) => (
                          <SelectItem key={v} value={String(v)}>
                            {Math.round(v * 100)}%
                            {v === 0.6 ? " (recomendado)" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Mais alto, a recepção pergunta mais. Mais baixo, arrisca mais.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="router-max">Assuntos por mensagem</Label>
                <Controller
                  control={form.control}
                  name="maxIntentsPerMessage"
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(v) => field.onChange(Number(v))}
                    >
                      <SelectTrigger id="router-max">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">
                          1 assistente por mensagem
                        </SelectItem>
                        <SelectItem value="2">Até 2 assistentes</SelectItem>
                        <SelectItem value="3">Até 3 assistentes</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <p className="text-xs text-muted-foreground">
                  Ex.: “quanto custa e posso trocar depois?”
                </p>
              </div>
            </div>
          </details>
        </>
      )}

      {section === "fallback" && (
        <>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Quando a recepção não consegue entender sobre o que o cliente está
            falando.
          </p>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold">O que fazer</legend>
            <Controller
              control={form.control}
              name="fallback"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="gap-1"
                >
                  <Label className="min-h-10 cursor-pointer font-normal">
                    <RadioGroupItem value="ask" />
                    Perguntar ao cliente sobre qual assunto é
                  </Label>
                  <Label className="min-h-10 cursor-pointer font-normal">
                    <RadioGroupItem value="handoff" />
                    Passar direto para a equipe
                  </Label>
                </RadioGroup>
              )}
            />
          </fieldset>
          <div className="flex flex-col gap-2">
            <Label htmlFor="router-misses">Se continuar sem entender</Label>
            <Controller
              control={form.control}
              name="handoffRules.misunderstandings"
              render={({ field }) => (
                <Select
                  value={String(field.value)}
                  onValueChange={(v) => field.onChange(Number(v))}
                >
                  <SelectTrigger id="router-misses" className="sm:w-72">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Continuar perguntando</SelectItem>
                    <SelectItem value="2">
                      Passar para a equipe depois de 2 tentativas
                    </SelectItem>
                    <SelectItem value="3">
                      Passar para a equipe depois de 3 tentativas
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </>
      )}

      {section === "team" && (
        <>
          <p className="text-sm leading-relaxed text-muted-foreground">
            A conversa vai para a fila da equipe na tela de Conversas. Alguém da
            equipe também pode assumir a qualquer momento pelo botão na
            conversa.
          </p>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-semibold">
              Passar automaticamente quando
            </legend>
            <CheckRow
              control={form.control}
              name="handoffRules.customerAsks"
              label="O cliente pedir para falar com uma pessoa"
            />
            <CheckRow
              control={form.control}
              name="handoffRules.noAnswer"
              label="Nenhum assistente encontrar a resposta no que pode consultar"
            />
            <CheckRow
              control={form.control}
              name="handoffRules.toolFailure"
              label="Der um erro ou a resposta demorar demais"
            />
          </fieldset>
          <p className="text-xs text-muted-foreground">
            Cada assistente pode ser impedido de passar para a equipe na
            configuração dele.
          </p>
        </>
      )}

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
        {isDirty && (
          <span className="mr-auto text-sm text-warning">
            Alterações não salvas
          </span>
        )}
        <Button
          type="button"
          variant="ghost"
          disabled={!isDirty}
          onClick={() => form.reset(values)}
        >
          Descartar
        </Button>
        <Button type="submit" disabled={!isDirty || save.isPending}>
          {save.isPending ? "Salvando…" : "Salvar"}
        </Button>
      </footer>
    </form>
  );
}

function CheckRow({
  control,
  name,
  label,
}: {
  control: ReturnType<typeof useForm<RouterForm>>["control"];
  name:
    | "handoffRules.customerAsks"
    | "handoffRules.noAnswer"
    | "handoffRules.toolFailure";
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Label className="min-h-10 cursor-pointer font-normal">
          <Checkbox
            checked={field.value}
            onCheckedChange={(v) => field.onChange(v === true)}
          />
          {label}
        </Label>
      )}
    />
  );
}
