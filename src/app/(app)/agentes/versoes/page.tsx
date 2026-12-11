import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { VersionsScreen } from "@/features/agents/components/versions-screen";

export const metadata: Metadata = { title: "Histórico de versões" };

export default function Page() {
  return (
    <RequirePermission permission="agents:manage">
      <VersionsScreen />
    </RequirePermission>
  );
}
