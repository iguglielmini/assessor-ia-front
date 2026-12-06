import { beforeEach, describe, expect, it } from "@jest/globals";
import { z } from "zod";

import { documentSchema, knowledgeBaseSchema } from "@/features/knowledge/types";

import { mockRequest } from "@/lib/api/mock";

const login = (email: string) =>
  mockRequest({ method: "POST", path: "/auth/login", body: { email, password: "demo" } });

describe("conhecimento na API simulada", () => {
  beforeEach(() => sessionStorage.clear());

  it("segue os contratos de bases e documentos", async () => {
    await login("bianca@auroracalcados.com.br");
    const bases = await mockRequest({ method: "GET", path: "/knowledge-bases" });
    expect(() => z.array(knowledgeBaseSchema).parse(bases)).not.toThrow();
    const docs = await mockRequest({ method: "GET", path: "/documents" });
    expect(() => z.array(documentSchema).parse(docs)).not.toThrow();
  });

  it("calcula agendado, vencido e erro a partir da validade e do processamento", async () => {
    await login("marina@auroracalcados.com.br");
    const docs = (await mockRequest({ method: "GET", path: "/documents" })) as { title: string; status: string }[];
    const status = (title: string) => docs.find((d) => d.title === title)?.status;
    expect(status("Black Friday 2026.pdf")).toBe("scheduled");
    expect(status("Queima de inverno.pdf")).toBe("expired");
    expect(status("Política de trocas.pdf")).toBe("error");
  });

  it("recusa validade com fim antes do início", async () => {
    await login("marina@auroracalcados.com.br");
    await expect(
      mockRequest({
        method: "PATCH",
        path: "/documents/d_frete",
        body: { validFrom: "2026-12-10T03:00:00.000Z", validUntil: "2026-12-01T03:00:00.000Z" },
      }),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("aceita imagem e marca o tipo para a leitura de texto", async () => {
    await login("marina@auroracalcados.com.br");
    const form = new FormData();
    form.append("file", new File(["fake-jpg"], "cardapio.JPG", { type: "image/jpeg" }));
    form.append("baseId", "b_promo");
    const doc = documentSchema.parse(await mockRequest({ method: "POST", path: "/documents", body: form }));
    expect(doc.fileType).toBe("image");
    expect(doc.status).toBe("processing");
  });

  it("recusa arquivo que não é PDF, imagem nem TXT", async () => {
    await login("marina@auroracalcados.com.br");
    const form = new FormData();
    form.append("file", new File(["x"], "planilha.xlsx"));
    form.append("baseId", "b_manual");
    await expect(mockRequest({ method: "POST", path: "/documents", body: form })).rejects.toMatchObject({
      status: 415,
    });
  });

  it("funcionário consulta o conhecimento, mas não altera", async () => {
    await login("carlos@auroracalcados.com.br");
    await expect(mockRequest({ method: "GET", path: "/knowledge-bases" })).resolves.toBeDefined();
    await expect(
      mockRequest({ method: "POST", path: "/knowledge-bases", body: { name: "Nova", internal: false } }),
    ).rejects.toMatchObject({ status: 403 });
  });
});
