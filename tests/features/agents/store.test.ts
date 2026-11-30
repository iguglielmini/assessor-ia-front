import { beforeEach, describe, expect, it } from "@jest/globals";

import { useAgentsUi, type Selection } from "@/features/agents/store";

describe("estado do painel de agentes", () => {
  beforeEach(() => useAgentsUi.getState().reset());

  it("pede confirmação antes de trocar de editor com alterações não salvas", () => {
    const first: Selection = { kind: "agent", id: "agent-1" };
    const next: Selection = { kind: "router" };
    const ui = useAgentsUi.getState();
    ui.select(first);
    ui.setDirty(true);
    ui.requestSelect(next);

    expect(useAgentsUi.getState().selection).toEqual(first);
    expect(useAgentsUi.getState().pending).toEqual({ type: "select", selection: next });
    useAgentsUi.getState().confirmDiscard();
    expect(useAgentsUi.getState().selection).toEqual(next);
    expect(useAgentsUi.getState().dirty).toBe(false);
  });

  it("mantém o editor quando a pessoa cancela o descarte", () => {
    const selection: Selection = { kind: "router" };
    const ui = useAgentsUi.getState();
    ui.select(selection);
    ui.setDirty(true);
    ui.requestClose();
    ui.cancelDiscard();

    expect(useAgentsUi.getState().selection).toEqual(selection);
    expect(useAgentsUi.getState().panelOpen).toBe(true);
    expect(useAgentsUi.getState().dirty).toBe(true);
  });

  it("trocar a versão do simulador inicia uma conversa limpa", () => {
    const ui = useAgentsUi.getState();
    ui.addSimMessage({ role: "customer", text: "Oi" });
    ui.setSimVersion("published");

    expect(useAgentsUi.getState().simVersion).toBe("published");
    expect(useAgentsUi.getState().simMessages).toEqual([]);
  });
});
