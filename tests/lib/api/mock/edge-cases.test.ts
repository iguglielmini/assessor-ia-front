import "@test/mock-api";
import { describe, expect, it } from "@jest/globals";

import { ApiError } from "@/lib/api/errors";
import { createSpecialist, getConfig, publish, saveSpecialist } from "@/lib/api/mock/agents";
import {
  createBase,
  createTextDocument,
  listBases,
  listDocuments,
  patchDocument,
  reprocessDocument,
  uploadDocument,
} from "@/lib/api/mock/knowledge";

const form = (fields: Record<string, string | File>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};
const file = (name: string, size = 1000) => new File([new Uint8Array(size)], name);

describe("regras do conhecimento simulado", () => {
  it("recusa envio sem arquivo, tipo errado, arquivo grande e base inexistente", () => {
    expect(() => uploadDocument(form({ baseId: "b_manual" }), "Ana")).toThrow(/Envie um arquivo/);
    expect(() => uploadDocument(form({ file: file("a.docx"), baseId: "b_manual" }), "Ana")).toThrow(ApiError);
    expect(() => uploadDocument(form({ file: file("a.pdf", 21 * 1024 * 1024), baseId: "b_manual" }), "Ana")).toThrow(
      /20 MB/,
    );
    expect(() => uploadDocument(form({ file: file("a.pdf") }), "Ana")).toThrow(/Base não encontrada/);
  });

  it("simula falha de leitura em PDF e imagem, e nova versão com o mesmo nome", () => {
    const pdf = uploadDocument(form({ file: file("contrato-ilegivel.pdf"), baseId: "b_manual" }), "Ana");
    const img = uploadDocument(form({ file: file("foto-ilegivel.png"), baseId: "b_manual" }), "Ana");
    expect(pdf.version).toBe(1);
    const again = uploadDocument(form({ file: file("contrato-ilegivel.pdf"), baseId: "b_manual" }), "Ana");
    expect(again.version).toBe(2);
    expect(img.fileType).toBe("image");
  });

  it("não cria base repetida e não acha documento inexistente", () => {
    const name = listBases()[0].name;
    expect(() => createBase({ name: name.toUpperCase(), internal: false })).toThrow(ApiError);
    expect(() => patchDocument("d_nada", { active: false }, "Ana")).toThrow(/não encontrado/);
    expect(() => reprocessDocument("d_nada", "Ana")).toThrow(ApiError);
    const doc = createTextDocument(
      {
        baseId: "b_manual",
        title: "Teste",
        content: "Conteúdo de teste com tamanho suficiente.",
        validFrom: null,
        validUntil: null,
      },
      "Ana",
    );
    expect(patchDocument(doc.id, { validFrom: undefined, validUntil: undefined }, "Ana").validFrom).toBeNull();
    expect(listDocuments("b_manual").some((d) => d.id === doc.id)).toBe(true);
  });
});

describe("regras dos agentes simulados", () => {
  const draft = {
    name: "Vendas",
    intent: "Preços",
    examples: [],
    instructions: "Responda.",
    baseIds: [],
    canHandoff: true,
    active: true,
  };

  it("recusa nome repetido, base inexistente e agente inexistente", () => {
    expect(() => createSpecialist(draft)).toThrow(/Já existe/);
    expect(() => createSpecialist({ ...draft, name: "Outro", baseIds: ["b_nada"] })).toThrow(/não existe/);
    expect(() => saveSpecialist("a_nada", draft)).toThrow(/não encontrado/);
  });

  it("não publica sem nenhum agente ativo", () => {
    for (const s of getConfig().specialists) saveSpecialist(s.id, { ...s, active: false });
    expect(() => publish("Ana")).toThrow(/pelo menos um assistente ativo/);
  });
});
