import { describe, expect, it } from "@jest/globals";

import { stageLabel } from "@/features/knowledge/constants";
import { formatBytes } from "@/features/knowledge/components/format";

describe("apresentação do processamento de conhecimento", () => {
  it("adapta o rótulo da extração à origem e ao tipo do arquivo", () => {
    expect(stageLabel("received", "text", null)).toBe("Texto salvo");
    expect(stageLabel("received", "file", "pdf")).toBe("Arquivo recebido");
    expect(stageLabel("extracting", "file", "image")).toBe("Texto lido da imagem");
    expect(stageLabel("extracting", "file", "txt")).toBe("Texto lido");
    expect(stageLabel("extracting", "text", null)).toBe("Texto preparado");
    expect(stageLabel("embedding", "file", "pdf")).toBe("Pronto para o assessor usar");
  });

  it("formata tamanhos de arquivo em bytes, KB e MB", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("2 KB");
    expect(formatBytes(1.5 * 1024 * 1024)).toBe("1,5 MB");
  });
});
