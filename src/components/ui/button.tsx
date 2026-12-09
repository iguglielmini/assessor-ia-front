import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { Slot } from "radix-ui";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-70 aria-busy:disabled:opacity-85 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Desabilitado vira cinza legível (não um cobalto lavado), mas o carregando mantém a cor.
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 disabled:not-aria-busy:bg-muted disabled:not-aria-busy:text-muted-foreground disabled:not-aria-busy:opacity-100",
        destructive: "bg-destructive text-white hover:bg-destructive/90",
        outline: "border border-input bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
        "outline-primary": "border border-primary bg-card text-primary hover:bg-accent",
        /** Ação que desfaz algo (desconectar, desativar): vermelha, mas sem o peso do botão cheio. */
        "outline-destructive": "border border-danger/40 bg-card text-danger hover:bg-danger-soft",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        // 44px de altura: alvo de toque confortável
        default: "h-11 px-4",
        sm: "h-9 px-3",
        lg: "h-12 px-6 text-base",
        icon: "size-11",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

/**
 * `loading`: a ação está em andamento. O botão fica desabilitado (sem clique duplo), avisa o leitor de tela
 * com aria-busy e troca o ícone por um spinner; o texto continua, para a pessoa saber o que está rodando.
 * Não vale com `asChild` (o Slot exige um filho só).
 */
function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean }) {
  // Como antes: com o tipo união, o Slot aceita as props de <button> (disabled etc.).
  const Comp = asChild ? Slot.Root : "button";
  if (asChild) {
    return (
      <Comp
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled}
        {...props}
      >
        {children}
      </Comp>
    );
  }
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }), loading && "[&>svg:not([data-spinner])]:hidden")}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <LoaderCircle data-spinner aria-hidden="true" className="motion-safe:animate-spin" />}
      {children}
    </button>
  );
}

export { Button, buttonVariants };
