"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { env } from "@/config/env";
import { routes } from "@/config/routes";
import { ApiError, errorMessage } from "@/lib/api/errors";

import { homeFor, useLogin } from "../hooks";
import { loginInputSchema, type LoginInput } from "../types";

export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  // Sem e-mail no MVP: quem redefine a senha é o administrador, na tela Equipe.
  const [forgot, setForgot] = useState(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginInputSchema),
    defaultValues: { email: env.apiMock ? "marina@auroracalcados.com.br" : "", password: env.apiMock ? "demo" : "" },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: (user) => {
        // Só aceita caminhos internos no "next", para não virar redirecionamento aberto.
        const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : null;
        if (user.mustChangePassword) router.replace(routes.firstAccess);
        else router.replace(safeNext ?? homeFor(user.role));
      },
    });
  });

  const loginError =
    login.error instanceof ApiError && login.error.status === 401
      ? "E-mail ou senha incorretos. Confira os dados e tente de novo."
      : login.error instanceof ApiError && (login.error.status === 403 || login.error.status === 429)
        ? errorMessage(login.error)
        : login.error
          ? "Não foi possível entrar agora. Tente de novo em instantes."
          : null;

  return (
    <form onSubmit={onSubmit} noValidate className="flex w-full max-w-sm flex-col gap-5" aria-labelledby="login-title">
      <div className="flex flex-col gap-2">
        <h1 id="login-title" className="font-display text-3xl font-semibold">
          Entrar
        </h1>
        <p className="text-sm text-muted-foreground">
          Use o e-mail e a senha que o administrador da sua empresa passou.
        </p>
      </div>

      {loginError && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger">
          {loginError}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          aria-invalid={!!errors.email}
          {...form.register("email")}
        />
        {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="password">Senha</Label>
          <button
            type="button"
            aria-expanded={forgot}
            aria-controls="forgot-help"
            onClick={() => setForgot((v) => !v)}
            className="cursor-pointer rounded text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Esqueci minha senha
          </button>
        </div>
        <div className="flex gap-2">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...form.register("password")}
          />
          <Button
            type="button"
            variant="outline"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? "Ocultar" : "Mostrar"}
          </Button>
        </div>
        {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
        {forgot && (
          <p id="forgot-help" className="rounded-lg bg-info-soft px-3 py-2.5 text-sm leading-relaxed text-info">
            Peça ao administrador da sua empresa para redefinir a sua senha na tela Equipe. Você recebe uma senha
            provisória e cria uma nova no primeiro acesso.
          </p>
        )}
      </div>

      <Button type="submit" size="lg" loading={login.isPending}>
        {login.isPending ? "Entrando…" : "Entrar"}
      </Button>

      {env.apiMock && (
        <p className="rounded-lg bg-secondary p-3 text-xs leading-relaxed text-secondary-foreground">
          <strong>Modo simulado.</strong> Administrador: admin@assessoria.example com a senha <code>demoAdmin</code>.
          Senha <code>demo</code> para marina@ ou bianca@ (gerentes) e carlos@ (funcionário), todos com
          @auroracalcados.com.br. Para ver o primeiro acesso, entre como diego@ com a senha provisória{" "}
          <code>vemo-4827-tasu</code>.
        </p>
      )}

      <p className="border-t pt-4 text-xs leading-relaxed text-muted-foreground">
        Não tem acesso? Peça ao administrador da sua empresa.
      </p>
    </form>
  );
}
