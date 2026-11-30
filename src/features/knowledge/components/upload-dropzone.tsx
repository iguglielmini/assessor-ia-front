"use client";

import { FileUp, NotebookPen } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { useKnowledgeUi } from "../store";

/**
 * Área para soltar o arquivo. Arrastar é só um atalho de mouse:
 * o botão faz o mesmo e é o caminho para teclado e leitor de tela.
 */
export function UploadDropzone() {
  const openAdd = useKnowledgeUi((s) => s.openAdd);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) openAdd("file", file);
      }}
      className={cn(
        "flex flex-wrap items-center gap-4 rounded-xl border-2 border-dashed bg-card px-5 py-4 transition-colors",
        dragging ? "border-primary bg-accent" : "border-input",
      )}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <FileUp aria-hidden="true" className="size-5" />
      </span>
      <span className="flex min-w-[220px] flex-1 flex-col gap-0.5">
        <span className="text-sm font-semibold">
          {dragging ? "Solte para enviar" : "Arraste um PDF, uma imagem ou um TXT"}
        </span>
        <span className="text-sm text-muted-foreground">
          Até 20 MB. O texto de imagens e PDFs escaneados é lido automaticamente.
        </span>
      </span>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline-primary" onClick={() => openAdd("file")}>
          Escolher arquivo
        </Button>
        <Button variant="ghost" onClick={() => openAdd("text")}>
          <NotebookPen aria-hidden="true" />
          Escrever
        </Button>
      </div>
    </div>
  );
}
