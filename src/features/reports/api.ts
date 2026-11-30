import { api } from "@/lib/api/client";

import { liveSchema, overviewSchema, type Period } from "./types";

export const reportsApi = {
  overview: (period: Period) => api.get("/reports/overview", { query: { period }, schema: overviewSchema }),
  /** Estado da fila agora. Leve, para atualizar com frequência. */
  live: () => api.get("/reports/live", { schema: liveSchema }),
};
