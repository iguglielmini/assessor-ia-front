import { describe, expect, it } from "@jest/globals";

import { can, type Permission } from "@/lib/permissions";

describe("permissões por perfil", () => {
  it("administrador tem acesso total", () => {
    const all: Permission[] = [
      "channels:manage",
      "usage:view",
      "company:manage",
      "team:manage_admins",
      "agents:manage",
      "team:manage",
    ];
    for (const p of all) expect(can("admin", p)).toBe(true);
  });

  it("gerente: painel, conversas, conhecimento, agentes e equipe, sem canais nem custo de IA", () => {
    expect(can("manager", "reports:view")).toBe(true);
    expect(can("manager", "conversations:assign")).toBe(true);
    expect(can("manager", "knowledge:manage")).toBe(true);
    expect(can("manager", "agents:manage")).toBe(true);
    expect(can("manager", "team:manage")).toBe(true);
    expect(can("manager", "team:manage_admins")).toBe(false);
    expect(can("manager", "channels:manage")).toBe(false);
    expect(can("manager", "usage:view")).toBe(false);
    expect(can("manager", "company:manage")).toBe(false);
  });

  it("funcionário: painel, conversas e conhecimento só para consulta", () => {
    expect(can("agent", "reports:view")).toBe(true);
    expect(can("agent", "conversations:handle")).toBe(true);
    expect(can("agent", "knowledge:view")).toBe(true);
    expect(can("agent", "knowledge:manage")).toBe(false);
    expect(can("agent", "conversations:view_all")).toBe(false);
    expect(can("agent", "agents:manage")).toBe(false);
    expect(can("agent", "team:manage")).toBe(false);
  });

  it("sem perfil não pode nada", () => {
    expect(can(null, "conversations:handle")).toBe(false);
  });
});
