"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { reportKeys } from "@/features/reports/hooks";

import { conversationsApi } from "./api";
import { CONVERSATIONS_POLL_MS, THREAD_POLL_MS } from "./constants";
import type { ConversationDetail, ConversationFilter, HandoffInput } from "./types";

/** Chaves de cache das conversas. O logout limpa todo o cache, então não há mistura entre sessões. */
export const conversationKeys = {
  all: ["conversations"] as const,
  lists: () => [...conversationKeys.all, "list"] as const,
  list: (filter: ConversationFilter) => [...conversationKeys.lists(), filter] as const,
  detail: (id: string) => [...conversationKeys.all, "detail", id] as const,
  assignees: () => [...conversationKeys.all, "assignees"] as const,
  attention: () => [...conversationKeys.all, "attention"] as const,
};

export function useConversations(filter: ConversationFilter) {
  return useQuery({
    queryKey: conversationKeys.list(filter),
    queryFn: () => conversationsApi.list(filter),
    refetchInterval: CONVERSATIONS_POLL_MS,
  });
}

/**
 * O que precisa de quem está logado. Roda no layout do app (não só na tela de Conversas), para o
 * número no menu e os avisos chegarem em qualquer tela.
 */
export function useAttention(enabled: boolean) {
  return useQuery({
    queryKey: conversationKeys.attention(),
    queryFn: conversationsApi.attention,
    enabled,
    refetchInterval: CONVERSATIONS_POLL_MS,
    // Continua avisando com a aba em segundo plano: é aí que a notificação do navegador serve.
    refetchIntervalInBackground: true,
  });
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: conversationKeys.detail(id ?? ""),
    queryFn: () => conversationsApi.get(id!),
    enabled: !!id,
    refetchInterval: THREAD_POLL_MS,
  });
}

export function useAssignees() {
  return useQuery({
    queryKey: conversationKeys.assignees(),
    queryFn: conversationsApi.assignees,
    staleTime: 5 * 60_000,
  });
}

/**
 * Base das ações da conversa: grava a resposta no cache do detalhe
 * e invalida as listas (contadores e badges mudam).
 */
function useConversationAction<TVars>(
  action: (vars: TVars) => Promise<ConversationDetail>,
  successMessage?: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: action,
    onSuccess: (conversation) => {
      queryClient.setQueryData(conversationKeys.detail(conversation.id), conversation);
      void queryClient.invalidateQueries({ queryKey: conversationKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: conversationKeys.attention() });
      // A fila "agora" do painel muda junto com transbordos e atendimentos.
      void queryClient.invalidateQueries({ queryKey: reportKeys.live() });
      if (successMessage) toast.success(successMessage);
    },
  });
}

export function useHandoff(id: string) {
  return useConversationAction(
    (input: HandoffInput) => conversationsApi.handoff(id, input),
    "Conversa transferida para atendimento humano.",
  );
}

export function useTakeOver(id: string) {
  return useConversationAction(() => conversationsApi.takeOver(id), "Você assumiu a conversa.");
}

export function useReturnToBot(id: string) {
  return useConversationAction(() => conversationsApi.returnToBot(id), "Conversa devolvida ao bot.");
}

export function useSendMessage(id: string) {
  return useConversationAction((text: string) => conversationsApi.sendMessage(id, text));
}
