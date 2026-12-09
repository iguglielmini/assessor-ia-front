"use client";

import { CircleAlert, MessageCircleQuestion } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tile } from "@/components/ui/tile";
import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks";
import { channelLabels, handoffReasonLabels } from "@/features/conversations/constants";
import { formatRelative } from "@/lib/format";
import { can } from "@/lib/permissions";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

import { fill } from "../colors";
import { formatCompact, formatDuration, formatInt, formatMs, formatPercent } from "../format";
import { useOverview } from "../hooks";
import type { Overview, Period } from "../types";
import { AttentionStrip } from "./attention-strip";
import { ChartCard, DataTable } from "./chart-card";
import { HandoffReasonsChart } from "./handoff-reasons-chart";
import { KpiTile } from "./kpi-tile";
import { LiveStrip } from "./live-strip";
import { TimelineChart } from "./timeline-chart";

const periods: { value: Period; label: string }[] = [
  { value: "today", label: "Hoje" },
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
];

export function OverviewView() {
  const [period, setPeriod] = useState<Period>("7d");
  const { data, isPending, isError, isPlaceholderData, refetch } = useOverview(period);
  const compact = useMediaQuery("(max-width: 639px)");
  const [showCharts, setShowCharts] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      {/* "Agora" não depende do período: fica fora das abas. */}
      <LiveStrip />

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1 border-b">
          <PeriodTabs value={period} onChange={setPeriod} />
          {data && (
            <span className="pb-2.5 text-xs text-muted-foreground" aria-live="polite">
              {isPlaceholderData
                ? "Atualizando…"
                : `O período vale para tudo abaixo · Calculado ${formatRelative(data.generatedAt)}`}
            </span>
          )}
        </div>

        <div role="tabpanel" id="painel-periodo" aria-labelledby={tabId(period)}>
          {isPending && <OverviewSkeleton />}

          {isError && (
            <div role="alert" className="flex flex-col items-start gap-3 text-sm">
              Não foi possível carregar o painel.
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Tentar de novo
              </Button>
            </div>
          )}

          {data && (
            <div
              className={cn("flex animate-reveal flex-col gap-5 transition-opacity", isPlaceholderData && "opacity-60")}
            >
              {/* Primeiro "está indo bem?" (os números), depois o que pede ação, depois o detalhe. */}
              <Kpis data={data} />
              <AttentionStrip channels={data.channels} />
              <UnansweredCard items={data.knowledge.unanswered} />

              {/* No celular os gráficos ficam recolhidos: o resumo acima já responde, e a tela não vira um rolo. */}
              {compact && !showCharts ? (
                <Button variant="outline" onClick={() => setShowCharts(true)} className="self-start">
                  Ver gráficos e detalhes
                </Button>
              ) : (
                <>
                  <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <ChartCard
                      title="Conversas por período"
                      description="Quantas o assessor resolveu sozinho e quantas foram para a equipe."
                      legend={[
                        { label: "Assessor resolveu", color: "bot" },
                        { label: "Transferidas para a equipe", color: "human" },
                      ]}
                      table={
                        <DataTable
                          headers={["Período", "Assessor resolveu", "Transferidas", "Total"]}
                          rows={data.timeline.map((d) => [
                            d.label,
                            d.botResolved,
                            d.handedOff,
                            d.botResolved + d.handedOff,
                          ])}
                        />
                      }
                    >
                      <TimelineChart data={data.timeline} />
                    </ChartCard>

                    <ChartCard
                      title="Transbordos por motivo"
                      description="Automático quando o assessor decidiu, manual quando alguém da equipe transferiu."
                      legend={[
                        { label: "Automático", color: "auto" },
                        { label: "Pela equipe", color: "human" },
                      ]}
                      table={
                        <DataTable
                          headers={["Motivo", "Automático", "Pela equipe", "Total"]}
                          rows={data.handoffReasons.map((r) => [
                            handoffReasonLabels[r.reason],
                            r.auto,
                            r.manual,
                            r.auto + r.manual,
                          ])}
                        />
                      }
                    >
                      <HandoffReasonsChart data={data.handoffReasons} />
                    </ChartCard>
                  </div>

                  <div className="grid gap-5 xl:grid-cols-2">
                    <TopDocumentsCard docs={data.knowledge.topDocuments} />
                    <ChannelsCard channels={data.channels} />
                  </div>

                  <AgentsCard agents={data.agents} />
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const tabId = (period: Period) => `aba-periodo-${period}`;

/**
 * Abas de período, no mesmo estilo das abas da tela de IA: sublinhado na ativa.
 * Setas, Home e End trocam de aba (padrão de abas da WAI-ARIA).
 */
function PeriodTabs({ value, onChange }: { value: Period; onChange: (period: Period) => void }) {
  const refs = useRef<Partial<Record<Period, HTMLButtonElement | null>>>({});

  const select = (index: number) => {
    const next = periods[(index + periods.length) % periods.length].value;
    onChange(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: periods.length - 1,
    };
    const target = moves[e.key];
    if (target === undefined) return;
    e.preventDefault();
    select(target);
  };

  return (
    <div role="tablist" aria-label="Período" className="flex">
      {periods.map((p, index) => {
        const active = p.value === value;
        return (
          <button
            key={p.value}
            ref={(el) => {
              refs.current[p.value] = el;
            }}
            id={tabId(p.value)}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls="painel-periodo"
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(p.value)}
            onKeyDown={(e) => onKeyDown(e, index)}
            className={cn(
              "relative -mb-px min-h-11 cursor-pointer border-b-2 px-4 text-sm font-medium transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset",
              active
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}

/** Três números que respondem "o atendimento está indo bem?". O resto está nos gráficos. */
function Kpis({ data }: { data: Overview }) {
  const k = data.kpis;
  return (
    <section
      aria-label="Indicadores"
      className="grid divide-y rounded-xl border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0"
    >
      <KpiTile
        label="Conversas"
        value={formatInt(k.conversations.value)}
        current={k.conversations.value}
        previous={k.conversations.previous}
        hint={`${formatInt(k.handoffs.value)} foram para a equipe`}
      />
      <KpiTile
        label="Resolvidas pelo assessor"
        value={formatPercent(k.botResolutionRate.value)}
        current={k.botResolutionRate.value}
        previous={k.botResolutionRate.previous}
      />
      <KpiTile
        label="Tempo até alguém assumir"
        value={formatDuration(k.medianTimeToAssumeSec.value)}
        current={k.medianTimeToAssumeSec.value}
        previous={k.medianTimeToAssumeSec.previous}
        hint="Metade das conversas da fila foi assumida antes disso"
      />
    </section>
  );
}

/**
 * Como cada assistente está indo. Gerente vê o que decide algo para ele (volume e resolução);
 * latência, falhas e tokens são do administrador, que cuida da IA.
 */
function AgentsCard({ agents }: { agents: Overview["agents"] }) {
  const { data: me } = useSession();
  const technical = can(me?.role, "usage:view");
  const th = "border-b px-3 py-2 font-semibold";

  return (
    <ChartCard
      title="Assistentes"
      description={
        technical
          ? "Volume, resolução e desempenho técnico de cada assistente publicado."
          : "Quantas conversas cada assistente atendeu e quantas resolveu sem a equipe."
      }
    >
      <div className="overflow-x-auto">
        <table className={cn("w-full border-collapse text-sm", technical && "min-w-[720px]")}>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className={cn(th, "pl-0")}>Assistente</th>
              <th className={cn(th, "text-right")}>Conversas</th>
              <th className={th}>Resolvidas</th>
              {technical && (
                <>
                  <th className={cn(th, "text-right")}>Resposta (mediana)</th>
                  <th className={cn(th, "text-right")}>Resposta (95%)</th>
                  <th className={cn(th, "text-right")}>Falhas</th>
                  <th className={cn(th, "pr-0 text-right")}>Tokens</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {agents.map((a) => (
              <tr key={a.id} className="border-b last:border-0">
                <td className="py-3 pr-3">
                  <span className="flex items-center gap-2">
                    <Tile seed={a.name} size={18} />
                    <span>
                      <span className="font-semibold">{a.name}</span>{" "}
                      <span className="text-muted-foreground">{a.version}</span>
                    </span>
                  </span>
                </td>
                <td className="px-3 py-3 text-right">{formatInt(a.conversations)}</td>
                <td className="px-3 py-3">
                  <span className="flex items-center gap-2">
                    <span
                      className="hidden h-2 w-24 overflow-hidden rounded-full sm:block"
                      style={fill("track")}
                      aria-hidden="true"
                    >
                      <span
                        className="block h-full rounded-full"
                        style={{ ...fill("bot"), width: formatPercent(a.resolutionRate) }}
                      />
                    </span>
                    <span className="tabular-nums">{formatPercent(a.resolutionRate)}</span>
                  </span>
                </td>
                {technical && (
                  <>
                    <td className="px-3 py-3 text-right">{formatMs(a.p50LatencyMs)}</td>
                    <td className="px-3 py-3 text-right">{formatMs(a.p95LatencyMs)}</td>
                    <td className="px-3 py-3 text-right">
                      {a.failures > 0 ? (
                        <span className="inline-flex items-center gap-1 text-warning">
                          <CircleAlert aria-hidden="true" className="size-3.5" />
                          {formatInt(a.failures)}
                        </span>
                      ) : (
                        "0"
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right">{formatCompact(a.tokens)}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
}

function TopDocumentsCard({ docs }: { docs: Overview["knowledge"]["topDocuments"] }) {
  const max = Math.max(...docs.map((d) => d.citations), 1);
  return (
    <ChartCard title="Conhecimento mais usado" description="Documentos citados como fonte nas respostas.">
      <ol className="flex flex-col gap-3">
        {docs.map((d) => (
          <li key={d.id} className="flex flex-col gap-1.5">
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                <span className="font-semibold">{d.title}</span>{" "}
                <span className="text-muted-foreground">· {d.base}</span>
              </span>
              <span className="shrink-0 tabular-nums">{formatInt(d.citations)}</span>
            </span>
            <span className="h-1.5 overflow-hidden rounded-full" style={fill("track")} aria-hidden="true">
              <span
                className="block h-full rounded-full"
                style={{ ...fill("bot"), width: `${(d.citations / max) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ol>
    </ChartCard>
  );
}

function UnansweredCard({ items }: { items: Overview["knowledge"]["unanswered"] }) {
  return (
    <ChartCard
      title="Perguntas sem resposta"
      description="O assessor não achou a resposta e transferiu. Cada uma é uma lacuna no conhecimento."
      action={
        items.length > 0 && (
          <Button asChild size="sm" variant="outline">
            <Link href={routes.knowledge}>Adicionar conhecimento</Link>
          </Button>
        )
      }
    >
      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">Nenhuma no período. O conhecimento está dando conta.</p>
      )}
      <ul className="flex flex-col divide-y empty:hidden">
        {items.map((q) => (
          <li key={q.question} className="flex items-start gap-3 py-2.5 first:pt-0">
            <MessageCircleQuestion aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm">{q.question}</span>
              <span className="text-xs text-muted-foreground">Última vez {formatRelative(q.lastAt)}</span>
            </span>
            <Badge variant="neutral" className="tabular-nums">
              {formatInt(q.count)}×
            </Badge>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}

function ChannelsCard({ channels }: { channels: Overview["channels"] }) {
  return (
    <ChartCard title="Canais" description="Conversas e mensagens que não chegaram, por canal.">
      <ul className="flex flex-col divide-y">
        {channels.map((c) => (
          <li key={c.channel} className="flex items-center justify-between gap-3 py-2.5 text-sm first:pt-0">
            <span className="font-semibold">{channelLabels[c.channel]}</span>
            <span className="flex items-center gap-4">
              <span className="tabular-nums">{formatInt(c.conversations)} conversas</span>
              {c.errors > 0 ? (
                <Badge variant="warning">
                  <CircleAlert aria-hidden="true" />
                  {formatInt(c.errors)} {c.errors === 1 ? "erro" : "erros"}
                </Badge>
              ) : (
                <Badge variant="success">Sem erros</Badge>
              )}
            </span>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Carregando painel">
      <Skeleton className="h-48 rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-[3fr_2fr]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
