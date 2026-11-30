import { z } from "zod";

import { api } from "@/lib/api/client";

import {
  channelEventSchema,
  channelsSchema,
  telegramBotSchema,
  testResultSchema,
  type TwilioCredentials,
} from "./types";

export const channelsApi = {
  get: () => api.get("/channels", { schema: channelsSchema }),

  events: (limit = 20) =>
    api.get("/channels/events", {
      query: { limit },
      schema: z.array(channelEventSchema),
    }),

  /** Consulta o getMe do Telegram. Não salva nada. */
  validateTelegram: (token: string) =>
    api.post("/channels/telegram/validate", { token }, { schema: telegramBotSchema }),

  /** Salva o token cifrado e registra o webhook com secret_token. */
  connectTelegram: (token: string) => api.post("/channels/telegram", { token }, { schema: channelsSchema }),

  /** Salva as credenciais do Twilio depois de validar na API deles. */
  saveTwilio: (input: TwilioCredentials) => api.post("/channels/whatsapp", input, { schema: channelsSchema }),

  /** Confere se chegou ao webhook, com assinatura válida, o "join" enviado pelo celular. */
  verifyWhatsapp: () =>
    api.post("/channels/whatsapp/verify", undefined, {
      schema: channelsSchema,
    }),

  sendTest: (channel: "telegram" | "whatsapp") =>
    api.post(`/channels/${channel}/test`, undefined, {
      schema: testResultSchema,
    }),

  disconnect: (channel: "telegram" | "whatsapp") => api.delete(`/channels/${channel}`, { schema: channelsSchema }),
};
