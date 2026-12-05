import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import ConversationsPage from "@/app/(app)/conversas/page";
import { mockRequest } from "@/lib/api/mock";
import { loginAs, renderApp } from "@test/render";

import { useConversationsUi } from "@/features/conversations/store";

beforeEach(() => useConversationsUi.getState().reset());

const thread = () => screen.getByRole("log", { name: "Mensagens" });

describe("tela de Conversas", () => {
  it("transfere uma conversa do bot para a equipe informando o motivo", async () => {
    const { user } = await renderApp(<ConversationsPage />, { as: "bianca" });

    // A fila vem no topo e abre sozinha: quanto tempo espera e por quê, na lista e na faixa.
    expect(await screen.findByRole("heading", { name: "Larissa Costa" })).toBeInTheDocument();
    const list = screen.getByRole("region", { name: "Lista de conversas" });
    const rows = within(list).getAllByRole("button", { name: /Costa|Pedro|Melo/ });
    expect(rows[0]).toHaveTextContent("Larissa Costa");
    expect(rows[0]).toHaveTextContent("Esperando há 12 min · Precisa de ação no sistema");
    expect(
      screen.getByText("Na fila há 12 min · Precisa de ação no sistema. Assuma para responder. O bot está pausado."),
    ).toBeInTheDocument();

    await user.click(within(list).getByRole("button", { name: /João Pedro/ }));
    expect(await screen.findByRole("heading", { name: "João Pedro" })).toBeInTheDocument();
    expect(screen.getByText(/Para responder pessoalmente/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Transferir para humano" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("radio", { name: "Reclamação ou insatisfação" }));
    await user.type(within(dialog).getByLabelText("Observação para a equipe"), "Cliente irritado com o atraso");
    await user.click(within(dialog).getByRole("button", { name: /Transferir/ }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(
      await screen.findByText(/^Na fila agora · Reclamação ou insatisfação\. Assuma para responder/),
    ).toBeInTheDocument();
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

  it("marca na lista a conversa que outra pessoa transferiu para você", async () => {
    await loginAs("marina");
    // O primeiro teste deixou o João na fila: volta ao bot para transferir de novo.
    await mockRequest({ method: "POST", path: "/conversations/c_joao/return-to-bot" });
    await mockRequest({
      method: "POST",
      path: "/conversations/c_joao/handoff",
      body: { reason: "negotiation", assignTo: "u_carlos", notifyCustomer: false },
    });
    await renderApp(<ConversationsPage />, { as: "carlos" });
    const row = await screen.findByRole("button", { name: /João Pedro/ });
    await waitFor(() => expect(row).toHaveTextContent("Transferida para você"));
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
