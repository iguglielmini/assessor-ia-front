"use client";

import { useSession } from "@/features/auth/hooks";

/** Fuso da empresa vindo da sessão. Datas de validade usam sempre ele. */
export function useCompanyTimeZone() {
  const { data } = useSession();
  return data?.company.timezone ?? "America/Sao_Paulo";
}
