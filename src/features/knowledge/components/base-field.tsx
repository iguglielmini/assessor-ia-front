"use client";

import { Lock, Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/lib/api/errors";

import { useBases, useCreateBase } from "../hooks";
import { newBaseInputSchema } from "../types";

/**
 * Campo "Base" dos formulários de conhecimento.
 * As opções vêm de GET /knowledge-bases (as bases que a empresa criou).
 * Se a base certa ainda não existe, dá para criar ali mesmo, sem sair do formulário.
 */
export function BaseField({
  id,
  value,
  onChange,
  error,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const { data: bases = [], isPending } = useBases();
  const [creating, setCreating] = useState(false);
  const showCreate = creating || (!isPending && bases.length === 0);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={showCreate ? `${id}-new` : id}>Base</Label>
        {!showCreate && (
          <Button type="button" variant="link" size="sm" className="h-auto px-0" onClick={() => setCreating(true)}>
            <Plus aria-hidden="true" />
            Nova base
          </Button>
        )}
      </div>

      {showCreate ? (
        <InlineNewBase
          id={`${id}-new`}
          firstBase={bases.length === 0}
          onCancel={bases.length ? () => setCreating(false) : undefined}
          onCreated={(baseId) => {
            onChange(baseId);
            setCreating(false);
          }}
        />
      ) : (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger id={id} aria-invalid={!!error}>
            <SelectValue placeholder="Escolha em qual base entra" />
          </SelectTrigger>
          <SelectContent>
            {bases.map((b) => (
              <SelectItem key={b.id} value={b.id}>
                <span className="flex items-center gap-2">
                  {b.internal && <Lock aria-hidden="true" className="size-3.5 text-muted-foreground" />}
                  {b.name}
                  {b.internal && <span className="text-xs text-muted-foreground">só equipe</span>}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Com a criação aberta, o erro diz o que falta: criar a base digitada (antes ficava escondido). */}
      {error && (
        <p role="alert" className="text-xs text-danger">
          {showCreate
            ? "Clique em “Criar” para criar a base antes de enviar, ou cancele e escolha uma existente."
            : error}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        Bases agrupam o conhecimento por assunto. Cada agente escolhe quais pode consultar.
      </p>
    </div>
  );
}

/** Criação rápida de base dentro de outro formulário (sem form aninhado). */
function InlineNewBase({
  id,
  firstBase,
  onCancel,
  onCreated,
}: {
  id: string;
  firstBase: boolean;
  onCancel?: () => void;
  onCreated: (baseId: string) => void;
}) {
  const create = useCreateBase();
  const [name, setName] = useState("");
  const [internal, setInternal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const parsed = newBaseInputSchema.safeParse({ name, internal });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Nome inválido.");
    setError(null);
    create.mutate(parsed.data, { onSuccess: (base) => onCreated(base.id) });
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed bg-secondary/40 p-3">
      {firstBase && <p className="text-sm">Ainda não há bases. Crie a primeira para guardar este conteúdo.</p>}
      <div className="flex gap-2">
        <Input
          id={id}
          value={name}
          placeholder="Ex.: Entregas e frete"
          aria-invalid={!!error}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            // Enter cria a base, sem enviar o formulário de fora.
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
        />
        <Button type="button" onClick={submit} disabled={create.isPending}>
          {create.isPending ? "Criando…" : "Criar"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
      <Label className="cursor-pointer font-normal">
        <Checkbox checked={internal} onCheckedChange={(v) => setInternal(v === true)} />
        Base interna (só para a equipe, nunca usada com clientes)
      </Label>
      {(error || create.error) && (
        <p role="alert" className="text-xs text-danger">
          {error ?? errorMessage(create.error)}
        </p>
      )}
    </div>
  );
}
