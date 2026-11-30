/**
 * IA simulada: provedores, catálogo de modelos com preço, modelo por etapa, orçamento e
 * um histórico de uso gerado de forma determinística (o mesmo dia dá sempre o mesmo número).
 */
import type {
  AiConfig,
  AiModel,
  Budget,
  ProviderId,
  StageConfig,
  StageId,
  Usage,
  UsagePeriod,
} from "@/features/ai/types";

import { ApiError } from "../errors";

const MODELS: AiModel[] = [
  { id: "gpt-4.1-mini", provider: "openai", name: "GPT-4.1 mini", stages: ["router", "specialists", "ocr"], tier: "fast", estimatedPer1k: 4.8 },
  { id: "gpt-4.1", provider: "openai", name: "GPT-4.1", stages: ["router", "specialists", "ocr"], tier: "best", estimatedPer1k: 24.5 },
  { id: "text-embedding-3-small", provider: "openai", name: "text-embedding-3-small", stages: ["embeddings"], tier: "fast", estimatedPer1k: 0.2 },
  { id: "gemini-2.5-flash", provider: "gemini", name: "Gemini 2.5 Flash", stages: ["router", "specialists", "ocr"], tier: "fast", estimatedPer1k: 3.1 },
  { id: "gemini-2.5-pro", provider: "gemini", name: "Gemini 2.5 Pro", stages: ["router", "specialists", "ocr"], tier: "best", estimatedPer1k: 19.8 },
  { id: "gemini-embedding", provider: "gemini", name: "Gemini Embedding", stages: ["embeddings"], tier: "balanced", estimatedPer1k: 0.3 },
  { id: "claude-haiku", provider: "anthropic", name: "Claude Haiku", stages: ["router", "specialists", "ocr"], tier: "fast", estimatedPer1k: 6.2 },
  { id: "claude-sonnet", provider: "anthropic", name: "Claude Sonnet", stages: ["router", "specialists", "ocr"], tier: "balanced", estimatedPer1k: 17.9 },
];

const keyPrefix: Record<ProviderId, string> = { openai: "sk-", gemini: "AIza", anthropic: "sk-ant-" };

const now = () => new Date().toISOString();

function seed(): AiConfig {
  return {
    providers: [
      { id: "openai", status: "connected", keyMasked: "sk-••••Q7aT", checkedAt: now(), errorMessage: null },
      { id: "gemini", status: "connected", keyMasked: "AIza••••x9Lm", checkedAt: now(), errorMessage: null },
      { id: "anthropic", status: "connected", keyMasked: "sk-ant-••••2PwE", checkedAt: now(), errorMessage: null },
    ],
    models: MODELS,
    stages: [
      { stage: "router", modelId: "gemini-2.5-flash", fallbackModelId: "gpt-4.1-mini" },
      { stage: "specialists", modelId: "claude-sonnet", fallbackModelId: "gpt-4.1" },
      { stage: "embeddings", modelId: "text-embedding-3-small", fallbackModelId: null },
      { stage: "ocr", modelId: "gemini-2.5-flash", fallbackModelId: null },
    ],
    budget: { monthlyLimit: 1500, onLimit: "alert" },
  };
}

let state = seed();

export function resetAi() {
  state = seed();
}

const clone = <T>(value: T): T => structuredClone(value);
const model = (id: string) => MODELS.find((m) => m.id === id);

export function getAiConfig() {
  return clone(state);
}

export function saveKey(provider: ProviderId, body: { key: string }) {
  const key = body.key.trim();
  if (!key.startsWith(keyPrefix[provider]) || key.length < 20) {
    throw new ApiError(422, {
      code: "invalid_key",
      message: `Essa chave não parece do ${provider === "openai" ? "OpenAI" : provider === "gemini" ? "Gemini" : "Claude"}. Ela começa com ${keyPrefix[provider]}.`,
    });
  }
  // No backend: uma chamada barata (listar modelos) para validar antes de salvar cifrada.
  if (key.includes("invalida")) {
    throw new ApiError(422, { code: "key_rejected", message: "O provedor recusou essa chave. Ela pode ter sido revogada." });
  }
  const p = state.providers.find((x) => x.id === provider)!;
  Object.assign(p, {
    status: "connected",
    keyMasked: `${keyPrefix[provider]}••••${key.slice(-4)}`,
    checkedAt: now(),
    errorMessage: null,
  });
  return getAiConfig();
}

export function removeKey(provider: ProviderId) {
  const inUse = state.stages.filter(
    (s) => model(s.modelId)?.provider === provider || (s.fallbackModelId && model(s.fallbackModelId)?.provider === provider),
  );
  if (inUse.length) {
    throw new ApiError(409, {
      code: "provider_in_use",
      message: "Este provedor está em uso numa etapa. Troque o modelo dessa etapa antes de remover a chave.",
    });
  }
  Object.assign(state.providers.find((x) => x.id === provider)!, { status: "disconnected", keyMasked: null, errorMessage: null });
  return getAiConfig();
}

export function saveStage(stage: StageId, body: StageConfig) {
  for (const id of [body.modelId, body.fallbackModelId]) {
    if (!id) continue;
    const m = model(id);
    if (!m || !m.stages.includes(stage)) throw new ApiError(422, { code: "model_not_allowed", message: "Esse modelo não serve para esta etapa." });
    if (state.providers.find((p) => p.id === m.provider)?.status !== "connected") {
      throw new ApiError(422, { code: "provider_not_connected", message: "Conecte a chave do provedor antes de usar este modelo." });
    }
  }
  if (body.fallbackModelId === body.modelId) {
    throw new ApiError(422, { code: "same_fallback", message: "O modelo reserva precisa ser diferente do principal." });
  }
  const s = state.stages.find((x) => x.stage === stage)!;
  s.modelId = body.modelId;
  s.fallbackModelId = body.fallbackModelId;
  return getAiConfig();
}

