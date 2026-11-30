"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { ROLES, roleLabels, type Role } from "@/lib/permissions";

import { roleDescriptions } from "../constants";

/** Escolha do perfil em cartões, cada um dizendo em uma frase o que a pessoa vai poder fazer. */
export function RolePicker({
  value,
  onChange,
  labelledBy,
  disabledRoles = [],
  invalid,
}: {
  value: Role | undefined;
  onChange: (role: Role) => void;
  labelledBy: string;
  disabledRoles?: Role[];
  invalid?: boolean;
}) {
  return (
    <RadioGroup
      value={value ?? ""}
      onValueChange={(v) => onChange(v as Role)}
      aria-labelledby={labelledBy}
      aria-invalid={invalid}
      className="grid gap-2 sm:grid-cols-3"
    >
      {ROLES.map((role) => {
        const disabled = disabledRoles.includes(role);
        return (
          <label
            key={role}
            className={cn(
              "flex cursor-pointer flex-col gap-1.5 rounded-lg border p-3 transition-colors hover:bg-secondary/50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/50 motion-reduce:transition-none",
              value === role && "border-primary bg-accent hover:bg-accent",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <RadioGroupItem value={role} disabled={disabled} />
              {roleLabels[role]}
            </span>
            <span className="text-xs leading-relaxed text-muted-foreground">
              {disabled && role === "admin" ? "Só um administrador pode criar outro." : roleDescriptions[role].summary}
            </span>
          </label>
        );
      })}
    </RadioGroup>
  );
}
