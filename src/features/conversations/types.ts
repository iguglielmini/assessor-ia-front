import { z } from "zod";

/** Contratos das conversas, alinhados com os schemas Pydantic do módulo conversations do FastAPI. */

export const channelSchema = z.enum(["telegram", "whatsapp", "internal"]);
export const conversationModeSchema = z.enum(["bot", "queue", "human", "closed"]);

/** A mesma lista serve para o transbordo automático e para o manual, para os indicadores compararem. */
export const handoffReasonSchema = z.enum([
  "no_answer",
  "customer_requested",
  "complaint",
  "system_action",
  "negotiation",
  "other",
]);

export const handoffSchema = z.object({
  origin: z.enum(["auto", "manual"]),
  reason: handoffReasonSchema,
  note: z.string().nullable(),
  requestedBy: z.string().nullable(),
  at: z.iso.datetime(),
});

export const personRefSchema = z.object({ id: z.string(), name: z.string() });

export const conversationSummarySchema = z.object({
  id: z.string(),
  contactName: z.string(),
  channel: channelSchema,
  lastMessage: z.string(),
  lastMessageAt: z.iso.datetime(),
  mode: conversationModeSchema,
  assignee: personRefSchema.nullable(),
  handoff: handoffSchema.nullable(),
});

export const messageSchema = z.object({
  id: z.string(),
  author: z.enum(["customer", "bot", "agent", "system"]),
  text: z.string(),
  createdAt: z.iso.datetime(),
  authorName: z.string().nullable(),
  /** Para mensagens do bot: agente e versão que responderam. */
  agentLabel: z.string().nullable(),
});

export const conversationDetailSchema = conversationSummarySchema.extend({
  contactHandle: z.string(),
  messages: z.array(messageSchema),
});

export type Channel = z.infer<typeof channelSchema>;
export type ConversationMode = z.infer<typeof conversationModeSchema>;
export type HandoffReason = z.infer<typeof handoffReasonSchema>;
export type Handoff = z.infer<typeof handoffSchema>;
export type ConversationSummary = z.infer<typeof conversationSummarySchema>;
export type ConversationDetail = z.infer<typeof conversationDetailSchema>;
export type Message = z.infer<typeof messageSchema>;

export type ConversationFilter = "all" | "queue" | "mine" | "bot";

export const handoffInputSchema = z.object({
  reason: handoffReasonSchema,
  note: z.string().max(280, "Use até 280 caracteres.").optional(),
  /** "queue" = fila da empresa, "me" = quem está transferindo, ou o id de um funcionário. */
  assignTo: z.string(),
  notifyCustomer: z.boolean(),
});

export type HandoffInput = z.infer<typeof handoffInputSchema>;
