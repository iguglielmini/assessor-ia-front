"use client";

import { ChevronDown, Lock, X } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { routes } from "@/config/routes";
import { useBases } from "@/features/knowledge/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { Tile } from "@/components/ui/tile";

/**
 * Bases que o agente pode consultar. A lista vem do Conhecimento (GET /knowledge-bases).
 * Bases internas aparecem desabilitadas: nunca vão para agentes que falam com clientes.
 */
export function BasesMultiSelect({
  labelledBy,
  value,
  onChange,
}: {
  labelledBy: string;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const { data: bases = [], isPending } = useBases();
  const selected = bases.filter((b) => value.includes(b.id));
  const toggle = (baseId: string, on: boolean) => onChange(on ? [...value, baseId] : value.filter((v) => v !== baseId));

  return (
    <div role="group" aria-labelledby={labelledBy} className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card p-1.5 pl-2">
        {selected.map((b) => (
          <span
            key={b.id}
            className="inline-flex min-h-8 items-center gap-1 rounded-md bg-accent pr-0.5 pl-2.5 text-sm font-medium text-accent-foreground"
          >
            <Tile seed={b.name} size={14} />
            {b.name}
            <button
              type="button"
              aria-label={`Remover ${b.name}`}
              onClick={() => toggle(b.id, false)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-md hover:bg-primary-soft focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
        {/* Enquanto as bases carregam, um esqueleto: "nenhuma" antes da hora parece um assistente sem base. */}
        {isPending && value.length > 0 && <Skeleton aria-label="Carregando bases" className="h-8 w-40 rounded-md" />}
        {!isPending && !selected.length && (
          <span className="px-1 text-sm text-muted-foreground">Nenhuma base selecionada</span>
        )}

        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="secondary" size="sm" className="ml-auto">
              Escolher
              <ChevronDown aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Bases do conhecimento</DropdownMenuLabel>
            {bases.map((b) => (
              <DropdownMenuCheckboxItem
                key={b.id}
                checked={value.includes(b.id)}
                disabled={b.internal}
                // Mantém o menu aberto para marcar várias de uma vez.
                onSelect={(e) => e.preventDefault()}
                onCheckedChange={(on) => toggle(b.id, on === true)}
              >
                <span className="flex flex-col">
                  <span className="flex items-center gap-1.5 font-medium">
                    {b.internal && <Lock aria-hidden="true" className="size-3.5" />}
                    {b.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {b.internal
                      ? "Interna: só para a equipe"
                      : `${b.documentCount} ${b.documentCount === 1 ? "documento" : "documentos"}`}
                  </span>
                </span>
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <Link
              href={routes.knowledge}
              className="flex min-h-10 items-center rounded-md px-2 text-sm font-semibold text-primary hover:bg-accent"
            >
              Gerenciar no Conhecimento
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
