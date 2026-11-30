"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

/**
 * Dados de acesso para o administrador passar adiante. A senha provisória só aparece aqui,
 * uma vez: depois a pessoa troca no primeiro acesso.
 */
export function CredentialsBox({ email, password }: { email: string; password: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const loginUrl = typeof window === "undefined" ? "" : `${window.location.origin}/login`;
  const text = `Seu acesso ao AssessorIA\nEndereço: ${loginUrl}\nE-mail: ${email}\nSenha provisória: ${password}\nNo primeiro acesso você vai criar a sua própria senha.`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sem permissão de área de transferência: os dados continuam na tela para copiar à mão.
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-secondary/40 p-4">
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
        <dt className="text-muted-foreground">E-mail</dt>
        <dd className="break-all">{email}</dd>
        <dt className="text-muted-foreground">Senha provisória</dt>
        <dd className="font-mono text-base font-semibold tracking-wide">{password}</dd>
      </dl>
      <Button type="button" variant="outline" onClick={copy} className="self-start">
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-live="polite">{copied ? "Copiado" : "Copiar mensagem com os dados"}</span>
      </Button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Mande para a pessoa por um canal seu, como WhatsApp. Esta senha não aparece de novo. Se ela perder, redefina a
        senha pela lista.
      </p>
    </div>
  );
}
