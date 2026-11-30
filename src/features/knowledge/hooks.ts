"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { knowledgeApi } from "./api";
import type { KnowledgeDocument, NewBaseInput, TextDocumentInput, ValidityPayload } from "./types";

export const knowledgeKeys = {
  all: ["knowledge"] as const,
  bases: () => [...knowledgeKeys.all, "bases"] as const,
  documentLists: () => [...knowledgeKeys.all, "documents"] as const,
  documents: (baseId: string) => [...knowledgeKeys.documentLists(), baseId] as const,
};

/** Enquanto algum documento processa, a lista se atualiza a cada 2 segundos. Depois, para. */
const POLL_WHILE_PROCESSING_MS = 2_000;

export function useBases() {
  return useQuery({
    queryKey: knowledgeKeys.bases(),
    queryFn: knowledgeApi.bases,
  });
}

export function useDocuments(baseId: string) {
  return useQuery({
    queryKey: knowledgeKeys.documents(baseId),
    queryFn: () => knowledgeApi.documents(baseId),
    refetchInterval: (query) =>
      query.state.data?.some((d) => d.status === "processing") ? POLL_WHILE_PROCESSING_MS : false,
  });
}

/** Toda mudança de documento atualiza as listas e as contagens das bases. */
function useInvalidateKnowledge() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: knowledgeKeys.all });
}

export function useCreateBase() {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (input: NewBaseInput) => knowledgeApi.createBase(input),
    onSuccess: (base) => {
      void invalidate();
      toast.success(`Base “${base.name}” criada.`);
    },
  });
}

export function useUpload() {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: knowledgeApi.upload,
    onSuccess: (doc) => {
      void invalidate();
      toast.success(`“${doc.title}” enviado. O processamento começou.`);
    },
  });
}

export function useCreateText() {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    meta: { inlineError: true },
    mutationFn: (input: TextDocumentInput & ValidityPayload) => knowledgeApi.createText(input),
    onSuccess: (doc) => {
      void invalidate();
      toast.success(`“${doc.title}” salvo. O processamento começou.`);
    },
  });
}

export function useUpdateValidity(id: string) {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    mutationFn: (validity: ValidityPayload) => knowledgeApi.updateValidity(id, validity),
    onSuccess: () => {
      void invalidate();
      toast.success("Validade salva.");
    },
  });
}

export function useSetActive(id: string) {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    mutationFn: (active: boolean) => knowledgeApi.setActive(id, active),
    onSuccess: (doc: KnowledgeDocument) => {
      void invalidate();
      toast.success(doc.status === "inactive" ? "Documento desativado." : "Documento reativado.");
    },
  });
}

export function useReprocess(id: string) {
  const invalidate = useInvalidateKnowledge();
  return useMutation({
    mutationFn: () => knowledgeApi.reprocess(id),
    onSuccess: () => {
      void invalidate();
      toast.success("Processamento reiniciado.");
    },
  });
}
