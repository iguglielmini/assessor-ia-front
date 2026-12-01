import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import OverviewPage from "@/app/(app)/painel/page";
import { renderApp } from "@test/render";

import { delta, formatDuration, formatMs, formatPercent } from "@/features/reports/format";

describe("Painel", () => {
  it("mostra indicadores, gráficos, ao vivo e troca de período", async () => {
    const { user } = await renderApp(<OverviewPage />, { as: "marina" });
    const kpis = await screen
      .findByRole("region", { name: "Indicadores" })
      .catch(() => screen.findByLabelText("Indicadores"));
    expect(kpis).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Conversas por período" })).toBeInTheDocument();

    for (const label of ["Hoje", "30 dias", "7 dias"]) {
      await user.click(screen.getByRole("button", { name: label }));
      await waitFor(() => expect(screen.getByRole("button", { name: label })).toHaveAttribute("aria-pressed", "true"));
    }
    for (const details of screen.getAllByText("Ver dados em tabela")) await user.click(details);
    expect(screen.getAllByRole("table").length).toBeGreaterThan(1);
    expect(within(document.body).getAllByText(/Agente|Conversas/).length).toBeGreaterThan(0);
  });
});

describe("formatação do Painel", () => {
  it("formata duração, latência, percentual e variação", () => {
    expect(formatDuration(42)).toBe("42 s");
    expect(formatDuration(120)).toBe("2 min");
    expect(formatDuration(125)).toBe("2 min 5 s");
    expect(formatMs(320)).toBe("320 ms");
    expect(formatMs(1530)).toBe("1,5 s");
    expect(formatPercent(0.425)).toBe("43%");
    expect(delta(120, 100)).toBeCloseTo(0.2);
    expect(delta(5, 0)).toBeNull();
  });
});
