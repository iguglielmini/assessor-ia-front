import "@test/mock-api";
import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import OverviewPage from "@/app/(app)/painel/page";
import { handoffReasonLabels } from "@/features/conversations/constants";
import { handoffInputSchema, manualHandoffReasonSchema } from "@/features/conversations/types";
import { mockOverview } from "@/lib/api/mock/reports";
import { renderApp } from "@test/render";

describe("motivo de transbordo por regra de encaminhamento", () => {
  it("aparece separado no gráfico de motivos do Painel, só como automático", async () => {
    const { user } = await renderApp(<OverviewPage />, { as: "marina" });
    const rule = await screen.findByRole("listitem", { name: /^Regra de encaminhamento: \d+ no total/ });
    expect(rule).toHaveAccessibleName(/0 manuais$/);
    await user.click(screen.getAllByText("Ver dados em tabela")[1]);
    const row = screen.getAllByRole("row").find((r) => within(r).queryByText("Regra de encaminhamento"));
    expect(row).toBeDefined();
    expect(mockOverview("7d").handoffReasons.map((r) => r.reason)).toContain("rule");
  });

  it("tem rótulo próprio e não é oferecido no transbordo manual", () => {
    expect(handoffReasonLabels.rule).toBe("Regra de encaminhamento");
    expect(manualHandoffReasonSchema.options).not.toContain("rule");
    expect(handoffInputSchema.safeParse({ reason: "rule", assignTo: "queue", notifyCustomer: false }).success).toBe(
      false,
    );
  });
});
