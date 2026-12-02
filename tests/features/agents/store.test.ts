import { beforeEach, describe, expect, it } from "@jest/globals";

import { useAgentsUi } from "@/features/agents/store";

describe("estado da tela de agentes", () => {
  beforeEach(() => useAgentsUi.getState().reset());

  it("abre e fecha o resumo de um bloco; testar fecha o resumo", () => {
    const ui = useAgentsUi.getState();
    ui.openSummary({ kind: "agent", id: "a_vendas" });
    expect(useAgentsUi.getState().summary).toEqual({ kind: "agent", id: "a_vendas" });
    useAgentsUi.getState().openTest();
    expect(useAgentsUi.getState().summary).toBeNull();
    expect(useAgentsUi.getState().testOpen).toBe(true);
    useAgentsUi.getState().closeTest();
    expect(useAgentsUi.getState().testOpen).toBe(false);
    useAgentsUi.getState().openSummary({ kind: "rules" });
    useAgentsUi.getState().closeSummary();
    expect(useAgentsUi.getState().summary).toBeNull();
  });

  it("trocar a versão do simulador inicia uma conversa limpa", () => {
    const ui = useAgentsUi.getState();
    ui.addSimMessage({ role: "customer", text: "Oi" });
    ui.setSimVersion("published");
    expect(useAgentsUi.getState().simVersion).toBe("published");
    expect(useAgentsUi.getState().simMessages).toEqual([]);
  });
});
