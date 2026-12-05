import { z } from "zod";

import { channelSchema } from "@/features/conversations/types";

/**
 * Contratos dos canais. Alinhados com o módulo channels do FastAPI.
 *
 * Credenciais nunca voltam para o front: o backend guarda cifrado e devolve só a versão mascarada.
 * Os webhooks de entrada são validados no backend (segredo do Telegram e assinatura do Twilio)
 * e deduplicados pelo id do evento do provedor.
 */

export const telegramChannelSchema = z.object({
  status: z.enum(["disconnected", "connected", "error"]),
  botUsername: z.string().nullable(),
  botName: z.string().nullable(),
  /** Ex.: ••••••H3kq: só os 4 últimos caracteres, nunca o token inteiro. */
  tokenMasked: z.string().nullable(),
  /** Recebendo mensagens. A API lê o bot por getUpdates (sem endereço público); o nome ficou do webhook. */
  webhookRegistered: z.boolean(),
  lastEventAt: z.iso.datetime().nullable(),
  /** Explicação para a pessoa quando status é "error". */
  errorMessage: z.string().nullable(),
});

export const whatsappChannelSchema = z.object({
  /** setup: credenciais salvas, falta verificar que o Sandbox está recebendo. */
  status: z.enum(["disconnected", "setup", "connected", "error"]),
  accountSidMasked: z.string().nullable(),
  /** Número fixo do Sandbox do Twilio. */
  sandboxNumber: z.string(),
  /** Palavras do "join ..." que aparecem no console do Twilio. */
  joinCode: z.string().nullable(),
  /** URL que a pessoa cola em "When a message comes in" no Sandbox. */
  webhookUrl: z.string(),
  /** Números que entraram no Sandbox e já mandaram mensagem. */
  joinedNumbers: z.array(z.string()),
  lastEventAt: z.iso.datetime().nullable(),
  errorMessage: z.string().nullable(),
});

export const internalChannelSchema = z.object({
  status: z.literal("active"),
  lastEventAt: z.iso.datetime().nullable(),
});

export const channelsSchema = z.object({
  telegram: telegramChannelSchema,
  whatsapp: whatsappChannelSchema,
  internal: internalChannelSchema,
});

export const telegramBotSchema = z.object({
  botUsername: z.string(),
  botName: z.string(),
});

export const testResultSchema = z.object({
  /** Para quem foi o teste (nome ou número mascarado). */
  sentTo: z.string(),
});

export const eventKindSchema = z.enum([
  "received",
  "replied",
  "duplicate",
  "invalid_signature",
  "uncertain_delivery",
  "send_failed",
  "connected",
  "test_sent",
  /** A mídia que o cliente mandou pelo WhatsApp não foi apagada da conta do Twilio. */
  "media_not_deleted",
]);

export const channelEventSchema = z.object({
  id: z.string(),
  at: z.iso.datetime(),
  channel: channelSchema,
  kind: eventKindSchema,
  /** Frase pronta para mostrar, ex.: "Mensagem de João Pedro". */
  summary: z.string(),
  /** Complemento do resultado, ex.: "Respondida em 3,2 s". */
  result: z.string().nullable(),
});

export type TelegramChannel = z.infer<typeof telegramChannelSchema>;
export type WhatsappChannel = z.infer<typeof whatsappChannelSchema>;
export type Channels = z.infer<typeof channelsSchema>;
export type TelegramBot = z.infer<typeof telegramBotSchema>;
export type EventKind = z.infer<typeof eventKindSchema>;
export type ChannelEvent = z.infer<typeof channelEventSchema>;

// ---------- formulários ----------

/** Formato do token do BotFather: número do bot, dois-pontos, 35 caracteres. */
export const TELEGRAM_TOKEN = /^\d{6,12}:[A-Za-z0-9_-]{30,40}$/;

export const telegramTokenSchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, "Cole o token que o BotFather enviou.")
    .regex(TELEGRAM_TOKEN, "Esse texto não parece um token do BotFather. Ele tem o formato 123456789:ABC…"),
});

export const twilioCredentialsSchema = z.object({
  accountSid: z
    .string()
    .trim()
    .regex(/^AC[a-zA-Z0-9]{8,32}$/, "O Account SID começa com AC. Copie do painel do Twilio."),
  authToken: z.string().trim().min(16, "Cole o Auth Token completo do painel do Twilio."),
  joinCode: z
    .string()
    .trim()
    .transform((v) => v.replace(/^join\s+/i, ""))
    .pipe(z.string().regex(/^[a-z]+(-[a-z]+)+$/i, "Use as palavras depois de join, como mesa-azul.")),
});

export type TelegramTokenForm = z.infer<typeof telegramTokenSchema>;
export type TwilioCredentialsInput = z.input<typeof twilioCredentialsSchema>;
export type TwilioCredentials = z.output<typeof twilioCredentialsSchema>;
