# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Administrador** — dono da empresa cliente ou da plataforma (ex.: `italo.guglielmini@gmail.com` no mock). Acesso total: canais, IA (custo/provedores/modelos), equipe (inclusive outros administradores), configurações.
- **Gerente** — dona/gestora da empresa cliente. Gerencia equipe (exceto administradores), agentes (inclusive publicar), conhecimento, todas as conversas (e as distribui). Sem acesso a canais, IA ou configurações.
- **Funcionário (atendente)** — trabalha a fila de atendimento e as conversas que assumiu; consulta (não altera) a base de conhecimento. Sem acesso a conhecimento (edição), agentes, equipe, canais ou IA.

Ferramenta operacional usada o dia inteiro, lado a lado com o atendimento real — não é de uso ocasional. Depois do login, administrador e gerente abrem no Painel; o funcionário abre em Conversas.

## Product Purpose

AssessorIA é o painel operacional de uma plataforma de atendimento ao cliente com agentes de IA. Cada empresa cliente tem seu próprio painel (multi-tenant: um usuário pertence a uma empresa só; não há troca de empresa nem admin global da plataforma no MVP). O painel permite observar o atendimento em tempo real, gerenciar a base de conhecimento usada pelos agentes, configurar e testar agentes de IA, integrar canais de mensagem e gerenciar a equipe. Sucesso é administradores e atendentes conseguirem monitorar e agir sobre o atendimento com rapidez e sem ambiguidade — é uma ferramenta de trabalho, não uma vitrine.

## Positioning

Agentes de IA fazem o primeiro atendimento e o transbordo (automático por regra da empresa, ou manual) para humanos sem perder contexto, com observabilidade completa do custo e desempenho da IA (provedores, modelos, tokens, latência p50/p95, falhas) ao lado dos indicadores de atendimento — não é só um chat com bot.

## Operating Context

- Multi-tenant por sessão; a empresa vem do backend, o front nunca envia id de empresa.
- Fluxo real: fila → bot tenta resolver → transbordo automático (regra) ou manual → atendente assume. O painel de observabilidade (`/painel`) acompanha fila, em atendimento, com o bot e maior espera a cada 10s ("Agora"), além de indicadores por período (hoje/7d/30d).
- Canais ativos no MVP: WhatsApp e Telegram (sandbox).
- Idioma e formatos: pt-BR (datas, moeda).
- Tema claro/escuro/sistema; escolha fica no navegador da pessoa (localStorage), não passa pelo backend; sidebar escura nos dois temas.
- Permissões são definidas no backend e espelhadas no front (`lib/permissions.ts`) só para esconder menu/ação — o front nunca é a última barreira.

## Capabilities and Constraints

- Stack confirmada: Next.js 16 (App Router), React 19, shadcn/ui (Radix + Tailwind 4), TanStack Query 5 (dados de servidor), Zustand 5 (estado de tela compartilhado), react-hook-form + zod (formulários). Refinamentos visuais devem continuar usando os componentes shadcn/ui e os tokens existentes — não introduzir uma biblioteca de UI nova.
- Regra de estado: dado de servidor vive em TanStack Query, nunca copiado para Zustand; estado de tela compartilhado vive em Zustand; estado de um componente só, em `useState`.
- Cobertura de testes mínima de 90% (Jest); qualquer tela alterada precisa manter a cobertura.
- `src/features/conversations` é a implementação de referência; outras telas ainda têm partes com placeholder (ver `docs/ARCHITECTURE.md`).
- Prioridade declarada pelo usuário para este trabalho: clareza, densidade de informação e velocidade de uso — explicitamente não impacto visual.

## Brand Commitments

Preservar a identidade visual atual (cores, tipografia, temas claro/escuro, sidebar escura nos dois temas). Trabalho pedido é refinamento, não redesign.

## Evidence on Hand

- Ambiente de demonstração com API simulada (`NEXT_PUBLIC_API_MOCK=true`) e empresa fictícia "Aurora Calçados" (calçados), com uma conta de exemplo por perfil (ver `README.md`).
- Sem depoimentos, casos de cliente real, benchmarks ou dados de prova — não inventar nenhum.

## Product Principles

1. Clareza e densidade de informação vêm antes de impacto visual — é ferramenta de trabalho de uso diário, não vitrine.
2. Acessibilidade (contraste AA, movimento reduzido, teclado, leitores de tela) e responsividade são obrigatórias, não opcionais.
3. O front reflete o backend e o cache do TanStack Query; nunca duplica estado de servidor nem é a fonte de verdade de permissão.
4. Qualquer refinamento visual preserva a identidade atual; um redesign exigiria decisão explícita do usuário, não é o pedido de hoje.

## Accessibility & Inclusion

- Contraste AA obrigatório, inclusive em cores de estado (success/warning/danger/info) e nos gráficos do painel (validados para daltonismo).
- `prefers-reduced-motion` zera animações e transições.
- Alvos de toque de ao menos 44px; foco, teclado e leitores de tela via componentes Radix; `Label`/`htmlFor` em todo campo; mensagens novas em `role="log"` com `aria-live="polite"`.
- Responsividade obrigatória.
