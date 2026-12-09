import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  className,
  compact = false,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  /** Telas de trabalho: no celular, título menor e sem a descrição, para o conteúdo começar logo. */
  compact?: boolean;
}) {
  return (
    <header
      className={cn(
        "mb-6 flex flex-wrap items-end justify-between gap-4",
        compact && "max-sm:mb-4 max-sm:flex-nowrap max-sm:items-center",
        className,
      )}
    >
      <div className="flex max-w-2xl flex-col gap-1.5">
        <h1 className={cn("font-display text-3xl font-semibold", compact && "max-sm:text-2xl")}>{title}</h1>
        {description && (
          <p className={cn("text-sm leading-relaxed text-muted-foreground", compact && "max-sm:hidden")}>
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}
