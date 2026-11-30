"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileImage, FileText, FileUp, NotebookPen } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/api/errors";
import { zonedInputToIso } from "@/lib/datetime";
import { cn } from "@/lib/utils";

import { useCreateText, useUpload } from "../hooks";
import { useKnowledgeUi, type AddMode } from "../store";
import {
  ACCEPT_ATTRIBUTE,
  fileTypeOf,
  textDocumentInputSchema,
  validateFile,
  validityInputSchema,
  type ValidityInput,
} from "../types";
import { BaseField } from "./base-field";
import { formatBytes } from "./format";
import { useCompanyTimeZone } from "./use-company-timezone";
import { timeZoneLabel, ValidityFields } from "./validity-fields";

const modes: {
  value: AddMode;
  label: string;
  icon: typeof FileUp;
  hint: string;
}[] = [
  {
    value: "file",
    label: "Enviar arquivo",
    icon: FileUp,
    hint: "PDF, imagem (JPG, PNG, WebP) ou TXT, até 20 MB.",
  },
  {
    value: "text",
    label: "Escrever",
    icon: NotebookPen,
    hint: "Para regras e respostas que não estão em nenhum arquivo.",
  },
];

/** Um só lugar para adicionar conhecimento: enviar arquivo ou escrever. */
export function AddKnowledgeDialog() {
  const open = useKnowledgeUi((s) => s.dialog === "add");
  const mode = useKnowledgeUi((s) => s.addMode);
  const setMode = useKnowledgeUi((s) => s.setAddMode);
  const close = useKnowledgeUi((s) => s.closeDialog);
  const current = modes.find((m) => m.value === mode)!;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && close()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Adicionar conhecimento</DialogTitle>
          <DialogDescription>{current.hint}</DialogDescription>
        </DialogHeader>

        <div role="group" aria-label="Como adicionar" className="grid grid-cols-2 gap-2 rounded-lg bg-secondary p-1">
          {modes.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.value}
                type="button"
                aria-pressed={mode === m.value}
                onClick={() => setMode(m.value)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
                  mode === m.value ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Cada formulário só monta quando aparece: trocar de aba ou reabrir começa do zero. */}
        {mode === "file" ? <FileForm /> : <TextForm />}
      </DialogContent>
    </Dialog>
  );
}

function useDefaultBase() {
  const current = useKnowledgeUi((s) => s.baseId);
  return current === "all" ? "" : current;
}

function FileForm() {
  const pendingFile = useKnowledgeUi((s) => s.pendingFile);
  const close = useKnowledgeUi((s) => s.closeDialog);
  const selectDoc = useKnowledgeUi((s) => s.selectDoc);
  const timeZone = useCompanyTimeZone();
  const upload = useUpload();
  const inputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(pendingFile);
  const [fileError, setFileError] = useState<string | null>(pendingFile ? validateFile(pendingFile) : null);
  const [baseId, setBaseId] = useState(useDefaultBase());
  const [baseError, setBaseError] = useState<string | undefined>();

  const form = useForm<ValidityInput>({
    resolver: zodResolver(validityInputSchema),
    defaultValues: { validFrom: "", validUntil: "" },
  });

  function pick(next: File | null) {
    setFile(next);
    setFileError(next ? validateFile(next) : null);
  }

  const onSubmit = form.handleSubmit((validity) => {
    if (!file) return setFileError("Escolha um arquivo.");
    if (fileError) return;
    if (!baseId) return setBaseError("Escolha em qual base o arquivo entra.");
    upload.mutate(
      {
        file,
        baseId,
        validFrom: zonedInputToIso(validity.validFrom, timeZone),
        validUntil: zonedInputToIso(validity.validUntil, timeZone),
      },
      {
        onSuccess: (doc) => {
          selectDoc(doc.id);
          close();
        },
      },
    );
  });

  const isImage = file ? fileTypeOf(file.name) === "image" : false;
  const FileIcon = isImage ? FileImage : FileText;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor={inputId}>Arquivo</Label>
        <input
          ref={fileInput}
          id={inputId}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
        {file ? (
          <div className="flex items-center gap-3 rounded-lg border bg-secondary/50 px-3 py-2.5">
            <FileIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-semibold">{file.name}</span>
              <span className="text-xs text-muted-foreground">{formatBytes(file.size)}</span>
            </span>
            <Button type="button" variant="ghost" size="sm" onClick={() => fileInput.current?.click()}>
              Trocar
            </Button>
          </div>
        ) : (
          <Button type="button" variant="outline" onClick={() => fileInput.current?.click()} className="justify-start">
            <FileUp aria-hidden="true" />
            Escolher arquivo
          </Button>
        )}
        {fileError && (
          <p role="alert" className="text-xs text-danger">
            {fileError}
          </p>
        )}
        {isImage && !fileError && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            O texto da imagem é lido automaticamente. Funciona melhor com foto nítida, de frente e sem reflexo.
          </p>
        )}
      </div>

      <BaseField
        id="add-file-base"
        value={baseId}
        error={baseError}
        onChange={(v) => {
          setBaseId(v);
          setBaseError(undefined);
        }}
      />

      <ValidityFields
        register={form.register}
        errors={form.formState.errors}
        timeZoneLabel={timeZoneLabel(timeZone)}
        idPrefix="add-file"
      />

      {upload.error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(upload.error)}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" disabled={upload.isPending}>
          {upload.isPending ? "Enviando…" : "Enviar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

const textSchema = textDocumentInputSchema.and(validityInputSchema);
type TextValues = z.infer<typeof textSchema>;

function TextForm() {
  const close = useKnowledgeUi((s) => s.closeDialog);
  const selectDoc = useKnowledgeUi((s) => s.selectDoc);
  const timeZone = useCompanyTimeZone();
  const create = useCreateText();

  const form = useForm<TextValues>({
    resolver: zodResolver(textSchema),
    defaultValues: {
      baseId: useDefaultBase(),
      title: "",
      content: "",
      validFrom: "",
      validUntil: "",
    },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    create.mutate(
      {
        baseId: values.baseId,
        title: values.title,
        content: values.content,
        validFrom: zonedInputToIso(values.validFrom, timeZone),
        validUntil: zonedInputToIso(values.validUntil, timeZone),
      },
      {
        onSuccess: (doc) => {
          selectDoc(doc.id);
          close();
        },
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="add-text-title">Título</Label>
        <Input
          id="add-text-title"
          aria-invalid={!!errors.title}
          placeholder="Ex.: Parcelamento"
          {...form.register("title")}
        />
        {errors.title && <p className="text-xs text-danger">{errors.title.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="add-text-content">Conteúdo</Label>
        <Textarea
          id="add-text-content"
          rows={7}
          aria-invalid={!!errors.content}
          placeholder="Escreva como explicaria a um colega novo. Ex.: Parcelamos em até 6x sem juros no cartão para compras acima de R$ 300. Abaixo disso, até 3x."
          {...form.register("content")}
        />
        {errors.content && <p className="text-xs text-danger">{errors.content.message}</p>}
      </div>

      <Controller
        control={form.control}
        name="baseId"
        render={({ field }) => (
          <BaseField id="add-text-base" value={field.value} onChange={field.onChange} error={errors.baseId?.message} />
        )}
      />

      <ValidityFields
        register={form.register}
        errors={form.formState.errors}
        timeZoneLabel={timeZoneLabel(timeZone)}
        idPrefix="add-text"
      />

      {create.error && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(create.error)}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={close}>
          Cancelar
        </Button>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Salvando…" : "Salvar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
