import { describe, expect, it } from "vitest";

import type { SimMessage } from "./store";
import { describeTrace, lastTestPath } from "./test-path";
import type { TestReply } from "./types";

const trace = (over: Partial<TestReply["trace"]>): TestReply["trace"] => ({
  intents: [],
  outcome: "answered",
  handoffReason: null,
  steps: 3,
  latencyMs: 1200,
  ...over,
});

const intent = (agentId: string, agentName: string, selected: boolean) => ({
  agentId,
  agentName,
  confidence: selected ? 0.8 : 0.2,
  selected,
});

describe("describeTrace", () => {
  it("explica dois assuntos sem números", () => {
    const text = describeTrace(
      trace({
        intents: [
          intent("a", "Vendas", true),
          intent("b", "Trocas", true),
          intent("c", "Entregas", false),
        ],
      }),
    );
    expect(text).toBe("Entendi 2 assuntos. Responderam Vendas e Trocas.");
  });

  it("explica quando perguntou ao cliente", () => {
    expect(describeTrace(trace({ outcome: "asked" }))).toMatch(
      /perguntou ao cliente/,
    );
  });

  it("inclui o motivo quando passou para a equipe", () => {
    const text = describeTrace(
      trace({ outcome: "handoff", handoffReason: "Cliente pediu uma pessoa" }),
    );
    expect(text).toBe(
      "A conversa foi passada para a equipe. Motivo: Cliente pediu uma pessoa.",
    );
  });
});

describe("lastTestPath", () => {
  it("usa a última resposta da conversa", () => {
    const messages: SimMessage[] = [
      { id: 1, role: "customer", text: "oi" },
      {
        id: 2,
        role: "assistant",
        reply: {
          parts: [],
          trace: trace({ intents: [intent("a", "Vendas", true)] }),
        },
      },
      { id: 3, role: "customer", text: "e a troca?" },
      {
        id: 4,
        role: "assistant",
        reply: {
          parts: [],
          trace: trace({
            intents: [
              intent("b", "Trocas", true),
              intent("a", "Vendas", false),
            ],
          }),
        },
      },
    ];
    const path = lastTestPath(messages);
    expect([...(path?.agentIds ?? [])]).toEqual(["b"]);
    expect(path?.outcome).toBe("answered");
  });

  it("é nulo sem resposta", () => {
    expect(lastTestPath([{ id: 1, role: "customer", text: "oi" }])).toBeNull();
  });
});
