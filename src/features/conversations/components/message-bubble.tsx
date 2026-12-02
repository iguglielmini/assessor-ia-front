import { RichText } from "@/components/ui/rich-text";
import { formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { Message } from "../types";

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
      {message.author === "bot" ? (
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
