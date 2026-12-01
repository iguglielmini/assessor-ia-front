import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsView } from "@/features/settings/components/settings-view";

export const metadata: Metadata = { title: "Configurações" };

export default function SettingsPage() {
  return (
    <RequirePermission permission="company:manage">
      <PageHeader title="Configurações" description="O nome da empresa e como o assessor se apresenta aos clientes." />
      <SettingsView />
    </RequirePermission>
  );
}
