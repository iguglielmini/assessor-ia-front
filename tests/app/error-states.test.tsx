import "@test/mock-api";
import { screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, jest } from "@jest/globals";

/**
 * Estados de erro de cada tela: a API falha ao carregar, a tela explica e oferece
 * "Tentar de novo", que volta a funcionar quando a API se recupera.
 */
const mockState: { failing: RegExp | null } = { failing: null };

// Troca o mockRequest por um que falha nas rotas escolhidas e repassa o resto para o real.
jest.mock("@/lib/api/mock", () => {
  const actual = jest.requireActual<typeof import("@/lib/api/mock")>("@/lib/api/mock");
  return {
    ...actual,
    mockRequest: async (args: Parameters<typeof actual.mockRequest>[0]) => {
      if (mockState.failing && args.method === "GET" && mockState.failing.test(args.path)) throw new ApiError(500);
      return actual.mockRequest(args);
    },
  };
});

// Carregados depois dos jest.mock acima (o next/jest não move os jest.mock para o topo).
const { default: AgentsPage } =
  jest.requireActual<typeof import("@/app/(app)/agentes/page")>("@/app/(app)/agentes/page");
const { default: ChannelsPage } =
  jest.requireActual<typeof import("@/app/(app)/canais/page")>("@/app/(app)/canais/page");
const { default: KnowledgePage } = jest.requireActual<typeof import("@/app/(app)/conhecimento/page")>(
  "@/app/(app)/conhecimento/page",
);
const { default: ConversationsPage } =
  jest.requireActual<typeof import("@/app/(app)/conversas/page")>("@/app/(app)/conversas/page");
const { default: TeamPage } = jest.requireActual<typeof import("@/app/(app)/equipe/page")>("@/app/(app)/equipe/page");
const { default: AiPage } = jest.requireActual<typeof import("@/app/(app)/ia/page")>("@/app/(app)/ia/page");
const { default: OverviewPage } =
  jest.requireActual<typeof import("@/app/(app)/painel/page")>("@/app/(app)/painel/page");
const { useAiUi } = jest.requireActual<typeof import("@/features/ai/store")>("@/features/ai/store");
const { ApiError } = jest.requireActual<typeof import("@/lib/api/errors")>("@/lib/api/errors");
const { renderApp } = jest.requireActual<typeof import("@test/render")>("@test/render");

afterEach(() => {
  mockState.failing = null;
});

const cases: [string, React.ReactElement, RegExp, "admin" | "marina"][] = [
  ["Painel", <OverviewPage key="p" />, /^\/reports\/overview/, "marina"],
  ["Conversas", <ConversationsPage key="c" />, /^\/conversations$/, "marina"],
  ["Conhecimento", <KnowledgePage key="k" />, /^\/documents/, "marina"],
  ["Agentes", <AgentsPage key="a" />, /^\/agents$/, "marina"],
  ["Canais", <ChannelsPage key="ch" />, /^\/channels/, "admin"],
  ["Equipe", <TeamPage key="t" />, /^\/team\/members/, "marina"],
  ["IA, uso", <AiPage key="i" />, /^\/ai\/usage/, "admin"],
];

describe("telas com falha ao carregar", () => {
  it.each(cases)("%s mostra o erro e se recupera", async (_name, page, route, as) => {
    mockState.failing = route;
    const { user } = await renderApp(page, { as });
    await screen.findAllByRole("button", { name: /Tentar de novo/ });
    await waitFor(() => expect(screen.getAllByText(/Não foi possível carregar/).length).toBeGreaterThan(0));
    mockState.failing = null;
    for (const button of screen.queryAllByRole("button", { name: /Tentar de novo|Atualizar eventos/ })) {
      await user.click(button);
    }
    await waitFor(() => expect(screen.queryAllByText(/Não foi possível carregar/).length).toBe(0));
  });

  it("IA, configuração mostra o erro e se recupera", async () => {
    useAiUi.getState().setTab("setup");
    mockState.failing = /^\/ai\/config/;
    const { user } = await renderApp(<AiPage />, { as: "admin" });
    const retry = await screen.findByRole("button", { name: "Tentar de novo" });
    mockState.failing = null;
    await user.click(retry);
    expect(await screen.findByText("Modelo de cada etapa")).toBeInTheDocument();
    useAiUi.getState().reset();
  });
});
