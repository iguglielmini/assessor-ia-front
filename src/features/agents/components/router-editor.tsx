"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/errors";

import { useSaveRouter } from "../hooks";
import { routerFormSchema, type AgentsConfig, type RouterForm } from "../types";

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
              title="Regras de conduta"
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
                    Mais alto, a recepção pergunta mais. Mais baixo, arrisca mais.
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
                  <p className="text-xs text-muted-foreground">Ex.: “quanto custa e posso trocar depois?”</p>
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
        <Button type="button" variant="ghost" disabled={!isDirty} onClick={() => form.reset(values)}>
          Descartar
        </Button>
        <Button type="submit" disabled={!isDirty || save.isPending}>
          {save.isPending ? "Salvando…" : "Salvar"}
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
