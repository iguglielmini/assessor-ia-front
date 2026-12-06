"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/features/auth/hooks";
import { errorMessage } from "@/lib/api/errors";

import { useChatSettings, useRenameCompany, useSaveChatSettings } from "../hooks";
import {
  assistantFormSchema,
  companyFormSchema,
  noticePreview,
  type AssistantForm,
  type ChatSettings,
  type CompanyForm,
} from "../types";

export function SettingsView() {
  const session = useSession();
  const chat = useChatSettings();

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      {session.data ? <CompanySection name={session.data.company.name} /> : <Skeleton className="h-40 rounded-xl" />}
      {chat.isPending ? (
        <Skeleton className="h-72 rounded-xl" aria-busy="true" />
      ) : chat.isError || !chat.data ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 text-sm">
          Não foi possível carregar os dados do assessor.
          <Button variant="outline" size="sm" onClick={() => chat.refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : (
        <div className="animate-reveal">
          <AssistantSection settings={chat.data} />
        </div>
      )}
    </div>
  );
}

function CompanySection({ name }: { name: string }) {
  const rename = useRenameCompany();
  const defaults: CompanyForm = { name };
  const form = useForm<CompanyForm>({ resolver: zodResolver(companyFormSchema), defaultValues: defaults });
  const { errors, isDirty } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    rename.mutate(values.name.trim(), { onSuccess: (company) => form.reset({ name: company.name }) });
  });

  return (
    <section aria-labelledby="company-title" className="flex flex-col gap-3">
      <div>
        <h2 id="company-title" className="text-base font-semibold">
          Empresa
        </h2>
        <p className="text-sm text-muted-foreground">O nome que aparece no painel para toda a equipe.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div className="flex max-w-md flex-col gap-2">
          <Label htmlFor="company-name">Nome da empresa</Label>
          <Input
            id="company-name"
            autoComplete="organization"
            aria-invalid={!!errors.name}
            {...form.register("name")}
          />
          {errors.name && <p className="text-xs text-danger">{errors.name.message}</p>}
        </div>
        {rename.isError && (
          <p role="alert" className="text-sm text-danger">
            {errorMessage(rename.error)}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t pt-4">
          <Button type="button" variant="ghost" disabled={!isDirty} onClick={() => form.reset(defaults)}>
            Descartar
          </Button>
          <Button type="submit" disabled={!isDirty} loading={rename.isPending}>
            {rename.isPending ? "Salvando…" : "Salvar nome"}
          </Button>
        </div>
      </form>
    </section>
  );
}

function AssistantSection({ settings }: { settings: ChatSettings }) {
  const save = useSaveChatSettings();
  const defaults: AssistantForm = {
    assistantName: settings.assistantName,
    privacyPolicyUrl: settings.privacyPolicyUrl ?? "",
  };
  const form = useForm<AssistantForm>({ resolver: zodResolver(assistantFormSchema), defaultValues: defaults });
  const { errors, isDirty } = form.formState;
  const [assistantName, privacyPolicyUrl] = useWatch({
    control: form.control,
    name: ["assistantName", "privacyPolicyUrl"],
  });
  const preview = isDirty ? noticePreview(assistantName, privacyPolicyUrl) : settings.privacyNotice;

  const onSubmit = form.handleSubmit((values) => {
    const url = values.privacyPolicyUrl.trim();
    save.mutate(
      { assistantName: values.assistantName.trim(), privacyPolicyUrl: url || null },
      {
        onSuccess: (saved) =>
          form.reset({ assistantName: saved.assistantName, privacyPolicyUrl: saved.privacyPolicyUrl ?? "" }),
      },
    );
  });

  return (
    <section aria-labelledby="assistant-title" className="flex flex-col gap-3">
      <div>
        <h2 id="assistant-title" className="text-base font-semibold">
          Assessor
        </h2>
        <p className="text-sm text-muted-foreground">
          Como o atendimento se apresenta ao cliente. O nome e o link entram no aviso de privacidade da primeira
          mensagem.
        </p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-xl border bg-card p-5">
        <div className="flex max-w-md flex-col gap-2">
          <Label htmlFor="assistant-name">Nome do assessor</Label>
          <Input id="assistant-name" aria-invalid={!!errors.assistantName} {...form.register("assistantName")} />
          {errors.assistantName && <p className="text-xs text-danger">{errors.assistantName.message}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="privacy-url">Link da política de privacidade</Label>
          <Input
            id="privacy-url"
            type="url"
            inputMode="url"
            placeholder="https://www.suaempresa.com.br/privacidade"
            aria-invalid={!!errors.privacyPolicyUrl}
            aria-describedby="privacy-url-help"
            {...form.register("privacyPolicyUrl")}
          />
          <p id="privacy-url-help" className="text-xs text-muted-foreground">
            Opcional. Sem o link, o aviso não mostra o &quot;Saiba mais&quot;.
          </p>
          {errors.privacyPolicyUrl && <p className="text-xs text-danger">{errors.privacyPolicyUrl.message}</p>}
        </div>
        <figure className="flex flex-col gap-1.5">
          <figcaption className="text-sm font-semibold">Aviso que o cliente recebe</figcaption>
          <blockquote aria-live="polite" className="rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed">
            {preview}
          </blockquote>
        </figure>
        {save.isError && (
          <p role="alert" className="text-sm text-danger">
            {errorMessage(save.error)}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t pt-4">
          <Button type="button" variant="ghost" disabled={!isDirty} onClick={() => form.reset(defaults)}>
            Descartar
          </Button>
          <Button type="submit" disabled={!isDirty} loading={save.isPending}>
            {save.isPending ? "Salvando…" : "Salvar assessor"}
          </Button>
        </div>
      </form>
    </section>
  );
}
