import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import AiPage from "@/app/(app)/ia/page";
import { renderApp } from "@test/render";

import { useAiUi } from "@/features/ai/store";

beforeEach(() => useAiUi.getState().reset());

describe("tela de Inteligência artificial", () => {
  it("mostra uso e custo por período, com orçamento, gráfico e quebras", async () => {
    const { user } = await renderApp(<AiPage />, { as: "admin" });
    expect(await screen.findByRole("heading", { name: "Orçamento do mês" })).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "Gasto do orçamento do mês" })).toBeInTheDocument();
    expect(screen.getByText("Custo por conversa resolvida pela IA")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Custo por dia" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Onde o dinheiro vai" })).toBeInTheDocument();
    expect(screen.getAllByText("Claude Haiku 5.5").length).toBeGreaterThan(0);
    // Economia com cache do período.
    expect(screen.getByRole("heading", { name: "Economia com cache" })).toBeInTheDocument();
    expect(screen.getByText(/O cache dos provedores economizou/)).toBeInTheDocument();

    await user.click(screen.getByText("Ver dados em tabela"));
    await user.click(screen.getByRole("button", { name: "7 dias" }));
    await waitFor(() => expect(screen.getByRole("list", { name: "Custo por dia" }).children).toHaveLength(7));
    await user.click(screen.getByRole("button", { name: "30 dias" }));
    await waitFor(() => expect(screen.getByRole("list", { name: "Custo por dia" }).children).toHaveLength(30));
  });

  it("configura chaves, modelo por etapa e orçamento", async () => {
    const { user } = await renderApp(<AiPage />, { as: "admin" });
    await user.click(await screen.findByRole("tab", { name: "Provedores e modelos" }));

    // Remover chave em uso é recusado com explicação.
    const anthropic = await screen.findByRole("region", { name: "Anthropic Claude" });
    await user.click(within(anthropic).getByRole("button", { name: "Remover" }));
    expect(await within(anthropic).findByText(/está em uso/)).toBeInTheDocument();

    // Trocar chave: formato errado, depois certa.
    const openai = screen.getByRole("region", { name: "OpenAI" });
    await user.click(within(openai).getByRole("button", { name: "Trocar chave" }));
    await user.type(within(openai).getByLabelText("Chave de API"), "AIza-errada-123456789");
    await user.click(within(openai).getByRole("button", { name: "Validar e salvar" }));
    expect(await within(openai).findByRole("alert")).toHaveTextContent(/começa com sk-/);
    await user.clear(within(openai).getByLabelText("Chave de API"));
    await user.type(within(openai).getByLabelText("Chave de API"), "sk-proj-abcdefghijklmnopqrstuvWXYZ");
    await user.click(within(openai).getByRole("button", { name: "Validar e salvar" }));
    expect(await within(openai).findByText("sk-••••WXYZ")).toBeInTheDocument();

    // Modelo dos assistentes: troca, descarta, troca de novo e confirma.
    const specialists = screen.getByRole("heading", { name: "Assistentes" }).closest("div")!.parentElement!;
    await user.click(within(specialists).getByLabelText("Modelo principal"));
    await user.click(await screen.findByRole("option", { name: /GPT-5\.4 mini/ }));
    await user.click(within(specialists).getByRole("button", { name: "Descartar" }));
    await user.click(within(specialists).getByLabelText("Se falhar, usar"));
    await user.click(await screen.findByRole("option", { name: /Claude Sonnet 5\.5/ }));
    expect(within(specialists).getByText(/mesmo provedor/)).toBeInTheDocument();
    await user.click(within(specialists).getByRole("button", { name: "Salvar" }));
    const confirm = await screen.findByRole("dialog");
    await user.click(within(confirm).getByRole("button", { name: /Usar Claude Haiku 5\.5/ }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    // Leitura de documentos avisa que precisa reprocessar.
    const embeddings = screen.getByRole("heading", { name: "Leitura de documentos" }).closest("div")!.parentElement!;
    await user.click(within(embeddings).getByLabelText("Modelo principal"));
    await user.click(await screen.findByRole("option", { name: /Gemini Embedding 2/ }));
    await user.click(within(embeddings).getByRole("button", { name: "Salvar" }));
    expect(await screen.findByText(/precisam ser lidos de novo/)).toBeInTheDocument();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancelar" }));

    // Orçamento.
    const limit = screen.getByLabelText("Limite por mês (R$)");
    await user.clear(limit);
    await user.type(limit, "abc");
    await user.click(screen.getByRole("button", { name: "Salvar orçamento" }));
    expect(await screen.findByText(/Informe um valor em reais/)).toBeInTheDocument();
    await user.clear(limit);
    await user.click(screen.getByRole("radio", { name: /modelos mais econômicos/ }));
    await user.click(screen.getByRole("button", { name: "Salvar orçamento" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Salvar orçamento" })).toBeDisabled());

    // Sem orçamento, a aba de uso oferece definir um.
    await user.click(screen.getByRole("tab", { name: "Uso e custo" }));
    await user.click(await screen.findByRole("button", { name: "Definir orçamento" }));
    expect(screen.getByRole("tab", { name: "Provedores e modelos" })).toHaveAttribute("aria-selected", "true");
    screen.getByRole("tab", { name: "Provedores e modelos" }).focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Uso e custo" })).toHaveAttribute("aria-selected", "true");
  });
});
