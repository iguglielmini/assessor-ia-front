import { Lock } from "lucide-react";

import { RichText } from "@/components/ui/rich-text";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { MediaKind, Message } from "../types";

const MEDIA_LABEL: Record<MediaKind, string> = {
  image: "Imagem restrita",
  video: "Arquivo restrito",
  document: "Arquivo restrito",
};

/** Explicação ao passar o mouse (e para leitores de tela). */
export const MEDIA_HELP =
  "Por segurança, fotos e arquivos enviados pelo cliente não são abertos nem guardados: podem ser documentos pessoais. O cliente recebeu um aviso para escrever ou mandar áudio.";

export function MessageBubble({ message }: { message: Message }) {
  if (message.author === "system") {
    return (
      <p className="self-center rounded-full bg-secondary px-3 py-1.5 text-center text-xs text-secondary-foreground">
        {message.text} · {formatTime(message.createdAt)}
      </p>
    );
  }

  const fromCustomer = message.author === "customer";
  const caption =
    message.author === "bot"
      ? `Bot${message.agentLabel ? ` · ${message.agentLabel}` : ""}`
      : message.author === "agent"
        ? (message.authorName ?? "Equipe")
        : null;

  return (
    <div className={cn("flex max-w-[80%] flex-col gap-1", fromCustomer ? "self-start" : "items-end self-end")}>
      {message.media ? (
        // Sem miniatura, link nem nome de arquivo: o arquivo nunca foi baixado.
        <p
          title={MEDIA_HELP}
          className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-dashed bg-muted px-3.5 py-2.5 text-sm text-muted-foreground"
        >
          <Lock aria-hidden className="size-4 shrink-0" />
          <span>{MEDIA_LABEL[message.media.kind]}</span>
          <span className="sr-only">. {MEDIA_HELP}</span>
        </p>
      ) : message.author === "bot" ? (
        // O bot escreve com parágrafos, listas e negrito.
        <RichText
          text={message.text}
          className="rounded-2xl rounded-br-sm bg-teal-50 px-3.5 py-2.5 text-sm leading-relaxed text-teal-950"
        />
      ) : (
        <p
          className={cn(
            "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap",
            fromCustomer && "rounded-bl-sm border bg-card",
            message.author === "agent" && "rounded-br-sm bg-primary text-primary-foreground",
          )}
        >
          {message.text}
        </p>
      )}
      <span className="text-xs text-muted-foreground">
        {caption ? `${caption} · ` : ""}
        {formatTime(message.createdAt)}
      </span>
    </div>
  );
}
