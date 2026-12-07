"use client";

import { CircleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fill } from "@/features/reports/colors";
import { ChartCard, DataTable } from "@/features/reports/components/chart-card";
import { KpiTile } from "@/features/reports/components/kpi-tile";
import { cn } from "@/lib/utils";

import { PROVIDERS, periodLabels, providerColor, providerNames, stageInfo } from "../constants";
import { formatBRL, formatCalls, formatCount, formatMinutes, formatShare, formatTokens } from "../format";
import { useAiUsage } from "../hooks";
import { useAiUi } from "../store";
import type { Usage, UsagePeriod } from "../types";
import { CostChart } from "./cost-chart";

export function UsageTab() {
  const period = useAiUi((s) => s.period);
  const setPeriod = useAiUi((s) => s.setPeriod);
  const setTab = useAiUi((s) => s.setTab);
  const { data, isPending, isError, isPlaceholderData, refetch } = useAiUsage(period);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Valores em reais, convertidos pela cotação do dia em que cada chamada aconteceu.
        </p>
        <div role="group" aria-label="Período" className="flex rounded-lg bg-secondary p-0.5">
          {(Object.keys(periodLabels) as UsagePeriod[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={cn(
                "min-h-9 cursor-pointer rounded-md px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                period === p ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {periodLabels[p]}
            </button>
          ))}
        </div>
      </div>

      {isPending ? (
        <div className="grid gap-4 md:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
          <Skeleton className="h-72 rounded-xl md:col-span-3" />
        </div>
      ) : isError || !data ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 text-sm">
          Não foi possível carregar o uso de IA.
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : (
        <div className={cn("flex animate-reveal flex-col gap-5 transition-opacity", isPlaceholderData && "opacity-60")}>
          <MonthBudget month={data.month} onConfigure={() => setTab("setup")} />

          <div className="grid gap-4 md:grid-cols-3">
            <KpiTile
              label="Custo de IA"
              value={formatBRL(data.totalCost)}
              current={data.totalCost}
              previous={data.previousTotalCost}
            />
            <KpiTile
              label="Conversas atendidas"
              value={formatCount(data.conversations)}
              current={data.conversations}
              previous={data.previousConversations}
              hint={`${formatCount(data.resolvedByAi)} resolvidas só pela IA`}
            />
            <KpiTile
              label="Custo por conversa resolvida pela IA"
              value={formatBRL(data.costPerResolved)}
              current={data.costPerResolved}
              previous={data.previousCostPerResolved}
              hint="Compare com o custo de um atendimento feito por uma pessoa."
            />
          </div>

          <CacheSavings cache={data.cache} />

          <ChartCard
            title="Custo por dia"
            description="Separado por provedor. Fins de semana costumam ter menos conversas."
            legend={PROVIDERS.map((p) => ({ label: providerNames[p], color: providerColor[p] }))}
            table={
              <DataTable
                headers={["Dia", ...PROVIDERS.map((p) => providerNames[p]), "Total"]}
                rows={data.byDay.map((d) => [
                  d.date.split("-").reverse().slice(0, 2).join("/"),
                  ...PROVIDERS.map((p) => formatBRL(d.costs[p])),
                  formatBRL(PROVIDERS.reduce((acc, p) => acc + d.costs[p], 0)),
                ])}
              />
            }
          >
            <CostChart data={data.byDay} />
          </ChartCard>

          <div className="grid gap-5 xl:grid-cols-2">
            <ByStage usage={data} />
            <ByModel usage={data} />
          </div>
        </div>
      )}
    </div>
  );
}

/** Gasto do mês contra o orçamento, com a projeção no ritmo atual. */
function MonthBudget({ month, onConfigure }: { month: Usage["month"]; onConfigure: () => void }) {
  if (month.limit === null) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 text-sm">
        <span>
          Gasto no mês: <strong className="tabular-nums">{formatBRL(month.spent)}</strong>. Previsão para o mês:{" "}
          <strong className="tabular-nums">{formatBRL(month.projected)}</strong>. Sem orçamento definido.
        </span>
        <Button variant="outline" size="sm" onClick={onConfigure}>
          Definir orçamento
        </Button>
      </div>
    );
  }

  const used = month.spent / month.limit;
  const projectedShare = month.projected / month.limit;
  const warning = used >= 0.8 || projectedShare > 1;

  return (
    <section
      aria-labelledby="budget-title"
      className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4", warning && "border-warning/40")}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 id="budget-title" className="text-sm font-semibold">
            Orçamento do mês
          </h2>
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground tabular-nums">{formatBRL(month.spent)}</strong> de{" "}
            <span className="tabular-nums">{formatBRL(month.limit)}</span> ({Math.round(used * 100)}%). No ritmo atual,
            o mês fecha em <strong className="text-foreground tabular-nums">{formatBRL(month.projected)}</strong>.
          </p>
        </div>
        {warning && (
          <Badge variant="warning">
            <CircleAlert aria-hidden="true" />
            {projectedShare > 1 ? "Deve passar do orçamento" : "Perto do limite"}
          </Badge>
        )}
      </div>
      {/* Barra: gasto até agora, e um traço onde o mês deve terminar. */}
      <div
        role="meter"
        aria-label="Gasto do orçamento do mês"
        aria-valuemin={0}
        aria-valuemax={month.limit}
        aria-valuenow={month.spent}
        aria-valuetext={`${formatBRL(month.spent)} de ${formatBRL(month.limit)}`}
        className="relative h-2.5 rounded-full"
        style={fill("track")}
      >
        <span
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ ...fill(warning ? "human" : "bot"), width: `${Math.min(used, 1) * 100}%` }}
        />
        {projectedShare <= 1 && (
          <span
            aria-hidden="true"
            title="Previsão para o fim do mês"
            className="absolute -inset-y-1 w-0.5 rounded-full bg-foreground/60"
            style={{ left: `${projectedShare * 100}%` }}
          />
        )}
      </div>
    </section>
  );
}

