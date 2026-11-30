import { Check, Circle } from "lucide-react";

import { cn } from "@/lib/utils";

import { passwordRules } from "../password";

/** Regras da senha que vão sendo marcadas enquanto a pessoa digita. */
export function PasswordChecklist({ value, id }: { value: string; id?: string }) {
  return (
    <ul id={id} aria-label="A senha precisa ter" className="flex flex-col gap-1 text-xs">
      {passwordRules.map((rule) => {
        const ok = rule.test(value);
        return (
          <li key={rule.id} className={cn("flex items-center gap-1.5", ok ? "text-success" : "text-muted-foreground")}>
            {ok ? <Check aria-hidden="true" className="size-3.5" /> : <Circle aria-hidden="true" className="size-3" />}
            {rule.label}
            <span className="sr-only">{ok ? ", ok" : ", falta"}</span>
          </li>
        );
      })}
    </ul>
  );
}
