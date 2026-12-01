import { z } from "zod";

/**
 * Contratos da tela Configurações. Alinhados com o FastAPI:
 * PATCH /company (identity) e GET/PUT /chat-settings (conversations).
 */

export const chatSettingsSchema = z.object({
  /** Como o assessor se apresenta ao cliente. */
  assistantName: z.string(),
  privacyPolicyUrl: z.string().nullable(),
  /** O aviso que o cliente recebe na primeira mensagem, já com o nome e o link salvos. */
  privacyNotice: z.string(),
});

export type ChatSettings = z.infer<typeof chatSettingsSchema>;

export const companyFormSchema = z.object({
  name: z.string().trim().min(2, "Dê à empresa um nome de 2 a 80 caracteres.").max(80, "Use até 80 caracteres."),
});

export type CompanyForm = z.infer<typeof companyFormSchema>;

export const assistantFormSchema = z.object({
  assistantName: z
    .string()
    .trim()
    .min(2, "Dê ao assessor um nome de 2 a 40 caracteres.")
    .max(40, "Use até 40 caracteres."),
  privacyPolicyUrl: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^https?:\/\/\S+$/.test(v) && v.length <= 500), {
      message: "Informe o endereço completo da política, começando com https://.",
    }),
});

export type AssistantForm = z.infer<typeof assistantFormSchema>;

/**
 * Prévia do aviso enquanto a pessoa digita. É o mesmo texto do backend
 * (`ChatSettings.privacy_notice`); depois de salvar, a tela mostra o que o backend devolveu.
 */
export function noticePreview(assistantName: string, privacyPolicyUrl: string) {
  const name = assistantName.trim() || "…";
  const url = privacyPolicyUrl.trim();
  const text = `Oi! Sou o ${name}, o seu assessor IA. Suas mensagens ficam guardadas para a gente te atender.`;
  return url ? `${text} Saiba mais em ${url}.` : text;
}