/** Quanto o cache dos provedores economizou no período. Some quando não houve cache. */
function CacheSavings({ cache }: { cache: Usage["cache"] }) {
  if (cache.readTokens + cache.writeTokens === 0) return null;
  return (
    <section aria-labelledby="cache-title" className="flex flex-col gap-1 rounded-xl border bg-card p-5">
      <h2 id="cache-title" className="text-base font-semibold">
        Economia com cache
      </h2>
      <p className="text-sm text-muted-foreground">
        {cache.savings >= 0 ? (
          <>
            O cache dos provedores economizou{" "}
            <strong className="text-foreground tabular-nums">{formatBRL(cache.savings)}</strong> no período.
          </>
        ) : (
          <>
            Gravar no cache custou <strong className="text-foreground tabular-nums">{formatBRL(-cache.savings)}</strong>{" "}
            a mais do que ele economizou no período.
          </>
        )}{" "}
        {formatTokens(cache.readTokens)} tokens vieram do cache e {formatTokens(cache.writeTokens)} foram gravados nele.
        Os custos desta tela já contam esse desconto.
      </p>
    </section>
  );
}

function ByStage({ usage }: { usage: Usage }) {
  const total = usage.byStage.reduce((acc, s) => acc + s.cost, 0) || 1;
  return (
    <section aria-labelledby="by-stage-title" className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5">
      <div>
        <h2 id="by-stage-title" className="text-base font-semibold">
          Onde o dinheiro vai
        </h2>
        <p className="text-sm text-muted-foreground">Por etapa do atendimento.</p>
      </div>
      <ul className="flex flex-col gap-3">
        {[...usage.byStage]
          .sort((a, b) => b.cost - a.cost)
          .map((s) => (
            <li key={s.stage} className="flex flex-col gap-1.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{stageInfo[s.stage].label}</span>
                <span className="tabular-nums">
                  {formatBRL(s.cost)}{" "}
                  <span className="text-xs text-muted-foreground">({formatShare(s.cost, total)})</span>
                </span>
              </div>
              <span className="relative h-2 rounded-full" style={fill("track")} aria-hidden="true">
                <span
                  className="absolute inset-y-0 left-0 rounded-full"
                  // Com algum custo, a barra nunca some: no mínimo 4px, mesmo quando é menos de 1% do total.
                  style={{ ...fill("bot"), width: s.cost > 0 ? `max(4px, ${(s.cost / total) * 100}%)` : 0 }}
                />
              </span>
              <span className="text-xs text-muted-foreground">
                {formatCalls(s.calls)} ·{" "}
                {s.stage === "audio" ? `${formatMinutes(s.seconds)} de áudio` : `${formatTokens(s.tokens)} tokens`}
              </span>
            </li>
          ))}
      </ul>
    </section>
  );
}

function ByModel({ usage }: { usage: Usage }) {
  return (
    <section aria-labelledby="by-model-title" className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-5">
      <div>
        <h2 id="by-model-title" className="text-base font-semibold">
          Por modelo
        </h2>
        <p className="text-sm text-muted-foreground">
          Reserva: chamadas que foram para este modelo porque o principal falhou.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="border-b py-2 pr-2 font-semibold">
                Modelo
              </th>
              <th scope="col" className="border-b px-2 py-2 text-right font-semibold">
                Chamadas
              </th>
              <th scope="col" className="border-b px-2 py-2 text-right font-semibold">
                Tokens (entrada / saída)
              </th>
              <th scope="col" className="border-b py-2 pl-2 text-right font-semibold">
                Custo
              </th>
            </tr>
          </thead>
          <tbody>
            {usage.byModel.map((m) => (
              <tr key={m.modelId} className="border-b last:border-0">
                <td className="py-2 pr-2">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-[2px]"
                      style={fill(providerColor[m.provider])}
                    />
                    <span className="flex flex-col">
                      <span className="font-medium">{m.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {providerNames[m.provider]}
                        {m.fallbackCalls > 0 && ` · ${formatCount(m.fallbackCalls)} como reserva`}
                      </span>
                    </span>
                  </span>
                </td>
                <td className="px-2 py-2 text-right tabular-nums">{formatCount(m.calls)}</td>
                <td className="px-2 py-2 text-right tabular-nums">
                  {formatTokens(m.inputTokens)} / {formatTokens(m.outputTokens)}
                </td>
                <td className="py-2 pl-2 text-right font-medium tabular-nums">{formatBRL(m.cost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
