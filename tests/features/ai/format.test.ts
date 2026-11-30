import { describe, expect, it } from "@jest/globals";

import { formatBRL, formatCount, formatTokens } from "@/features/ai/format";
import { budgetFormSchema } from "@/features/ai/types";

describe("formatação e validação de custos de IA", () => {
  it("preserva precisão para custos muito pequenos", () => {
    expect(formatBRL(0.005)).toContain("0,005");
    expect(formatBRL(1.25)).toContain("1,25");
    expect(formatCount(1234)).toBe("1.234");
    expect(formatTokens(12_000)).toMatch(/12\s?mil/i);
  });

  it("aceita limite vazio ou valor positivo com até duas casas", () => {
    expect(budgetFormSchema.safeParse({ limit: "", onLimit: "alert" }).success).toBe(true);
    expect(budgetFormSchema.safeParse({ limit: "750,50", onLimit: "downgrade" }).success).toBe(true);
    expect(budgetFormSchema.safeParse({ limit: "0", onLimit: "alert" }).success).toBe(false);
    expect(budgetFormSchema.safeParse({ limit: "12,345", onLimit: "alert" }).success).toBe(false);
  });
});
