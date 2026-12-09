---
version: 1
slug: "src-app-app-conversas-page-tsx"
primary_target: "src/app/(app)/conversas/page.tsx"
related_targets: ["src/app/(app)/painel/page.tsx","src/app/(app)/agentes/page.tsx","src/app/(app)/conhecimento/page.tsx"]
---

# Painel AssessorIA (app autenticado)

Escopo: todas as telas do painel (Conversas, Painel, Assessor, Conhecimento, Canais, Equipe, Chaves e custos de IA, Configurações). Modo: Operate. Mobile first para o atendimento; computador para configurar.

Tarefa: atender a fila (quem espera há mais tempo e por quê, assumir, responder, devolver ao assessor) e configurar o assessor sem técnico. Restrições: navegação e controles padrão da web; pt-BR; WCAG AA; tema claro e escuro.

Decisões abertas: "Assumir agora" direto de conversas com o assessor (o backend só permite assumir da fila); prévia com a última fala do cliente (a API não envia esse campo); respostas prontas no compositor (precisa de backend).

## Direction contract

THESIS: o painel é um painel de azulejos modernista: identidade por módulos geométricos, não por cartões genéricos de SaaS; recusa o admin shadcn cinza com um acento teal.
OWN-WORLD: branco-azulejo frio (#f3f5f9), tinta #131826, cobalto #1e3a9c como marca (sidebar em cobalto profundo #14286b), ocre #d9962b/#e8a93a como segunda cor (item ativo, contagens, rascunho); Archivo numa família só, expandida (font-stretch 118%) nos títulos; raios curtos; azulejos 2x2 por assistente e base.
STORY: o atendente vê a fila com a espera em destaque e assume com um toque (ou A); o gerente vê no Painel o que precisa de atenção e entende o assessor como regras → recepção → assistentes, cada um com seu azulejo.
FIRST VIEWPORT: Conversas: sidebar cobalto agrupada (Atendimento / Configuração), lista de 340px com filtro segmentado de uma linha com contagens e a espera em número grande, conversa ocupando o resto com a ação principal no topo (no celular, embaixo, ao alcance do polegar); detalhes recolhíveis abaixo de 2xl.
FORM: azulejaria modernista (painéis de Athos Bulcão), posição 5 da lista ordenada; seed:348f745af2694796. Assinatura: o azulejo determinístico de cada assistente e base, repetido na conversa, no Painel, no diagrama e no Conhecimento.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
