import { z } from "zod";

import { api } from "@/lib/api/client";

import {
  attentionSchema,
  conversationDetailSchema,
  conversationSummarySchema,
  personRefSchema,
  type ConversationFilter,
  type HandoffInput,
} from "./types";

export const conversationsApi = {
  list: (filter: ConversationFilter) =>
    api.get("/conversations", { query: { filter }, schema: z.array(conversationSummarySchema) }),

  /** O que precisa de quem está logado: fila, respostas pendentes e transferências recebidas. */
  attention: () => api.get("/conversations/attention", { schema: attentionSchema }),

  get: (id: string) => api.get(`/conversations/${id}`, { schema: conversationDetailSchema }),

  /** Transbordo manual: o bot para de responder e a conversa vai para a fila ou para alguém. */
  handoff: (id: string, input: HandoffInput) =>
    api.post(`/conversations/${id}/handoff`, input, { schema: conversationDetailSchema }),

  takeOver: (id: string) => api.post(`/conversations/${id}/take-over`, undefined, { schema: conversationDetailSchema }),

  returnToBot: (id: string) =>
    api.post(`/conversations/${id}/return-to-bot`, undefined, { schema: conversationDetailSchema }),

  sendMessage: (id: string, text: string) =>
    api.post(`/conversations/${id}/messages`, { text }, { schema: conversationDetailSchema }),

  /** Pessoas que podem receber uma conversa transferida. */
  assignees: () => api.get("/team/assignees", { schema: z.array(personRefSchema) }),
};
