"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { companyNav } from "@/config/navigation";
import { routes } from "@/config/routes";
import { useSession } from "@/features/auth/hooks";
import { ApiError } from "@/lib/api/errors";
import { can } from "@/lib/permissions";

import { Brand } from "./brand";
import { CompanyCard } from "./company-card";
import { ShellFrame } from "./shell-frame";
import { ShellSkeleton } from "./shell-skeleton";
import { SidebarNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";

/** Painel da empresa: exige sessão. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const unauthorized = session.error instanceof ApiError && session.error.isUnauthorized;

  // Com senha provisória, a pessoa cria a própria senha antes de usar o painel.
  const mustChangePassword = !!session.data?.mustChangePassword;

  useEffect(() => {
    if (unauthorized) router.replace(`${routes.login}?next=${encodeURIComponent(pathname)}`);
    else if (mustChangePassword) router.replace(routes.firstAccess);
  }, [unauthorized, mustChangePassword, router, pathname]);

  if (session.isPending || unauthorized || mustChangePassword) return <ShellSkeleton />;
  if (session.isError) throw session.error; // cai no error.tsx do grupo

  const role = session.data.role;
  const items = companyNav.filter((item) => !item.permission || can(role, item.permission));

  return (
    <ShellFrame
      sidebarClassName="bg-sidebar text-sidebar-foreground"
      sidebar={
        <>
          <Brand />
          <CompanyCard />
          <SidebarNav items={items} label="Principal" />
          <div className="flex-1" />
          <UserMenu />
        </>
      }
    >
      {children}
    </ShellFrame>
  );
}
