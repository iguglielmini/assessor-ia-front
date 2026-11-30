"use client";

import { RefreshCw } from "lucide-react";

import { PasswordChecklist } from "@/features/auth/components/password-checklist";
import { generateTemporaryPassword } from "@/features/auth/password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Senha provisória: já vem gerada, mas dá para gerar outra ou digitar uma. */
export function TemporaryPasswordField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="temp-password">Senha provisória</Label>
      <div className="flex gap-2">
        <Input
          id="temp-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby="temp-password-help temp-password-rules"
          className="font-mono"
        />
        <Button type="button" variant="outline" onClick={() => onChange(generateTemporaryPassword())}>
          <RefreshCw aria-hidden="true" />
          Gerar outra
        </Button>
      </div>
      <p id="temp-password-help" className="text-xs text-muted-foreground">
        A pessoa usa esta senha só no primeiro acesso e cria a dela em seguida.
      </p>
      <PasswordChecklist id="temp-password-rules" value={value} />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
