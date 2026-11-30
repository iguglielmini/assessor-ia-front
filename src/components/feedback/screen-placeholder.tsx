import { Construction } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Tela ainda não implementada. Mostra o que ela vai ter e quais contratos usa,
 * para servir de checklist para quem pegar a tarefa.
 */
export function ScreenPlaceholder({
  features,
  endpoints,
  module,
}: {
  features: string[];
  endpoints: string[];
  module: string;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Construction aria-hidden="true" className="size-5 text-warning" />
            Tela a implementar
          </CardTitle>
          <CardDescription>Seguir o protótipo no canvas e o padrão de src/features/conversations.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Contratos com o backend</CardTitle>
          <CardDescription>
            Pasta sugerida: <code className="rounded bg-secondary px-1.5 py-0.5 text-xs">{module}</code>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1.5 font-mono text-xs">
            {endpoints.map((e) => (
              <li key={e} className="rounded-md bg-secondary px-2.5 py-1.5">
                {e}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
