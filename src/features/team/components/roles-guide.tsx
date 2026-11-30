import { Check, ChevronRight } from "lucide-react";

import { ROLES, roleLabels } from "@/lib/permissions";

import { roleDescriptions } from "../constants";

/** Explica o que cada perfil pode fazer. Fechado por padrão para não ocupar a tela. */
export function RolesGuide() {
  return (
    <details className="group rounded-xl border bg-card">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
        <ChevronRight
          aria-hidden="true"
          className="size-4 transition-transform group-open:rotate-90 motion-reduce:transition-none"
        />
        O que cada perfil pode fazer
      </summary>
      <div className="grid gap-3 border-t p-5 md:grid-cols-3">
        {ROLES.map((role) => (
          <div key={role} className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold">{roleLabels[role]}</h3>
            <p className="text-sm text-muted-foreground">{roleDescriptions[role].summary}</p>
            <ul className="flex flex-col gap-1.5 text-sm">
              {roleDescriptions[role].can.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
