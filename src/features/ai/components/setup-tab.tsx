"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, ExternalLink, KeyRound } from "lucide-react";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fill } from "@/features/reports/colors";
import { errorMessage } from "@/lib/api/errors";
import { formatRelative } from "@/lib/format";

import { PROVIDERS, STAGES, providerColor, providerKeyHelp, providerNames, stageInfo, tierLabels } from "../constants";
import { formatBRL } from "../format";
import { useRemoveKey, useSaveBudget, useSaveKey, useSaveStage } from "../hooks";
import { budgetFormSchema, type AiConfig, type AiProvider, type BudgetForm, type StageId } from "../types";

const NO_FALLBACK = "none";

export function SetupTab({ config }: { config: AiConfig }) {
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="providers-title" className="flex flex-col gap-3">
        <div>
          <h2 id="providers-title" className="text-base font-semibold">
            Provedores
          </h2>
          <p className="text-sm text-muted-foreground">
            Chaves de API da plataforma. Ficam guardadas protegidas e aparecem só com o final visível.
          </p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {config.providers.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      </section>

      <section aria-labelledby="stages-title" className="flex flex-col gap-3">
        <div>
          <h2 id="stages-title" className="text-base font-semibold">
            Modelo de cada etapa
          </h2>
          <p className="text-sm text-muted-foreground">
            O custo estimado usa a média de tokens das conversas desta empresa. O modelo reserva entra quando o
            principal falha ou demora demais.
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {STAGES.map((stage) => {
            const current = config.stages.find((s) => s.stage === stage)!;
            return (
              <li key={`${stage}:${current.modelId}:${current.fallbackModelId}`}>
                <StageRow stage={stage} config={config} />
              </li>
            );
          })}
        </ul>
      </section>

      <BudgetSection config={config} />
    </div>
  );
}

const providerStatus = {
  connected: { label: "Conectado", variant: "success" },
  disconnected: { label: "Sem chave", variant: "neutral" },
  error: { label: "Chave com problema", variant: "danger" },
} as const;

