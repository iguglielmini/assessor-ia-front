import { api } from "@/lib/api/client";

import { aiConfigSchema, usageSchema, type Budget, type ProviderId, type StageConfig, type UsagePeriod } from "./types";

export const aiApi = {
  config: () => api.get("/ai/config", { schema: aiConfigSchema }),

  usage: (period: UsagePeriod) => api.get("/ai/usage", { query: { period }, schema: usageSchema }),

  /** Valida a chave com uma chamada barata ao provedor e salva cifrada. */
  saveKey: (provider: ProviderId, key: string) =>
    api.put(`/ai/providers/${provider}`, { key }, { schema: aiConfigSchema }),

  removeKey: (provider: ProviderId) => api.delete(`/ai/providers/${provider}`, { schema: aiConfigSchema }),

  saveStage: (config: StageConfig) => api.put(`/ai/stages/${config.stage}`, config, { schema: aiConfigSchema }),

  saveBudget: (budget: Budget) => api.put("/ai/budget", budget, { schema: aiConfigSchema }),
};
