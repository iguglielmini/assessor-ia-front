import { beforeEach, describe, expect, it } from "@jest/globals";
import { z } from "zod";

import {
  agentsConfigSchema,
  agentsVersionSchema,
  testReplySchema,
  versionSummarySchema,
  type SpecialistDraft,
} from "@/features/agents/types";
import { ApiError } from "@/lib/api/errors";
import { mockRequest } from "@/lib/api/mock";

// O estado da API simulada segue de um teste para o outro neste arquivo, como numa sessão de verdade.

const login = (email: string) =>
  mockRequest({ method: "POST", path: "/auth/login", body: { email, password: "demo" } });
const config = async (method = "GET", path = "/agents") =>
  agentsConfigSchema.parse(await mockRequest({ method, path }));
const versions = async () =>
  z.array(versionSummarySchema).parse(await mockRequest({ method: "GET", path: "/agents/versions" }));
const stateOf = (cfg: Awaited<ReturnType<typeof config>>, id: string) =>
  cfg.specialists.find((s) => s.id === id)?.state;

async function failure(request: Promise<unknown>) {
  try {
    await request;
  } catch (error) {
    return error as ApiError;
  }
  throw new Error("era para falhar");
}

describe("versões dos agentes na API simulada", () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await login("marina@auroracalcados.com.br");
  });

  it("lista as versões da mais nova para a mais antiga, com o que cada uma mudou", async () => {
    const list = await versions();
    expect(list.map((v) => v.version)).toEqual([3, 2, 1]);
    expect(list.map((v) => v.current)).toEqual([true, false, false]);
    expect(list[0].changes).toEqual({ added: [], changed: ["Trocas e devoluções"], removed: [], routerChanged: true });
    expect(list[1].changes.added).toEqual(["Trocas e devoluções"]);
    expect(list[2].changes).toEqual({ added: ["Vendas"], changed: [], removed: [], routerChanged: true });

    const v1 = agentsVersionSchema.parse(await mockRequest({ method: "GET", path: "/agents/versions/1" }));
    expect(v1.specialists.map((s) => s.id)).toEqual(["a_vendas"]);
    expect((await failure(mockRequest({ method: "GET", path: "/agents/versions/9" }))).code).toBe("version_not_found");
  });

  it("exclui na hora o que nunca foi ao ar e marca o que está no ar", async () => {
    let cfg = await config("DELETE", "/agents/specialists/a_entregas");
    expect(stateOf(cfg, "a_entregas")).toBeUndefined();

    cfg = await config("DELETE", "/agents/specialists/a_vendas");
    expect(stateOf(cfg, "a_vendas")).toBe("removed");
    // Excluir de novo não muda nada.
    expect(stateOf(await config("DELETE", "/agents/specialists/a_vendas"), "a_vendas")).toBe("removed");

    const draft = cfg.specialists.find((s) => s.id === "a_vendas")! as SpecialistDraft;
    const edit = await failure(mockRequest({ method: "PUT", path: "/agents/specialists/a_vendas", body: draft }));
    expect(edit.code).toBe("agent_removed");

    // No rascunho, quem vai sair já não atende; no ar, ainda atende.
    const ask = async (version: "draft" | "published") =>
      testReplySchema.parse(
        await mockRequest({
          method: "POST",
          path: "/agents/test",
          body: { version, history: [], text: "Quanto custa o tênis Trilha Pro?" },
        }),
      );
    expect((await ask("draft")).parts.some((p) => p.agentName === "Vendas")).toBe(false);
    expect((await ask("published")).parts.map((p) => p.agentName)).toEqual(["Vendas"]);

    // O último ativo não pode sair.
    expect((await failure(mockRequest({ method: "DELETE", path: "/agents/specialists/a_trocas" }))).code).toBe(
      "last_active_agent",
    );
    expect((await failure(mockRequest({ method: "DELETE", path: "/agents/specialists/a_x" }))).code).toBe(
      "agent_not_found",
    );
  });

  it("desfaz a exclusão, mas não com nome repetido", async () => {
    const created = await mockRequest({
      method: "POST",
      path: "/agents/specialists",
      body: {
        name: "Vendas",
        intent: "Outro assistente de vendas, criado depois de excluir o primeiro.",
        examples: [],
        instructions: "Responda com o que está nas bases.",
        baseIds: [],
        canHandoff: true,
        active: true,
      },
    });
    const keep = await failure(mockRequest({ method: "POST", path: "/agents/specialists/a_vendas/keep" }));
    expect(keep.code).toBe("agent_exists");

    await mockRequest({ method: "DELETE", path: `/agents/specialists/${(created as { id: string }).id}` });
    expect(stateOf(await config("POST", "/agents/specialists/a_vendas/keep"), "a_vendas")).toBe("published");
    // Manter quem não vai sair não muda nada.
    expect(stateOf(await config("POST", "/agents/specialists/a_vendas/keep"), "a_vendas")).toBe("published");
  });

  it("descarta o rascunho e volta ao que está no ar", async () => {
    await mockRequest({ method: "DELETE", path: "/agents/specialists/a_vendas" });
    const cfg = await config("POST", "/agents/discard");
    expect(cfg.specialists.map((s) => [s.id, s.state])).toEqual([
      ["a_vendas", "published"],
      ["a_trocas", "published"],
    ]);
    expect(cfg.pendingChanges).toBe(0);
  });

  it("volta para uma versão antiga no rascunho e publica uma versão nova", async () => {
    let cfg = await config("POST", "/agents/versions/1/restore");
    expect(stateOf(cfg, "a_trocas")).toBe("removed");
    expect(cfg.router.state).toBe("changed");
    expect(cfg.publishedVersion).toBe(3);

    cfg = await config("POST", "/agents/publish");
    expect(cfg.publishedVersion).toBe(4);
    expect(cfg.specialists.map((s) => s.id)).toEqual(["a_vendas"]);
    const [latest] = await versions();
    expect(latest.changes).toEqual({ added: [], changed: [], removed: ["Trocas e devoluções"], routerChanged: true });

    // Trocas volta com o mesmo id, como assistente novo (não está na versão no ar).
    cfg = await config("POST", "/agents/versions/3/restore");
    expect(stateOf(cfg, "a_trocas")).toBe("new");

    // Volta para a 2 com Trocas ainda fora do ar e um assistente novo que não existia: o novo some.
    await mockRequest({
      method: "POST",
      path: "/agents/specialists",
      body: {
        name: "Pagamentos",
        intent: "Formas de pagamento, parcelamento e boletos dos pedidos.",
        examples: [],
        instructions: "Responda com o que está nas bases.",
        baseIds: [],
        canHandoff: true,
        active: true,
      },
    });
    cfg = await config("POST", "/agents/versions/2/restore");
    expect(cfg.specialists.map((s) => s.name)).toEqual(["Vendas", "Trocas e devoluções"]);
  });

  it("recria com o estado no ar um assistente que tinha sido apagado do rascunho", async () => {
    await mockRequest({ method: "POST", path: "/agents/versions/3/restore" });
    await mockRequest({ method: "POST", path: "/agents/publish" });
    // Trocas está no ar (versão 5). Volta para a 4, sem Trocas: ele fica para sair. Descartar o traz de volta.
    let cfg = await config("POST", "/agents/versions/4/restore");
    expect(stateOf(cfg, "a_trocas")).toBe("removed");
    cfg = await config("POST", "/agents/discard");
    expect(stateOf(cfg, "a_trocas")).toBe("published");
  });
});
