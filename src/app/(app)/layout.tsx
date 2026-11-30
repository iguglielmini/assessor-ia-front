import { AppShell } from "@/components/layout/app-shell";

export default function CompanyLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
