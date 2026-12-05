import type { SimMessage } from "./store";
import { RULE_MATCH_PREFIX, type TestReply } from "./types";

/** Caminho que a última mensagem de teste percorreu no fluxo. */
export type TestPath = {
  /** Assistentes que responderam. */
  agentIds: Set<string>;
  outcome: TestReply["trace"]["outcome"];
};

export function lastTestPath(messages: SimMessage[]): TestPath | null {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const m = messages[i];
    if (m.role !== "assistant") continue;
    const { trace } = m.reply;
    return {
      agentIds: new Set(trace.intents.filter((intent) => intent.selected).map((intent) => intent.agentId)),
      outcome: trace.outcome,
    };
  }
  return null;
}

const list = new Intl.ListFormat("pt-BR", {
  style: "long",
  type: "conjunction",
});

/** Explica em uma frase, sem números, o que aconteceu com a mensagem. */
export function describeTrace(trace: TestReply["trace"]): string {
  const names = trace.intents.filter((intent) => intent.selected).map((intent) => intent.agentName);
  const answered =
    names.length > 1
      ? `Entendi ${names.length} assuntos. Juntei o que ${list.format(names)} encontraram numa resposta só.`
      : names.length === 1
        ? `Entendi o assunto. Respondeu ${names[0]}.`
        : "";

  if (trace.outcome === "greeted")
    return "Era um cumprimento, então a própria recepção respondeu, sem chamar assistente.";
  if (trace.outcome === "asked") return "Não ficou claro o assunto, então a recepção perguntou ao cliente.";
  if (trace.outcome === "handoff" && trace.handoffReason?.startsWith(RULE_MATCH_PREFIX)) {
    const rule = trace.handoffReason.slice(RULE_MATCH_PREFIX.length);
    return `A mensagem bateu com uma situação da empresa (“${rule}”), então a recepção passou a conversa direto para a equipe, sem chamar assistente.`;
  }
  if (trace.outcome === "handoff") {
    const reason = trace.handoffReason ? ` Motivo: ${trace.handoffReason}.` : "";
    return `${answered ? `${answered} ` : ""}A conversa foi passada para a equipe.${reason}`;
  }
  return answered || "A recepção respondeu.";
}
