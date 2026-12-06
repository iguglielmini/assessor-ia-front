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
    for (const stage of ["router", "specialists", "ocr"] as const) {
      saveStage(stage, { stage, modelId: "gpt-6.2-sol", fallbackModelId: "gemini-3.1-pro-preview" });
    }
    expect(removeKey("anthropic").providers.find((p) => p.id === "anthropic")?.status).toBe("disconnected");
    expect(() => saveStage("router", { stage: "router", modelId: "claude-haiku-5-5", fallbackModelId: null })).toThrow(
      /Conecte/,
    );
    expect(() =>
      saveStage("embeddings", { stage: "embeddings", modelId: "gpt-6.2-sol", fallbackModelId: null }),
    ).toThrow(/não serve/);
    expect(getAiConfig().stages.find((s) => s.stage === "specialists")?.modelId).toBe("gpt-6.2-sol");
  });

  it("empresa nova começa com os mesmos modelos padrão do backend", () => {
    expect(getAiConfig().stages).toEqual([
      { stage: "router", modelId: "claude-haiku-5-5", fallbackModelId: "gpt-5.4-mini", atCheapest: true },
      { stage: "specialists", modelId: "claude-haiku-5-5", fallbackModelId: "gpt-5.4-mini", atCheapest: true },
      { stage: "embeddings", modelId: "text-embedding-3-small", fallbackModelId: null, atCheapest: true },
      { stage: "ocr", modelId: "claude-opus-5-5", fallbackModelId: null, atCheapest: false },
      // Áudio (decisão 0018): o Flash-Lite custa menos por minuto, então o padrão não é o mais barato.
      { stage: "audio", modelId: "gpt-transcribe", fallbackModelId: "gemini-3.5-flash-lite", atCheapest: false },
    ]);
  });

  it("indica a etapa que já está no modelo mais barato entre os provedores conectados", () => {
    const stage = (id: string) => getAiConfig().stages.find((s) => s.stage === id)!;
    saveStage("specialists", { stage: "specialists", modelId: "claude-sonnet-5-5", fallbackModelId: null });
    expect(stage("specialists").atCheapest).toBe(false);
    // O mais barato depende dos provedores conectados. Sem a Anthropic, o GPT-5.4 mini ainda perde para o
    // Flash-Lite do Gemini; sem o Gemini também, ele é o mais barato que sobra.
    for (const s of ["router", "specialists", "ocr"] as const) {
      saveStage(s, { stage: s, modelId: "gpt-5.4-mini", fallbackModelId: null });
    }
    removeKey("anthropic");
    expect(stage("router").atCheapest).toBe(false);
    // O Gemini também é o reserva do Áudio: sai de lá antes de remover a chave.
    saveStage("audio", { stage: "audio", modelId: "gpt-transcribe", fallbackModelId: null });
    removeKey("gemini");
    expect(stage("router").atCheapest).toBe(true);
    expect(stage("audio").atCheapest).toBe(true);
  });

  it("uso traz o cache do período", () => {
    const { cache } = getUsage("7d");
    expect(cache.readTokens).toBeGreaterThan(cache.writeTokens);
    expect(cache.savings).toBeGreaterThan(0);
  });

  it("salva o orçamento mensal configurado", () => {
    const config = saveBudget({ monthlyLimit: 750.5, onLimit: "downgrade" });
    expect(config.budget).toEqual({ monthlyLimit: 750.5, onLimit: "downgrade" });
  });
});
