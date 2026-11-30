import { beforeEach, describe, expect, it } from "@jest/globals";

import { useConversationsUi } from "@/features/conversations/store";

describe("estado da caixa de conversas", () => {
  beforeEach(() => useConversationsUi.getState().reset());

  it("trocar de conversa fecha o diálogo de transbordo", () => {
    const ui = useConversationsUi.getState();
    ui.select("c1");
    ui.setHandoffOpen(true);
    ui.select("c2");
    expect(useConversationsUi.getState().handoffOpen).toBe(false);
    expect(useConversationsUi.getState().selectedId).toBe("c2");
  });

  it("guarda rascunhos separados por conversa", () => {
    const ui = useConversationsUi.getState();
    ui.setDraft("c1", "olá");
    ui.setDraft("c2", "oi");
    ui.clearDraft("c1");
    expect(useConversationsUi.getState().drafts).toEqual({ c2: "oi" });
  });
});
