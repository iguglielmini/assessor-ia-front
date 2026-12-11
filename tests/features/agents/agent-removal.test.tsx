import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import AgentPage from "@/app/(app)/agentes/assistentes/[id]/page";
import AgentsPage from "@/app/(app)/agentes/page";
import { useAgentsUi } from "@/features/agents/store";
import { navigation } from "@test/navigation";
import { renderApp } from "@test/render";

describe("excluir assistente e descartar mudanças", () => {
  it("apaga na hora o assistente que nunca foi ao ar", async () => {
    navigation.setParams({ id: "a_entregas" });
    const { user } = await renderApp(<AgentPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Excluir assistente" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/não dá para desfazer/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Excluir assistente" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Excluir" }));
    await waitFor(() => expect(navigation.router.push).toHaveBeenLastCalledWith("/agentes"));
  });

  it("marca o assistente no ar para sair e permite desfazer", async () => {
    navigation.setParams({ id: "a_vendas" });
    const { user } = await renderApp(<AgentPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Excluir assistente" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/continua atendendo os clientes/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Excluir" }));

    expect(await screen.findByText("Este assistente vai sair do atendimento")).toBeInTheDocument();
    expect(screen.getByText("Sai ao publicar")).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Excluir assistente" })).not.toBeInTheDocument();
    expect(navigation.router.push).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Manter assistente" }));
    expect(await screen.findByRole("button", { name: "Excluir assistente" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nome")).toBeEnabled();
  });

  it("não deixa excluir o único assistente ativo", async () => {
    // Trocas sai; Vendas fica sendo o único ativo.
    navigation.setParams({ id: "a_trocas" });
    let view = await renderApp(<AgentPage />, { as: "marina" });
    await view.user.click(await screen.findByRole("button", { name: "Excluir assistente" }));
    await view.user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Excluir" }));
    await screen.findByText("Este assistente vai sair do atendimento");
    view.unmount();

    navigation.setParams({ id: "a_vendas" });
    view = await renderApp(<AgentPage />, { as: "marina" });
    await view.user.click(await screen.findByRole("button", { name: "Excluir assistente" }));
    const dialog = await screen.findByRole("dialog");
    await view.user.click(within(dialog).getByRole("button", { name: "Excluir" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Este é o único agente ativo");
  });

  it("mostra quem vai sair no fluxograma e descarta as mudanças", async () => {
    useAgentsUi.getState().reset();
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    const trocas = await screen.findByRole("button", { name: /^Trocas e devoluções/ });
    expect(within(trocas).getByText("Atende até a próxima publicação")).toBeInTheDocument();
    expect(screen.getByText(/· 1 ativo/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Histórico" })).toHaveAttribute("href", "/agentes/versoes");

    await user.click(trocas);
    expect(within(await screen.findByRole("dialog")).getByText(/Excluído: continua atendendo/)).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Descartar mudanças" }));
    let dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Sai ao publicar")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Descartar mudanças" }));
    dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Descartar mudanças" }));
    expect(await screen.findByText(/Tudo no ar/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Descartar mudanças" })).not.toBeInTheDocument();
  });
});
