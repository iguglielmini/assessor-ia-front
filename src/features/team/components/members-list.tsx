"use client";

import { KeyRound, MoreHorizontal, Power, UserCog } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePermission } from "@/features/auth/hooks";
import { formatRelative } from "@/lib/format";
import { roleLabels } from "@/lib/permissions";
import { cn } from "@/lib/utils";

import { statusBadge, statusLabels } from "../constants";
import { useTeamUi } from "../store";
import type { Member } from "../types";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/**
 * Lista da equipe. Em telas largas é uma tabela; em telas estreitas as colunas de perfil e
 * situação viram etiquetas abaixo do nome, e o último acesso some.
 */
export function MembersList({ members, currentUserId }: { members: Member[]; currentUserId: string | undefined }) {
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Pessoas da equipe</caption>
      <thead className="bg-secondary/60 text-left text-xs text-muted-foreground">
        <tr>
          <th scope="col" className="px-5 py-2.5 font-semibold">
            Pessoa
          </th>
          <th scope="col" className="hidden px-3 py-2.5 font-semibold md:table-cell">
            Perfil
          </th>
          <th scope="col" className="hidden px-3 py-2.5 font-semibold md:table-cell">
            Situação
          </th>
          <th scope="col" className="hidden px-3 py-2.5 font-semibold lg:table-cell">
            Último acesso
          </th>
          <th scope="col" className="w-14 px-5 py-2.5">
            <span className="sr-only">Ações</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {members.map((member) => (
          <MemberRow key={member.id} member={member} isYou={member.id === currentUserId} />
        ))}
      </tbody>
    </table>
  );
}

function MemberRow({ member, isYou }: { member: Member; isYou: boolean }) {
  const disabled = member.status === "disabled";

  return (
    <tr className={cn(disabled && "text-muted-foreground")}>
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
              disabled ? "bg-secondary text-muted-foreground" : "bg-accent text-primary",
            )}
          >
            {initials(member.name)}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className={cn("font-medium", !disabled && "text-foreground")}>
              {member.name}
              {isYou && <span className="ml-1.5 text-xs font-normal text-muted-foreground">(você)</span>}
            </span>
            <span className="truncate text-xs text-muted-foreground">{member.email}</span>
            <span className="mt-1 flex flex-wrap gap-1.5 md:hidden">
              <Badge variant="outline">{roleLabels[member.role]}</Badge>
              <Badge variant={statusBadge[member.status]}>{statusLabels[member.status]}</Badge>
            </span>
          </div>
        </div>
      </td>
      <td className="hidden px-3 py-3 md:table-cell">{roleLabels[member.role]}</td>
      <td className="hidden px-3 py-3 md:table-cell">
        <Badge variant={statusBadge[member.status]}>{statusLabels[member.status]}</Badge>
      </td>
      <td className="hidden px-3 py-3 text-muted-foreground lg:table-cell">
        {member.lastLoginAt ? formatRelative(member.lastLoginAt) : "Nunca entrou"}
      </td>
      <td className="px-5 py-3 text-right">
        <MemberActions member={member} isYou={isYou} />
      </td>
    </tr>
  );
}

function MemberActions({ member, isYou }: { member: Member; isYou: boolean }) {
  const open = useTeamUi((s) => s.open);
  const canManageAdmins = usePermission("team:manage_admins");
  const disabled = member.status === "disabled";

  // A própria pessoa não muda o seu perfil nem se desativa: evita ficar trancada para fora.
  // O gerente não mexe em administradores.
  if (isYou || (member.role === "admin" && !canManageAdmins)) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Ações para ${member.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {!disabled && (
          <>
            <DropdownMenuItem onSelect={() => open({ type: "role", memberId: member.id })}>
              <UserCog aria-hidden="true" />
              Mudar perfil
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => open({ type: "password", memberId: member.id })}>
              <KeyRound aria-hidden="true" />
              Redefinir senha
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem
          onSelect={() => open({ type: "access", memberId: member.id })}
          className={cn(!disabled && "text-danger focus:text-danger")}
        >
          <Power aria-hidden="true" />
          {disabled ? "Reativar acesso" : "Desativar acesso"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
