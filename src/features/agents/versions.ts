import type { AgentsVersion, VersionChanges } from "./types";

const list = new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" });

/** O que uma versão mudou em relação à anterior, em frases curtas para o histórico. */
export function describeChanges(changes: VersionChanges, first: boolean): string[] {
  if (first) return ["Primeira versão colocada no ar."];
  const lines = [
    changes.added.length && `${changes.added.length === 1 ? "Entrou" : "Entraram"} ${list.format(changes.added)}.`,
    changes.changed.length && `${changes.changed.length === 1 ? "Mudou" : "Mudaram"} ${list.format(changes.changed)}.`,
    changes.removed.length && `${changes.removed.length === 1 ? "Saiu" : "Saíram"} ${list.format(changes.removed)}.`,
    changes.routerChanged && "Mudaram as regras de conduta ou a Recepção.",
  ].filter((line): line is string => !!line);
  return lines.length ? lines : ["Nenhuma mudança em relação à anterior."];
}

export type Comparison = "same" | "different" | "absent";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Compara uma versão com a que está no ar, bloco a bloco: a Recepção e cada assistente (pelo id).
 * "absent": o assistente não está na versão no ar.
 */
export function compareWithLive(version: AgentsVersion, live: AgentsVersion) {
  const liveAgents = new Map(live.specialists.map((s) => [s.id, s]));
  const specialists = new Map<string, Comparison>(
    version.specialists.map((s) => {
      const other = liveAgents.get(s.id);
      return [s.id, !other ? "absent" : same(s, other) ? "same" : "different"];
    }),
  );
  const ids = new Set(version.specialists.map((s) => s.id));
  return {
    router: same(version.router, live.router) ? ("same" as const) : ("different" as const),
    specialists,
    /** Assistentes que estão no ar e não existiam nesta versão. */
    onlyLive: live.specialists.filter((s) => !ids.has(s.id)).map((s) => s.name),
  };
}
