import { cn } from "@/lib/utils";

/**
 * Placeholder de carregamento: um brilho atravessa o bloco, da esquerda para a direita.
 * Com prefers-reduced-motion o brilho não roda e fica só o bloco cinza (ver globals.css).
 */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "relative isolate overflow-hidden rounded-md bg-foreground/[0.06]",
        "before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer",
        "before:bg-linear-to-r before:from-transparent before:via-white/70 before:to-transparent dark:before:via-white/5",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
