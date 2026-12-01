import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import AgentsPage from "@/app/(app)/agentes/page";
import { renderApp } from "@test/render";

import { useAgentsUi } from "@/features/agents/store";

beforeEach(() => useAgentsUi.getState().reset());

describe("tela de Agentes", () => {
  it("abre o painel só ao clicar num bloco e fecha no X e no Esc", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    expect(await screen.findByRole("heading", { name: "Como o atendimento funciona" })).toBeInTheDocument();
    expect(document.getElementById("panel-title")).toBeNull();

    await user.click(screen.getByRole("button", { name: /Recepção/ }));
    expect(await screen.findByRole("heading", { name: "Recepção", level: 2 })).toHaveFocus();
    await user.click(screen.getByText("Configurações avançadas"));
    expect(screen.getByLabelText("Certeza mínima para responder")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Fechar painel" }));
    expect(document.getElementById("panel-title")).toBeNull();

    await user.click(screen.getByRole("button", { name: /Não entendeu o assunto/ }));
    await user.click(await screen.findByRole("radio", { name: "Passar direto para a equipe" }));
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText("A conversa vai direto para a equipe")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Precisa de uma pessoa/ }));
    await user.click(await screen.findByRole("checkbox", { name: /Der um erro/ }));
    await user.keyboard("{Escape}");
    // Com alteração não salva, fechar pede confirmação.
    const confirm = await screen.findByRole("dialog", { name: "Descartar alterações?" });
    await user.click(within(confirm).getByRole("button", { name: "Continuar editando" }));
    await user.click(screen.getByRole("button", { name: "Fechar painel" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Descartar" }));
    await waitFor(() => expect(document.getElementById("panel-title")).toBeNull());
  });

  it("edita um assistente, avisa quando não tem o que consultar e coloca no ar", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: /^Entregas/ }));
    expect(await screen.findByText(/ainda não tem o que consultar/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Escolher/ }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Manual de produtos/ }));
    await user.keyboard("{Escape}");
    expect(screen.queryByText(/ainda não tem o que consultar/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remover Manual de produtos" }));
    expect(screen.getByText("Nenhuma base selecionada")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Escolher/ }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Promoções/ }));
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Salvar" })).toBeDisabled());

    await user.click(screen.getByRole("button", { name: "Colocar no ar" }));
    const dialog = await screen.findByRole("dialog", { name: "Colocar as mudanças no ar?" });
    await user.click(within(dialog).getByRole("button", { name: "Colocar no ar" }));
    expect(await screen.findByText(/Tudo no ar/)).toBeInTheDocument();
  });

  it("cria um assistente novo e valida os campos", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Novo assistente" }));
    await user.click(await screen.findByRole("button", { name: "Criar assistente" }));
    expect(await screen.findByText("Dê um nome ao assistente.")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Nome"), "Financeiro");
    await user.type(screen.getByLabelText("Assuntos"), "Boletos, segunda via e formas de pagamento.");
    await user.type(screen.getByLabelText(/Como os clientes costumam perguntar/), "Quero a segunda via do boleto");
    await user.type(screen.getByLabelText("Como ele deve responder"), "Envie o link da segunda via e o vencimento.");
    await user.click(screen.getByRole("button", { name: "Criar assistente" }));
    expect(await screen.findByRole("button", { name: /^Financeiro/ })).toBeInTheDocument();
  });

  it("testa uma mensagem com dois assuntos e acende o caminho no fluxograma", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Testar uma mensagem" }));
    expect(await screen.findByRole("heading", { name: "Testar uma mensagem" })).toBeInTheDocument();
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Quanto custa e posso trocar depois?" }));
    expect(await screen.findByText(/Entendi 2 assuntos/)).toBeInTheDocument();
    expect(screen.getAllByText("Passou aqui no último teste").length).toBeGreaterThanOrEqual(2);
    await user.click(screen.getByText("Ver detalhes"));
    expect(screen.getByRole("list", { name: "Certeza de cada assistente" })).toBeInTheDocument();

    const input = screen.getByPlaceholderText("Escreva como um cliente");
    await user.type(input, "Quero falar com uma pessoa{Enter}");
    expect(await screen.findByText(/passada para a equipe/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "O que está no ar" }));
    expect(screen.queryByText(/passada para a equipe/)).not.toBeInTheDocument();
    await user.type(input, "blablabla xyz{Enter}");
    expect(await screen.findByText(/perguntou ao cliente|passada para a equipe/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Nova conversa" }));
    expect(screen.queryByText(/perguntou ao cliente|passada para a equipe/)).not.toBeInTheDocument();

    // Abas do painel com teclado.
    await user.click(screen.getByRole("button", { name: /^Vendas/ }));
    const configTab = await screen.findByRole("tab", { name: "Configurar" });
    configTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Testar" })).toHaveAttribute("aria-selected", "true");
  });
});
