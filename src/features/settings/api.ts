import { companySchema } from "@/features/auth/types";
import { api } from "@/lib/api/client";

import { chatSettingsSchema } from "./types";

export const settingsApi = {
  chat: () => api.get("/chat-settings", { schema: chatSettingsSchema }),

  saveChat: (input: { assistantName: string; privacyPolicyUrl: string | null }) =>
    api.put("/chat-settings", input, { schema: chatSettingsSchema }),

  /** O nome novo aparece na hora no cartão da empresa (vem da sessão). */
  renameCompany: (name: string) => api.patch("/company", { name }, { schema: companySchema }),
};
