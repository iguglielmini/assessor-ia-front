import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import ConversationsPage from "@/app/(app)/conversas/page";
import { renderApp } from "@test/render";

import { useConversationsUi } from "@/features/conversations/store";

beforeEach(() => useConversationsUi.getState().reset());

const thread = () => screen.getByRole("log", { name: "Mensagens" });

describe("tela de Conversas", () => {
  it("transfere uma conversa do bot para a equipe informando o motivo", async () => {
    const { user } = await renderApp(<ConversationsPage />, { as: "bianca" });

    // Abre a primeira conversa sozinha.
    expect(await screen.findByRole("heading", { name: "João Pedro" })).toBeInTheDocument();
    expect(screen.getByText(/Para responder pessoalmente/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Transferir para humano" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("radio", { name: "Reclamação ou insatisfação" }));
    await user.type(within(dialog).getByLabelText("Observação para a equipe"), "Cliente irritado com o atraso");
    await user.click(within(dialog).getByRole("button", { name: /Transferir/ }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(await screen.findByText("Na fila da empresa. O bot está pausado.")).toBeInTheDocument();
    expect(screen.getByText(/Manual, por Bianca/)).toBeInTheDocument();
  });

  it("assume da fila, responde com Enter e devolve ao bot", async () => {
    const { user } = await renderApp(<ConversationsPage />, { as: "carlos" });

    await user.click(await screen.findByRole("button", { name: "Na fila" }));
    await user.click(await screen.findByRole("button", { name: /Larissa Costa/ }));
    expect(await screen.findByText("Assuma a conversa para responder.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Assumir conversa" }));

    const reply = await screen.findByLabelText("Sua resposta");
    await user.type(reply, "Oi Larissa, já vou verificar.{Shift>}{Enter}{/Shift}Um minuto.");
    expect(reply).toHaveValue("Oi Larissa, já vou verificar.\nUm minuto.");
    await user.keyboard("{Enter}");

    expect(await within(thread()).findByText(/já vou verificar/)).toBeInTheDocument();
    await waitFor(() => expect(reply).toHaveValue(""));
    expect(screen.getByRole("button", { name: "Enviar resposta" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Devolver ao bot" }));
    expect(await screen.findByText(/O bot está respondendo/)).toBeInTheDocument();
  });

  it("mostra quem está atendendo quando não é a pessoa logada", async () => {
    const { user } = await renderApp(<ConversationsPage />, { as: "bianca" });
    await user.click(await screen.findByRole("button", { name: /Rafael Melo/ }));
    expect(await screen.findByText("Em atendimento com Carlos Nunes.")).toBeInTheDocument();
    expect(screen.getByText("Somente quem está atendendo pode responder.")).toBeInTheDocument();

    for (const filter of ["Minhas", "Bot", "Todas"]) {
      await user.click(screen.getByRole("button", { name: filter }));
      expect(screen.getByRole("button", { name: filter })).toHaveAttribute("aria-pressed", "true");
    }
  });
});
