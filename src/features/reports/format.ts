const int = new Intl.NumberFormat("pt-BR");
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

export const formatInt = (n: number) => int.format(n);
export const formatCompact = (n: number) => compact.format(n);
export const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;

export function formatDuration(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)} s`;
  const min = Math.floor(seconds / 60);
  const sec = Math.round(seconds % 60);
  return sec ? `${min} min ${sec} s` : `${min} min`;
}

export function formatMs(ms: number) {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1).replace(".", ",")} s`;
}

/** Variação em relação ao período anterior. null quando não há base para comparar. */
export function delta(value: number, previous: number) {
  if (!previous) return null;
  return (value - previous) / previous;
}
