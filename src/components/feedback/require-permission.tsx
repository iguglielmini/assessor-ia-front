"use client";

import { usePermission } from "@/features/auth/hooks";
import type { Permission } from "@/lib/permissions";

import { Forbidden } from "./forbidden";

/** Protege uma página inteira. Quem chega pela URL sem a permissão vê o aviso, não a tela. */
export function RequirePermission({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  return usePermission(permission) ? children : <Forbidden />;
}
