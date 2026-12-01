"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { sessionKey } from "@/features/auth/hooks";
import type { SessionUser } from "@/features/auth/types";

import { settingsApi } from "./api";

export const settingsKeys = {
  all: ["settings"] as const,
  chat: () => [...settingsKeys.all, "chat"] as const,
};

export function useChatSettings() {
  return useQuery({ queryKey: settingsKeys.chat(), queryFn: settingsApi.chat });
}

export function useSaveChatSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settingsApi.saveChat,
    meta: { inlineError: true },
    onSuccess: (settings) => {
      queryClient.setQueryData(settingsKeys.chat(), settings);
      toast.success("Assessor atualizado.");
    },
  });
}

/** Troca o nome na sessão em cache, para o cartão da empresa no menu mudar sem recarregar. */
export function useRenameCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: settingsApi.renameCompany,
    meta: { inlineError: true },
    onSuccess: (company) => {
      queryClient.setQueryData<SessionUser>(sessionKey, (user) => (user ? { ...user, company } : user));
      toast.success("Nome da empresa atualizado.");
    },
  });
}
