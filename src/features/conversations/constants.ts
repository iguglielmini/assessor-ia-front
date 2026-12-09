import type { BadgeVariant } from "@/components/ui/badge";

import type { AttentionKind, Channel, ConversationFilter, ConversationMode, HandoffReason } from "./types";

export const handoffReasonLabels: Record<HandoffReason, string> = {
  no_answer: "Assessor sem resposta",
  customer_requested: "Cliente pediu uma pessoa",
  complaint: "Reclamação ou insatisfação",
  system_action: "Precisa de ação no sistema",
  negotiation: "Negociação ou exceção",
  rule: "Regra de encaminhamento",
  other: "Outro",
};

export const channelLabels: Record<Channel, string> = {
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  internal: "Chat interno",
};

export const modeLabels: Record<ConversationMode, string> = {
  bot: "Com o assessor",
  queue: "Na fila",
  human: "Em atendimento",
  closed: "Encerrada",
};

export const modeBadge: Record<ConversationMode, BadgeVariant> = {
  bot: "brand",
  queue: "danger",
  human: "warning",
  closed: "neutral",
};

export const filterLabels: Record<ConversationFilter, string> = {
  all: "Todas",
  queue: "Fila",
  mine: "Minhas",
  bot: "Assessor",
};

/** Selo na lista de conversas e título do aviso. */
export const attentionLabels: Record<AttentionKind, string> = {
  queue: "Nova conversa na fila",
  awaiting_reply: "Aguardando sua resposta",
  assigned: "Transferida para você",
};

/** Intervalo de atualização da caixa. No MVP é polling; WebSocket fica para depois. */
export const CONVERSATIONS_POLL_MS = 10_000;
export const THREAD_POLL_MS = 5_000;
