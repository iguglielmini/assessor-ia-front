"use client";

import { discard } from "./discard";
import { useUnsavedChangesGuard } from "@/lib/use-unsaved-changes";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { Controller, useForm, type FieldErrors } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/errors";

import { useSaveRouter } from "../hooks";
import {
  MAX_ALWAYS_HUMAN,
  MAX_ALWAYS_HUMAN_LENGTH,
  routerFormSchema,
  type AgentsConfig,
  type RouterForm,
} from "../types";

/** Tela que o editor mostra: as regras de conduta, ou a recepção (e o que fazer quando não resolve). */
export type RouterSection = "rules" | "reception";

const RULES_PLACEHOLDER = `Ex.:
- Trate o cliente por você, com educação e frases curtas.
- Nunca prometa desconto, prazo ou brinde que não esteja nos documentos.
- Não fale de concorrentes nem de política.
- Se o cliente reclamar, peça desculpas e ofereça passar para a equipe.`;

/**
 * Editor da configuração da recepção (o roteador), salva inteira no PUT /agents/router. As regras
 * de conduta e a recepção são telas separadas para não virar um formulário enorme.
 */
export function RouterEditor({ router, section }: { router: AgentsConfig["router"]; section: RouterSection }) {
  const save = useSaveRouter();
  const { state: _state, ...values } = router;
  const form = useForm<RouterForm>({ resolver: zodResolver(routerFormSchema), defaultValues: values });
  const { errors, isDirty } = form.formState;
  useUnsavedChangesGuard(isDirty);

  const onSubmit = form.handleSubmit((data) => {
    save.mutate(data, {
      onSuccess: (config) => {
        const { state: _s, ...saved } = config.router;
        form.reset(saved);
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col rounded-xl border bg-card">
      <div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-2 lg:gap-10 lg:[&>*+*]:border-l lg:[&>*+*]:pl-10">
        {section === "rules" ? (
          <>
            <Group
              title="Suas regras"
              description="Como todos os assistentes devem se comportar: tom de voz, o que nunca dizer ou prometer, como tratar reclamações. Vão inteiras em toda resposta, então não dependem de a pergunta parecer com elas."
            >
              <Label htmlFor="router-guidelines" className="sr-only">
                Regras de conduta
              </Label>
              <Textarea
                id="router-guidelines"
                rows={12}
                className="lg:min-h-96"
                placeholder={RULES_PLACEHOLDER}
                aria-invalid={!!errors.guidelines}
                {...form.register("guidelines")}
              />
              <p className="text-xs text-muted-foreground">
                Uma regra por linha. Fatos da empresa (preços, prazos, políticas) ficam no Conhecimento.
              </p>
              {errors.guidelines && <p className="text-xs text-danger">{errors.guidelines.message}</p>}
            </Group>

            <div className="flex flex-col gap-6">
              <Controller
                control={form.control}
                name="reviewAnswers"
                render={({ field }) => (
                  <Label className="cursor-pointer items-start rounded-lg border p-4 font-normal leading-relaxed">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(v) => field.onChange(v === true)}
                      className="mt-0.5"
                    />
                    <span>
                      <span className="font-semibold">Revisar cada resposta antes de enviar.</span> Um passo confere a
                      resposta contra estas regras: corrige o que ferir alguma regra ou, se não der, passa a conversa
                      para a equipe. Deixa cada resposta 1 a 2 segundos mais lenta e custa uma chamada a mais de IA.
                    </span>
                  </Label>
                )}
              />
              <section className="flex flex-col gap-3 rounded-lg bg-muted/50 p-4 text-sm leading-relaxed">
                <h2 className="font-semibold">O que vai aqui e o que vai em outro lugar</h2>
                <ul className="flex list-disc flex-col gap-1.5 pl-5 text-muted-foreground">
                  <li>
                    <span className="text-foreground">Aqui:</span> tom de voz, o que nunca dizer ou prometer, como
                    tratar reclamação, quando chamar a equipe.
                  </li>
                  <li>
                    <span className="text-foreground">No Conhecimento:</span> preços, prazos, políticas e qualquer fato
                    da empresa.
                  </li>
                  <li>
                    <span className="text-foreground">Em cada assistente:</span> o passo a passo do assunto dele, em
                    “Como ele deve agir com o cliente”.
                  </li>
                </ul>
              </section>
            </div>
          </>
        ) : (
          <>
            <Group
              title="Recepção"
              description="Lê cada mensagem, entende o assunto e chama o assistente certo, pelo que ele atende, pelas perguntas de exemplo e pelo que está nos documentos das bases dele."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="router-threshold">Certeza mínima para responder</Label>
                  <Controller
                    control={form.control}
                    name="confidenceThreshold"
                    render={({ field }) => (
                      <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                        <SelectTrigger id="router-threshold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[0.5, 0.6, 0.7, 0.8].map((v) => (
                            <SelectItem key={v} value={String(v)}>
                              {Math.round(v * 100)}%{v === 0.6 ? " (recomendado)" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <p className="text-xs text-muted-foreground">
                    O quanto a recepção precisa ter certeza do assunto para chamar um assistente. Mais alto, ela
                    pergunta ao cliente quando fica em dúvida; mais baixo, responde mais vezes e erra mais.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="router-max">Assuntos por mensagem</Label>
                  <Controller
                    control={form.control}
                    name="maxIntentsPerMessage"
                    render={({ field }) => (
                      <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                        <SelectTrigger id="router-max">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 assistente por mensagem</SelectItem>
                          <SelectItem value="2">Até 2 assistentes</SelectItem>
                          <SelectItem value="3">Até 3 assistentes</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <p className="text-xs text-muted-foreground">
                    Quando o cliente pergunta duas coisas na mesma mensagem, cada assistente responde a sua parte numa
                    resposta só. Ex.: “quanto custa e posso trocar depois?”
                  </p>
                </div>
              </div>
            </Group>

            <div className="flex flex-col gap-8">
              <Group
                title="Não entendeu o assunto"
                description="Quando a recepção não consegue entender o que o cliente quer."
              >
                <Controller
                  control={form.control}
                  name="fallback"
                  render={({ field }) => (
                    <RadioGroup
                      value={field.value}
                      onValueChange={field.onChange}
                      className="gap-1"
                      aria-label="O que fazer"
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
                <div className="flex flex-col gap-2">
                  <Label htmlFor="router-misses">Se continuar sem entender</Label>
                  <Controller
                    control={form.control}
                    name="handoffRules.misunderstandings"
                    render={({ field }) => (
                      <Select value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                        <SelectTrigger id="router-misses" className="sm:w-80">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Continuar perguntando</SelectItem>
                          <SelectItem value="2">Passar para a equipe depois de 2 tentativas</SelectItem>
                          <SelectItem value="3">Passar para a equipe depois de 3 tentativas</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </Group>

              <Group
                title="Precisa de uma pessoa"
                description="A conversa vai para a fila da equipe, em Conversas. Alguém da equipe também pode assumir a qualquer momento."
              >
                <fieldset className="flex flex-col gap-1">
                  <legend className="mb-2 text-sm font-semibold">Passar automaticamente quando</legend>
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
                  Resposta barrada pela revisão das regras de conduta sempre vai para a equipe.
                </p>
                <Controller
                  control={form.control}
                  name="handoffRules.alwaysHuman"
                  render={({ field }) => (
                    <AlwaysHumanList
                      value={field.value}
                      onChange={field.onChange}
                      errors={errors.handoffRules?.alwaysHuman}
                    />
                  )}
                />
              </Group>
            </div>
          </>
        )}
      </div>

      {save.error && (
        <p role="alert" className="mx-5 mb-5 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger sm:mx-6">
          {errorMessage(save.error)}
        </p>
      )}

      <footer className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 rounded-b-xl border-t bg-card px-5 py-4 sm:px-6">
        {isDirty && <span className="mr-auto text-sm text-warning">Alterações não salvas</span>}
        <Button type="button" variant="ghost" disabled={!isDirty} onClick={() => discard(form, values)}>
          Descartar
        </Button>
        <Button type="submit" disabled={!isDirty} loading={save.isPending}>
          {save.isPending ? "Salvando…" : "Salvar rascunho"}
        </Button>
      </footer>
    </form>
  );
}

function Group({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function CheckRow({
  control,
  name,
  label,
}: {
  control: ReturnType<typeof useForm<RouterForm>>["control"];
  name: "handoffRules.customerAsks" | "handoffRules.noAnswer" | "handoffRules.toolFailure";
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Label className="min-h-10 cursor-pointer font-normal">
          <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
          {label}
        </Label>
      )}
    />
  );
}

type ListErrors = NonNullable<FieldErrors<RouterForm>["handoffRules"]>["alwaysHuman"];

/**
 * Regras de encaminhamento da empresa: situações em que uma pessoa assume direto, antes de qualquer
 * assistente. Lista curta (até 10), uma situação por linha, editada no lugar.
 */
function AlwaysHumanList({
  value,
  onChange,
  errors,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  errors: ListErrors;
}) {
  const full = value.length >= MAX_ALWAYS_HUMAN;
  const listError = errors?.message ?? errors?.root?.message;

  const add = () => {
    onChange([...value, ""]);
    // Foca o campo novo depois que ele aparece.
    const index = value.length;
    requestAnimationFrame(() => document.getElementById(`always-human-${index}`)?.focus());
  };

  return (
    <fieldset className="flex flex-col gap-2 rounded-lg border p-4">
      <legend className="px-1 text-sm font-semibold">Passar direto para uma pessoa quando…</legend>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Situações da sua empresa, escritas do seu jeito (ex.: “o cliente menciona Procon ou advogado”, “assunto de
        saúde, como alergia”). Valem antes de qualquer assistente: a conversa vai direto para a fila.
      </p>
      {value.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Situações da empresa">
          {value.map((rule, index) => {
            const error = errors?.[index]?.message;
            const id = `always-human-${index}`;
            return (
              <li key={index} className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <Label htmlFor={id} className="sr-only">
                    Situação {index + 1}
                  </Label>
                  <Input
                    id={id}
                    value={rule}
                    onChange={(e) => onChange(value.map((r, i) => (i === index ? e.target.value : r)))}
                    placeholder="Ex.: o cliente menciona Procon ou advogado"
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remover situação ${index + 1}`}
                    onClick={() => onChange(value.filter((_, i) => i !== index))}
                  >
                    <X aria-hidden="true" className="size-4" />
                  </Button>
                </div>
                <p
                  className={rule.trim().length > MAX_ALWAYS_HUMAN_LENGTH ? "text-xs text-danger" : "sr-only"}
                  aria-live="polite"
                >
                  {rule.trim().length > MAX_ALWAYS_HUMAN_LENGTH
                    ? `${rule.trim().length} de ${MAX_ALWAYS_HUMAN_LENGTH} caracteres`
                    : ""}
                </p>
                {error && (
                  <p id={`${id}-error`} className="text-xs text-danger">
                    {error}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="outline" size="sm" disabled={full} onClick={add}>
          <Plus aria-hidden="true" className="size-4" />
          Adicionar situação
        </Button>
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {value.length} de {MAX_ALWAYS_HUMAN}
          {full ? " · limite atingido" : ""}
        </span>
      </div>
      {listError && <p className="text-xs text-danger">{listError}</p>}
    </fieldset>
  );
}
