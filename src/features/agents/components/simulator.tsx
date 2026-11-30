"use client";

import { RotateCcw, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

import { outcomeLabels, simulatorSuggestions } from "../constants";
import { useTestMessage } from "../hooks";
import { useAgentsUi, type SimMessage } from "../store";
import { describeTrace } from "../test-path";
import type { TestMessage, TestReply } from "../types";

/**
 * Simulador: conversa como um cliente e explica em uma frase o que aconteceu com cada mensagem.
 * Os números (certeza de cada assistente) ficam em "Ver detalhes". O caminho da última mensagem
 * acende no fluxograma. Mantém o histórico, então dá para passar por vários assuntos.
 */
export function Simulator({
  threshold,
  hasPublished,
}: {
  threshold: number;
  hasPublished: boolean;
}) {
  const version = useAgentsUi((s) => s.simVersion);
  const setVersion = useAgentsUi((s) => s.setSimVersion);
  const messages = useAgentsUi((s) => s.simMessages);
  const add = useAgentsUi((s) => s.addSimMessage);
  const reset = useAgentsUi((s) => s.resetSim);
  const test = useTestMessage();
  const [text, setText] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages.length, test.isPending]);

  function send(value: string) {
    const clean = value.trim();
    if (!clean || test.isPending) return;
    const history = messages.map((m): TestMessage =>
      m.role === "customer"
        ? { role: "customer", text: m.text }
        : {
            role: "assistant",
            text: m.reply.parts.map((p) => p.text).join("\n"),
          },
    );
    add({ role: "customer", text: clean });
    setText("");
    test.mutate(
      { version, history, text: clean },
      { onSuccess: (reply) => add({ role: "assistant", reply }) },
    );
  }

  return (
    <div className="flex h-[min(640px,calc(100dvh-14rem))] min-h-[420px] flex-col overflow-hidden rounded-lg border">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
        <span className="text-xs text-muted-foreground">Testar com</span>
        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Versão testada"
            className="flex rounded-md bg-secondary p-0.5"
          >
            {(["draft", "published"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={version === v}
                disabled={v === "published" && !hasPublished}
                onClick={() => setVersion(v)}
                className={cn(
                  "min-h-9 cursor-pointer rounded px-3 text-xs font-medium focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
                  version === v
                    ? "bg-card font-semibold shadow-sm"
                    : "text-muted-foreground",
                )}
              >
                {v === "draft" ? "As mudanças" : "O que está no ar"}
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Nova conversa"
            onClick={reset}
            disabled={!messages.length}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>

      <div
        ref={logRef}
        role="log"
        aria-label="Conversa de teste"
        aria-live="polite"
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-slate-50/60 p-4"
      >
        {!messages.length && (
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <p>
              Escreva como um cliente. O caminho de cada mensagem acende no
              fluxograma. Teste também uma mensagem com dois assuntos.
            </p>
            <div className="flex flex-wrap gap-2">
              {simulatorSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="min-h-9 cursor-pointer rounded-full border bg-card px-3 text-left text-xs text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <Message key={m.id} message={m} threshold={threshold} />
        ))}

        {test.isPending && (
          <p className="self-start text-xs text-muted-foreground">
            A recepção está lendo…
          </p>
        )}
        {test.error && (
          <p role="alert" className="text-xs text-danger">
            {errorMessage(test.error)}
          </p>
        )}
      </div>

      <form
        className="flex items-end gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <label htmlFor="sim-input" className="sr-only">
          Mensagem de teste
        </label>
        <Textarea
          id="sim-input"
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              send(text);
            }
          }}
          placeholder="Escreva como um cliente"
          className="min-h-11 resize-none"
        />
        <Button
          type="submit"
          size="icon"
          aria-label="Enviar mensagem de teste"
          disabled={!text.trim() || test.isPending}
        >
          <Send />
        </Button>
      </form>
    </div>
  );
}

function Message({
  message,
  threshold,
}: {
  message: SimMessage;
  threshold: number;
}) {
  if (message.role === "customer") {
    return (
      <p className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm text-primary-foreground">
        {message.text}
      </p>
    );
  }
  const { parts, trace } = message.reply;
  return (
    <div className="flex max-w-[92%] flex-col gap-2 self-start">
      {parts.map((part, i) => (
        <div
          key={i}
          className="flex flex-col gap-1.5 rounded-2xl rounded-bl-sm border bg-card px-3.5 py-2.5"
        >
          <span className="text-xs font-semibold text-primary">
            {part.agentName}
          </span>
          <p className="text-sm leading-relaxed">{part.text}</p>
          {part.sources.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Fonte:{" "}
              {part.sources.map((s) => `${s.title} (${s.baseName})`).join(", ")}
            </p>
          )}
        </div>
      ))}
      <Trace trace={trace} threshold={threshold} />
    </div>
  );
}

function Trace({
  trace,
  threshold,
}: {
  trace: TestReply["trace"];
  threshold: number;
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-secondary/70 px-3 py-2 text-xs">
      <p className="flex items-start gap-2 leading-relaxed">
        <Badge
          variant={
            trace.outcome === "handoff"
              ? "warning"
              : trace.outcome === "asked"
                ? "info"
                : "success"
          }
          className="shrink-0"
        >
          {outcomeLabels[trace.outcome]}
        </Badge>
        <span>{describeTrace(trace)}</span>
      </p>

      <details className="group">
        <summary className="inline-flex min-h-8 cursor-pointer list-none items-center rounded font-semibold text-primary focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
          <span className="group-open:hidden">Ver detalhes</span>
          <span className="hidden group-open:inline">Ocultar detalhes</span>
        </summary>

        <div className="mt-2 flex flex-col gap-2">
          {trace.intents.length > 0 ? (
            <>
              <p className="text-muted-foreground">
                Quanto cada assistente combinou com a mensagem
              </p>
              <ul
                className="flex flex-col gap-1.5"
                aria-label="Certeza de cada assistente"
              >
                {trace.intents.map((intent) => (
                  <li
                    key={intent.agentId}
                    className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_2.5rem] items-center gap-2"
                  >
                    <span
                      className={cn(
                        "truncate",
                        intent.selected && "font-semibold",
                      )}
                    >
                      {intent.agentName}
                    </span>
                    <span
                      className="relative h-2 rounded-full bg-card"
                      aria-hidden="true"
                    >
                      <span
                        className={cn(
                          "absolute inset-y-0 left-0 rounded-full",
                          intent.selected ? "bg-primary" : "bg-slate-400",
                        )}
                        style={{ width: `${intent.confidence * 100}%` }}
                      />
                      <span
                        className="absolute -inset-y-0.5 w-0.5 bg-foreground/60"
                        style={{ left: `${threshold * 100}%` }}
                        title="Certeza mínima"
                      />
                    </span>
                    <span className="text-right tabular-nums">
                      {Math.round(intent.confidence * 100)}%
                    </span>
                    <span className="sr-only">
                      {intent.selected ? "respondeu" : "não respondeu"}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground">
                A linha marca a certeza mínima ({Math.round(threshold * 100)}%).
                Quem passou dela respondeu.
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">
              A recepção decidiu antes de consultar os assistentes.
            </p>
          )}
          <p className="text-muted-foreground">
            {trace.steps} etapas ·{" "}
            {(trace.latencyMs / 1000).toFixed(1).replace(".", ",")} s
          </p>
        </div>
      </details>
    </div>
  );
}
