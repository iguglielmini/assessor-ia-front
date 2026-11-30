"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, ExternalLink, Send } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage } from "@/lib/api/errors";
import { formatRelative } from "@/lib/format";

import { useConnectTelegram, useSendTest, useValidateTelegram } from "../hooks";
import { telegramTokenSchema, type TelegramChannel, type TelegramTokenForm } from "../types";
import { ChannelCard, ChannelFacts } from "./channel-card";
import { DisconnectDialog } from "./disconnect-dialog";
import { Step, Steps } from "./steps";

const status = {
  connected: { label: "Conectado", variant: "success" },
  disconnected: { label: "Não conectado", variant: "neutral" },
  error: { label: "Precisa de atenção", variant: "danger" },
} as const;

export function TelegramCard({ channel }: { channel: TelegramChannel }) {
  // Com erro (token trocado no BotFather, por exemplo) a pessoa refaz a conexão pelo mesmo passo a passo.
  const [reconnecting, setReconnecting] = useState(false);
  const showSetup = channel.status === "disconnected" || reconnecting;

  return (
    <ChannelCard
      id="telegram"
      icon={<Send />}
      iconClassName="bg-sky-100 text-sky-700"
      title="Telegram"
      subtitle={channel.botUsername ? `@${channel.botUsername}` : "Um bot atende seus clientes"}
      status={status[channel.status]}
      attention={channel.status === "error"}
    >
      {channel.status === "error" && channel.errorMessage && !reconnecting && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger"
        >
          {channel.errorMessage}
          <Button size="sm" variant="outline" onClick={() => setReconnecting(true)}>
            Conectar com um novo token
          </Button>
        </div>
      )}

      {showSetup ? (
        <TelegramSetup onDone={() => setReconnecting(false)} />
      ) : (
        channel.status === "connected" && <TelegramConnected channel={channel} />
      )}
    </ChannelCard>
  );
}

function TelegramConnected({ channel }: { channel: TelegramChannel }) {
  const test = useSendTest();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <ChannelFacts
        items={[
          { label: "Bot", value: channel.botName },
          {
            label: "Token",
            value: <span className="font-mono">{channel.tokenMasked}</span>,
          },
          {
            label: "Recebendo mensagens",
            value: channel.webhookRegistered ? "Sim, com verificação de segurança" : "Não",
          },
          {
            label: "Última mensagem",
            value: channel.lastEventAt ? formatRelative(channel.lastEventAt) : "Nenhuma ainda",
          },
        ]}
      />
      <p className="text-xs leading-relaxed text-muted-foreground">
        O teste vai para a última pessoa que falou com o bot. Para receber você mesmo, mande /start para{" "}
        <a
          href={`https://t.me/${channel.botUsername}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          @{channel.botUsername}
          <span className="sr-only"> (abre em nova aba)</span>
        </a>{" "}
        antes.
      </p>
      <div className="mt-auto flex flex-wrap gap-2.5">
        <Button
          variant="outline-primary"
          className="flex-1"
          disabled={test.isPending}
          onClick={() => test.mutate("telegram")}
        >
          {test.isPending ? "Enviando…" : "Enviar teste"}
        </Button>
        <Button variant="outline" className="flex-1" onClick={() => setConfirm(true)}>
          Desconectar
        </Button>
      </div>
      <DisconnectDialog channel="telegram" name="Telegram" open={confirm} onOpenChange={setConfirm} />
    </>
  );
}

/** Conectar em três passos: criar o bot, colar e validar o token, conectar (registra o webhook). */
function TelegramSetup({ onDone }: { onDone: () => void }) {
  const validate = useValidateTelegram();
  const connect = useConnectTelegram();
  const form = useForm<TelegramTokenForm>({
    resolver: zodResolver(telegramTokenSchema),
    defaultValues: { token: "" },
  });
  const token = useWatch({ control: form.control, name: "token" });
  const { errors } = form.formState;

  // A validação vale só para o token que foi validado. Mudou o texto, valida de novo.
  const bot = validate.data && validate.variables === token.trim() ? validate.data : null;

  const onValidate = form.handleSubmit(({ token: value }) => validate.mutate(value));

  return (
    <Steps label="Como conectar o Telegram">
      <Step
        number={1}
        state={bot ? "done" : "open"}
        title="Crie um bot no Telegram"
        summary={
          bot ? (
            "Bot criado no BotFather."
          ) : (
            <>
              Abra o{" "}
              <a
                href="https://t.me/BotFather"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
              >
                @BotFather
                <ExternalLink aria-hidden="true" className="size-3.5" />
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
              , envie <code className="rounded bg-secondary px-1 font-mono text-xs">/newbot</code> e siga as perguntas.
              No fim ele manda um token. Se já tem um bot, pule para o passo 2.
            </>
          )
        }
      />

      <Step
        number={2}
        state={bot ? "done" : "current"}
        title="Cole o token do bot"
        summary={
          bot && (
            <span className="inline-flex items-center gap-1.5 text-success">
              <CircleCheck aria-hidden="true" className="size-4" />
              Bot encontrado: {bot.botName} (@{bot.botUsername})
            </span>
          )
        }
      >
        <form onSubmit={onValidate} noValidate className="flex flex-col gap-2">
          <Label htmlFor="telegram-token" className="sr-only">
            Token do bot
          </Label>
          <div className="flex flex-wrap gap-2">
            <Input
              id="telegram-token"
              autoComplete="off"
              spellCheck={false}
              placeholder="123456789:AAH…"
              aria-invalid={!!errors.token || validate.isError}
              aria-describedby="telegram-token-help"
              className="min-w-48 flex-1 font-mono text-xs"
              {...form.register("token")}
            />
            <Button type="submit" variant="outline-primary" disabled={validate.isPending}>
              {validate.isPending ? "Validando…" : "Validar"}
            </Button>
          </div>
          <p id="telegram-token-help" className="text-xs text-muted-foreground">
            O token fica guardado protegido e depois aparece só o final dele.
          </p>
          {(errors.token || validate.isError) && (
            <p role="alert" className="text-xs text-danger">
              {errors.token?.message ?? errorMessage(validate.error)}
            </p>
          )}
        </form>
      </Step>

      <Step
        number={3}
        state={bot ? "current" : "todo"}
        title="Conecte"
        summary="O AssessorIA passa a receber e responder as mensagens desse bot."
      >
        <p className="text-sm text-muted-foreground">
          O AssessorIA passa a receber e responder as mensagens de @{bot?.botUsername}.
        </p>
        <Button
          className="self-start"
          disabled={connect.isPending}
          onClick={() =>
            connect.mutate(token.trim(), {
              onSuccess: onDone,
            })
          }
        >
          {connect.isPending ? "Conectando…" : "Conectar o Telegram"}
        </Button>
        {connect.isError && (
          <p role="alert" className="text-xs text-danger">
            {errorMessage(connect.error)}
          </p>
        )}
      </Step>
    </Steps>
  );
}
