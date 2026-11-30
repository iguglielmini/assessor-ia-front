"use client";

import type { Permission } from "@/lib/permissions";

import { usePermission } from "../hooks";

/**
 * Mostra o conteúdo só para quem tem a permissão.
 * Lembrete: isto é conforto visual. O backend recusa a ação de qualquer jeito.
 */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return usePermission(permission) ? children : fallback;
}
