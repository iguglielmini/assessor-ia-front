import { beforeEach, describe, expect, it } from "@jest/globals";

import { useAiUi } from "@/features/ai/store";

describe("estado da tela de custos de IA", () => {
  beforeEach(() => useAiUi.getState().reset());

  it("mantém o período e a aba selecionados até o reset", () => {
    const ui = useAiUi.getState();
    ui.setPeriod("7d");
    ui.setTab("setup");

    expect(useAiUi.getState()).toMatchObject({ period: "7d", tab: "setup" });
    useAiUi.getState().reset();
    expect(useAiUi.getState()).toMatchObject({ period: "month", tab: "usage" });
  });
});
