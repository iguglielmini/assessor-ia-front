import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

import { UsageTab } from "@/features/ai/components/usage-tab";
import { aiApi } from "@/features/ai/api";
import { getUsage } from "@/lib/api/mock/ai";
import { useAiUi } from "@/features/ai/store";

function renderUsageTab() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <UsageTab />
    </QueryClientProvider>,
  );
}

describe("aba de uso de IA", () => {
  beforeEach(() => {
    useAiUi.getState().reset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("mostra indicadores, detalhamento e consulta outro período", async () => {
    const usage = jest.spyOn(aiApi, "usage").mockImplementation(async (period) => getUsage(period));
    renderUsageTab();

    expect(await screen.findByText("Custo por dia")).toBeInTheDocument();
    expect(screen.getByText("Onde o dinheiro vai")).toBeInTheDocument();
    expect(screen.getByText("Por modelo")).toBeInTheDocument();
    expect(screen.getAllByRole("table").length).toBeGreaterThan(1);

    fireEvent.click(screen.getByRole("button", { name: "7 dias" }));
    await waitFor(() => expect(usage).toHaveBeenCalledWith("7d"));
  });

  it("permite configurar orçamento quando não há limite definido", async () => {
    const usage = getUsage("month");
    usage.month.limit = null;
    jest.spyOn(aiApi, "usage").mockResolvedValue(usage);
    renderUsageTab();

    fireEvent.click(await screen.findByRole("button", { name: "Definir orçamento" }));
    expect(useAiUi.getState().tab).toBe("setup");
  });

  it("mostra erro e tenta novamente ao solicitar", async () => {
    const usage = jest.spyOn(aiApi, "usage").mockRejectedValueOnce(new Error("offline")).mockResolvedValue(getUsage("month"));
    renderUsageTab();

    fireEvent.click(await screen.findByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(usage).toHaveBeenCalledTimes(2));
    expect(await screen.findByText("Custo por dia")).toBeInTheDocument();
  });

  it("exibe o estado de carregamento enquanto a consulta está pendente", async () => {
    let resolveUsage!: (value: Awaited<ReturnType<typeof getUsage>>) => void;
    jest.spyOn(aiApi, "usage").mockReturnValue(
      new Promise((resolve) => {
        resolveUsage = resolve;
      }),
    );
    const { container } = renderUsageTab();

    expect(screen.getByRole("group", { name: "Período" })).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    await act(async () => resolveUsage(getUsage("month")));
    expect(await screen.findByText("Custo por dia")).toBeInTheDocument();
  });
});
