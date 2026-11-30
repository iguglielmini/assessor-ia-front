import { cn } from "@/lib/utils";

/** Placeholder de carregamento. A pulsação some com prefers-reduced-motion (ver globals.css). */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={cn("animate-pulse rounded-md bg-secondary", className)} {...props} />;
}

export { Skeleton };
