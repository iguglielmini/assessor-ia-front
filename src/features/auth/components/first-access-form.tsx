"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import { ApiError, errorMessage } from "@/lib/api/errors";

import { homeFor, useSession, useSetPassword } from "../hooks";
import { newPasswordSchema, type NewPasswordForm } from "../types";
import { PasswordChecklist } from "./password-checklist";

/**
 * Primeiro acesso: a pessoa entrou com a senha provisória que o administrador passou
 * e cria a própria senha antes de usar o painel.
 */
export function FirstAccessForm() {
  const router = useRouter();
  const session = useSession();
  const setPassword = useSetPassword();
  const [show, setShow] = useState(false);
  const form = useForm<NewPasswordForm>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });
  const password = useWatch({ control: form.control, name: "password" });
  const { errors } = form.formState;

  const user = session.data;
  const unauthorized = session.error instanceof ApiError && session.error.isUnauthorized;

  // Sem sessão, volta ao login. Quem já tem senha própria não precisa desta tela.
  useEffect(() => {
    if (unauthorized) router.replace(routes.login);
    else if (user && !user.mustChangePassword && !setPassword.isSuccess) router.replace(homeFor(user.role));
  }, [unauthorized, user, router, setPassword.isSuccess]);

  if (!user || !user.mustChangePassword) {
    return <Skeleton className="h-96 w-full max-w-sm rounded-xl" aria-busy="true" />;
  }

  const onSubmit = form.handleSubmit(({ password: value }) =>
    setPassword.mutate(value, { onSuccess: (updated) => router.replace(homeFor(updated.role)) }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full max-w-sm flex-col gap-5" aria-labelledby="first-title">
      <div className="flex flex-col gap-2">
        <h1 id="first-title" className="font-display text-3xl font-semibold">
          Crie a sua senha
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Olá, {user.name.split(" ")[0]}. Você entrou com uma senha provisória. Antes de começar, troque por uma senha
          só sua.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="new-password">Nova senha</Label>
        <div className="relative">
          <Input
            id="new-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            aria-describedby="new-password-rules"
            className="pr-11"
            {...form.register("password")}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1 right-1"
            aria-label={show ? "Esconder a senha" : "Mostrar a senha"}
            aria-pressed={show}
            onClick={() => setShow((v) => !v)}
          >
            {show ? <EyeOff /> : <Eye />}
          </Button>
        </div>
        <PasswordChecklist id="new-password-rules" value={password} />
        {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="confirm-password">Repita a nova senha</Label>
        <Input
          id="confirm-password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          aria-invalid={!!errors.confirm}
          {...form.register("confirm")}
        />
        {errors.confirm && <p className="text-xs text-danger">{errors.confirm.message}</p>}
      </div>

      {setPassword.isError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3.5 py-3 text-sm text-danger">
          {errorMessage(setPassword.error)}
        </p>
      )}

      <Button type="submit" disabled={setPassword.isPending}>
        {setPassword.isPending ? "Salvando…" : "Salvar e entrar"}
      </Button>
    </form>
  );
}
