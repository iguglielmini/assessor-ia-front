import { describe, expect, it } from "@jest/globals";

import { newMemberSchema, memberSchema } from "@/features/team/types";

describe("contratos da equipe", () => {
  it("normaliza nome e e-mail ao validar cadastro", () => {
    const result = newMemberSchema.safeParse({
      name: "  Ana Ribeiro  ",
      email: " ANA@EXAMPLE.COM ",
      role: "agent",
      temporaryPassword: "abcd1234",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Ana Ribeiro");
      expect(result.data.email).toBe("ana@example.com");
    }
  });

  it("recusa senha provisória fraca e e-mail inválido", () => {
    const input = {
      name: "Ana Ribeiro",
      email: "ana@example.com",
      role: "agent",
      temporaryPassword: "abcdefgh",
    };
    expect(newMemberSchema.safeParse(input).success).toBe(false);
    expect(newMemberSchema.safeParse({ ...input, email: "invalido", temporaryPassword: "abcd1234" }).success).toBe(
      false,
    );
  });

  it("exige timestamps válidos no contrato de membro", () => {
    const member = {
      id: "member-1",
      name: "Ana Ribeiro",
      email: "ana@example.com",
      role: "agent",
      status: "active",
      lastLoginAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    expect(memberSchema.safeParse(member).success).toBe(true);
    expect(memberSchema.safeParse({ ...member, createdAt: "ontem" }).success).toBe(false);
  });
});
