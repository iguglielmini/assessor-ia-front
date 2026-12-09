"use client";

import { Input } from "@/components/ui/input";

/**
 * Data e hora sempre em pt-BR ("dd/mm/aaaa hh:mm"), sem depender do idioma do navegador.
 * O valor guardado é o mesmo de um datetime-local ("2026-12-10T10:00"); enquanto a pessoa
 * digita, guarda o texto parcial, que a validação recusa com uma mensagem clara.
 */
const CANONICAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function isCompleteDateTime(value: string) {
  return value === "" || CANONICAL.test(value);
}

function display(value: string) {
  const m = CANONICAL.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : value;
}

function mask(digits: string) {
  const d = digits.slice(0, 12);
  let out = d.slice(0, 2);
  if (d.length > 2) out += "/" + d.slice(2, 4);
  if (d.length > 4) out += "/" + d.slice(4, 8);
  if (d.length > 8) out += " " + d.slice(8, 10);
  if (d.length > 10) out += ":" + d.slice(10, 12);
  return out;
}

function parse(text: string, finished = false): string {
  const digits = text.replace(/\D/g, "");
  if (!digits) return "";
  // Ao sair do campo, só a data vale como meia-noite; enquanto digita, fica parcial para caber a hora.
  const full = finished && digits.length === 8 ? digits + "0000" : digits;
  if (full.length !== 12) return mask(digits);
  const [dd, mo, yyyy, hh, mi] = [
    full.slice(0, 2),
    full.slice(2, 4),
    full.slice(4, 8),
    full.slice(8, 10),
    full.slice(10),
  ];
  const date = new Date(Date.UTC(+yyyy, +mo - 1, +dd, +hh, +mi));
  const valid =
    date.getUTCDate() === +dd && date.getUTCMonth() === +mo - 1 && date.getUTCHours() === +hh && +mi < 60 && +hh < 24;
  return valid ? `${yyyy}-${mo}-${dd}T${hh}:${mi}` : mask(digits);
}

export function DateTimeInput({
  value,
  onChange,
  onBlur,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="dd/mm/aaaa hh:mm"
      maxLength={16}
      value={display(value ?? "")}
      onChange={(e) => onChange(parse(e.target.value))}
      onBlur={(e) => {
        const done = parse(e.target.value, true);
        if (done !== value) onChange(done);
        onBlur?.(e);
      }}
    />
  );
}
