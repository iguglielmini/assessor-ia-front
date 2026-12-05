import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, jest } from "@jest/globals";

import { reportsApi } from "@/features/reports/api";
import { OverviewView } from "@/features/reports/components/overview-view";
import { mockOverview } from "@/lib/api/mock/reports";

jest.mock("@/features/reports/components/live-strip", () => ({ LiveStrip: () => null }));
jest.mock("@/features/reports/components/timeline-chart", () => ({ TimelineChart: () => null }));
jest.mock("@/features/reports/components/handoff-reasons-chart", () => ({ HandoffReasonsChart: () => null }));

function renderOverview() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <OverviewView />
    </QueryClientProvider>,
  );
}

describe("painel de relatórios", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("apresenta os indicadores e consulta novamente ao trocar o período", async () => {
    const overview = jest.spyOn(reportsApi, "overview").mockImplementation(async (period) => mockOverview(period));
    renderOverview();

    expect(await screen.findByRole("region", { name: "Indicadores" })).toBeInTheDocument();
    expect(screen.getByText("Vendas")).toBeInTheDocument();
    expect(screen.getByText("Perguntas sem resposta")).toBeInTheDocument();
    expect(screen.getByText("WhatsApp")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "30 dias" }));
    await waitFor(() => expect(overview).toHaveBeenCalledWith("30d"));
  });

  it("exibe uma mensagem de erro e permite tentar novamente", async () => {
    const overview = jest
      .spyOn(reportsApi, "overview")
      .mockRejectedValueOnce(new Error("offline"))
      .mockImplementation(async (period) => mockOverview(period));
    renderOverview();

    fireEvent.click(await screen.findByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(overview).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole("region", { name: "Indicadores" })).toBeInTheDocument();
  });
});
