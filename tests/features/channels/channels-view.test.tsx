import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";

import ChannelsPage from "@/app/(app)/canais/page";
import { useAgentsUi } from "@/features/agents/store";
import { renderApp } from "@test/render";

const card = (name: string) => screen.getByRole("region", { name });
const TOKEN = "123456789:AAH3kAbCdEfGhIjKlMnOpQrStUvWxYz0123";

describe("tela de Canais", () => {
  it("WhatsApp: copia a URL, verifica (primeiro falha, depois conecta), testa e troca credenciais", async () => {
    const writeText = jest.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    const { user } = await renderApp(<ChannelsPage />, { as: "admin" });
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const wa = await screen.findByRole("region", { name: "WhatsApp" });

    await user.click(within(wa).getByRole("button", { name: "Copiar" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("/channels/twilio/"));
    expect(await within(wa).findByText("Copiado")).toBeInTheDocument();
    expect(within(wa).getByRole("link", { name: /Abrir no WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining("join%20mesa-azul"),
    );

    await user.click(within(wa).getByRole("button", { name: "Trocar" }));
    await user.click(within(wa).getByRole("button", { name: "Validar e continuar" }));
    expect(within(wa).getByText(/começa com AC/)).toBeInTheDocument();
    await user.type(within(wa).getByLabelText("Account SID"), "AC1234567890abcdef");
    await user.type(within(wa).getByLabelText("Auth Token"), "token-errado-123456");
    await user.click(within(wa).getByRole("button", { name: "Mostrar o Auth Token" }));
    expect(within(wa).getByLabelText("Auth Token")).toHaveAttribute("type", "text");
    await user.click(within(wa).getByRole("button", { name: "Validar e continuar" }));
    expect(await within(wa).findByText(/não aceitou essas credenciais/)).toBeInTheDocument();
    await user.clear(within(wa).getByLabelText("Auth Token"));
    await user.type(within(wa).getByLabelText("Auth Token"), "0123456789abcdef0123");
    await user.click(within(wa).getByRole("button", { name: "Validar e continuar" }));

    await user.click(await within(wa).findByRole("button", { name: "Verificar conexão" }));
    expect(await within(wa).findByText(/Ainda não chegou nenhuma mensagem/)).toBeInTheDocument();
    await user.click(within(wa).getByRole("button", { name: "Verificar conexão" }));
    expect(await within(wa).findByText("Celulares conectados")).toBeInTheDocument();

    await user.click(within(wa).getByRole("button", { name: "Enviar teste" }));
    expect(await screen.findByText(/Mensagem de teste enviada/)).toBeInTheDocument();

    await user.click(within(wa).getByRole("button", { name: "Desconectar" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Desconectar" }));
    expect(await within(card("WhatsApp")).findByLabelText("Account SID")).toBeInTheDocument();
  });

  it("Telegram: desconecta, valida o token e conecta de novo", async () => {
    const { user } = await renderApp(<ChannelsPage />, { as: "admin" });
    const tg = await screen.findByRole("region", { name: "Telegram" });
    await user.click(within(tg).getByRole("button", { name: "Enviar teste" }));
    expect(await screen.findByText(/Mensagem de teste enviada para João Pedro/)).toBeInTheDocument();

    await user.click(within(tg).getByRole("button", { name: "Desconectar" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await user.click(within(tg).getByRole("button", { name: "Desconectar" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Desconectar" }));

    const input = await within(card("Telegram")).findByLabelText("Token do bot");
    await user.type(input, "meu-bot");
    await user.click(within(card("Telegram")).getByRole("button", { name: "Validar" }));
    expect(within(card("Telegram")).getByRole("alert")).toHaveTextContent(/não parece um token/);

    await user.clear(input);
    await user.type(input, `${TOKEN.slice(0, -1)}x`);
    await user.click(within(card("Telegram")).getByRole("button", { name: "Validar" }));
    expect(await within(card("Telegram")).findByText(/recusou esse token/)).toBeInTheDocument();

    await user.clear(input);
    await user.type(input, TOKEN);
    await user.click(within(card("Telegram")).getByRole("button", { name: "Validar" }));
    expect(await within(card("Telegram")).findByText(/Bot encontrado/)).toBeInTheDocument();
    await user.click(within(card("Telegram")).getByRole("button", { name: "Conectar o Telegram" }));
    expect(await within(card("Telegram")).findByText("Recebendo mensagens")).toBeInTheDocument();
  });

  it("eventos explicam os casos técnicos e filtram o que pede atenção", async () => {
    const { user } = await renderApp(<ChannelsPage />, { as: "admin" });
    const events = await screen.findByRole("region", { name: "Eventos recentes" });
    expect(await within(events).findByText(/A repetida foi ignorada/)).toBeInTheDocument();
    await user.click(within(events).getByRole("button", { name: /Pedem atenção/ }));
    expect(within(events).queryByText(/A repetida foi ignorada/)).not.toBeInTheDocument();
    expect(within(events).getByText(/não veio do Telegram ou do Twilio/)).toBeInTheDocument();
    await user.click(within(events).getByRole("button", { name: "Atualizar eventos" }));
    await user.click(within(events).getByRole("button", { name: "Todos" }));
  });

  it("o chat interno abre o teste da tela de Agentes", async () => {
    const { user } = await renderApp(<ChannelsPage />, { as: "admin" });
    const internal = await screen.findByRole("region", { name: "Chat interno" });
    await user.click(within(internal).getByRole("link", { name: "Abrir chat de teste" }));
    await waitFor(() => expect(useAgentsUi.getState().panelTab).toBe("test"));
    expect(useAgentsUi.getState().panelOpen).toBe(true);
  });

  it("gerente não vê canais", async () => {
    await renderApp(<ChannelsPage />, { as: "marina" });
    await waitFor(() => expect(screen.queryByRole("region", { name: "Telegram" })).not.toBeInTheDocument());
    expect((await screen.findAllByText(/não tem acesso|permiss/i)).length).toBeGreaterThan(0);
  });
});
