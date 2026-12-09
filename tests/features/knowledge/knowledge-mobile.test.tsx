import "@test/mock-api";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

import KnowledgePage from "@/app/(app)/conhecimento/page";
import { useKnowledgeUi } from "@/features/knowledge/store";
import { renderApp } from "@test/render";

// Celular: a media query do layout compacto bate.
const original = window.matchMedia;
beforeEach(() => {
  useKnowledgeUi.getState().reset();
  window.matchMedia = jest.fn((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  window.matchMedia = original;
});

describe("Conhecimento no celular", () => {
  it("não abre o detalhe sozinho, abre ao tocar no documento e continua fechado depois de fechar", async () => {
    const { user } = await renderApp(<KnowledgePage />, { as: "marina" });

    const row = await screen.findByRole("button", { name: /Guia de numeração\.pdf/ });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(row);
    expect(await screen.findByRole("dialog", { name: "Detalhes do documento" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    // Dá tempo para a lista atualizar: o detalhe não pode voltar sozinho.
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
