import type { BadgeVariant } from "@/components/ui/badge";

import type { PublishState } from "./types";

export const publishStateLabels: Record<PublishState, string> = {
  new: "Novo",
  changed: "Em edição",
  published: "No ar",
  removed: "Sai ao publicar",
};

export const publishStateBadge: Record<PublishState, BadgeVariant> = {
  new: "info",
  changed: "warning",
  published: "success",
  removed: "danger",
};

export const outcomeLabels = {
  answered: "Respondido",
  asked: "Perguntou ao cliente",
  handoff: "Passou para a equipe",
  greeted: "Recepção respondeu",
} as const;

/**
 * Mensagens de exemplo no simulador: as perguntas de exemplo dos próprios assistentes ativos (uma de
 * cada, até quatro), mais um cumprimento e um pedido de pessoa.
 */
export function simulatorSuggestions(specialists: { active: boolean; examples: string[]; state?: string }[]) {
  const fromAgents = specialists
    .filter((s) => s.active && s.state !== "removed")
    .map((s) => s.examples[0])
    .filter((e): e is string => !!e)
    .slice(0, 4);
  return [...new Set(["Oi, tudo bem?", ...fromAgents, "Quero falar com uma pessoa"])];
}
