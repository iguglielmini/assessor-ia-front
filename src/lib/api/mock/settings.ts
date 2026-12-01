/**
 * Configurações na API simulada: nome da empresa (que vem na sessão) e o assessor.
 * As regras são as mesmas do backend (identity/company.py e conversations/settings.py).
 */
import type { Company } from "@/features/auth/types";
import { noticePreview, type ChatSettings } from "@/features/settings/types";

import { ApiError } from "../errors";
import { mockCompany } from "./db";

const initial = { assistantName: "Bidu", privacyPolicyUrl: "https://www.auroracalcados.com.br/privacidade" };
let chat: { assistantName: string; privacyPolicyUrl: string | null } = { ...initial };

export function resetSettings() {
  chat = { ...initial };
  mockCompany.name = "Aurora Calçados";
}

const clean = (text: string) => text.split(/\s+/).filter(Boolean).join(" ");

export function getChatSettings(): ChatSettings {
  return { ...chat, privacyNotice: noticePreview(chat.assistantName, chat.privacyPolicyUrl ?? "") };
}

export function saveChatSettings(body: { assistantName: string; privacyPolicyUrl?: string | null }): ChatSettings {
  const name = clean(body.assistantName ?? "");
  if (name.length < 2 || name.length > 40) {
    throw new ApiError(422, {
      code: "invalid_assistant_name",
      message: "Dê ao assessor um nome de 2 a 40 caracteres.",
    });
  }
  const url = (body.privacyPolicyUrl ?? "").trim() || null;
  if (url && (!/^https?:\/\/\S+$/.test(url) || url.length > 500)) {
    throw new ApiError(422, {
      code: "invalid_policy_url",
      message: "Informe o endereço completo da política, começando com https://.",
    });
  }
  chat = { assistantName: name, privacyPolicyUrl: url };
  return getChatSettings();
}

/** Os usuários simulados apontam para o mesmo objeto da empresa: a sessão já sai com o nome novo. */
export function renameCompany(body: { name: string }): Company {
  const name = clean(body.name ?? "");
  if (name.length < 2 || name.length > 80) {
    throw new ApiError(422, { code: "invalid_name", message: "Dê à empresa um nome de 2 a 80 caracteres." });
  }
  mockCompany.name = name;
  return { ...mockCompany };
}
