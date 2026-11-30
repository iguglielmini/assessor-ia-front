import { create } from "zustand";

import type { UsagePeriod } from "./types";

export type AiTab = "usage" | "setup";

type AiUiState = {
  tab: AiTab;
  period: UsagePeriod;
  setTab: (tab: AiTab) => void;
  setPeriod: (period: UsagePeriod) => void;
  reset: () => void;
};

const initial = { tab: "usage" as AiTab, period: "month" as UsagePeriod };

export const useAiUi = create<AiUiState>()((set) => ({
  ...initial,
  setTab: (tab) => set({ tab }),
  setPeriod: (period) => set({ period }),
  reset: () => set(initial),
}));
