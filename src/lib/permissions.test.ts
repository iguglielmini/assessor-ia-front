import { describe, expect, it } from "vitest";

import { can } from "./permissions";

describe("permissões por perfil", () => {
  it("administrador da empresa tem acesso total ao painel", () => {
    expect(can("admin", "channels:manage")).toBe(true);
    expect(can("admin", "agents:manage")).toBe(true);
    expect(can("admin", "team:manage")).toBe(true);
  });

  it("gerente supervisiona e cuida do conteúdo, mas não da configuração", () => {
    expect(can("manager", "conversations:assign")).toBe(true);
    expect(can("manager", "knowledge:manage")).toBe(true);
    expect(can("manager", "agents:manage")).toBe(false);
    expect(can("manager", "team:manage")).toBe(false);
  });

  it("funcionário só atende", () => {
    expect(can("agent", "conversations:handle")).toBe(true);
    expect(can("agent", "conversations:view_all")).toBe(false);
    expect(can("agent", "knowledge:manage")).toBe(false);
    expect(can("agent", "reports:view")).toBe(false);
  });

  it("sem perfil não pode nada", () => {
    expect(can(null, "conversations:handle")).toBe(false);
  });
});
