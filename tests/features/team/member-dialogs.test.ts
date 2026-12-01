import { describe, expect, it } from "@jest/globals";

import { isLastAdmin } from "@/features/team/components/member-dialogs";
import type { Member } from "@/features/team/types";

const member = (id: string, role: Member["role"], status: Member["status"] = "active"): Member => ({
  id,
  name: id,
  email: `${id}@example.com`,
  role,
  status,
  lastLoginAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
});

describe("proteção do último administrador", () => {
  it("considera apenas administradores ativos", () => {
    const admin = member("admin-1", "admin");
    expect(isLastAdmin(admin, [admin, member("agent-1", "agent")])).toBe(true);
    expect(isLastAdmin(admin, [admin, member("admin-2", "admin")])).toBe(false);
    expect(isLastAdmin(admin, [admin, member("admin-2", "admin", "disabled")])).toBe(true);
    expect(isLastAdmin(member("agent-1", "agent"), [admin, member("agent-1", "agent")])).toBe(false);
  });
});
