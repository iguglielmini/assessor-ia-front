"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Can } from "@/features/auth/components/can";
import { usePermission } from "@/features/auth/hooks";
import { useMediaQuery } from "@/lib/use-media-query";

import { COMPACT_QUERY, useKnowledgeUi } from "../store";
import { AddKnowledgeDialog } from "./add-knowledge-dialog";
import { BaseTabs } from "./base-tabs";
import { DocumentDetails } from "./document-details";
import { DocumentsTable } from "./documents-table";
import { NewBaseDialog } from "./new-base-dialog";
import { UploadDropzone } from "./upload-dropzone";

/** Botão do cabeçalho da página. Só para quem pode alterar o conhecimento. */
export function KnowledgeActions() {
  const openAdd = useKnowledgeUi((s) => s.openAdd);
  return (
    <Can permission="knowledge:manage">
      <Button onClick={() => openAdd("file")}>
        <Plus aria-hidden="true" />
        Adicionar conhecimento
      </Button>
    </Can>
  );
}

/** O funcionário só consulta: vê bases, documentos e detalhes, sem enviar nem alterar. */
export function KnowledgeView() {
  const canManage = usePermission("knowledge:manage");
  // Abaixo de xl a lista ocupa a largura toda e o detalhe abre por cima, em vez de ficar lá embaixo.
  const compact = useMediaQuery(COMPACT_QUERY);
  return (
    <div className="flex flex-col gap-5">
      <BaseTabs />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* Arrastar arquivo não existe no celular: lá basta o botão "Adicionar conhecimento" do topo. */}
          {canManage && (
            <div className="max-md:hidden">
              <UploadDropzone />
            </div>
          )}
          <DocumentsTable />
        </div>
        {compact ? <DetailsSheet /> : <DocumentDetails />}
      </div>
      {canManage && (
        <>
          <AddKnowledgeDialog />
          <NewBaseDialog />
        </>
      )}
    </div>
  );
}

/** Detalhe do documento numa gaveta que sobe de baixo, no celular e em telas médias. */
function DetailsSheet() {
  const selectedId = useKnowledgeUi((s) => s.selectedDocId);
  const selectDoc = useKnowledgeUi((s) => s.selectDoc);
  return (
    <Dialog open={!!selectedId} onOpenChange={(open) => !open && selectDoc(null)}>
      {/* Sem foco automático no primeiro campo: no celular, isso abriria o teclado sobre o detalhe. */}
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="top-auto bottom-0 left-0 max-h-[88dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-b-none p-0 sm:left-1/2 sm:max-w-xl sm:-translate-x-1/2"
      >
        <DialogTitle className="sr-only">Detalhes do documento</DialogTitle>
        <div className="overflow-y-auto [&>*]:rounded-none [&>*]:border-0">
          <DocumentDetails />
        </div>
      </DialogContent>
    </Dialog>
  );
}
