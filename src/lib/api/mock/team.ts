/**
 * Equipe simulada, sobre os mesmos usuários do login. Imita as regras do backend:
 * e-mail único, senha provisória com mustChangePassword, último administrador protegido
 * e ninguém altera o próprio perfil ou acesso.
 */
import type { Member, MemberPatch, NewMember } from "@/features/team/types";
import { isStrongPassword } from "@/features/auth/password";

import { ApiError } from "../errors";
import { mockCompany, mockUsers, nextId, type MockUser } from "./db";

export function toMember(u: MockUser): Member {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: !u.active ? "disabled" : u.mustChangePassword ? "invited" : "active",
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  };
}

function find(id: string) {
  const user = mockUsers.find((u) => u.id === id);
  if (!user) throw new ApiError(404, { code: "member_not_found", message: "Essa pessoa não está mais na equipe." });
  return user;
}

function assertPassword(password: string) {
  if (!isStrongPassword(password)) {
    throw new ApiError(422, {
      code: "weak_password",
      message: "A senha precisa ter pelo menos 8 caracteres, com letras e números.",
    });
  }
}

const activeAdmins = () => mockUsers.filter((u) => u.role === "admin" && u.active);

export function listMembers() {
  return mockUsers.map(toMember);
}

export function createMember(input: NewMember) {
  const email = input.email.trim().toLowerCase();
  if (mockUsers.some((u) => u.email === email)) {
    throw new ApiError(409, { code: "email_taken", message: "Já existe alguém com este e-mail na equipe." });
  }
  assertPassword(input.temporaryPassword);
  const user: MockUser = {
    id: nextId("u"),
    name: input.name.trim(),
    email,
    role: input.role,
    company: mockCompany,
    password: input.temporaryPassword,
    mustChangePassword: true,
    active: true,
    lastLoginAt: null,
    createdAt: new Date().toISOString(),
  };
  mockUsers.push(user);
  return toMember(user);
}

export function updateMember(id: string, patch: MemberPatch, actorId: string) {
  const user = find(id);
  if (id === actorId) {
    throw new ApiError(409, { code: "self_change", message: "Você não pode mudar o seu próprio perfil ou acesso." });
  }
  const losesAdmin =
    user.role === "admin" && user.active && ((patch.role && patch.role !== "admin") || patch.active === false);
  if (losesAdmin && activeAdmins().length <= 1) {
    throw new ApiError(409, {
      code: "last_admin",
      message: "A empresa precisa de pelo menos um administrador ativo. Promova outra pessoa antes.",
    });
  }
  if (patch.role) user.role = patch.role;
  if (patch.active !== undefined) user.active = patch.active;
  return toMember(user);
}

export function resetMemberPassword(id: string, temporaryPassword: string, actorId: string) {
  const user = find(id);
  if (id === actorId) throw new ApiError(409, { code: "self_change", message: "Para a sua senha, use o seu perfil." });
  if (!user.active) throw new ApiError(409, { code: "member_disabled", message: "Reative o acesso antes." });
  assertPassword(temporaryPassword);
  user.password = temporaryPassword;
  user.mustChangePassword = true;
  return toMember(user);
}

/** Primeiro acesso: a pessoa troca a senha provisória pela dela. */
export function setOwnPassword(user: MockUser, password: string) {
  assertPassword(password);
  if (password === user.password) {
    throw new ApiError(422, { code: "same_password", message: "Escolha uma senha diferente da provisória." });
  }
  user.password = password;
  user.mustChangePassword = false;
}
