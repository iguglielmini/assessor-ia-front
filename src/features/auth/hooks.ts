"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { routes } from "@/config/routes";
import { useAgentsUi } from "@/features/agents/store";
import { useConversationsUi } from "@/features/conversations/store";
import { useKnowledgeUi } from "@/features/knowledge/store";
import { useTeamUi } from "@/features/team/store";
import { useAiUi } from "@/features/ai/store";
import { can, type Permission, type Role } from "@/lib/permissions";

import { authApi } from "./api";
import type { LoginInput } from "./types";

export const sessionKey = ["session"] as const;

export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: authApi.me,
    staleTime: 5 * 60_000,
    retry: false,
  });
}

export function usePermission(permission: Permission) {
  const { data: user } = useSession();
  return can(user?.role, permission);
}

/** Tela de criar a própria senha, no primeiro acesso ou depois de uma senha redefinida. */
export function useSetPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.setPassword,
    meta: { inlineError: true },
    onSuccess: (user) => queryClient.setQueryData(sessionKey, user),
  });
}

/** Primeira tela depois do login: quem acompanha a operação abre no painel, o funcionário nas conversas. */
export function homeFor(role: Role) {
  return can(role, "conversations:view_all") && can(role, "reports:view") ? routes.overview : routes.conversations;
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: (user) => queryClient.setQueryData(sessionKey, user),
    onError: () => {
      // A tela de login mostra o erro no próprio formulário.
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      // Limpa dados do servidor e estado de tela, para a próxima pessoa no mesmo navegador começar do zero.
      queryClient.clear();
      useConversationsUi.getState().reset();
      useKnowledgeUi.getState().reset();
      useAgentsUi.getState().reset();
      useTeamUi.getState().reset();
      useAiUi.getState().reset();
      router.replace(routes.login);
    },
  });
}
