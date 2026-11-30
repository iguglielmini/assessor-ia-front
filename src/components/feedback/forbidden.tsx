import { ShieldX } from "lucide-react";

import { EmptyState } from "./empty-state";

export function Forbidden() {
  return (
    <EmptyState
      icon={ShieldX}
      title="Você não tem acesso a esta área"
      description="Fale com o proprietário da empresa se precisar desta permissão."
    />
  );
}
