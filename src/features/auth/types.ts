import { z } from "zod";

import { ROLES } from "@/lib/permissions";

import { passwordRules } from "./password";

/**
 * Contratos da sessão. Os mesmos campos dos schemas Pydantic do backend.
 * No MVP cada usuário pertence a uma única empresa, que vem da sessão.
 */
export const companySchema = z.object({
  id: z.string(),
  name: z.string(),
  segment: z.string(),
  /** Fuso IANA da empresa. Datas de validade são digitadas e exibidas nele. */
  timezone: z.string(),
});

export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: z.enum(ROLES),
  company: companySchema,
  /** Entrou com senha provisória: precisa criar a própria senha antes de usar o painel. */
  mustChangePassword: z.boolean(),
});

export type Company = z.infer<typeof companySchema>;
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const loginInputSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export const newPasswordSchema = z
  .object({ password: z.string(), confirm: z.string() })
  .superRefine(({ password, confirm }, ctx) => {
    const failed = passwordRules.find((rule) => !rule.test(password));
    if (failed) ctx.addIssue({ code: "custom", path: ["password"], message: `A senha precisa ter ${failed.label}.` });
    else if (password !== confirm)
      ctx.addIssue({ code: "custom", path: ["confirm"], message: "As duas senhas não são iguais." });
  });

export type NewPasswordForm = z.infer<typeof newPasswordSchema>;
