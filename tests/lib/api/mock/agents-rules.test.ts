import { beforeEach, describe, expect, it } from "@jest/globals";

import { agentsConfigSchema, testReplySchema, type RouterConfig } from "@/features/agents/types";
import { ApiError } from "@/lib/api/errors";
import { mockRequest } from "@/lib/api/mock";
import { matchRule } from "@/lib/api/mock/agents";

const login = (email: string) =>
  mockRequest({ method: "POST", path: "/auth/login", body: { email, password: "demo" } });
const config = async () => agentsConfigSchema.parse(await mockRequest({ method: "GET", path: "/agents" }));
const ask = async (text: string) =>
  testReplySchema.parse(
    await mockRequest({ method: "POST", path: "/agents/test", body: { version: "draft", history: [], text } }),
  );

async function saveRules(alwaysHuman: string[] | undefined) {
  const { state: _state, ...router } = (await config()).router;
  const handoffRules = { ...router.handoffRules, alwaysHuman } as RouterConfig["handoffRules"];
  return mockRequest({ method: "PUT", path: "/agents/router", body: { ...router, handoffRules } });
}

const PROCON = "O cliente menciona Procon ou advogado";

describe("regras de encaminhamento na API simulada", () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await login("marina@auroracalcados.com.br");
  });

  it("empresa nova começa sem regras e a lista é validada como no backend", async () => {
    expect((await config()).router.handoffRules.alwaysHuman).toEqual([]);
    const fails = async (rules: string[]) => {
      const error = await saveRules(rules).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).code).toBe("invalid_router");
    };
    await fails(Array.from({ length: 11 }, (_, i) => `regra ${i}`));
    await fails(["x".repeat(121)]);
    await fails(["Saúde", "SAÚDE"]);

    await saveRules(["  O cliente   menciona Procon ou advogado ", "", "Problema de saúde como alergia"]);
    expect((await config()).router.handoffRules.alwaysHuman).toEqual([PROCON, "Problema de saúde como alergia"]);
    // Sem o campo (cliente antigo), a lista salva fica como está.
    await saveRules(undefined);
    expect((await config()).router.handoffRules.alwaysHuman).toHaveLength(2);
  });

  it("regra que bate transfere antes do pedido de pessoa e sem chamar assistente", async () => {
    const reply = await ask("Quero falar com uma pessoa, senão vou no Procon");
    expect(reply.trace).toMatchObject({
      outcome: "handoff",
      handoffReason: `Regra de encaminhamento: ${PROCON}`,
      intents: [],
    });
    expect(reply.parts.map((p) => p.agentName)).toEqual(["Recepção"]);

    // Pergunta normal, com a lista preenchida, continua no assistente certo.
    const price = await ask("Quanto custa o tênis Trilha Pro?");
    expect(price.trace.outcome).toBe("answered");
    expect(price.parts.map((p) => p.agentName)).toEqual(["Vendas"]);
  });

  it("bate por palavra marcante da regra, nunca por palavra genérica", () => {
    expect(matchRule([PROCON], "vou acionar o advogado")).toBe(PROCON);
    expect(matchRule([PROCON], "sou cliente faz tempo e quero mencionar uma coisa")).toBeNull();
    expect(matchRule([], "procon")).toBeNull();
  });

  it("o transbordo manual não aceita o motivo da regra", async () => {
    const error = await mockRequest({
      method: "POST",
      path: "/conversations/c_joao/handoff",
      body: { reason: "rule", assignTo: "queue", notifyCustomer: false },
    }).catch((e: unknown) => e);
    expect((error as ApiError).code).toBe("invalid_reason");
  });
});
