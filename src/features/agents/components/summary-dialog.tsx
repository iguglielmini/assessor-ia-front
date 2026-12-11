"use client";

import { FlaskConical, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { agentPath, routes } from "@/config/routes";
import { useBases } from "@/features/knowledge/hooks";

import { publishStateBadge, publishStateLabels } from "../constants";
import { useAgentsUi, type Selection } from "../store";
import type { AgentsConfig, PublishState } from "../types";

/**
 * Resumo do bloco clicado no fluxograma: como ele está configurado, sem rolar um formulário.
 * Editar leva para a tela do bloco; Testar abre o simulador.
 */
export function SummaryDialog({ config }: { config: AgentsConfig }) {
  const summary = useAgentsUi((s) => s.summary);
  const close = useAgentsUi((s) => s.closeSummary);
  const openTest = useAgentsUi((s) => s.openTest);
  const router = useRouter();
  const content = summary ? describe(summary, config) : null;

  return (
    <Dialog open={!!content} onOpenChange={(open) => !open && close()}>
      {content && (
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle>{content.title}</DialogTitle>
              {content.state && content.state !== "published" && (
                <Badge variant={publishStateBadge[content.state]}>{publishStateLabels[content.state]}</Badge>
              )}
            </div>
            <DialogDescription>{content.description}</DialogDescription>
          </DialogHeader>
          <dl className="flex max-h-[55dvh] flex-col gap-4 overflow-y-auto pr-1 text-sm">{content.body}</dl>
          <DialogFooter>
            <Button variant="outline" onClick={openTest}>
              <FlaskConical aria-hidden="true" />
              Testar
            </Button>
            <Button
              onClick={() => {
                close();
                router.push(content.editPath);
              }}
            >
              <Pencil aria-hidden="true" />
              Editar
            </Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}

type Described = {
  title: string;
  description: string;
  state?: PublishState;
  editPath: string;
  body: React.ReactNode;
};

function describe(selection: Selection, config: AgentsConfig): Described | null {
  const { router } = config;
  if (selection.kind === "rules") {
    return {
      title: "Regras de conduta",
      description: "Valem para todos os assistentes, em toda resposta.",
      state: router.state,
      editPath: routes.agentRules,
      body: (
        <>
          <Item label="Regras">
            <p className="whitespace-pre-line">{router.guidelines}</p>
          </Item>
          <Item label="Revisão das respostas">
            {router.reviewAnswers
              ? "Ligada: antes de enviar, cada resposta é conferida contra estas regras."
              : "Desligada: as respostas vão direto para o cliente."}
          </Item>
        </>
      ),
    };
  }
  if (selection.kind === "agent") {
    const agent = config.specialists.find((s) => s.id === selection.id);
    if (!agent) return null;
    return {
      title: agent.name,
      description:
        agent.state === "removed"
          ? "Excluído: continua atendendo até você colocar as mudanças no ar."
          : agent.active
            ? "Atendendo."
            : "Desativado: a recepção não chama este assistente.",
      state: agent.state,
      editPath: agentPath(agent.id),
      body: <AgentBody agent={agent} />,
    };
  }
  const reception = {
    state: router.state,
    editPath: routes.agentReception,
  };
  if (selection.kind === "router") {
    return {
      ...reception,
      title: "Recepção",
      description: "Lê cada mensagem, entende o assunto e chama o assistente certo.",
      body: (
        <>
          <Item label="Como decide">
            Pelo que cada assistente atende, pelas perguntas de exemplo e pelo que está nos documentos das bases dele.
          </Item>
          <Item label="Certeza mínima para responder">{Math.round(router.confidenceThreshold * 100)}%</Item>
          <Item label="Assuntos por mensagem">
            {router.maxIntentsPerMessage === 1 ? "1 assistente" : `Até ${router.maxIntentsPerMessage} assistentes`}
          </Item>
        </>
      ),
    };
  }
  if (selection.kind === "fallback") {
    return {
      ...reception,
      title: "Não entendeu o assunto",
      description: "Quando a recepção não consegue entender sobre o que o cliente está falando.",
      body: (
        <>
          <Item label="O que fazer">
            {router.fallback === "ask" ? "Perguntar ao cliente sobre qual assunto é" : "Passar direto para a equipe"}
          </Item>
          <Item label="Se continuar sem entender">
            {router.handoffRules.misunderstandings
              ? `Passar para a equipe depois de ${router.handoffRules.misunderstandings} tentativas`
              : "Continuar perguntando"}
          </Item>
        </>
      ),
    };
  }
  const rules = [
    router.handoffRules.customerAsks && "O cliente pedir para falar com uma pessoa",
    router.handoffRules.noAnswer && "Nenhum assistente encontrar a resposta",
    router.handoffRules.toolFailure && "Der um erro ou a resposta demorar demais",
    router.reviewAnswers && "A revisão achar que a resposta fere as regras de conduta",
  ].filter(Boolean) as string[];
  const own = router.handoffRules.alwaysHuman;
  return {
    ...reception,
    title: "Precisa de uma pessoa",
    description: "A conversa vai para a fila da equipe, em Conversas.",
    body: (
      <>
        <Item label="Passa automaticamente quando">
          {rules.length ? (
            <ul className="list-disc pl-5">
              {rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            "Só quando alguém da equipe assume pelo botão na conversa."
          )}
        </Item>
        <Item label="Passa direto, antes de qualquer assistente">
          {own.length ? (
            <ul className="list-disc pl-5">
              {own.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            "Nenhuma situação da empresa cadastrada."
          )}
        </Item>
      </>
    ),
  };
}

function AgentBody({ agent }: { agent: AgentsConfig["specialists"][number] }) {
  const bases = useBases();
  const names = new Map((bases.data ?? []).map((b) => [b.id, b.name]));
  return (
    <>
      <Item label="Sobre o que ele atende">{agent.intent}</Item>
      <Item label="O que ele pode consultar">
        {agent.baseIds.length ? (
          <span className="flex flex-wrap gap-1.5">
            {agent.baseIds.map((id) => (
              <Badge key={id} variant="neutral">
                {names.get(id) ?? "Base removida"}
              </Badge>
            ))}
          </span>
        ) : (
          <span className="text-warning">Nenhuma base: ele vai passar as perguntas para a equipe.</span>
        )}
      </Item>
      <Item label="Perguntas de exemplo">
        {agent.examples.length ? (
          <ul className="list-disc pl-5">
            {agent.examples.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        ) : (
          "Nenhuma (são opcionais)."
        )}
      </Item>
      <Item label="Como ele age com o cliente">
        <p className="whitespace-pre-line">{agent.instructions}</p>
      </Item>
      <Item label="Passar para a equipe">
        {agent.canHandoff ? "Pode, quando não souber responder." : "Não passa: sempre responde o que conseguir."}
      </Item>
    </>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="leading-relaxed">{children}</dd>
    </div>
  );
}
