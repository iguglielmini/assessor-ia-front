import { beforeEach, describe, expect, it } from "@jest/globals";

import { agentsConfigSchema, testReplySchema } from "@/features/agents/types";

import { mockRequest } from "@/lib/api/mock";

const login = (email: string) =>
  mockRequest({ method: "POST", path: "/auth/login", body: { email, password: "demo" } });
const ask = async (text: string, history: { role: "customer" | "assistant"; text: string }[] = []) =>
  testReplySchema.parse(
    await mockRequest({ method: "POST", path: "/agents/test", body: { version: "draft", history, text } }),
  );

describe("multi-agente na API simulada", () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await login("marina@auroracalcados.com.br");
  });

  it("segue o contrato e conta as alterações pendentes", async () => {
    const config = agentsConfigSchema.parse(await mockRequest({ method: "GET", path: "/agents" }));
    expect(config.specialists.map((s) => s.state)).toEqual(["published", "changed", "new"]);
    expect(config.pendingChanges).toBe(2);
  });

  it("encaminha cada intenção para o especialista certo", async () => {
    const price = await ask("Quanto custa o tênis Trilha Pro?");
    expect(price.parts.map((p) => p.agentName)).toEqual(["Vendas"]);
    const exchange = await ask("Quero trocar o tamanho");
    expect(exchange.parts.map((p) => p.agentName)).toEqual(["Trocas e devoluções"]);
  });

  it("chama dois especialistas e junta numa resposta só", async () => {
    const reply = await ask("Quanto custa o Trilha Pro e posso trocar o tamanho depois?");
    const selected = reply.trace.intents.filter((i) => i.selected).map((i) => i.agentName);
    expect(selected.sort()).toEqual(["Trocas e devoluções", "Vendas"]);
    // Um balão só, assinado pelos dois, com uma parte de cada assunto.
    expect(reply.parts).toHaveLength(1);
    expect(reply.parts[0].agentId).toBeNull();
    expect(reply.parts[0].agentName).toMatch(/^(Vendas \+ Trocas e devoluções|Trocas e devoluções \+ Vendas)$/);
    expect(reply.parts[0].text.split("\n\n")).toHaveLength(2);
    expect(reply.trace.outcome).toBe("answered");
  });

  it("pergunta quando não entende e transfere na segunda vez", async () => {
    const first = await ask("queria saber uma coisa");
    expect(first.trace.outcome).toBe("asked");
    const second = await ask("hmm sei lá", [
      { role: "customer", text: "queria saber uma coisa" },
      { role: "assistant", text: first.parts[0].text },
    ]);
    expect(second.trace.outcome).toBe("handoff");
  });

  it("transfere quando o cliente pede uma pessoa", async () => {
    const reply = await ask("quero falar com uma pessoa");
    expect(reply.trace.handoffReason).toBe("Cliente pediu uma pessoa");
  });

  it("não confunde o nome da cidade com pedido de atendente", async () => {
    const reply = await ask("Qual o frete para João Pessoa?");
    expect(reply.trace.handoffReason).not.toBe("Cliente pediu uma pessoa");
    expect(reply.trace.intents[0].agentName).toBe("Entregas");
  });

  it("recusa base interna em agente e publica o conjunto", async () => {
    await expect(
      mockRequest({
        method: "PUT",
        path: "/agents/specialists/a_entregas",
        body: {
          name: "Entregas",
          intent: "Prazo de entrega e frete dos pedidos.",
          examples: [],
          instructions: "Informe prazos e frete conforme as bases.",
          baseIds: ["b_interno"],
          canHandoff: true,
          active: true,
        },
      }),
    ).rejects.toMatchObject({ status: 422 });

    const published = agentsConfigSchema.parse(await mockRequest({ method: "POST", path: "/agents/publish" }));
    expect(published.pendingChanges).toBe(0);
    expect(published.publishedBy).toBe("Marina Souza");
  });
});
