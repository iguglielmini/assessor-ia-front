import type { FieldValues, UseFormReturn } from "react-hook-form";
import { toast } from "sonner";

/**
 * "Descartar" sem confirmação, mas com volta: o formulário volta ao que está salvo e um aviso oferece
 * "Desfazer" por alguns segundos, que devolve o texto descartado (ainda como alteração não salva).
 */
export function discard<T extends FieldValues>(form: UseFormReturn<T>, saved: T) {
  const edited = form.getValues();
  form.reset(saved);
  toast("Alterações descartadas.", {
    action: { label: "Desfazer", onClick: () => form.reset(edited, { keepDefaultValues: true }) },
  });
}
