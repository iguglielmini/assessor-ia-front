const DEFAULT_TIMEZONE = "America/Sao_Paulo";

/** Hora curta (14:21) no fuso da empresa. O backend sempre envia ISO em UTC. */
export function formatTime(iso: string, timeZone = DEFAULT_TIMEZONE) {
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date(iso));
}

/** "há 5 min", "há 2 h" ou a data, para listas. */
export function formatRelative(iso: string, now = Date.now()) {
  const diffMin = Math.round((now - new Date(iso).getTime()) / 60_000);
  if (diffMin < 1) return "agora";
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `há ${diffH} h`;
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(iso));
}

/** "Esperando há 6 min", "Esperando agora", "Esperando desde 03/12": tempo de espera para quem atende. */
export function waitingText(prefix: string, iso: string, now = Date.now()) {
  const relative = formatRelative(iso, now);
  if (relative === "agora") return `${prefix} agora`;
  return relative.startsWith("há ") ? `${prefix} ${relative}` : `${prefix} desde ${relative}`;
}

export function formatCurrency(value: number, currency = "BRL") {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency }).format(value);
}

/** "11/12/2026 às 14:21", no fuso da empresa. Para registros como o histórico de versões. */
export function formatDateTime(iso: string, timeZone = DEFAULT_TIMEZONE) {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone }).format(
    date,
  );
  return `${day} às ${formatTime(iso, timeZone)}`;
}
