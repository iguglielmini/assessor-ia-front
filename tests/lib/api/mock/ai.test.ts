import { beforeEach, describe, expect, it } from "@jest/globals";

import { usageSchema } from "@/features/ai/types";
import { can } from "@/lib/permissions";

import { ApiError } from "@/lib/api/errors";
import { getAiConfig, getUsage, removeKey, resetAi, saveBudget, saveKey, saveStage } from "@/lib/api/mock/ai";

beforeEach(() => resetAi());

describe("IA", () => {
  it("só o administrador vê custo e modelos", () => {
    expect(can("admin", "usage:view")).toBe(true);
    expect(can("manager", "usage:view")).toBe(false);
  });

  it("uso segue o contrato e os totais batem", () => {
    for (const period of ["7d", "30d", "month"] as const) {
      const usage = usageSchema.parse(getUsage(period));
      const byDay = usage.byDay.reduce((acc, d) => acc + d.costs.openai + d.costs.gemini + d.costs.anthropic, 0);
      expect(byDay).toBeCloseTo(usage.totalCost, 0);
      const byStage = usage.byStage.reduce((acc, s) => acc + s.cost, 0);
      expect(byStage).toBeCloseTo(usage.totalCost, 0);
    }
  });

  it("valida a chave e nunca devolve a chave inteira", () => {
    expect(() => saveKey("openai", { key: "AIza123" })).toThrow(ApiError);
    expect(() => saveKey("openai", { key: "sk-proj-invalida-abcdefghijkl" })).toThrow(/provedor recusou/);
    const key = "sk-proj-abcdefghijklmnopqrstuvWXYZ";
    const config = saveKey("openai", { key });
    expect(JSON.stringify(config)).not.toContain(key);
    expect(config.providers.find((p) => p.id === "openai")?.keyMasked).toBe("sk-••••WXYZ");
  });

  it("não remove chave de provedor em uso nem usa modelo sem chave", () => {
    expect(() => removeKey("anthropic")).toThrow(/em uso/);
    saveStage("specialists", { stage: "specialists", modelId: "gpt-4.1", fallbackModelId: "gemini-2.5-pro" });
    expect(removeKey("anthropic").providers.find((p) => p.id === "anthropic")?.status).toBe("disconnected");
    expect(() => saveStage("router", { stage: "router", modelId: "claude-haiku", fallbackModelId: null })).toThrow(
      /Conecte/,
    );
    expect(() => saveStage("embeddings", { stage: "embeddings", modelId: "gpt-4.1", fallbackModelId: null })).toThrow(
      /não serve/,
    );
    expect(getAiConfig().stages.find((s) => s.stage === "specialists")?.modelId).toBe("gpt-4.1");
  });

  it("salva o orçamento mensal configurado", () => {
    const config = saveBudget({ monthlyLimit: 750.5, onLimit: "downgrade" });
    expect(config.budget).toEqual({ monthlyLimit: 750.5, onLimit: "downgrade" });
  });
});
