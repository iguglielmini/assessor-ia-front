import { z } from "zod";

import { ROLES } from "@/lib/permissions";

import { passwordRules } from "@/features/auth/password";

/**
 * Contratos da equipe. Alinhados com o módulo team do FastAPI.
 * No MVP o administrador cadastra a pessoa direto, com senha provisória, sem convite por e-mail.
 */

/**
 * invited: cadastrada (ou com senha redefinida) e ainda não trocou a senha provisória.
 * active: já entrou e trocou a senha. disabled: sem acesso.
 */
export const memberStatusSchema = z.enum(["invited", "active", "disabled"]);

export const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  role: z.enum(ROLES),
  status: memberStatusSchema,
  lastLoginAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

export type MemberStatus = z.infer<typeof memberStatusSchema>;
export type Member = z.infer<typeof memberSchema>;

/** Senha provisória: as mesmas regras da senha definitiva. */
export const temporaryPasswordSchema = z.string().superRefine((value, ctx) => {
  const failed = passwordRules.find((rule) => !rule.test(value));
  if (failed) ctx.addIssue({ code: "custom", message: `A senha precisa ter ${failed.label}.` });
});

export const newMemberSchema = z.object({
  name: z.string().trim().min(3, "Informe o nome completo.").max(80, "Use até 80 caracteres."),
  email: z.string().trim().toLowerCase().pipe(z.email("Informe um e-mail válido.")),
  role: z.enum(ROLES, "Escolha o perfil."),
  temporaryPassword: temporaryPasswordSchema,
});

export type NewMemberInput = z.input<typeof newMemberSchema>;
export type NewMember = z.output<typeof newMemberSchema>;

export type MemberPatch = { role?: Member["role"]; active?: boolean };
