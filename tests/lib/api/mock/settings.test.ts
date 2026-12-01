import { beforeEach, describe, expect, it } from "@jest/globals";

import { ApiError } from "@/lib/api/errors";
import { mockCompany } from "@/lib/api/mock/db";
import { getChatSettings, renameCompany, resetSettings, saveChatSettings } from "@/lib/api/mock/settings";

beforeEach(() => resetSettings());

function code(run: () => unknown) {
  try {
    run();
  } catch (error) {
    return error instanceof ApiError ? error.code : "outro erro";
  }
  return "não falhou";
}

describe("configurações na API simulada", () => {
  it("renomeia a empresa da sessão", () => {
    expect(renameCompany({ name: "  Aurora   Nordeste " }).name).toBe("Aurora Nordeste");
    expect(mockCompany.name).toBe("Aurora Nordeste");
    expect(code(() => renameCompany({ name: "A" }))).toBe("invalid_name");
  });

  it("salva o assessor e monta o aviso", () => {
    expect(getChatSettings().privacyNotice).toMatch(/Sou o Bidu.*Saiba mais em https:\/\/www\.auroracalcados/);
    const saved = saveChatSettings({ assistantName: " Lia ", privacyPolicyUrl: " " });
    expect(saved).toEqual({
      assistantName: "Lia",
      privacyPolicyUrl: null,
      privacyNotice: "Oi! Sou o Lia, o seu assessor IA. Suas mensagens ficam guardadas para a gente te atender.",
    });
    expect(code(() => saveChatSettings({ assistantName: "L" }))).toBe("invalid_assistant_name");
    expect(code(() => saveChatSettings({ assistantName: "Lia", privacyPolicyUrl: "site.com" }))).toBe(
      "invalid_policy_url",
    );
  });
});
