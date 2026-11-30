import { beforeEach, describe, expect, it } from "@jest/globals";

import { overviewSchema } from "@/features/reports/types";

import { ApiError } from "@/lib/api/errors";
import { mockRequest } from "@/lib/api/mock";

const login = (email: string, password = "demo") =>
  mockRequest({ method: "POST", path: "/auth/login", body: { email, password } });

describe("API simulada segue as regras do backend", () => {
  beforeEach(() => sessionStorage.clear());

  it("sem sessão, recusa com 401", async () => {
    await expect(mockRequest({ method: "GET", path: "/conversations" })).rejects.toMatchObject({ status: 401 });
  });

  it("devolve o usuário com a empresa e o perfil", async () => {
    const user = (await login("italo.guglielmini@gmail.com", "demoAdmin")) as {
      role: string;
      company: { name: string };
    };
    expect(user.role).toBe("admin");
    expect(user.company.name).toBe("Aurora Calçados");
  });

  it("funcionário vê só a fila e o que está com ele", async () => {
    await login("carlos@auroracalcados.com.br");
    const list = (await mockRequest({ method: "GET", path: "/conversations", query: { filter: "all" } })) as {
      mode: string;
      assignee: { id: string } | null;
    }[];
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((c) => c.mode === "queue" || c.assignee?.id === "u_carlos")).toBe(true);
  });

  it("não deixa responder sem assumir a conversa", async () => {
    await login("marina@auroracalcados.com.br");
    const error = await mockRequest({
      method: "POST",
      path: "/conversations/c_larissa/messages",
      body: { text: "oi" },
    }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(409);
  });

  it("painel segue o contrato e abre para todos os perfis", async () => {
    await login("bianca@auroracalcados.com.br");
    for (const period of ["today", "7d", "30d"]) {
      const data = await mockRequest({ method: "GET", path: "/reports/overview", query: { period } });
      expect(() => overviewSchema.parse(data)).not.toThrow();
    }
    await login("carlos@auroracalcados.com.br");
    await expect(
      mockRequest({ method: "GET", path: "/reports/overview", query: { period: "7d" } }),
    ).resolves.toBeDefined();
  });
});
