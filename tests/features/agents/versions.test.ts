import { describe, expect, it } from "@jest/globals";

import type { AgentsVersion } from "@/features/agents/types";
import { compareWithLive, describeChanges } from "@/features/agents/versions";

const router: AgentsVersion["router"] = {
  guidelines: "Seja direto.",
  fallback: "ask",
  confidenceThreshold: 0.6,
  maxIntentsPerMessage: 2,
  handoffRules: { noAnswer: true, customerAsks: true, misunderstandings: 2, toolFailure: true, alwaysHuman: [] },
  reviewAnswers: true,
};

const agent = (id: string, name: string, intent = "Assunto") => ({
  id,
  name,
  intent,
  examples: [],
  instructions: "Responda.",
  baseIds: [],
  canHandoff: true,
  active: true,
});

const version = (n: number, specialists: ReturnType<typeof agent>[], r = router): AgentsVersion => ({
  version: n,
  publishedAt: "2026-12-01T12:00:00.000Z",
  publishedBy: "Marina",
  router: r,
  specialists,
});

describe("histórico de versões", () => {
  it("descreve o que mudou em frases curtas", () => {
    const none = { added: [], changed: [], removed: [], routerChanged: false };
    expect(describeChanges(none, true)).toEqual(["Primeira versão colocada no ar."]);
    expect(describeChanges(none, false)).toEqual(["Nenhuma mudança em relação à anterior."]);
    expect(
      describeChanges(
        { added: ["Vendas", "Trocas"], changed: ["Entregas"], removed: ["Frete"], routerChanged: true },
        false,
      ),
    ).toEqual([
      "Entraram Vendas e Trocas.",
      "Mudou Entregas.",
      "Saiu Frete.",
      "Mudaram as regras de conduta ou a Recepção.",
    ]);
    expect(describeChanges({ ...none, added: ["Vendas"], changed: ["A", "B"], removed: ["C", "D"] }, false)).toEqual([
      "Entrou Vendas.",
      "Mudaram A e B.",
      "Saíram C e D.",
    ]);
  });

  it("compara uma versão com a que está no ar, bloco a bloco", () => {
    const old = version(1, [agent("a", "Vendas"), agent("b", "Trocas"), agent("c", "Frete")]);
    const live = version(2, [agent("a", "Vendas"), agent("b", "Trocas", "Outro assunto"), agent("d", "Pagamentos")], {
      ...router,
      reviewAnswers: false,
    });
    const result = compareWithLive(old, live);
    expect(result.router).toBe("different");
    expect(Object.fromEntries(result.specialists)).toEqual({ a: "same", b: "different", c: "absent" });
    expect(result.onlyLive).toEqual(["Pagamentos"]);
    expect(compareWithLive(live, live).router).toBe("same");
  });
});
