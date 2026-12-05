import { z } from "zod";

/**
 * Contratos de IA. Alinhados com o módulo ai do FastAPI.
 *
 * As chaves dos provedores são da plataforma e só o administrador as vê (mascaradas).
 * Cada chamada de modelo vira um registro em llm_usage (provedor, modelo, etapa, agente,
 * conversa, tokens, latência). O custo é calculado no backend por uma tabela de preços
 * versionada e convertido para reais. O front só lê agregados, nunca calcula custo.
 */

export const providerIdSchema = z.enum(["openai", "gemini", "anthropic"]);
export type ProviderId = z.infer<typeof providerIdSchema>;

/** Etapas do atendimento que usam modelo. */
export const stageIdSchema = z.enum(["router", "specialists", "embeddings", "ocr", "audio"]);
export type StageId = z.infer<typeof stageIdSchema>;

export const providerSchema = z.object({
  id: providerIdSchema,
  status: z.enum(["connected", "disconnected", "error"]),
  keyMasked: z.string().nullable(),
  checkedAt: z.iso.datetime().nullable(),
  errorMessage: z.string().nullable(),
});

/** Item do catálogo de modelos, com o preço vigente da tabela de preços. */
export const modelSchema = z.object({
  id: z.string(),
  provider: providerIdSchema,
  name: z.string(),
  /** Etapas em que o modelo pode ser usado (um modelo de embeddings não serve para conversar). */
  stages: z.array(stageIdSchema),
  tier: z.enum(["fast", "balanced", "best"]),
  /** Custo estimado por mil conversas nessa etapa, em reais, pela média de tokens da empresa. */
  estimatedPer1k: z.number(),
  /** Custo por minuto de áudio, em reais, nos modelos que transcrevem (etapa Áudio). null nos outros. */
  perMinute: z.number().nullable(),
});

export const stageConfigSchema = z.object({
  stage: stageIdSchema,
  modelId: z.string(),
  /** Usado quando o provedor principal falha ou demora demais. */
  fallbackModelId: z.string().nullable(),
  /**
   * O principal já é o mais barato da etapa entre os provedores conectados: rebaixar por orçamento
   * não muda nada nela, só o alerta vale.
   */
  atCheapest: z.boolean(),
});

export const budgetSchema = z.object({
  /** Limite do mês em reais. null: sem limite. */
  monthlyLimit: z.number().nullable(),
  /** Quando chegar no limite: só avisar ou trocar para os modelos mais baratos. */
  onLimit: z.enum(["alert", "downgrade"]),
});

export const aiConfigSchema = z.object({
  providers: z.array(providerSchema),
  models: z.array(modelSchema),
  stages: z.array(stageConfigSchema),
  budget: budgetSchema,
});

export const usagePeriodSchema = z.enum(["7d", "30d", "month"]);
export type UsagePeriod = z.infer<typeof usagePeriodSchema>;

export const usageSchema = z.object({
  period: usagePeriodSchema,
  currency: z.literal("BRL"),
  totalCost: z.number(),
  previousTotalCost: z.number(),
  conversations: z.number().int(),
  previousConversations: z.number().int(),
  resolvedByAi: z.number().int(),
  /** Custo dividido pelas conversas resolvidas pela IA, sem transbordo. */
  costPerResolved: z.number(),
  previousCostPerResolved: z.number(),
  month: z.object({
    spent: z.number(),
    /** Quanto o mês deve fechar no ritmo dos últimos 7 dias. */
    projected: z.number(),
    limit: z.number().nullable(),
  }),
  byDay: z.array(
    z.object({
      date: z.iso.date(),
      costs: z.record(providerIdSchema, z.number()),
    }),
  ),
  byStage: z.array(
    z.object({
      stage: stageIdSchema,
      calls: z.number().int(),
      tokens: z.number().int(),
      cost: z.number(),
      /** Segundos de áudio transcritos no período (só a etapa Áudio; 0 nas outras). */
      seconds: z.number().int(),
    }),
  ),
  byModel: z.array(
    z.object({
      modelId: z.string(),
      provider: providerIdSchema,
      name: z.string(),
      calls: z.number().int(),
      inputTokens: z.number().int(),
      outputTokens: z.number().int(),
      cost: z.number(),
      /** Chamadas que caíram neste modelo por falha do principal. */
      fallbackCalls: z.number().int(),
    }),
  ),
  /** Cache dos provedores no período. Os tokens já estão dentro dos tokens de entrada de `byModel`. */
  cache: z.object({
    readTokens: z.number().int(),
    writeTokens: z.number().int(),
    /** Quanto o cache economizou, em reais. Pode ser negativo quando gravar custou mais que ler economizou. */
    savings: z.number(),
  }),
});

export type AiProvider = z.infer<typeof providerSchema>;
export type AiModel = z.infer<typeof modelSchema>;
export type StageConfig = z.infer<typeof stageConfigSchema>;
/** O que a tela envia ao salvar a etapa (`atCheapest` é calculado pelo backend). */
export type StageInput = Omit<StageConfig, "atCheapest">;
export type Budget = z.infer<typeof budgetSchema>;
export type AiConfig = z.infer<typeof aiConfigSchema>;
export type Usage = z.infer<typeof usageSchema>;

export const budgetFormSchema = z.object({
  limit: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d+([.,]\d{1,2})?$/.test(v) && Number(v.replace(",", ".")) > 0), {
      message: "Informe um valor em reais, como 500 ou 750,50. Deixe vazio para não ter limite.",
    }),
  onLimit: budgetSchema.shape.onLimit,
});
export type BudgetForm = z.infer<typeof budgetFormSchema>;
