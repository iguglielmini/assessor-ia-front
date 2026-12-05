import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

import { aiApi } from "@/features/ai/api";
import { STAGES, stageInfo } from "@/features/ai/constants";
import { SetupTab } from "@/features/ai/components/setup-tab";
import { UsageTab } from "@/features/ai/components/usage-tab";
import { formatMinutes } from "@/features/ai/format";
import { useAiUi } from "@/features/ai/store";
import { aiConfigSchema, usageSchema } from "@/features/ai/types";
import { getAiConfig, getUsage } from "@/lib/api/mock/ai";

function wrap(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe("etapa Áudio na tela de IA", () => {
  beforeEach(() => {
    useAiUi.getState().reset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("o contrato traz a etapa, o custo por minuto e os segundos de áudio", () => {
    const config = aiConfigSchema.parse(getAiConfig());
    expect(STAGES).toContain("audio");
    expect(config.stages.find((s) => s.stage === "audio")).toMatchObject({
      modelId: "gpt-transcribe",
      fallbackModelId: "gemini-3.5-flash-lite",
    });
    const transcribers = config.models.filter((m) => m.stages.includes("audio"));
    expect(transcribers.every((m) => m.perMinute !== null)).toBe(true);
    expect(config.models.filter((m) => !m.stages.includes("audio")).every((m) => m.perMinute === null)).toBe(true);

    const usage = usageSchema.parse(getUsage("30d"));
    const audio = usage.byStage.find((s) => s.stage === "audio")!;
    expect(audio.seconds).toBeGreaterThan(0);
    expect(usage.byStage.filter((s) => s.stage !== "audio").every((s) => s.seconds === 0)).toBe(true);
  });

  it("mostra a etapa Áudio com o preço por minuto", () => {
    wrap(<SetupTab config={getAiConfig()} />);

    expect(screen.getByRole("heading", { name: "Áudio" })).toBeInTheDocument();
    expect(screen.getByText(stageInfo.audio.help)).toBeInTheDocument();
    expect(screen.getByText(/GPT Transcribe · Mais preciso · R\$\s?0,025 por minuto de áudio/)).toBeInTheDocument();
  });

  it("mostra os minutos de áudio no uso por etapa", async () => {
    jest.spyOn(aiApi, "usage").mockImplementation(async (period) => getUsage(period));
    wrap(<UsageTab />);

    expect(await screen.findByText("Áudio")).toBeInTheDocument();
    expect(screen.getByText(/chamadas · [\d.]+ min de áudio/)).toBeInTheDocument();
  });

  it("formata os segundos de áudio", () => {
    expect([0, 40, 59, 60, 90, 74_400].map(formatMinutes)).toEqual([
      "0 s",
      "40 s",
      "59 s",
      "1 min",
      "2 min",
      "1.240 min",
    ]);
  });
});
