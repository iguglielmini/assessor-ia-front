import { describe, expect, it } from "@jest/globals";

import {
  routerFormSchema,
  specialistFormSchema,
  textToExamples,
  examplesToText,
} from "@/features/agents/types";

const specialistForm = {
  name: "Entregas",
  intent: "Responde dúvidas sobre prazos e valores de frete.",
  examples: "Qual o prazo?\nQuanto custa o frete?",
  instructions: "Consulte as informações de entrega e responda com clareza.",
  baseIds: ["base-1"],
  canHandoff: true,
  active: true,
};

describe("contratos dos agentes", () => {
  it("converte exemplos entre formulário multilinha e lista, limitando a vinte", () => {
    expect(examplesToText(["Prazo de entrega", "Valor do frete"])).toBe("Prazo de entrega\nValor do frete");
    const lines = Array.from({ length: 22 }, (_, index) => ` Exemplo ${index + 1} `).join("\n\n");
    expect(textToExamples(lines)).toHaveLength(20);
    expect(textToExamples(lines)[0]).toBe("Exemplo 1");
    expect(textToExamples(" \n \n")).toEqual([]);
  });

  it("valida os campos obrigatórios do especialista", () => {
    expect(specialistFormSchema.safeParse(specialistForm).success).toBe(true);
    expect(specialistFormSchema.safeParse({ ...specialistForm, intent: "curto" }).success).toBe(false);
    expect(specialistFormSchema.safeParse({ ...specialistForm, name: " " }).success).toBe(false);
  });

  it("restringe a confiança, o número de intenções e as regras do roteador", () => {
    const router = {
      guidelines: "Responda de forma clara e educada.",
      fallback: "ask",
      confidenceThreshold: 0.6,
      maxIntentsPerMessage: 2,
      reviewAnswers: true,
      handoffRules: { noAnswer: true, customerAsks: true, misunderstandings: 2, toolFailure: true, alwaysHuman: [] },
    };
    expect(routerFormSchema.safeParse(router).success).toBe(true);
    const rules = (alwaysHuman: string[]) => ({ ...router, handoffRules: { ...router.handoffRules, alwaysHuman } });
    expect(routerFormSchema.safeParse(rules(["  Menciona Procon  ", "Saúde"])).data?.handoffRules.alwaysHuman).toEqual([
      "Menciona Procon",
      "Saúde",
    ]);
    // Até 10 situações, de 3 a 120 caracteres, sem repetir (sem diferenciar maiúsculas).
    expect(routerFormSchema.safeParse(rules(Array.from({ length: 11 }, (_, i) => `regra ${i}`))).success).toBe(false);
    expect(routerFormSchema.safeParse(rules(["x".repeat(121)])).success).toBe(false);
    expect(routerFormSchema.safeParse(rules(["ok"])).success).toBe(false);
    const repeated = routerFormSchema.safeParse(rules(["Saúde", "SAÚDE"]));
    expect(repeated.error?.issues[0]).toMatchObject({
      path: ["handoffRules", "alwaysHuman", 1],
      message: "Essa situação já está na lista.",
    });
    expect(routerFormSchema.safeParse({ ...router, confidenceThreshold: 0.1 }).success).toBe(false);
    expect(routerFormSchema.safeParse({ ...router, maxIntentsPerMessage: 4 }).success).toBe(false);
  });
});