export function saveBudget(body: Budget) {
  state.budget = { monthlyLimit: body.monthlyLimit, onLimit: body.onLimit };
  return getAiConfig();
}

// ---------- uso ----------

/** Número pseudoaleatório estável por texto (o mesmo dia dá sempre o mesmo valor). */
function noise(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

const round2 = (v: number) => Math.round(v * 100) / 100;
const iso = (d: Date) => d.toISOString().slice(0, 10);

function dayCost(date: string) {
  const weekend = [0, 6].includes(new Date(`${date}T12:00:00`).getDay());
  const k = weekend ? 0.55 : 1;
  return {
    openai: round2((9 + noise(`o${date}`) * 5) * k),
    gemini: round2((2.5 + noise(`g${date}`) * 2) * k),
    anthropic: round2((26 + noise(`a${date}`) * 12) * k),
  };
}

function days(from: Date, to: Date) {
  const list: string[] = [];
  for (const d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) list.push(iso(d));
  return list;
}

const sumDays = (list: string[]) =>
  list.reduce((acc, d) => {
    const c = dayCost(d);
    return acc + c.openai + c.gemini + c.anthropic;
  }, 0);

const conversationsFor = (list: string[]) => list.reduce((acc, d) => acc + Math.round(70 + noise(`c${d}`) * 40), 0);

export function getUsage(period: UsagePeriod): Usage {
  const today = new Date();
  const start = new Date(today);
  if (period === "month") start.setDate(1);
  else start.setDate(today.getDate() - (period === "7d" ? 6 : 29));
  const current = days(start, today);
  const span = current.length;
  const prevEnd = new Date(start);
  prevEnd.setDate(prevEnd.getDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevEnd.getDate() - (span - 1));
  const previous = days(prevStart, prevEnd);

  const totalCost = round2(sumDays(current));
  const previousTotalCost = round2(sumDays(previous) * 1.06);
  const conversations = conversationsFor(current);
  const previousConversations = conversationsFor(previous);
  const resolvedByAi = Math.round(conversations * 0.58);
  const previousResolved = Math.round(previousConversations * 0.55);

  const monthDays = days(new Date(today.getFullYear(), today.getMonth(), 1), today);
  const spent = round2(sumDays(monthDays));
  const last7 = sumDays(monthDays.slice(-7)) / Math.min(7, monthDays.length);
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const projected = round2(spent + last7 * (daysInMonth - today.getDate()));

  const share: Record<StageId, number> = { router: 0.12, specialists: 0.74, embeddings: 0.03, ocr: 0.11 };
  const byStage = (Object.keys(share) as StageId[]).map((stage) => ({
    stage,
    calls: Math.round(conversations * (stage === "router" ? 6.2 : stage === "specialists" ? 4.1 : stage === "ocr" ? 0.05 : 0.3)),
    tokens: Math.round(totalCost * share[stage] * 52_000),
    cost: round2(totalCost * share[stage]),
  }));

  const byModel = state.stages.flatMap((s) => {
    const stageCost = byStage.find((b) => b.stage === s.stage)!;
    const main = model(s.modelId)!;
    const rows = [
      {
        modelId: main.id,
        provider: main.provider,
        name: main.name,
        calls: Math.round(stageCost.calls * (s.fallbackModelId ? 0.98 : 1)),
        inputTokens: Math.round(stageCost.tokens * 0.82),
        outputTokens: Math.round(stageCost.tokens * 0.18),
        cost: round2(stageCost.cost * (s.fallbackModelId ? 0.97 : 1)),
        fallbackCalls: 0,
      },
    ];
    const fb = s.fallbackModelId ? model(s.fallbackModelId) : undefined;
    if (fb) {
      rows.push({
        modelId: fb.id,
        provider: fb.provider,
        name: fb.name,
        calls: Math.round(stageCost.calls * 0.02),
        inputTokens: Math.round(stageCost.tokens * 0.02),
        outputTokens: Math.round(stageCost.tokens * 0.004),
        cost: round2(stageCost.cost * 0.03),
        fallbackCalls: Math.round(stageCost.calls * 0.02),
      });
    }
    return rows;
  });
  // Um mesmo modelo pode aparecer em mais de uma etapa: junta numa linha.
  const merged = new Map<string, (typeof byModel)[number]>();
  for (const row of byModel) {
    const prev = merged.get(row.modelId);
    merged.set(
      row.modelId,
      prev
        ? {
            ...prev,
            calls: prev.calls + row.calls,
            inputTokens: prev.inputTokens + row.inputTokens,
            outputTokens: prev.outputTokens + row.outputTokens,
            cost: round2(prev.cost + row.cost),
            fallbackCalls: prev.fallbackCalls + row.fallbackCalls,
          }
        : row,
    );
  }

  return {
    period,
    currency: "BRL",
    totalCost,
    previousTotalCost,
    conversations,
    previousConversations,
    resolvedByAi,
    costPerResolved: round2(totalCost / Math.max(resolvedByAi, 1)),
    previousCostPerResolved: round2(previousTotalCost / Math.max(previousResolved, 1)),
    month: { spent, projected, limit: state.budget.monthlyLimit },
    byDay: current.map((date) => ({ date, costs: dayCost(date) })),
    byStage,
    byModel: [...merged.values()].sort((a, b) => b.cost - a.cost),
  };
}
