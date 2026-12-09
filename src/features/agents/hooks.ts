"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { agentsApi } from "./api";
import type { AgentsConfig, RouterConfig, SpecialistDraft, TestMessage, TestVersion } from "./types";

export const agentKeys = {
  all: ["agents"] as const,
  config: () => [...agentKeys.all, "config"] as const,
};

export function useAgentsConfig() {
  return useQuery({ queryKey: agentKeys.config(), queryFn: agentsApi.config });
}

function useRefresh() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: agentKeys.all });
}

export function useSaveRouter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (router: RouterConfig) => agentsApi.saveRouter(router),
    onSuccess: (config) => {
      queryClient.setQueryData<AgentsConfig>(agentKeys.config(), config);
      toast.success("Salvo como rascunho. Coloque no ar para valer no atendimento.");
    },
  });
}

export function useCreateSpecialist() {
  const refresh = useRefresh();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (draft: SpecialistDraft) => agentsApi.createSpecialist(draft),
    onSuccess: (agent) => {
      void refresh();
      toast.success(`Assistente “${agent.name}” criado como rascunho.`);
    },
  });
}

export function useSaveSpecialist(id: string) {
  const refresh = useRefresh();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (draft: SpecialistDraft) => agentsApi.saveSpecialist(id, draft),
    onSuccess: () => {
      void refresh();
      toast.success("Rascunho salvo.");
    },
  });
}

export function usePublish() {
  const queryClient = useQueryClient();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: agentsApi.publish,
    onSuccess: (config) => {
      queryClient.setQueryData<AgentsConfig>(agentKeys.config(), config);
      toast.success(`Versão ${config.publishedVersion} publicada. Os clientes já são atendidos com as mudanças.`);
    },
  });
}

export function useSuggest() {
  return useMutation({ meta: { inlineError: true }, mutationFn: agentsApi.suggest });
}

export function useTestMessage() {
  return useMutation({
    mutationFn: (args: { version: TestVersion; history: TestMessage[]; text: string }) => agentsApi.test(args),
    onError: () => {},
  });
}
