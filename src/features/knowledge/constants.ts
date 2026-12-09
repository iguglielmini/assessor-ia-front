import type { BadgeVariant } from "@/components/ui/badge";

import type { DocumentStatus, FileType, ProcessingStage } from "./types";

export const statusLabels: Record<DocumentStatus, string> = {
  processing: "Processando",
  ready: "Pronto",
  scheduled: "Agendado",
  expired: "Vencido",
  error: "Erro",
  inactive: "Desativado",
};

export const statusBadge: Record<DocumentStatus, BadgeVariant> = {
  processing: "info",
  ready: "success",
  scheduled: "warning",
  expired: "warning",
  error: "danger",
  inactive: "neutral",
};

/** O que cada estado significa para quem usa, mostrado no detalhe. */
export const statusHelp: Record<DocumentStatus, string> = {
  processing: "Ainda não é usado nas respostas. Fica pronto em instantes.",
  ready: "Usado pelo assessor nas respostas.",
  scheduled: "Pronto, mas só passa a ser usado quando a validade começar.",
  expired: "A validade acabou. Não é mais usado, nem em conversas que já o citaram.",
  error:
    "Esta versão não foi processada e não entra nas respostas. Se havia uma versão anterior, ela continua valendo.",
  inactive: "Desativado. Não é usado nas respostas até ser reativado.",
};

export const stageKeys = [
  "received",
  "extracting",
  "chunking",
  "embedding",
] as const satisfies readonly ProcessingStage[];

/** Rótulo de cada etapa. A leitura do texto muda conforme a origem: imagem passa por OCR. */
export function stageLabel(key: (typeof stageKeys)[number], origin: "file" | "text", fileType: FileType | null) {
  if (key === "received") return origin === "text" ? "Texto salvo" : "Arquivo recebido";
  if (key === "extracting") {
    if (origin === "text") return "Texto preparado";
    if (fileType === "image") return "Texto lido da imagem";
    if (fileType === "txt") return "Texto lido";
    return "Texto extraído do PDF";
  }
  if (key === "chunking") return "Organizado para consulta";
  return "Pronto para o assessor usar";
}

export const fileTypeLabels: Record<FileType, string> = { pdf: "PDF", image: "imagem", txt: "TXT" };
