"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, Eye, EyeOff, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/api/errors";
import { formatRelative } from "@/lib/format";

import { useSaveTwilio, useSendTest, useVerifyWhatsapp } from "../hooks";
import {
  twilioCredentialsSchema,
  type TwilioCredentials,
  type TwilioCredentialsInput,
  type WhatsappChannel,
} from "../types";
import { ChannelCard, ChannelFacts } from "./channel-card";
import { CopyField } from "./copy-field";
import { DisconnectDialog } from "./disconnect-dialog";
import { Step, Steps } from "./steps";

const status = {
  connected: { label: "Conectado", variant: "success" },
  setup: { label: "Falta verificar", variant: "warning" },
  disconnected: { label: "Não conectado", variant: "neutral" },
  error: { label: "Precisa de atenção", variant: "danger" },
} as const;

/** Link que abre o WhatsApp com a mensagem "join ..." pronta para o número do Sandbox. */
function joinLink(number: string, code: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(`join ${code}`)}`;
}

export function WhatsappCard({ channel }: { channel: WhatsappChannel }) {
  // Permite corrigir as credenciais no meio do passo a passo.
  const [editing, setEditing] = useState(false);

  return (
    <ChannelCard
      id="whatsapp"
      icon={<MessageCircle />}
      iconClassName="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
      title="WhatsApp"
      subtitle="Pelo Sandbox do Twilio, para testes"
      status={status[channel.status]}
      attention={channel.status === "setup" || channel.status === "error"}
    >
      {channel.status === "connected" ? (
        <WhatsappConnected channel={channel} />
      ) : (
        <WhatsappSetup channel={channel} editing={editing} setEditing={setEditing} />
      )}
    </ChannelCard>
  );
}

function WhatsappConnected({ channel }: { channel: WhatsappChannel }) {
  const test = useSendTest();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <ChannelFacts
        items={[
          { label: "Número do Sandbox", value: channel.sandboxNumber },
          {
            label: "Celulares conectados",
            value: channel.joinedNumbers.join(", ") || "Nenhum",
          },
          {
            label: "Conta Twilio",
            value: <span className="font-mono">{channel.accountSidMasked}</span>,
          },
          {
            label: "Última mensagem",
            value: channel.lastEventAt ? formatRelative(channel.lastEventAt) : "Nenhuma ainda",
          },
        ]}
      />
      <p className="text-xs leading-relaxed text-muted-foreground">
        No Sandbox, só quem enviou o <code className="font-mono">join {channel.joinCode}</code> conversa com o bot, e
        quem passar 3 dias sem mandar mensagem precisa enviar de novo. Número próprio de WhatsApp entra numa próxima
        etapa.
      </p>
      <div className="mt-auto flex flex-wrap gap-2.5">
        <Button
          variant="outline-primary"
          className="flex-1"
          disabled={test.isPending}
          onClick={() => test.mutate("whatsapp")}
        >
          {test.isPending ? "Enviando…" : "Enviar teste"}
        </Button>
        <Button variant="outline" className="flex-1" onClick={() => setConfirm(true)}>
          Desconectar
        </Button>
      </div>
      <DisconnectDialog channel="whatsapp" name="WhatsApp" open={confirm} onOpenChange={setConfirm} />
    </>
  );
}

/**
 * Passo a passo do Sandbox. Os passos 2 e 3 acontecem fora do AssessorIA (no Twilio e no celular),
 * então uma única verificação confirma os dois: se o "join" chegou ao webhook com assinatura
 * válida, a URL está certa e o celular entrou.
 */
function WhatsappSetup({
  channel,
  editing,
  setEditing,
}: {
  channel: WhatsappChannel;
  editing: boolean;
  setEditing: (editing: boolean) => void;
}) {
  const verify = useVerifyWhatsapp();
  const hasCredentials = channel.status !== "disconnected" && !editing;
  const code = channel.joinCode ?? "";

  return (
    <>
      {channel.status === "error" && channel.errorMessage && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {channel.errorMessage}
        </p>
      )}

      <Steps label="Como conectar o WhatsApp pelo Sandbox do Twilio">
        <Step
          number={1}
          state={hasCredentials ? "done" : "current"}
          title="Informe os dados do Twilio"
          summary={
            <span className="flex flex-wrap items-center gap-x-2">
              Conta <span className="font-mono">{channel.accountSidMasked}</span> validada
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="min-h-8 cursor-pointer rounded font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                Trocar
              </button>
            </span>
          }
        >
          <CredentialsForm
            defaultJoinCode={code}
            onCancel={channel.status !== "disconnected" ? () => setEditing(false) : undefined}
            onSaved={() => {
              setEditing(false);
              verify.reset();
            }}
          />
        </Step>

        <Step
          number={2}
          state={hasCredentials ? "current" : "todo"}
          title="Cole este endereço no Twilio"
          summary="Um endereço para o Twilio entregar as mensagens."
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            No Twilio, abra Messaging, Try it out, Send a WhatsApp message e a aba Sandbox settings. Cole em{" "}
            <span className="font-medium text-foreground">When a message comes in</span>, deixe o método POST e salve.
          </p>
          <CopyField value={channel.webhookUrl} label="Endereço do webhook para o Twilio" />
        </Step>

        <Step
          number={3}
          state={hasCredentials ? "current" : "todo"}
          title="Entre no Sandbox pelo celular"
          summary="Mande uma mensagem do seu WhatsApp para o número de teste."
        >
          <p className="text-sm leading-relaxed text-muted-foreground">
            Do seu WhatsApp, envie{" "}
            <code className="rounded bg-secondary px-1 font-mono text-xs text-foreground">join {code}</code> para{" "}
            <span className="whitespace-nowrap font-medium text-foreground">{channel.sandboxNumber}</span>.
          </p>
          <Button asChild variant="outline" size="sm" className="self-start">
            <a href={joinLink(channel.sandboxNumber, code)} target="_blank" rel="noopener noreferrer">
              Abrir no WhatsApp
              <ExternalLink aria-hidden="true" />
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </Button>
        </Step>
      </Steps>

      {hasCredentials && (
        <div className="mt-auto flex flex-col gap-2">
          <Button disabled={verify.isPending} onClick={() => verify.mutate()}>
            {verify.isPending ? "Verificando…" : "Verificar conexão"}
          </Button>
          {verify.isError && (
            <p role="alert" className="rounded-lg bg-warning-soft px-3 py-2.5 text-sm text-warning">
              {errorMessage(verify.error)}
            </p>
          )}
        </div>
      )}
    </>
  );
}

function CredentialsForm({
  defaultJoinCode,
  onCancel,
  onSaved,
}: {
  defaultJoinCode: string;
  onCancel?: () => void;
  onSaved: () => void;
}) {
  const save = useSaveTwilio();
  const [showToken, setShowToken] = useState(false);
  const form = useForm<TwilioCredentialsInput, unknown, TwilioCredentials>({
    resolver: zodResolver(twilioCredentialsSchema),
    defaultValues: { accountSid: "", authToken: "", joinCode: defaultJoinCode },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => save.mutate(values, { onSuccess: onSaved }));

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-muted-foreground">
        Ficam no painel do Twilio, em Account Info e na página Send a WhatsApp message.
      </p>
      <Field id="twilio-sid" label="Account SID" error={errors.accountSid?.message}>
        <Input
          id="twilio-sid"
          autoComplete="off"
          spellCheck={false}
          placeholder="AC…"
          aria-invalid={!!errors.accountSid}
          className="font-mono text-xs"
          {...form.register("accountSid")}
        />
      </Field>
      <Field id="twilio-token" label="Auth Token" error={errors.authToken?.message}>
        <div className="relative">
          <Input
            id="twilio-token"
            type={showToken ? "text" : "password"}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!errors.authToken}
            className="pr-11 font-mono text-xs"
            {...form.register("authToken")}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1 right-1"
            aria-label={showToken ? "Esconder o Auth Token" : "Mostrar o Auth Token"}
            aria-pressed={showToken}
            onClick={() => setShowToken((v) => !v)}
          >
            {showToken ? <EyeOff /> : <Eye />}
          </Button>
        </div>
      </Field>
      <Field
        id="twilio-join"
        label="Código do Sandbox"
        hint="As palavras que aparecem depois de join no Twilio."
        error={errors.joinCode?.message}
      >
        <Input
          id="twilio-join"
          autoComplete="off"
          spellCheck={false}
          placeholder="mesa-azul"
          aria-invalid={!!errors.joinCode}
          {...form.register("joinCode")}
        />
      </Field>
      {save.isError && (
        <p role="alert" className="text-xs text-danger">
          {errorMessage(save.error)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Validando…" : "Validar e continuar"}
        </Button>
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