function ProviderCard({ provider }: { provider: AiProvider }) {
  const [editing, setEditing] = useState(provider.status !== "connected");
  const [key, setKey] = useState("");
  const save = useSaveKey(provider.id);
  const remove = useRemoveKey();
  const help = providerKeyHelp[provider.id];
  const showForm = editing || provider.status !== "connected";

  return (
    <section
      aria-labelledby={`prov-${provider.id}`}
      className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5"
    >
      <header className="flex items-center gap-2.5">
        <span aria-hidden="true" className="size-3 shrink-0 rounded-[3px]" style={fill(providerColor[provider.id])} />
        <h3 id={`prov-${provider.id}`} className="flex-1 text-sm font-semibold">
          {providerNames[provider.id]}
        </h3>
        <Badge variant={providerStatus[provider.status].variant}>{providerStatus[provider.status].label}</Badge>
      </header>

      {provider.errorMessage && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
          {provider.errorMessage}
        </p>
      )}

      {provider.keyMasked && !showForm && (
        <dl className="flex flex-col gap-1.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Chave</dt>
            <dd className="font-mono text-xs">{provider.keyMasked}</dd>
          </div>
          {provider.checkedAt && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Validada</dt>
              <dd>{formatRelative(provider.checkedAt)}</dd>
            </div>
          )}
        </dl>
      )}

      {showForm ? (
        <form
          noValidate
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(key, {
              onSuccess: () => {
                setKey("");
                setEditing(false);
              },
            });
          }}
        >
          <Label htmlFor={`key-${provider.id}`}>Chave de API</Label>
          <Input
            id={`key-${provider.id}`}
            type="password"
            autoComplete="off"
            spellCheck={false}
            placeholder={help.placeholder}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            aria-invalid={save.isError}
            className="font-mono text-xs"
          />
          <a
            href={help.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            Onde pegar a chave
            <ExternalLink aria-hidden="true" className="size-3" />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
          {save.isError && (
            <p role="alert" className="text-xs text-danger">
              {errorMessage(save.error)}
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" size="sm" disabled={!key.trim()} loading={save.isPending}>
              {save.isPending ? "Validando…" : "Validar e salvar"}
            </Button>
            {provider.status === "connected" && (
              <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
            )}
          </div>
        </form>
      ) : (
        <div className="mt-auto flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
              <KeyRound aria-hidden="true" />
              Trocar chave
            </Button>
            <Button size="sm" variant="ghost" loading={remove.isPending} onClick={() => remove.mutate(provider.id)}>
              Remover
            </Button>
          </div>
          {remove.isError && remove.variables === provider.id && (
            <p role="alert" className="text-xs text-danger">
              {errorMessage(remove.error)}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Uma etapa: modelo principal e reserva. Só aparecem modelos que servem para a etapa e
 * cujo provedor tem chave. Salvar pede confirmação, porque muda as respostas na hora.
 */
function StageRow({ stage, config }: { stage: StageId; config: AiConfig }) {
  const current = config.stages.find((s) => s.stage === stage)!;
  const [modelId, setModelId] = useState(current.modelId);
  const [fallback, setFallback] = useState(current.fallbackModelId ?? NO_FALLBACK);
  const [confirming, setConfirming] = useState(false);
  const save = useSaveStage();

  const connected = new Set(config.providers.filter((p) => p.status === "connected").map((p) => p.id));
  const options = config.models.filter((m) => m.stages.includes(stage) && connected.has(m.provider));
  const selected = config.models.find((m) => m.id === modelId);
  const dirty = modelId !== current.modelId || fallback !== (current.fallbackModelId ?? NO_FALLBACK);
  const sameProviderFallback =
    fallback !== NO_FALLBACK && config.models.find((m) => m.id === fallback)?.provider === selected?.provider;

  const modelSelect = (id: string, value: string, onChange: (v: string) => void, withNone: boolean) => (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {withNone && <SelectItem value={NO_FALLBACK}>Sem reserva</SelectItem>}
        {PROVIDERS.filter((p) => options.some((m) => m.provider === p)).map((p) => (
          <SelectGroup key={p}>
            <SelectLabel>{providerNames[p]}</SelectLabel>
            {options
              .filter((m) => m.provider === p && (!withNone || m.id !== modelId))
              .map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.name} · {tierLabels[m.tier]} ·{" "}
                  {stage === "audio" && m.perMinute != null
                    ? `${formatBRL(m.perMinute)} por minuto de áudio`
                    : `${formatBRL(m.estimatedPer1k)} a cada mil conversas`}
                </SelectItem>
              ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold">{stageInfo[stage].label}</h3>
        <p className="text-sm text-muted-foreground">{stageInfo[stage].help}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`model-${stage}`}>Modelo principal</Label>
          {modelSelect(
            `model-${stage}`,
            modelId,
            (v) => {
              setModelId(v);
              if (v === fallback) setFallback(NO_FALLBACK);
            },
            false,
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <Label htmlFor={`fallback-${stage}`}>Se falhar, usar</Label>
          {modelSelect(`fallback-${stage}`, fallback, setFallback, true)}
          {sameProviderFallback && (
            <p className="flex items-start gap-1.5 text-xs text-warning">
              <CircleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" />
              Reserva do mesmo provedor não ajuda se o provedor inteiro cair. Prefira outro.
            </p>
          )}
        </div>
      </div>
      {config.budget.onLimit === "downgrade" && current.atCheapest && (
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <CircleAlert aria-hidden="true" className="mt-px size-3.5 shrink-0" />
          Esta etapa já está no modelo mais econômico: ao chegar no limite do orçamento, nada muda nela e só o aviso
          vale.
        </p>
      )}
      {dirty && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
          <span className="mr-auto text-sm text-warning">Alteração não salva</span>
          <Button
            variant="ghost"
            onClick={() => {
              setModelId(current.modelId);
              setFallback(current.fallbackModelId ?? NO_FALLBACK);
            }}
          >
            Descartar
          </Button>
          <Button onClick={() => setConfirming(true)}>Salvar</Button>
        </div>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Trocar o modelo de {stageInfo[stage].label}?</DialogTitle>
            <DialogDescription>
              {stage === "embeddings"
                ? "Os documentos do Conhecimento precisam ser lidos de novo com o modelo novo. Enquanto isso, a busca continua com a leitura antiga."
                : "Vale para as próximas mensagens de todos os canais, na hora. O jeito de responder e o custo podem mudar. Se puder, teste antes no simulador da tela de Agentes."}
            </DialogDescription>
          </DialogHeader>
          {save.isError && (
            <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {errorMessage(save.error)}
            </p>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Cancelar
            </Button>
            <Button
              loading={save.isPending}
              onClick={() =>
                save.mutate(
                  { stage, modelId, fallbackModelId: fallback === NO_FALLBACK ? null : fallback },
                  { onSuccess: () => setConfirming(false) },
                )
              }
            >
              {save.isPending ? "Salvando…" : `Usar ${selected?.name ?? "este modelo"}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const listFormat = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });

function BudgetSection({ config }: { config: AiConfig }) {
  const save = useSaveBudget();
  const defaults: BudgetForm = {
    limit: config.budget.monthlyLimit === null ? "" : String(config.budget.monthlyLimit).replace(".", ","),
    onLimit: config.budget.onLimit,
  };
  const form = useForm<BudgetForm>({ resolver: zodResolver(budgetFormSchema), defaultValues: defaults });
  const { errors, isDirty } = form.formState;
  const onLimit = useWatch({ control: form.control, name: "onLimit" });
  // Etapas em que rebaixar não muda nada: o principal já é o mais econômico (o backend calcula).
  const cheapest = config.stages.filter((s) => s.atCheapest).map((s) => stageInfo[s.stage].label);
  const allCheapest = cheapest.length === config.stages.length;

  const onSubmit = form.handleSubmit((values) => {
    const limit = values.limit === "" ? null : Number(values.limit.replace(",", "."));
    save.mutate({ monthlyLimit: limit, onLimit: values.onLimit }, { onSuccess: () => form.reset(values) });
  });

  return (
    <section aria-labelledby="budget-setup-title" className="flex flex-col gap-3">
      <div>
        <h2 id="budget-setup-title" className="text-base font-semibold">
          Orçamento mensal
        </h2>
        <p className="text-sm text-muted-foreground">
          Um aviso aparece em Uso e custo quando o gasto chega a 80% ou a previsão passa do limite.
        </p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div className="flex max-w-xs flex-col gap-2">
          <Label htmlFor="budget-limit">Limite por mês (R$)</Label>
          <Input
            id="budget-limit"
            inputMode="decimal"
            placeholder="Sem limite"
            aria-invalid={!!errors.limit}
            {...form.register("limit")}
          />
          {errors.limit && <p className="text-xs text-danger">{errors.limit.message}</p>}
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-semibold">Ao chegar no limite</legend>
          <Controller
            control={form.control}
            name="onLimit"
            render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange} className="gap-1">
                <Label className="min-h-10 cursor-pointer font-normal">
                  <RadioGroupItem value="alert" />
                  Só avisar e continuar atendendo normalmente
                </Label>
                <Label className="min-h-10 cursor-pointer font-normal">
                  <RadioGroupItem value="downgrade" />
                  Trocar para os modelos mais econômicos até o mês virar
                </Label>
              </RadioGroup>
            )}
          />
        </fieldset>
        {onLimit === "downgrade" && cheapest.length > 0 && (
          <p role="status" className="flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2.5 text-sm">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
            <span>
              {allCheapest
                ? "Todas as etapas já estão no modelo mais econômico: trocar de modelo não muda nada e, ao chegar no limite, só o aviso vale."
                : `${listFormat.format(cheapest)} já ${cheapest.length === 1 ? "está" : "estão"} no modelo mais econômico: ${cheapest.length === 1 ? "nela" : "nelas"}, trocar de modelo não muda nada e só o aviso vale.`}
            </span>
          </p>
        )}
        {save.isError && (
          <p role="alert" className="text-sm text-danger">
            {errorMessage(save.error)}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t pt-4">
          <Button type="button" variant="ghost" disabled={!isDirty} onClick={() => form.reset(defaults)}>
            Descartar
          </Button>
          <Button type="submit" disabled={!isDirty} loading={save.isPending}>
            {save.isPending ? "Salvando…" : "Salvar orçamento"}
          </Button>
        </div>
      </form>
    </section>
  );
}
