import type { BadgeVariant } from "@/components/ui/badge";

import type { PublishState } from "./types";

export const publishStateLabels: Record<PublishState, string> = {
  new: "Novo",
  changed: "Em edição",
  published: "No ar",
};

export const publishStateBadge: Record<PublishState, BadgeVariant> = {
  new: "info",
  changed: "warning",
  published: "success",
};

export const outcomeLabels = {
  answered: "Respondido",
  asked: "Perguntou ao cliente",
  handoff: "Passou para a equipe",
} as const;

/** Mensagens de exemplo no simulador, incluindo uma com dois assuntos. */
export const simulatorSuggestions = [
  "Quanto custa o Trilha Pro?",
  "Quero trocar o tamanho",
  "Quanto custa e posso trocar depois?",
  "Qual o frete para João Pessoa?",
  "Quero falar com uma pessoa",
];
