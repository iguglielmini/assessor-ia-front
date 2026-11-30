"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Can } from "@/features/auth/components/can";
import { usePermission } from "@/features/auth/hooks";

import { useKnowledgeUi } from "../store";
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
  return (
    <div className="flex flex-col gap-5">
      <BaseTabs />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          {canManage && <UploadDropzone />}
          <DocumentsTable />
        </div>
        <DocumentDetails />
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
