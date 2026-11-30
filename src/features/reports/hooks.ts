"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { reportsApi } from "./api";
import type { Period } from "./types";

export const reportKeys = {
  all: ["reports"] as const,
  overview: (period: Period) => [...reportKeys.all, "overview", period] as const,
  live: () => [...reportKeys.all, "live"] as const,
};

export function useOverview(period: Period) {
  return useQuery({
    queryKey: reportKeys.overview(period),
    queryFn: () => reportsApi.overview(period),
    // Ao trocar o período, mantém o painel anterior na tela até o novo chegar (sem piscar).
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
}

export function useLive() {
  return useQuery({
    queryKey: reportKeys.live(),
    queryFn: reportsApi.live,
    refetchInterval: 10_000,
  });
}
