/**
 * Números sintéticos do painel para a API simulada.
 * Determinísticos por período, para a tela não mudar a cada recarga.
 */
import type { ConversationDetail } from "@/features/conversations/types";
import type { Live, Overview, Period } from "@/features/reports/types";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit" });
const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });

function timeline(period: Period, rand: () => number): Overview["timeline"] {
  if (period === "today") {
    return Array.from({ length: 12 }, (_, i) => {
      const hour = 8 + i;
      const peak = hour >= 10 && hour <= 16 ? 1.6 : 0.8;
      const total = Math.round((6 + rand() * 8) * peak);
      const handedOff = Math.round(total * (0.18 + rand() * 0.15));
      return { label: `${hour}h`, botResolved: total - handedOff, handedOff };
    });
  }
  const days = period === "7d" ? 7 : 30;
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(Date.now() - (days - 1 - i) * 86_400_000);
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const total = Math.round((weekend ? 18 : 42) + rand() * 22);
    const handedOff = Math.round(total * (0.17 + rand() * 0.14));
    const label = days === 7 ? weekday.format(date).replace(".", "") : dayMonth.format(date);
    return { label, botResolved: total - handedOff, handedOff };
  });
}

export function mockOverview(period: Period): Overview {
  const rand = seeded(period === "today" ? 11 : period === "7d" ? 7 : 30);
  const scale = period === "today" ? 0.15 : period === "7d" ? 1 : 4.2;
  const line = timeline(period, rand);
  const conversations = line.reduce((n, d) => n + d.botResolved + d.handedOff, 0);
  const handoffs = line.reduce((n, d) => n + d.handedOff, 0);
  const auto = Math.round(handoffs * 0.62);
  const s = (n: number) => Math.max(0, Math.round(n * scale));

  const reasons: Overview["handoffReasons"] = [
    { reason: "no_answer", auto: Math.round(auto * 0.33), manual: s(4) },
    { reason: "system_action", auto: Math.round(auto * 0.3), manual: s(3) },
    { reason: "customer_requested", auto: Math.round(auto * 0.22), manual: s(2) },
    { reason: "complaint", auto: Math.round(auto * 0.1), manual: s(9) },
    { reason: "negotiation", auto: 0, manual: s(5) },
    // Regras de encaminhamento da empresa: só o atendimento automático usa.
    { reason: "rule", auto: Math.round(auto * 0.05), manual: 0 },
    { reason: "other", auto: 0, manual: s(2) },
  ];
  const manual = reasons.reduce((n, r) => n + r.manual, 0);

  return {
    period,
    generatedAt: new Date(Date.now() - 45_000).toISOString(),
    kpis: {
      conversations: { value: conversations, previous: Math.round(conversations * 0.88) },
      botResolutionRate: { value: 1 - handoffs / conversations, previous: 0.7 },
      handoffs: { value: auto + manual, previous: Math.round((auto + manual) * 1.08), auto, manual },
      medianTimeToAssumeSec: { value: 162, previous: 214 },
      p95FirstResponseMs: { value: 4200, previous: 4900 },
      failedRuns: { value: s(3), previous: s(5) },
    },
    timeline: line,
    handoffReasons: reasons,
    agents: [
      {
        id: "a_vendas",
        name: "Vendas",
        version: "v3",
        conversations: Math.round(conversations * 0.71),
        resolutionRate: 0.76,
        p50LatencyMs: 2300,
        p95LatencyMs: 4400,
        failures: s(2),
        tokens: s(412_000),
      },
      {
        id: "a_produtos",
        name: "Produtos",
        version: "v2",
        conversations: Math.round(conversations * 0.43),
        resolutionRate: 0.81,
        p50LatencyMs: 1800,
        p95LatencyMs: 3600,
        failures: s(1),
        tokens: s(268_000),
      },
      {
        id: "a_posvenda",
        name: "Pós-venda",
        version: "v1",
        conversations: Math.round(conversations * 0.17),
        resolutionRate: 0.58,
        p50LatencyMs: 2900,
        p95LatencyMs: 6100,
        failures: 0,
        tokens: s(119_000),
      },
    ],
    knowledge: {
      topDocuments: [
        { id: "d1", title: "Política de trocas.pdf", base: "Políticas de troca", citations: s(96) },
        { id: "d2", title: "Guia de numeração.pdf", base: "Manual de produtos", citations: s(71) },
        { id: "d3", title: "Frete grátis Nordeste", base: "Promoções", citations: s(44) },
        { id: "d4", title: "Prazos de entrega", base: "Entregas e frete", citations: s(32) },
        { id: "d5", title: "Garantia de fábrica.pdf", base: "Garantia e assistência", citations: s(12) },
      ],
      unanswered: [
        {
          question: "Vocês parcelam em quantas vezes sem juros?",
          count: s(14) || 1,
          lastAt: new Date(Date.now() - 25 * 60_000).toISOString(),
        },
        {
          question: "Tem loja física em Campina Grande?",
          count: s(9) || 1,
          lastAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
        },
        {
          question: "Posso retirar o pedido na loja?",
          count: s(7) || 1,
          lastAt: new Date(Date.now() - 26 * 3_600_000).toISOString(),
        },
        {
          question: "A bota Serra é impermeável mesmo na chuva forte?",
          count: s(4) || 1,
          lastAt: new Date(Date.now() - 50 * 3_600_000).toISOString(),
        },
      ],
    },
    channels: [
      { channel: "whatsapp", conversations: Math.round(conversations * 0.58), errors: s(3) },
      { channel: "telegram", conversations: Math.round(conversations * 0.34), errors: 0 },
      { channel: "internal", conversations: Math.round(conversations * 0.08), errors: 0 },
    ],
  };
}

/** A fila "agora" vem do estado real das conversas simuladas, então reage aos transbordos feitos na tela. */
export function mockLive(conversations: ConversationDetail[]): Live {
  const queue = conversations.filter((c) => c.mode === "queue");
  const longest = queue.reduce((max, c) => {
    const since = c.handoff ? Date.now() - new Date(c.handoff.at).getTime() : 0;
    return Math.max(max, since);
  }, 0);
  return {
    inQueue: queue.length,
    inProgress: conversations.filter((c) => c.mode === "human").length,
    botActive: conversations.filter((c) => c.mode === "bot").length,
    longestWaitSec: Math.round(longest / 1000),
    updatedAt: new Date().toISOString(),
  };
}
