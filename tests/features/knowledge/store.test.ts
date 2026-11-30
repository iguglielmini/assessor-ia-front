import { beforeEach, describe, expect, it } from "@jest/globals";

import { useKnowledgeUi } from "@/features/knowledge/store";

describe("estado da tela de conhecimento", () => {
  beforeEach(() => useKnowledgeUi.getState().reset());

  it("limpa o documento selecionado ao trocar de base", () => {
    const ui = useKnowledgeUi.getState();
    ui.selectDoc("document-1");
    ui.setBase("base-2");

    expect(useKnowledgeUi.getState().baseId).toBe("base-2");
    expect(useKnowledgeUi.getState().selectedDocId).toBeNull();
  });

  it("leva o arquivo arrastado para o diálogo e o limpa ao fechar", () => {
    const file = new File(["conteúdo"], "guia.txt", { type: "text/plain" });
    const ui = useKnowledgeUi.getState();
    ui.openAdd("file", file);

    expect(useKnowledgeUi.getState().dialog).toBe("add");
    expect(useKnowledgeUi.getState().pendingFile).toBe(file);
    useKnowledgeUi.getState().closeDialog();
    expect(useKnowledgeUi.getState().pendingFile).toBeNull();
  });
});
