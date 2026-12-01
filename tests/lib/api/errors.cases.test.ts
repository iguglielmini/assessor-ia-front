import "@test/mock-api";
import { describe, expect, it } from "@jest/globals";

import { ApiError, errorMessage } from "@/lib/api/errors";

describe("ApiError", () => {
  it("tem mensagem padrão em português para cada status", () => {
    expect(new ApiError(401).message).toMatch(/sessão expirou/);
    expect(new ApiError(403)).toMatchObject({ isForbidden: true, code: "http_403" });
    expect(new ApiError(404).message).toMatch(/Não encontramos/);
    expect(new ApiError(409).message).toMatch(/mudou/);
    expect(new ApiError(503).message).toMatch(/servidor/);
    expect(new ApiError(418).message).toBe("Não foi possível concluir a ação.");
    expect(new ApiError(400, { details: { a: 1 } }).details).toEqual({ a: 1 });
  });

  it("errorMessage trata ApiError, cancelamento e o resto", () => {
    expect(errorMessage(new ApiError(400, { message: "Oi" }))).toBe("Oi");
    const abort = new Error("x");
    abort.name = "AbortError";
    expect(errorMessage(abort)).toBe("A requisição foi cancelada.");
    expect(errorMessage("qualquer")).toBe("Algo deu errado. Tente de novo.");
  });
});
