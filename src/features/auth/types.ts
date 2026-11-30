import { z } from "zod";

import { ROLES } from "@/lib/permissions";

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
});

export type Company = z.infer<typeof companySchema>;
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const loginInputSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

export type LoginInput = z.infer<typeof loginInputSchema>;
