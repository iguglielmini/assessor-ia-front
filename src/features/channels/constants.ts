import type { BadgeVariant } from "@/components/ui/badge";

import type { EventKind } from "./types";

export const EVENTS_POLL_MS = 10_000;
export const CHANNELS_POLL_MS = 30_000;

/** Tom do resultado de cada evento. */
export const eventTone: Record<EventKind, BadgeVariant> = {
  // Recebida sem resposta automática: foi para a fila e alguém está esperando. Vermelho = espera.
  received: "danger",
  replied: "success",
  connected: "success",
  test_sent: "success",
  duplicate: "neutral",
  invalid_signature: "danger",
  send_failed: "danger",
  uncertain_delivery: "warning",
  media_not_deleted: "warning",
};

/** Resultado padrão, quando o evento não traz um próprio. */
export const eventResult: Record<EventKind, string> = {
  received: "Recebida",
  replied: "Respondida",
  connected: "Conectado",
  test_sent: "Teste enviado",
  duplicate: "Ignorado, já processado",
  invalid_signature: "Bloqueado",
  send_failed: "Não enviado",
  uncertain_delivery: "Confira a entrega",
  media_not_deleted: "Apague no Twilio",
};

/**
 * Explicação em linguagem simples dos eventos técnicos. Aparece só nos que pedem atenção
 * ou que costumam gerar dúvida.
 */
export const eventHelp: Partial<Record<EventKind, string>> = {
  duplicate:
    "O canal entregou a mesma mensagem duas vezes. A repetida foi ignorada para o cliente não receber duas respostas. Não precisa fazer nada.",
  invalid_signature:
    "Chegou um pedido que não veio do Telegram ou do Twilio e foi bloqueado por segurança. Se aparecer sempre, confira se o token ou o Auth Token mudou.",
  uncertain_delivery:
    "A resposta foi enviada, mas o canal não confirmou a entrega a tempo. Abra a conversa e confira se o cliente recebeu antes de reenviar.",
  send_failed: "O canal recusou o envio. A conversa foi para a fila da equipe para alguém responder.",
  media_not_deleted:
    "O cliente mandou uma foto ou um arquivo pelo WhatsApp. Ele não foi aberto, mas ficou guardado no Twilio porque não deu para apagar. Apague pelo Console do Twilio, em Messaging > Logs.",
};

/** Eventos que pedem atenção de alguém. */
export const attentionKinds: EventKind[] = [
  "invalid_signature",
  "uncertain_delivery",
  "send_failed",
  "media_not_deleted",
];
