import { z } from "zod";

import { api } from "@/lib/api/client";

import { memberSchema, type MemberPatch, type NewMember } from "./types";

export const teamApi = {
  list: () => api.get("/team/members", { schema: z.array(memberSchema) }),

  create: (input: NewMember) => api.post("/team/members", input, { schema: memberSchema }),

  /** Trocar perfil ou ativar/desativar. O backend recusa deixar a empresa sem administrador. */
  update: (id: string, patch: MemberPatch) => api.patch(`/team/members/${id}`, patch, { schema: memberSchema }),

  /** Define uma nova senha provisória. A pessoa volta a "aguardando primeiro acesso". */
  resetPassword: (id: string, temporaryPassword: string) =>
    api.post(`/team/members/${id}/reset-password`, { temporaryPassword }, { schema: memberSchema }),
};
