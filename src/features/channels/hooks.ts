"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { channelsApi } from "./api";
import { CHANNELS_POLL_MS, EVENTS_POLL_MS } from "./constants";
import type { Channels } from "./types";

export const channelKeys = {
  all: ["channels"] as const,
  state: () => [...channelKeys.all, "state"] as const,
  events: () => [...channelKeys.all, "events"] as const,
};

export function useChannels() {
  return useQuery({
    queryKey: channelKeys.state(),
    queryFn: channelsApi.get,
    refetchInterval: CHANNELS_POLL_MS,
  });
}

export function useChannelEvents() {
  return useQuery({
    queryKey: channelKeys.events(),
    queryFn: () => channelsApi.events(20),
    refetchInterval: EVENTS_POLL_MS,
  });
}

/**
 * Ações que devolvem o estado dos canais: grava no cache e atualiza os eventos.
 * inlineError: o erro aparece no próprio passo, então o aviso global fica desligado.
 */
function useChannelsAction<TVars>(
  action: (vars: TVars) => Promise<Channels>,
  { successMessage, inlineError = false }: { successMessage?: string; inlineError?: boolean } = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    meta: { inlineError },
    onSuccess: (channels) => {
      queryClient.setQueryData(channelKeys.state(), channels);
      void queryClient.invalidateQueries({ queryKey: channelKeys.events() });
      if (successMessage) toast.success(successMessage);
    },
  });
}

/** Valida o token sem salvar. O erro aparece no próprio formulário, sem aviso global. */
export function useValidateTelegram() {
  return useMutation({
    mutationFn: channelsApi.validateTelegram,
    meta: { inlineError: true },
  });
}

export function useConnectTelegram() {
  return useChannelsAction(channelsApi.connectTelegram, {
    successMessage: "Telegram conectado.",
    inlineError: true,
  });
}

export function useSaveTwilio() {
  return useChannelsAction(channelsApi.saveTwilio, { inlineError: true });
}

export function useVerifyWhatsapp() {
  return useChannelsAction(() => channelsApi.verifyWhatsapp(), {
    successMessage: "WhatsApp conectado.",
    inlineError: true,
  });
}

export function useDisconnect() {
  return useChannelsAction(channelsApi.disconnect, {
    successMessage: "Canal desconectado.",
  });
}

export function useSendTest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: channelsApi.sendTest,
    onSuccess: ({ sentTo }) => {
      toast.success(`Mensagem de teste enviada para ${sentTo}.`);
      void queryClient.invalidateQueries({ queryKey: channelKeys.events() });
    },
  });
}
