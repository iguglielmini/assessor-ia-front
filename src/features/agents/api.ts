import { api } from "@/lib/api/client";

import { z } from "zod";

import {
  agentsConfigSchema,
  agentsVersionSchema,
  specialistSchema,
  suggestionSchema,
  testReplySchema,
  versionSummarySchema,
  type RouterConfig,
  type SpecialistDraft,
  type TestMessage,
  type TestVersion,
} from "./types";

export const agentsApi = {
  /** Roteador, especialistas (rascunhos) e o estado da publicação. */
  config: () => api.get("/agents", { schema: agentsConfigSchema }),

  saveRouter: (router: RouterConfig) => api.put("/agents/router", router, { schema: agentsConfigSchema }),

  createSpecialist: (draft: SpecialistDraft) => api.post("/agents/specialists", draft, { schema: specialistSchema }),

  saveSpecialist: (id: string, draft: SpecialistDraft) =>
    api.put(`/agents/specialists/${id}`, draft, { schema: specialistSchema }),

  /** A IA sugere os assuntos e as perguntas de exemplo a partir dos documentos das bases. */
  suggest: (input: { name: string; baseIds: string[] }) =>
    api.post("/agents/suggest", input, { schema: suggestionSchema }),

  /**
   * Exclui um assistente. Se nunca foi ao ar, some na hora; se está no ar, fica marcado e sai do
   * atendimento na próxima publicação.
   */
  removeSpecialist: (id: string) => api.delete(`/agents/specialists/${id}`, { schema: agentsConfigSchema }),

  /** Desfaz a exclusão de um assistente que ainda está no ar. */
  keepSpecialist: (id: string) => api.post(`/agents/specialists/${id}/keep`, undefined, { schema: agentsConfigSchema }),

  /** Descarta o rascunho: tudo volta a ser igual ao que está no ar. */
  discard: () => api.post("/agents/discard", undefined, { schema: agentsConfigSchema }),

  /** Versões publicadas, da mais nova para a mais antiga. */
  versions: () => api.get("/agents/versions", { schema: z.array(versionSummarySchema) }),

  version: (version: number) => api.get(`/agents/versions/${version}`, { schema: agentsVersionSchema }),

  /** Carrega uma versão no rascunho. Só vale no atendimento depois de colocar no ar. */
  restore: (version: number) =>
    api.post(`/agents/versions/${version}/restore`, undefined, { schema: agentsConfigSchema }),

  /** Publica roteador e especialistas juntos, numa nova versão do conjunto. */
  publish: () => api.post("/agents/publish", undefined, { schema: agentsConfigSchema }),

  /**
   * Simulador. No backend real a execução é assíncrona (run_id + consulta);
   * aqui o contrato já entrega o resultado final para a tela.
   */
  test: (args: { version: TestVersion; history: TestMessage[]; text: string }) =>
    api.post("/agents/test", args, { schema: testReplySchema }),
};
