import { describe, expect, it } from "@jest/globals";

import { generateTemporaryPassword, isStrongPassword } from "@/features/auth/password";
import { loginInputSchema, newPasswordSchema, sessionUserSchema } from "@/features/auth/types";

describe("regras de senha", () => {
  it("exige no mínimo oito caracteres, uma letra e um número", () => {
    expect(isStrongPassword("ab12cdef")).toBe(true);
    expect(isStrongPassword("abc123")).toBe(false);
    expect(isStrongPassword("abcdefgh")).toBe(false);
    expect(isStrongPassword("12345678")).toBe(false);
  });

  it("gera senha provisória com formato fácil de transmitir e que passa nas regras", () => {
    const password = generateTemporaryPassword();

    expect(password).toMatch(
      /^[bcdfghjkmnpqrstvwxyz][aeiou][bcdfghjkmnpqrstvwxyz][aeiou]-[2-9]{4}-[bcdfghjkmnpqrstvwxyz][aeiou][bcdfghjkmnpqrstvwxyz][aeiou]$/,
    );
    expect(isStrongPassword(password)).toBe(true);
  });

  it("valida login e confirmação da nova senha", () => {
    expect(loginInputSchema.safeParse({ email: "ana@example.com", password: "x" }).success).toBe(true);
    expect(loginInputSchema.safeParse({ email: "inválido", password: "x" }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: "abc12345", confirm: "abc12345" }).success).toBe(true);
    expect(newPasswordSchema.safeParse({ password: "abc12345", confirm: "abc12346" }).success).toBe(false);
  });

  it("valida sessão, perfil e fuso da empresa", () => {
    const user = {
      id: "user-1",
      name: "Ana Ribeiro",
      email: "ana@example.com",
      role: "manager",
      company: { id: "company-1", name: "Aurora", segment: "Varejo", timezone: "America/Sao_Paulo" },
      mustChangePassword: false,
    };

    expect(sessionUserSchema.safeParse(user).success).toBe(true);
    expect(sessionUserSchema.safeParse({ ...user, role: "owner" }).success).toBe(false);
    expect(sessionUserSchema.safeParse({ ...user, company: { ...user.company, timezone: undefined } }).success).toBe(
      false,
    );
  });
});
