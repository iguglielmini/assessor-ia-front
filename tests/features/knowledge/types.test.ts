import { describe, expect, it } from "@jest/globals";

import { fileTypeOf, validateFile } from "@/features/knowledge/types";

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name);

describe("arquivos aceitos no conhecimento", () => {
  it("reconhece PDF, imagem e TXT pela extensão, sem diferenciar maiúsculas", () => {
    expect(fileTypeOf("Contrato.PDF")).toBe("pdf");
    expect(fileTypeOf("foto.jpeg")).toBe("image");
    expect(fileTypeOf("print.webp")).toBe("image");
    expect(fileTypeOf("notas.txt")).toBe("txt");
    expect(fileTypeOf("planilha.xlsx")).toBeNull();
  });

  it("explica o que está errado antes de enviar", () => {
    expect(validateFile(file("planilha.xlsx"))).toMatch(/PDF, uma imagem/);
    expect(validateFile(file("vazio.pdf", 0))).toBe("O arquivo está vazio.");
    expect(validateFile(file("ok.png"))).toBeNull();
    expect(validateFile(file("grande.pdf", 20 * 1024 * 1024 + 1))).toBe("O arquivo passa de 20 MB.");
    expect(validateFile(file("limite.pdf", 20 * 1024 * 1024))).toBeNull();
  });
});
