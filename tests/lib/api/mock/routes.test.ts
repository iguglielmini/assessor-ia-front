import "@test/mock-api";
import { beforeEach, describe, expect, it } from "@jest/globals";

import { loginAs } from "@test/render";

import { mockRequest } from "@/lib/api/mock/index";

const get = (path: string, query?: Record<string, string>) => mockRequest({ method: "GET", path, query });
const post = (path: string, body?: unknown) => mockRequest({ method: "POST", path, body });

beforeEach(() => sessionStorage.clear());

describe("rotas da API simulada", () => {
  it("sem sessão responde 401 e rota desconhecida responde 404", async () => {
    await expect(get("/auth/me")).rejects.toMatchObject({ status: 401 });
    await loginAs("marina");
    await expect(get("/nao-existe")).rejects.toMatchObject({ status: 404, code: "mock_route_not_found" });
    await expect(get("/conversations/c_nada")).rejects.toMatchObject({ status: 404 });
  });

  it("funcionário não acessa configuração, canais, IA nem equipe", async () => {
    await loginAs("carlos");
    for (const path of ["/agents", "/channels", "/ai/config", "/team/members"]) {
      await expect(get(path)).rejects.toMatchObject({ status: 403 });
    }
    await expect(post("/agents/test", { version: "draft", history: [], text: "oi" })).resolves.toBeDefined();
    await expect(get("/reports/live")).resolves.toBeDefined();
    await expect(get("/reports/overview")).resolves.toMatchObject({ period: "7d" });
    await expect(get("/team/assignees")).resolves.toEqual(
      expect.arrayContaining([{ id: "u_carlos", name: "Carlos Nunes" }]),
    );
    // Responder sem ter assumido é recusado.
    await expect(post("/conversations/c_larissa/messages", { text: "oi" })).rejects.toMatchObject({ status: 409 });
  });

  it("transfere para alguém específico ou para si, avisa o cliente e recusa estados inválidos", async () => {
    await loginAs("marina");
    const list = (await get("/conversations", { filter: "bot" })) as { id: string }[];
    const [first, second] = list;
    const toCarlos = (await post(`/conversations/${first.id}/handoff`, {
      reason: "other",
      assignTo: "u_carlos",
      note: "",
      notifyCustomer: true,
    })) as { mode: string; assignee: { name: string }; messages: { text: string }[] };
    expect(toCarlos).toMatchObject({ mode: "human", assignee: { name: "Carlos Nunes" } });
    expect(toCarlos.messages.slice(-2).map((m) => m.text)).toEqual([
      "Vou te passar para alguém da nossa equipe, já te respondem por aqui.",
      "Oi! Aqui é Carlos, da equipe de atendimento. A partir de agora eu sigo com você por aqui.",
    ]);
    await expect(
      post(`/conversations/${first.id}/handoff`, { reason: "other", assignTo: "queue" }),
    ).rejects.toMatchObject({ status: 409 });
    await expect(post(`/conversations/${first.id}/take-over`)).rejects.toMatchObject({ status: 409 });

    if (second) {
      const toMe = (await post(`/conversations/${second.id}/handoff`, {
        reason: "complaint",
        assignTo: "me",
        note: "urgente",
      })) as {
        assignee: { name: string };
      };
      expect(toMe.assignee.name).toBe("Marina Souza");
      expect(((await get("/conversations", { filter: "mine" })) as unknown[]).length).toBeGreaterThan(0);
    }
  });

  it("ao assumir, nada vai ao cliente em nome de quem assume; ao devolver, o bot volta se apresentando", async () => {
    await loginAs("carlos");
    type Detail = { messages: { author: string; text: string; authorName: string | null }[] };
    const taken = (await post("/conversations/c_larissa/take-over")) as Detail;
    expect(taken.messages.at(-1)).toMatchObject({ author: "system", text: "Carlos Nunes assumiu a conversa" });
    expect(taken.messages.some((m) => m.author === "agent" && /Aqui é Carlos/.test(m.text))).toBe(false);
    const back = (await post("/conversations/c_larissa/return-to-bot")) as Detail;
    expect(back.messages.at(-1)).toMatchObject({
      author: "bot",
      text: "Opa, Bidu de volta por aqui! Vamos lá: no que mais posso te ajudar?",
    });
  });

  it("quem está atendendo pode passar a conversa para a fila; quem não está, não", async () => {
    await loginAs("carlos");
    type Detail = { mode: string; assignee: { id: string } | null };
    // O teste anterior devolveu a Larissa ao bot: Carlos a transfere para si e depois passa para a fila.
    await post("/conversations/c_larissa/handoff", {
      reason: "other",
      note: "",
      assignTo: "me",
      notifyCustomer: false,
    });
    const passed = (await mockRequest({
      method: "POST",
      path: "/conversations/c_larissa/handoff",
      body: { reason: "other", note: "", assignTo: "queue", notifyCustomer: false },
    })) as Detail;
    expect(passed).toMatchObject({ mode: "queue", assignee: null });
    await expect(
      mockRequest({
        method: "POST",
        path: "/conversations/c_larissa/handoff",
        body: { reason: "other", note: "", assignTo: "queue", notifyCustomer: false },
      }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("rotas de canais, IA e equipe com valores padrão", async () => {
    await loginAs("admin");
    expect(((await get("/channels/events")) as unknown[]).length).toBeGreaterThan(0);
    await expect(get("/ai/usage")).resolves.toMatchObject({ period: "month" });
    await expect(
      mockRequest({ method: "PUT", path: "/ai/budget", body: { monthlyLimit: null, onLimit: "alert" } }),
    ).resolves.toMatchObject({
      budget: { monthlyLimit: null },
    });
    await expect(
      post("/team/members/u_carlos/reset-password", { temporaryPassword: "abc12345" }),
    ).resolves.toMatchObject({
      status: "invited",
    });
    await expect(mockRequest({ method: "DELETE", path: "/channels/telegram/test" })).rejects.toMatchObject({
      status: 404,
    });
  });
});
