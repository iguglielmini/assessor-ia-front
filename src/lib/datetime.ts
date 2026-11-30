/**
 * Conversão entre o valor de um <input type="datetime-local"> ("2026-11-27T00:00")
 * e um instante ISO em UTC, sempre no fuso da EMPRESA, não no do navegador.
 * Assim "27/11 00:00" significa meia-noite em São Paulo mesmo para quem acessa de outro fuso.
 */

/** Diferença, em minutos, entre o fuso informado e UTC naquele instante. */
function offsetMinutes(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - date.getTime()) / 60_000);
}

/** "2026-11-27T00:00" no fuso da empresa para ISO em UTC. Vazio vira null. */
export function zonedInputToIso(value: string, timeZone: string): string | null {
  if (!value) return null;
  const [datePart, timePart = "00:00"] = value.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
  // Duas passadas resolvem mudanças de horário de verão perto da data.
  let utc = guess.getTime() - offsetMinutes(guess, timeZone) * 60_000;
  utc = guess.getTime() - offsetMinutes(new Date(utc), timeZone) * 60_000;
  return new Date(utc).toISOString();
}

/** ISO em UTC para o valor de um datetime-local no fuso da empresa. */
export function isoToZonedInput(iso: string | null | undefined, timeZone: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  const local = new Date(date.getTime() + offsetMinutes(date, timeZone) * 60_000);
  return local.toISOString().slice(0, 16);
}

/** "27/11/2026 00:00" no fuso da empresa. */
export function formatZoned(iso: string, timeZone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}
