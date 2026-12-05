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

/** Os mesmos modelos do catálogo do backend (`modules/ai/domain/catalog.py`). */
const CHAT: StageId[] = ["router", "specialists", "ocr"];
const MODELS: AiModel[] = [
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    name: "Claude Haiku 5.5",
    stages: CHAT,
    tier: "fast",
    estimatedPer1k: 1.9,
    perMinute: null,
  },
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    name: "Claude Sonnet 5.5",
    stages: CHAT,
    tier: "balanced",
    estimatedPer1k: 37,
    perMinute: null,
  },
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    name: "Claude Opus 5.5",
    stages: CHAT,
    tier: "best",
    estimatedPer1k: 74,
    perMinute: null,
  },
  {
    id: "gpt-5.4-mini",
    provider: "openai",
    name: "GPT-5.4 mini",
    stages: CHAT,
    tier: "fast",
    estimatedPer1k: 15,
    perMinute: null,
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    name: "GPT-6.2 Sol",
    stages: CHAT,
    tier: "balanced",
    estimatedPer1k: 37,
    perMinute: null,
  },
  {
    id: "gpt-6.2-astra",
    provider: "openai",
    name: "GPT-6.2 Astra",
    stages: CHAT,
    tier: "best",
    estimatedPer1k: 148,
    perMinute: null,
  },
  {
    id: "text-embedding-3-small",
    provider: "openai",
    name: "text-embedding-3-small",
    stages: ["embeddings"],
    tier: "fast",
    estimatedPer1k: 0.2,
    perMinute: null,
  },
  {
    id: "gpt-transcribe",
    provider: "openai",
    name: "GPT Transcribe",
    stages: ["audio"],
    tier: "best",
    estimatedPer1k: 4.95,
    perMinute: 0.0248,
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "gemini",
    name: "Gemini 3.5 Flash-Lite",
    stages: [...CHAT, "audio"],
    tier: "fast",
    estimatedPer1k: 8.4,
    perMinute: 0.0069,
  },
  {
    id: "gemini-3.8-flash",
    provider: "gemini",
    name: "Gemini 3.8 Flash",
    stages: CHAT,
    tier: "balanced",
    estimatedPer1k: 13.5,
    perMinute: null,
  },
  {
    id: "gemini-3.1-pro-preview",
    provider: "gemini",
    name: "Gemini 3.1 Pro",
    stages: CHAT,
    tier: "best",
    estimatedPer1k: 42,
    perMinute: null,
  },
  {
    id: "gemini-embedding-2",
    provider: "gemini",
    name: "Gemini Embedding 2",
    stages: ["embeddings"],
    tier: "balanced",
    estimatedPer1k: 0.6,
    perMinute: null,
  },
];

/** Preço de entrada + saída (US$ por milhão), como o backend compara para o rebaixamento por orçamento. */
const PRICE: Record<string, number> = {
  "claude-haiku-5-5": 0.6,
  "claude-sonnet-5-5": 12,
  "claude-opus-5-5": 24,
  "gpt-5.4-mini": 5.25,
  "gpt-6.2-sol": 12,
  "gpt-6.2-astra": 48,
  "text-embedding-3-small": 0.02,
  "gemini-3.5-flash-lite": 2.8,
  "gemini-3.8-flash": 4.5,
  "gemini-3.1-pro-preview": 14,
  "gemini-embedding-2": 0.2,
};

