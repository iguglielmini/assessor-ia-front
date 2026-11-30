"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { conversationKeys } from "@/features/conversations/hooks";

import { teamApi } from "./api";
import type { Member, MemberPatch, NewMember } from "./types";

export const teamKeys = {
  all: ["team"] as const,
  members: () => [...teamKeys.all, "members"] as const,
};

export function useMembers() {
  return useQuery({ queryKey: teamKeys.members(), queryFn: teamApi.list });
}

/**
 * Grava a pessoa atualizada na lista em cache. A lista de quem pode receber conversa
 * (transbordo) depende de quem está ativo, então ela também é invalidada.
 */
function useMemberMutation<TVars>(action: (vars: TVars) => Promise<Member>, successMessage?: (m: Member) => string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    meta: { inlineError: true },
    onSuccess: (member) => {
      queryClient.setQueryData<Member[]>(teamKeys.members(), (list) => {
        if (!list) return list;
        return list.some((m) => m.id === member.id)
          ? list.map((m) => (m.id === member.id ? member : m))
          : [...list, member];
      });
      void queryClient.invalidateQueries({ queryKey: teamKeys.members() });
      void queryClient.invalidateQueries({ queryKey: conversationKeys.assignees() });
      if (successMessage) toast.success(successMessage(member));
    },
  });
}

export function useCreateMember() {
  return useMemberMutation((input: NewMember) => teamApi.create(input));
}

export function useUpdateMember(id: string) {
  return useMemberMutation(
    (patch: MemberPatch) => teamApi.update(id, patch),
    (m) => (m.status === "disabled" ? `Acesso de ${m.name} desativado.` : `${m.name} atualizado.`),
  );
}

export function useResetPassword(id: string) {
  return useMemberMutation((temporaryPassword: string) => teamApi.resetPassword(id, temporaryPassword));
}
