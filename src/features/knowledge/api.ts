import { z } from "zod";

import { api } from "@/lib/api/client";

import {
  documentSchema,
  knowledgeBaseSchema,
  type NewBaseInput,
  type TextDocumentInput,
  type ValidityPayload,
} from "./types";

export const knowledgeApi = {
  bases: () => api.get("/knowledge-bases", { schema: z.array(knowledgeBaseSchema) }),

  createBase: (input: NewBaseInput) => api.post("/knowledge-bases", input, { schema: knowledgeBaseSchema }),

  /** baseId "all" lista todas as bases. */
  documents: (baseId: string) =>
    api.get("/documents", {
      query: { baseId: baseId === "all" ? undefined : baseId },
      schema: z.array(documentSchema),
    }),

  /** Envio de arquivo (multipart). O processamento acontece depois, em segundo plano. */
  upload: (args: { file: File; baseId: string } & ValidityPayload) => {
    const form = new FormData();
    form.append("file", args.file);
    form.append("baseId", args.baseId);
    if (args.validFrom) form.append("validFrom", args.validFrom);
    if (args.validUntil) form.append("validUntil", args.validUntil);
    return api.post("/documents", form, { schema: documentSchema });
  },

  createText: (input: TextDocumentInput & ValidityPayload) =>
    api.post("/documents/text", input, { schema: documentSchema }),

  updateValidity: (id: string, validity: ValidityPayload) =>
    api.patch(`/documents/${id}`, validity, { schema: documentSchema }),

  setActive: (id: string, active: boolean) => api.patch(`/documents/${id}`, { active }, { schema: documentSchema }),

  reprocess: (id: string) => api.post(`/documents/${id}/reprocess`, undefined, { schema: documentSchema }),
};
