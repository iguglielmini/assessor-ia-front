"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { aiApi } from "./api";
import type { AiConfig, Budget, ProviderId, StageConfig, UsagePeriod } from "./types";

export const aiKeys = {
  all: ["ai"] as const,
  config: () => [...aiKeys.all, "config"] as const,
  usage: (period: UsagePeriod) => [...aiKeys.all, "usage", period] as const,
};

export function useAiConfig() {
  return useQuery({ queryKey: aiKeys.config(), queryFn: aiApi.config });
}

/** Custo muda devagar: atualiza a cada minuto, mantendo os números na tela ao trocar de período. */
export function useAiUsage(period: UsagePeriod) {
  return useQuery({
    queryKey: aiKeys.usage(period),
    queryFn: () => aiApi.usage(period),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
}

function useConfigMutation<TVars>(action: (vars: TVars) => Promise<AiConfig>, successMessage?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    meta: { inlineError: true },
    onSuccess: (config) => {
      queryClient.setQueryData(aiKeys.config(), config);
      void queryClient.invalidateQueries({ queryKey: [...aiKeys.all, "usage"] });
      if (successMessage) toast.success(successMessage);
    },
  });
}

export function useSaveKey(provider: ProviderId) {
  return useConfigMutation((key: string) => aiApi.saveKey(provider, key), "Chave validada e salva.");
}

export function useRemoveKey() {
  return useConfigMutation((provider: ProviderId) => aiApi.removeKey(provider), "Chave removida.");
}

export function useSaveStage() {
  return useConfigMutation((config: StageConfig) => aiApi.saveStage(config), "Modelo atualizado.");
}

export function useSaveBudget() {
  return useConfigMutation((budget: Budget) => aiApi.saveBudget(budget), "Orçamento salvo.");
}
