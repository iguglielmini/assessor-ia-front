import type { Metadata } from "next";

import { RequirePermission } from "@/components/feedback/require-permission";
import { RulesScreen } from "@/features/agents/components/edit-screens";

export const metadata: Metadata = { title: "Regras de conduta" };

export default function Page() {
  return (
    <RequirePermission permission="agents:manage">
      <RulesScreen />
    </RequirePermission>
  );
}
