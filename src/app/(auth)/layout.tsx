import { Brand } from "@/components/layout/brand";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-wrap">
      <section
        aria-label="Sobre a AssessorIA"
        className="flex flex-[1_1_420px] flex-col justify-between gap-10 bg-sidebar px-8 py-10 text-sidebar-foreground md:px-14 md:py-12"
      >
        <Brand className="px-0" />
        <div className="flex max-w-md flex-col gap-4">
          <p className="font-display text-4xl leading-tight font-semibold text-white">
            Atendimento com IA para a sua empresa, com a sua equipe por perto.
          </p>
          <p className="leading-relaxed">
            Agentes que respondem com base no seu conhecimento, no WhatsApp e no Telegram, e passam a conversa para uma
            pessoa quando precisa.
          </p>
        </div>
        <ul className="flex flex-col gap-2.5 text-sm">
          <li>Respostas com fonte e validade dos documentos</li>
          <li>Transbordo automático ou manual para a equipe</li>
          <li>Dados de cada empresa isolados</li>
        </ul>
      </section>
      <main className="flex flex-[999_1_480px] items-center justify-center px-6 py-12">{children}</main>
    </div>
  );
}
