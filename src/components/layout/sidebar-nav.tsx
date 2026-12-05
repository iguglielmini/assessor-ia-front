"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";

export function SidebarNav({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = usePathname();
  const closeMobileNav = useUiStore((s) => s.setMobileNavOpen);

  return (
    <nav aria-label={label} className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={() => closeMobileNav(false)}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-primary focus-visible:outline-none",
              active
                ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-white",
            )}
          >
            <Icon aria-hidden="true" className={cn("size-[18px]", active ? "text-sidebar-primary" : "opacity-80")} />
            {item.label}
            {item.badge && item.badge.count > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="ml-auto min-w-6 rounded-full bg-destructive px-1.5 py-0.5 text-center text-xs font-semibold text-white tabular-nums"
                >
                  {item.badge.count > 99 ? "99+" : item.badge.count}
                </span>
                <span className="sr-only">{`, ${item.badge.label}`}</span>
              </>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