/** Na etapa Áudio, o backend compara o custo por minuto (US$), não os tokens. */
const AUDIO_PRICE: Record<string, number> = { "gpt-transcribe": 0.0045, "gemini-3.5-flash-lite": 0.00125 };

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
    // Padrão de empresa nova, igual ao backend (decisão 0016): rápido e econômico, com reserva de outro provedor.
    stages: [
      { stage: "router", modelId: "claude-haiku-5-5", fallbackModelId: "gpt-5.4-mini", atCheapest: true },
      { stage: "specialists", modelId: "claude-haiku-5-5", fallbackModelId: "gpt-5.4-mini", atCheapest: true },
      { stage: "embeddings", modelId: "text-embedding-3-small", fallbackModelId: null, atCheapest: true },
      { stage: "ocr", modelId: "claude-opus-5-5", fallbackModelId: null, atCheapest: false },
      { stage: "audio", modelId: "gpt-transcribe", fallbackModelId: "gemini-3.5-flash-lite", atCheapest: false },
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

/**
 * Mesma regra do backend: a etapa está no mais barato quando o principal custa o mesmo (ou menos) que o
 * modelo mais barato da etapa entre os provedores conectados. Aí rebaixar por orçamento não muda nada.
 */
function atCheapest(stage: StageId, modelId: string): boolean {
  const connected = new Set(state.providers.filter((p) => p.status === "connected").map((p) => p.id));
  const options = MODELS.filter((m) => m.stages.includes(stage) && connected.has(m.provider));
  if (!options.length || !model(modelId)) return false;
  const price = stage === "audio" ? AUDIO_PRICE : PRICE;
  return price[modelId] <= Math.min(...options.map((m) => price[m.id]));
}

export function getAiConfig() {
  state.stages = state.stages.map((s) => ({ ...s, atCheapest: atCheapest(s.stage, s.modelId) }));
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
    throw new ApiError(422, {
      code: "key_rejected",
      message: "O provedor recusou essa chave. Ela pode ter sido revogada.",
    });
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
    (s) =>
      model(s.modelId)?.provider === provider || (s.fallbackModelId && model(s.fallbackModelId)?.provider === provider),
  );
  if (inUse.length) {
    throw new ApiError(409, {
      code: "provider_in_use",
      message: "Este provedor está em uso numa etapa. Troque o modelo dessa etapa antes de remover a chave.",
    });
  }
  Object.assign(
    state.providers.find((x) => x.id === provider)!,
    { status: "disconnected", keyMasked: null, errorMessage: null },
  );
  return getAiConfig();
}

export function saveStage(stage: StageId, body: Omit<StageConfig, "atCheapest">) {
  for (const id of [body.modelId, body.fallbackModelId]) {
    if (!id) continue;
    const m = model(id);
    if (!m || !m.stages.includes(stage))
      throw new ApiError(422, { code: "model_not_allowed", message: "Esse modelo não serve para esta etapa." });
    if (state.providers.find((p) => p.id === m.provider)?.status !== "connected") {
      throw new ApiError(422, {
        code: "provider_not_connected",
        message: "Conecte a chave do provedor antes de usar este modelo.",
      });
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

  const share: Record<StageId, number> = { router: 0.12, specialists: 0.72, embeddings: 0.03, ocr: 0.11, audio: 0.02 };
  const callsPerConversation: Record<StageId, number> = {
    router: 6.2,
    specialists: 4.1,
    embeddings: 0.3,
    ocr: 0.05,
    audio: 0.2,
  };
  const byStage = (Object.keys(share) as StageId[]).map((stage) => {
    const calls = Math.round(conversations * callsPerConversation[stage]);
    return {
      stage,
      calls,
      tokens: Math.round(totalCost * share[stage] * 52_000),
      cost: round2(totalCost * share[stage]),
      // Áudio: ~40 s por mensagem de voz.
      seconds: stage === "audio" ? calls * 40 : 0,
    };
  });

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
    // Cache dos provedores: parte da entrada vem do cache, mais barata. Os custos acima já contam o desconto.
    cache: {
      readTokens: Math.round(byStage.reduce((n, s) => n + s.tokens, 0) * 0.82 * 0.55),
      writeTokens: Math.round(byStage.reduce((n, s) => n + s.tokens, 0) * 0.82 * 0.06),
      savings: round2(totalCost * 0.31),
    },
  };
}
