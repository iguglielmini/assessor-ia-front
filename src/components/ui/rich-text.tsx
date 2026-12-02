import { Fragment } from "react";

import { cn } from "@/lib/utils";

/**
 * Texto das respostas dos agentes, com a formatação que eles usam: parágrafos separados por linha
 * em branco, listas ("- ", "* " ou "1. ") e **negrito**. Monta elementos React, nunca HTML, então
 * o que vier no texto não vira marcação nem script.
 */
export type RichBlock =
  { kind: "p"; lines: string[] } | { kind: "ul"; items: string[] } | { kind: "ol"; items: string[]; start: number };

const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBERED = /^\s*(\d{1,3})[.)]\s+(.*)$/;

export function parseRichText(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  let current: RichBlock | null = null;
  const close = () => {
    if (current) blocks.push(current);
    current = null;
  };

  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      close();
      continue;
    }
    const bullet = line.match(BULLET);
    const numbered = bullet ? null : line.match(NUMBERED);
    if (bullet) {
      if (current?.kind !== "ul") {
        close();
        current = { kind: "ul", items: [] };
      }
      current.items.push(bullet[1]);
    } else if (numbered) {
      if (current?.kind !== "ol") {
        close();
        current = { kind: "ol", items: [], start: Number(numbered[1]) };
      }
      current.items.push(numbered[2]);
    } else if (current && current.kind !== "p" && /^\s+/.test(raw)) {
      // Linha recuada logo depois de um item: continuação do item.
      current.items[current.items.length - 1] += ` ${line.trim()}`;
    } else {
      if (current?.kind !== "p") {
        close();
        current = { kind: "p", lines: [] };
      }
      current.lines.push(line.trim());
    }
  }
  close();
  return blocks;
}

/** **negrito** dentro da linha. Asterisco solto fica como está. */
function Inline({ text }: { text: string }) {
  const pieces = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {pieces.map((piece, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold">
            {piece}
          </strong>
        ) : (
          <Fragment key={i}>{piece}</Fragment>
        ),
      )}
    </>
  );
}

export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = parseRichText(text);
  return (
    <div className={cn("flex flex-col gap-2.5 break-words", className)}>
      {blocks.map((block, i) => {
        if (block.kind === "p") {
          return (
            <p key={i}>
              {block.lines.map((line, j) => (
                <Fragment key={j}>
                  {j > 0 && <br />}
                  <Inline text={line} />
                </Fragment>
              ))}
            </p>
          );
        }
        const items = block.items.map((item, j) => (
          <li key={j} className="pl-1">
            <Inline text={item} />
          </li>
        ));
        return block.kind === "ul" ? (
          <ul key={i} className="flex list-disc flex-col gap-1 pl-5">
            {items}
          </ul>
        ) : (
          <ol key={i} start={block.start} className="flex list-decimal flex-col gap-1 pl-5">
            {items}
          </ol>
        );
      })}
    </div>
  );
}
