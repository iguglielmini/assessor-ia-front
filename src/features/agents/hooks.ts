"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { agentsApi } from "./api";
import type { AgentsConfig, RouterConfig, SpecialistDraft, TestMessage, TestVersion } from "./types";

export const agentKeys = {
  all: ["agents"] as const,
  config: () => [...agentKeys.all, "config"] as const,
  versions: () => [...agentKeys.all, "versions"] as const,
  version: (version: number) => [...agentKeys.all, "versions", version] as const,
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
      toast.success(`Agente “${agent.name}” criado como rascunho.`);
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

/** Guarda a configuração que a API devolveu e marca o histórico para recarregar. */
function useApplyConfig() {
  const queryClient = useQueryClient();
  return (config: AgentsConfig) => {
    queryClient.setQueryData<AgentsConfig>(agentKeys.config(), config);
    void queryClient.invalidateQueries({ queryKey: agentKeys.versions() });
  };
}

export function useRemoveSpecialist() {
  const apply = useApplyConfig();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (agent: { id: string; name: string }) => agentsApi.removeSpecialist(agent.id),
    onSuccess: (config, agent) => {
      apply(config);
      const stays = config.specialists.some((s) => s.id === agent.id);
      toast.success(
        stays
          ? `“${agent.name}” sai do atendimento quando você colocar as mudanças no ar.`
          : `Assistente “${agent.name}” excluído.`,
      );
    },
  });
}

export function useKeepSpecialist() {
  const apply = useApplyConfig();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (agent: { id: string; name: string }) => agentsApi.keepSpecialist(agent.id),
    onSuccess: (config, agent) => {
      apply(config);
      toast.success(`“${agent.name}” continua no atendimento.`);
    },
  });
}

export function useDiscardChanges() {
  const apply = useApplyConfig();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: agentsApi.discard,
    onSuccess: (config) => {
      apply(config);
      toast.success("Mudanças descartadas. Tudo voltou a ser igual ao que está no ar.");
    },
  });
}

export function useVersions() {
  return useQuery({ queryKey: agentKeys.versions(), queryFn: agentsApi.versions });
}

/** Uma versão inteira. Só busca quando há uma versão escolhida. */
export function useVersion(version: number | null) {
  return useQuery({
    queryKey: agentKeys.version(version ?? 0),
    queryFn: () => agentsApi.version(version!),
    enabled: version !== null,
    // Uma versão publicada nunca muda.
    staleTime: Infinity,
  });
}

export function useRestoreVersion() {
  const apply = useApplyConfig();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (version: number) => agentsApi.restore(version),
    onSuccess: (config, version) => {
      apply(config);
      toast.success(`Versão ${version} carregada no rascunho. Confira e coloque no ar para valer no atendimento.`);
    },
  });
}

export function usePublish() {
  const apply = useApplyConfig();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: agentsApi.publish,
    onSuccess: (config) => {
      apply(config);
      toast.success(`Versão ${config.publishedVersion} publicada. O atendimento já usa os agentes novos.`);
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
