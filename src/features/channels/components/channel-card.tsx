import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Moldura comum dos canais: ícone, nome, para que serve e a situação em uma palavra. */
export function ChannelCard({
  id,
  icon,
  iconClassName,
  title,
  subtitle,
  status,
  attention,
  children,
}: {
  id: string;
  icon: React.ReactNode;
  iconClassName: string;
  title: string;
  subtitle: string;
  status: { label: string; variant: BadgeVariant };
  /** Destaca o cartão quando falta um passo ou algo deu errado. */
  attention?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn("flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-5", attention && "border-warning/40")}
    >
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5", iconClassName)}
        >
          {icon}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 id={`${id}-title`} className="text-base font-semibold">
            {title}
          </h2>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Badge variant={status.variant}>{status.label}</Badge>
      </header>
      {children}
    </section>
  );
}

/** Lista de dados do canal (rótulo à esquerda, valor à direita). */
export function ChannelFacts({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="flex flex-col gap-2.5 text-sm">
      {items.map((item) => (
        <div key={item.label} className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="text-right">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
