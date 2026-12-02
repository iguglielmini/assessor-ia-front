import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import AgentsPage from "@/app/(app)/agentes/page";
import { useAgentsUi } from "@/features/agents/store";
import { navigation } from "@test/navigation";
import { renderApp } from "@test/render";

beforeEach(() => useAgentsUi.getState().reset());

type User = Awaited<ReturnType<typeof renderApp>>["user"];

async function openSummary(user: User, block: RegExp) {
  await user.click(await screen.findByRole("button", { name: block }));
  return screen.findByRole("dialog");
}

describe("tela de Agentes", () => {
  it("abre o resumo de cada bloco num modal e leva para a tela de edição", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    expect(await screen.findByRole("heading", { name: "Como o atendimento funciona" })).toBeInTheDocument();

    let dialog = await openSummary(user, /^Regras de conduta/);
    expect(within(dialog).getByText(/Nunca invente preço, prazo ou política/)).toBeInTheDocument();
    expect(within(dialog).getByText(/Ligada: antes de enviar/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Editar" }));
    expect(navigation.router.push).toHaveBeenLastCalledWith("/agentes/regras");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    dialog = await openSummary(user, /^Recepção/);
    expect(within(dialog).getByText("60%")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Editar" }));
    expect(navigation.router.push).toHaveBeenLastCalledWith("/agentes/recepcao");

    dialog = await openSummary(user, /^Vendas/);
    expect(await within(dialog).findByText("Manual de produtos")).toBeInTheDocument();
    expect(within(dialog).getByText("Tem o 42 em azul?")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Editar" }));
    expect(navigation.router.push).toHaveBeenLastCalledWith("/agentes/assistentes/a_vendas");

    dialog = await openSummary(user, /^Entregas/);
    expect(within(dialog).getByText(/Nenhuma base: ele vai passar/)).toBeInTheDocument();
    await user.keyboard("{Escape}");

    dialog = await openSummary(user, /^Não entendeu o assunto/);
    expect(within(dialog).getByText("Perguntar ao cliente sobre qual assunto é")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    dialog = await openSummary(user, /^Precisa de uma pessoa/);
    expect(within(dialog).getByText(/A revisão achar que a resposta fere/)).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Novo assistente" }));
    expect(navigation.router.push).toHaveBeenLastCalledWith("/agentes/novo");
  });

  it("testa mensagens com as perguntas dos próprios assistentes e acende o caminho", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    const dialog = await openSummary(user, /^Vendas/);
    await user.click(within(dialog).getByRole("button", { name: "Testar" }));
    expect(await screen.findByRole("heading", { name: "Testar uma mensagem" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    // As sugestões vêm dos exemplos dos assistentes, não de uma lista fixa.
    expect(screen.getByRole("button", { name: "Quanto custa o tênis Trilha Pro?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quero falar com uma pessoa" })).toBeInTheDocument();

    const input = screen.getByPlaceholderText("Escreva como um cliente");
    await user.type(input, "Quanto custa e posso trocar depois?{Enter}");
    expect(await screen.findByText(/Entendi 2 assuntos/)).toBeInTheDocument();
    expect(screen.getAllByText("Passou aqui no último teste").length).toBeGreaterThanOrEqual(2);
    await user.click(screen.getByText("Ver detalhes"));
    expect(screen.getByRole("list", { name: "Certeza de cada assistente" })).toBeInTheDocument();

    await user.type(input, "Quero falar com uma pessoa{Enter}");
    expect(await screen.findByText(/passada para a equipe/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "O que está no ar" }));
    expect(screen.queryByText(/passada para a equipe/)).not.toBeInTheDocument();
    await user.type(input, "blablabla xyz{Enter}");
    expect(await screen.findByText(/perguntou ao cliente|passada para a equipe/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Nova conversa" }));
    expect(screen.queryByText(/perguntou ao cliente|passada para a equipe/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Fechar teste" }));
    expect(screen.queryByRole("heading", { name: "Testar uma mensagem" })).not.toBeInTheDocument();
  });

  it("coloca as mudanças no ar", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Colocar no ar" }));
    const dialog = await screen.findByRole("dialog", { name: "Colocar as mudanças no ar?" });
    await user.click(within(dialog).getByRole("button", { name: "Colocar no ar" }));
    expect(await screen.findByText(/Tudo no ar/)).toBeInTheDocument();
  });
});
