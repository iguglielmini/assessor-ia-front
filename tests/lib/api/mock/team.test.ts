import { describe, expect, it } from "@jest/globals";

import { generateTemporaryPassword, isStrongPassword } from "@/features/auth/password";
import { newPasswordSchema } from "@/features/auth/types";

import { ApiError } from "@/lib/api/errors";
import { mockUsers } from "@/lib/api/mock/db";
import { createMember, listMembers, resetMemberPassword, setOwnPassword, updateMember } from "@/lib/api/mock/team";

const ADMIN = { id: "u_italo", role: "admin" } as const;
const MANAGER = { id: "u_bianca", role: "manager" } as const;

describe("equipe", () => {
  it("cadastra com senha provisória e status aguardando primeiro acesso", () => {
    const member = createMember(
      {
        name: "Ana Ribeiro",
        email: "Ana@Aurora.com.br",
        role: "agent",
        temporaryPassword: "abcd1234",
      },
      MANAGER,
    );
    expect(member.status).toBe("invited");
    expect(member.email).toBe("ana@aurora.com.br");
    expect(() =>
      createMember(
        { name: "Outra Ana", email: "ana@aurora.com.br", role: "agent", temporaryPassword: "abcd1234" },
        ADMIN,
      ),
    ).toThrow(ApiError);
  });

  it("não deixa a empresa sem administrador nem a pessoa mudar a si mesma", () => {
    expect(() => updateMember("u_bianca", { active: false }, MANAGER)).toThrow(ApiError);
    // Ítalo é o único administrador: promove a Bianca, que então pode rebaixá-lo, mas não a si mesma.
    updateMember("u_bianca", { role: "admin" }, ADMIN);
    const bianca = { id: "u_bianca", role: "admin" } as const;
    expect(() => updateMember("u_bianca", { role: "agent" }, bianca)).toThrow(ApiError);
    expect(updateMember("u_italo", { role: "manager" }, bianca).role).toBe("manager");
    // Agora a Bianca é a única administradora ativa: ninguém consegue rebaixá-la.
    const italoManager = { id: "u_italo", role: "manager" } as const;
    expect(() => updateMember("u_bianca", { role: "manager" }, italoManager)).toThrow(/administrador/);
    // devolve para não afetar os outros testes
    updateMember("u_italo", { role: "admin" }, bianca);
    updateMember("u_bianca", { role: "manager" }, ADMIN);
  });

  it("gerente cuida de gerentes e funcionários, mas não de administradores", () => {
    expect(() =>
      createMember(
        { name: "Novo Admin", email: "novo@aurora.com.br", role: "admin", temporaryPassword: "abcd1234" },
        MANAGER,
      ),
    ).toThrow(/administrador/);
    expect(() => resetMemberPassword("u_italo", "abcd1234", MANAGER)).toThrow(/administrador/);
    expect(() => updateMember("u_carlos", { role: "admin" }, MANAGER)).toThrow(/administrador/);
    expect(updateMember("u_carlos", { role: "manager" }, MANAGER).role).toBe("manager");
    updateMember("u_carlos", { role: "agent" }, MANAGER);
  });

  it("redefinir senha volta a pedir troca no primeiro acesso", () => {
    const member = resetMemberPassword("u_carlos", "nova1234x", MANAGER);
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
