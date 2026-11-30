import { describe, expect, it } from "vitest";

import { generateTemporaryPassword, isStrongPassword } from "@/features/auth/password";
import { newPasswordSchema } from "@/features/auth/types";

import { ApiError } from "../errors";
import { mockUsers } from "./db";
import { createMember, listMembers, resetMemberPassword, setOwnPassword, updateMember } from "./team";

const ADMIN = "u_marina";

describe("equipe", () => {
  it("cadastra com senha provisória e status aguardando primeiro acesso", () => {
    const member = createMember({
      name: "Ana Ribeiro",
      email: "Ana@Aurora.com.br",
      role: "agent",
      temporaryPassword: "abcd1234",
    });
    expect(member.status).toBe("invited");
    expect(member.email).toBe("ana@aurora.com.br");
    expect(() =>
      createMember({ name: "Outra Ana", email: "ana@aurora.com.br", role: "agent", temporaryPassword: "abcd1234" }),
    ).toThrow(ApiError);
  });

  it("não deixa a empresa sem administrador nem a pessoa mudar a si mesma", () => {
    expect(() => updateMember(ADMIN, { role: "agent" }, "u_bianca")).toThrow(/administrador/);
    expect(() => updateMember("u_bianca", { active: false }, "u_bianca")).toThrow(ApiError);
    updateMember("u_bianca", { role: "admin" }, ADMIN);
    expect(updateMember(ADMIN, { role: "manager" }, "u_bianca").role).toBe("manager");
    // devolve para não afetar os outros testes
    updateMember(ADMIN, { role: "admin" }, "u_bianca");
    updateMember("u_bianca", { role: "manager" }, ADMIN);
  });

  it("redefinir senha volta a pedir troca no primeiro acesso", () => {
    const member = resetMemberPassword("u_carlos", "nova1234x", ADMIN);
    expect(member.status).toBe("invited");
    const carlos = mockUsers.find((u) => u.id === "u_carlos")!;
    expect(() => setOwnPassword(carlos, "nova1234x")).toThrow(/diferente/);
    setOwnPassword(carlos, "minhasenha9");
    expect(listMembers().find((m) => m.id === "u_carlos")?.status).toBe("active");
  });

  it("senha gerada segue as regras e a confirmação precisa bater", () => {
    for (let i = 0; i < 50; i++) expect(isStrongPassword(generateTemporaryPassword())).toBe(true);
    expect(newPasswordSchema.safeParse({ password: "abc12345", confirm: "abc12346" }).success).toBe(false);
    expect(newPasswordSchema.safeParse({ password: "abcdefgh", confirm: "abcdefgh" }).success).toBe(false);
  });
});
