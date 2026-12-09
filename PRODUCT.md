# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Empresas de qualquer setor** que atendem clientes por mensagem (WhatsApp, Telegram e chat do site). A demonstração usa uma loja de calçados (Aurora Calçados), mas o produto não é específico de varejo.
- **Funcionário (atendente):** trabalha a fila de conversas que o assessor passou para a equipe. Usa **primeiro o celular**, muitas vezes dividindo o tempo com outras tarefas, e também o computador. Precisa ver rápido quem espera há mais tempo e por quê, assumir, responder e devolver ao assessor.
- **Gerente / dono:** configura o assessor (regras de conduta, recepção, assistentes), alimenta o conhecimento, gerencia a equipe e acompanha o Painel. Também atende quando precisa. Configura mais no computador, mas acompanha pelo celular.
- **Administrador:** dono da plataforma; além do que o gerente faz, conecta canais, gerencia administradores e cuida das chaves e do custo de IA.

## Product Purpose

O AssessorIA atende os clientes da empresa por mensagem com IA, usando só o conhecimento da própria empresa, e passa a conversa para uma pessoa da equipe quando precisa. Sucesso é o cliente resolvido rápido (pelo assessor ou por uma pessoa) sem respostas inventadas, e a equipe gastando tempo só com o que realmente precisa dela.

## Positioning

- **Responde só com fonte:** as respostas vêm dos documentos da empresa, com fonte e validade; o assessor não inventa preço, prazo nem política. Quando não sabe, transfere.
- **A equipe fica por perto:** transbordo automático ou manual, sempre com o motivo, e a pessoa assume a conversa no mesmo canal.
- **Privacidade (LGPD):** dados de cada empresa isolados; fotos e arquivos do cliente não são abertos nem guardados; áudio é transcrito e descartado; CPF e cartão nunca viram conhecimento.
- **Simples de configurar:** o próprio dono ou gerente configura regras, assistentes e conhecimento, sem técnico.

## Operating Context

- **Conversas:** a fila (conversas transferidas, da espera mais antiga para a mais nova), as conversas "minhas" e as que estão com o assessor. Ações: assumir, responder, transferir com motivo, devolver ao assessor.
- **Configuração do assessor:** regras de conduta → recepção (escolhe o assistente) → assistentes (um por assunto, cada um com suas bases) → o que acontece quando o atendimento automático não resolve. Mudanças são rascunho até alguém colocar no ar.
- **Conhecimento:** bases e documentos (arquivo ou texto escrito), com processamento, validade e erros.
- **Painel:** situação agora (fila, espera), perguntas sem resposta, resolução, transbordos por motivo, canais.
- Canais: WhatsApp (Twilio), Telegram e chat do site (widget).

## Capabilities and Constraints

- Perfis: administrador, gerente, funcionário (com permissões por tela).
- Interface em **português do Brasil**.
- **Mobile first** para o trabalho de atendimento; o computador também é de uso diário.
- Terminologia: "o assessor" é a IA que fala com o cliente (o nome que ele usa com o cliente é configurável); "assistentes" e "recepção" são as peças da configuração dele; "transbordo" é a passagem para a equipe; "colocar no ar" publica o rascunho.
- Atualização por polling (10 s na caixa, 5 s na conversa); tempo real por WebSocket fica para depois.

## Brand Commitments

- Nome: **AssessorIA**.
- Voz: português claro, direto e acolhedor; os textos explicam a consequência ("os clientes só veem a mudança depois que você coloca no ar") em vez da mecânica, e dizem o que fazer quando algo dá errado.

## Evidence on Hand

- Dados de demonstração da Aurora Calçados (API simulada em `src/lib/api/mock` e `make seed` no backend). Não há clientes reais, depoimentos, números de mercado ou casos publicados: não inventar.

## Product Principles

1. **A fila primeiro:** quem espera há mais tempo e por quê deve estar à vista em segundos, no celular.
2. **Nunca inventar:** a interface sempre mostra de onde veio uma resposta e por que algo foi para a equipe.
3. **Consequência antes da mecânica:** cada ação de configuração diz o que muda para o cliente.
4. **Privacidade como padrão:** o que não precisa ser guardado não é guardado nem exibido.
5. **Configurável por quem não é técnico:** jargão de IA fica com o administrador.

## Accessibility & Inclusion

- WCAG 2.1 AA: tokens de cor com contraste AA documentado (claro e escuro), alvos de toque de 44 px, navegação por teclado, regiões `aria-live` para a fila e a conversa, gráficos com tabela equivalente, e respeito a `prefers-reduced-motion`.
