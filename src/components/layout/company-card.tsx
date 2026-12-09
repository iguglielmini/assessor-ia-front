"use client";

import { useSession } from "@/features/auth/hooks";
import { roleLabels } from "@/lib/permissions";
import { initials } from "@/lib/utils";

/** Empresa do usuário e o perfil dele. No MVP não há troca de empresa. */
export function CompanyCard() {
  const { data: user } = useSession();
  if (!user) return null;

  return (
    <div className="flex min-h-13 items-center gap-2.5 rounded-lg border border-sidebar-border px-2.5">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-xs font-bold text-sidebar"
      >
        {initials(user.company.name)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold text-white">{user.company.name}</span>
        <span className="text-xs text-sidebar-muted">{roleLabels[user.role]}</span>
      </span>
    </div>
  );
}
