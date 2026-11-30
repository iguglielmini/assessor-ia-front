import { describe, expect, it } from "@jest/globals";

import { ApiError, errorMessage } from "@/lib/api/errors";

describe("erros da API", () => {
  it("preserva código, mensagem e detalhes do backend", () => {
    const error = new ApiError(422, { code: "invalid_input", message: "Dados inválidos", detail: ["campo"] });

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ApiError");
    expect(error.status).toBe(422);
    expect(error.code).toBe("invalid_input");
    expect(error.details).toEqual(["campo"]);
    expect(errorMessage(error)).toBe("Dados inválidos");
  });

  it("classifica sessão e permissão e gera mensagens padrão", () => {
    expect(new ApiError(401).isUnauthorized).toBe(true);
    expect(new ApiError(403).isForbidden).toBe(true);
    expect(new ApiError(404).message).toContain("Não encontramos");
    expect(new ApiError(503).message).toContain("servidor");
  });

  it("converte erros desconhecidos e cancelamentos para mensagens seguras", () => {
    const abort = new Error("cancelado");
    abort.name = "AbortError";
    expect(errorMessage(abort)).toBe("A requisição foi cancelada.");
    expect(errorMessage(new Error("segredo interno"))).toBe("Algo deu errado. Tente de novo.");
    expect(errorMessage("valor inválido")).toBe("Algo deu errado. Tente de novo.");
  });
});
