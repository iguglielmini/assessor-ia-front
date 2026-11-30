import { api } from "@/lib/api/client";

import {
  agentsConfigSchema,
  specialistSchema,
  testReplySchema,
  type RouterConfig,
  type SpecialistDraft,
  type TestMessage,
  type TestVersion,
} from "./types";

export const agentsApi = {
  /** Roteador, especialistas (rascunhos) e o estado da publicação. */
  config: () => api.get("/agents", { schema: agentsConfigSchema }),

  saveRouter: (router: RouterConfig) =>
    api.put("/agents/router", router, { schema: agentsConfigSchema }),

  createSpecialist: (draft: SpecialistDraft) =>
    api.post("/agents/specialists", draft, { schema: specialistSchema }),

  saveSpecialist: (id: string, draft: SpecialistDraft) =>
    api.put(`/agents/specialists/${id}`, draft, { schema: specialistSchema }),

  /** Publica roteador e especialistas juntos, numa nova versão do conjunto. */
  publish: () =>
    api.post("/agents/publish", undefined, { schema: agentsConfigSchema }),

  /**
   * Simulador. No backend real a execução é assíncrona (run_id + consulta);
   * aqui o contrato já entrega o resultado final para a tela.
   */
  test: (args: {
    version: TestVersion;
    history: TestMessage[];
    text: string;
  }) => api.post("/agents/test", args, { schema: testReplySchema }),
};
