import { describe, expect, it } from "@jest/globals";

import { formatBRL, formatCalls, formatCount, formatShare, formatTokens } from "@/features/ai/format";
import { budgetFormSchema } from "@/features/ai/types";

describe("formatação e validação de custos de IA", () => {
  it("preserva precisão para custos muito pequenos", () => {
    expect(formatBRL(0.005)).toContain("0,005");
    expect(formatBRL(1.25)).toContain("1,25");
    expect(formatCount(1234)).toBe("1.234");
    expect(formatTokens(12_000)).toMatch(/12\s?mil/i);
  });

  it("não mostra R$ 0,00 nem 0% para uma etapa que custou pouco", () => {
    // Busca no conhecimento: ~28 mil tokens no modelo de embedding custam cerca de R$ 0,003.
    expect(formatBRL(0.0032)).toMatch(/R\$\s?0,003$/);
    expect(formatBRL(0.0003)).toMatch(/^< R\$\s?0,001$/);
    expect(formatBRL(0)).toMatch(/R\$\s?0,00$/);
    expect(formatShare(0.0032, 2.12)).toBe("<1%");
    expect(formatShare(1.61, 2.12)).toBe("76%");
    expect(formatShare(0, 2.12)).toBe("0%");
    expect(formatShare(1, 0)).toBe("0%");
  });

  it("concorda chamada com o número", () => {
    expect(formatCalls(1)).toBe("1 chamada");
    expect(formatCalls(0)).toBe("0 chamadas");
    expect(formatCalls(1234)).toBe("1.234 chamadas");
  });

  it("aceita limite vazio ou valor positivo com até duas casas", () => {
    expect(budgetFormSchema.safeParse({ limit: "", onLimit: "alert" }).success).toBe(true);
    expect(budgetFormSchema.safeParse({ limit: "750,50", onLimit: "downgrade" }).success).toBe(true);
    expect(budgetFormSchema.safeParse({ limit: "0", onLimit: "alert" }).success).toBe(false);
    expect(budgetFormSchema.safeParse({ limit: "12,345", onLimit: "alert" }).success).toBe(false);
  });
});
