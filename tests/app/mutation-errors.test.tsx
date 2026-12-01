import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";

/** Gravações que falham no servidor: o erro aparece no próprio formulário, sem perder o que foi digitado. */
const mockState: { failing: RegExp | null } = { failing: null };

// Troca o mockRequest por um que falha nas rotas escolhidas e repassa o resto para o real.
jest.mock("@/lib/api/mock", () => {
  const actual = jest.requireActual<typeof import("@/lib/api/mock")>("@/lib/api/mock");
  return {
    ...actual,
    mockRequest: async (args: Parameters<typeof actual.mockRequest>[0]) => {
      if (mockState.failing && args.method !== "GET" && mockState.failing.test(`${args.method} ${args.path}`)) {
        throw new ApiError(500, { message: "Falhou no servidor." });
      }
      return actual.mockRequest(args);
    },
  };
});

// Carregados depois dos jest.mock acima (o next/jest não move os jest.mock para o topo).
const { default: AiPage } = jest.requireActual<typeof import("@/app/(app)/ia/page")>("@/app/(app)/ia/page");
const { default: ChannelsPage } =
  jest.requireActual<typeof import("@/app/(app)/canais/page")>("@/app/(app)/canais/page");
const { default: KnowledgePage } = jest.requireActual<typeof import("@/app/(app)/conhecimento/page")>(
  "@/app/(app)/conhecimento/page",
);
const { default: TeamPage } = jest.requireActual<typeof import("@/app/(app)/equipe/page")>("@/app/(app)/equipe/page");
const { useAiUi } = jest.requireActual<typeof import("@/features/ai/store")>("@/features/ai/store");
const { useKnowledgeUi } =
  jest.requireActual<typeof import("@/features/knowledge/store")>("@/features/knowledge/store");
const { useTeamUi } = jest.requireActual<typeof import("@/features/team/store")>("@/features/team/store");
const { ApiError } = jest.requireActual<typeof import("@/lib/api/errors")>("@/lib/api/errors");
const { renderApp } = jest.requireActual<typeof import("@test/render")>("@test/render");

beforeEach(() => {
  useTeamUi.getState().reset();
  useKnowledgeUi.getState().reset();
  useAiUi.getState().reset();
});
afterEach(() => {
  mockState.failing = null;
});

describe("erros ao gravar", () => {
  it("Equipe: perfil, senha e acesso", async () => {
    mockState.failing = /\/team\/members\/u_carlos/;
    const { user } = await renderApp(<TeamPage />, { as: "marina" });
    const open = async (action: string) => {
      await user.click(await screen.findByRole("button", { name: "Ações para Carlos Nunes" }));
      await user.click(await screen.findByRole("menuitem", { name: action }));
      return screen.findByRole("dialog");
    };

    let dialog = await open("Mudar perfil");
    await user.click(within(dialog).getByRole("radio", { name: /Gerente/ }));
    await user.click(within(dialog).getByRole("button", { name: "Mudar para Gerente" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    dialog = await open("Redefinir senha");
    await user.click(within(dialog).getByRole("button", { name: "Redefinir senha" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    dialog = await open("Desativar acesso");
    await user.click(within(dialog).getByRole("button", { name: "Desativar acesso" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    mockState.failing = /POST \/team\/members$/;
    await user.click(screen.getByRole("button", { name: "Cadastrar pessoa" }));
    dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Nome"), "Ana Ribeiro");
    await user.type(within(dialog).getByLabelText("E-mail"), "ana@aurora.com.br");
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();
  });

  it("Conhecimento: envio, texto, base no formulário e base pelo botão", async () => {
    const { user } = await renderApp(<KnowledgePage />, { as: "marina" });
    // Com uma base aberta, o envio já vem com ela escolhida.
    await user.click(await screen.findByRole("button", { name: /Promoções/ }));
    await user.click(screen.getByRole("button", { name: "Adicionar conhecimento" }));
    let dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("combobox")).toHaveTextContent("Promoções");
    await user.upload(within(dialog).getByLabelText("Arquivo"), new File(["x"], "vitrine.png", { type: "image/png" }));
    expect(within(dialog).getByText(/O texto da imagem é lido automaticamente/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Trocar" }));

    mockState.failing = /POST \/documents$/;
    await user.click(within(dialog).getByRole("button", { name: "Enviar" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();

    mockState.failing = /POST \/(documents\/text|knowledge-bases)$/;
    await user.click(within(dialog).getByRole("button", { name: "Escrever" }));
    await user.type(within(dialog).getByLabelText("Título"), "Trocas");
    await user.type(within(dialog).getByLabelText("Conteúdo"), "Trocas em até 30 dias com a nota fiscal da compra.");
    await user.click(within(dialog).getByRole("button", { name: "Salvar" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Nova base" }));
    await user.click(within(dialog).getByRole("button", { name: "Criar" }));
    expect(within(dialog).getAllByRole("alert").length).toBeGreaterThan(1);
    await user.type(within(dialog).getByLabelText("Base"), "Pagamentos");
    await user.click(within(dialog).getByRole("button", { name: "Criar" }));
    expect(await within(dialog).findAllByText("Falhou no servidor.")).not.toHaveLength(0);
    // O primeiro Cancelar fecha a criação da base; o último fecha a janela.
    await user.click(within(dialog).getAllByRole("button", { name: "Cancelar" })[0]);
    await user.click(within(dialog).getAllByRole("button", { name: "Cancelar" }).at(-1)!);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Nova base" }));
    dialog = await screen.findByRole("dialog", { name: "Nova base" });
    await user.type(within(dialog).getByLabelText("Nome"), "Fornecedores");
    await user.click(within(dialog).getByRole("button", { name: "Criar base" }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
  });

  it("IA: modelo da etapa e orçamento", async () => {
    useAiUi.getState().setTab("setup");
    mockState.failing = /PUT \/ai\//;
    const { user } = await renderApp(<AiPage />, { as: "admin" });
    const router = (await screen.findByRole("heading", { name: "Recepção" })).closest("div")!.parentElement!;
    await user.click(within(router).getByLabelText("Se falhar, usar"));
    await user.click(await screen.findByRole("option", { name: "Sem reserva" }));
    await user.click(within(router).getByRole("button", { name: "Salvar" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: /Usar/ }));
    expect(await within(dialog).findByText("Falhou no servidor.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    await user.clear(screen.getByLabelText("Limite por mês (R$)"));
    await user.type(screen.getByLabelText("Limite por mês (R$)"), "900,50");
    await user.click(screen.getByRole("button", { name: "Salvar orçamento" }));
    expect(await screen.findByText("Falhou no servidor.")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Descartar" }).at(-1)!);
  });

  it("Canais: conectar o Telegram", async () => {
    const { user } = await renderApp(<ChannelsPage />, { as: "admin" });
    const tg = await screen.findByRole("region", { name: "Telegram" });
    await user.click(within(tg).getByRole("button", { name: "Desconectar" }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Desconectar" }));
    await user.type(await within(tg).findByLabelText("Token do bot"), "123456789:AAH3kAbCdEfGhIjKlMnOpQrStUvWxYz0123");
    await user.click(within(tg).getByRole("button", { name: "Validar" }));
    mockState.failing = /POST \/channels\/telegram$/;
    await user.click(await within(tg).findByRole("button", { name: "Conectar o Telegram" }));
    expect(await within(tg).findByText("Falhou no servidor.")).toBeInTheDocument();
  });
});
