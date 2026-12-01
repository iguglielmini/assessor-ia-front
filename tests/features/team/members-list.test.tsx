import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import { MembersList } from "@/features/team/components/members-list";
import { useTeamUi } from "@/features/team/store";
import type { Member } from "@/features/team/types";
import type { Role } from "@/lib/permissions";

const members: Member[] = [
  {
    id: "manager-1",
    name: "Marina Souza",
    email: "marina@example.com",
    role: "manager",
    status: "active",
    lastLoginAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "agent-1",
    name: "Ana Ribeiro",
    email: "ana@example.com",
    role: "agent",
    status: "active",
    lastLoginAt: "2026-11-30T12:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "disabled-1",
    name: "Bia Nunes",
    email: "bia@example.com",
    role: "agent",
    status: "disabled",
    lastLoginAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "admin-1",
    name: "Carlos Lima",
    email: "carlos@example.com",
    role: "admin",
    status: "active",
    lastLoginAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

function renderList(role: Role, currentUserId = "manager-1") {
  const queryClient = new QueryClient();
  queryClient.setQueryData(["session"], {
    id: currentUserId,
    name: currentUserId === "manager-1" ? "Marina Souza" : "Admin da plataforma",
    email: "marina@example.com",
    role,
    company: { id: "company-1", name: "Aurora", segment: "Varejo", timezone: "America/Sao_Paulo" },
    mustChangePassword: false,
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MembersList members={members} currentUserId={currentUserId} />
    </QueryClientProvider>,
  );
}

describe("lista da equipe", () => {
  beforeEach(() => useTeamUi.getState().reset());

  it("mostra perfis, estados e o último acesso, mas oculta ações próprias", () => {
    renderList("manager");

    expect(screen.getByText("Pessoas da equipe")).toBeInTheDocument();
    expect(screen.getByText("(você)")).toBeInTheDocument();
    const disabledRow = screen.getByRole("row", { name: /Bia Nunes/ });
    expect(within(disabledRow).getAllByText("Nunca entrou")).toHaveLength(1);
    expect(within(disabledRow).getAllByText("Desativado")).toHaveLength(2);
    expect(within(screen.getByRole("row", { name: /Ana Ribeiro/ })).getAllByText("Ativo")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Ações para Marina Souza" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ações para Carlos Lima" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ações para Ana Ribeiro" })).toBeInTheDocument();
  });

  it("limita as ações de gerente a pessoas que não são administradores", () => {
    renderList("manager");

    expect(screen.getByRole("button", { name: "Ações para Ana Ribeiro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ações para Bia Nunes" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ações para Carlos Lima" })).not.toBeInTheDocument();
  });

  it("permite que administradores gerenciem também outros administradores", () => {
    renderList("admin", "owner");
    expect(screen.getByRole("button", { name: "Ações para Carlos Lima" })).toBeInTheDocument();
  });
});
