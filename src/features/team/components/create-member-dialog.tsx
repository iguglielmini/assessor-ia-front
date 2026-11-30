"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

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
import { usePermission } from "@/features/auth/hooks";
import { generateTemporaryPassword } from "@/features/auth/password";
import { ApiError, errorMessage } from "@/lib/api/errors";

import { useCreateMember } from "../hooks";
import { useTeamUi } from "../store";
import { newMemberSchema, type NewMember, type NewMemberInput } from "../types";
import { CredentialsBox } from "./credentials-box";
import { RolePicker } from "./role-picker";
import { TemporaryPasswordField } from "./temporary-password-field";

/** Cadastro em uma tela só. Depois de salvar, mostra os dados de acesso para passar à pessoa. */
export function CreateMemberDialog() {
  const open = useTeamUi((s) => s.dialog?.type === "create");
  const close = useTeamUi((s) => s.close);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-xl">
        {/* Montado dentro do conteúdo: cada abertura começa um formulário novo, com outra senha. */}
        <CreateMemberForm onClose={close} />
      </DialogContent>
    </Dialog>
  );
}

function CreateMemberForm({ onClose }: { onClose: () => void }) {
  const create = useCreateMember();
  const canManageAdmins = usePermission("team:manage_admins");
  const form = useForm<NewMemberInput, unknown, NewMember>({
    resolver: zodResolver(newMemberSchema),
    defaultValues: { name: "", email: "", role: "agent", temporaryPassword: generateTemporaryPassword() },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(values, {
      onError: (error) => {
        if (error instanceof ApiError && error.code === "email_taken") {
          form.setError("email", { message: "Já existe alguém com este e-mail na equipe." });
        }
      },
    }),
  );

  if (create.isSuccess) {
    const member = create.data;
    return (
      <>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CircleCheck aria-hidden="true" className="size-5 text-success" />
            {member.name} já está na equipe
          </DialogTitle>
          <DialogDescription>Agora passe os dados de acesso para a pessoa.</DialogDescription>
        </DialogHeader>
        <CredentialsBox email={member.email} password={create.variables.temporaryPassword} />
        <DialogFooter>
          <Button onClick={onClose}>Concluir</Button>
        </DialogFooter>
      </>
    );
  }

  const emailTaken = create.error instanceof ApiError && create.error.code === "email_taken";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Cadastrar pessoa</DialogTitle>
        <DialogDescription>
          A pessoa entra com o e-mail e a senha provisória, e cria a própria senha no primeiro acesso.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="member-name">Nome</Label>
          <Input
            id="member-name"
            autoComplete="off"
            placeholder="Ana Ribeiro"
            aria-invalid={!!errors.name}
            {...form.register("name")}
          />
          {errors.name && <p className="text-xs text-danger">{errors.name.message}</p>}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="member-email">E-mail</Label>
          <Input
            id="member-email"
            type="email"
            autoComplete="off"
            placeholder="ana@empresa.com.br"
            aria-invalid={!!errors.email}
            {...form.register("email")}
          />
          {errors.email && <p className="text-xs text-danger">{errors.email.message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span id="member-role-label" className="text-sm font-semibold">
          Perfil
        </span>
        <Controller
          control={form.control}
          name="role"
          render={({ field }) => (
            <RolePicker
              labelledBy="member-role-label"
              value={field.value}
              onChange={field.onChange}
              invalid={!!errors.role}
              disabledRoles={canManageAdmins ? [] : ["admin"]}
            />
          )}
        />
        {errors.role && <p className="text-xs text-danger">{errors.role.message}</p>}
      </div>

      <Controller
        control={form.control}
        name="temporaryPassword"
        render={({ field }) => (
          <TemporaryPasswordField
            value={field.value}
            onChange={field.onChange}
            error={errors.temporaryPassword?.message}
          />
        )}
      />

      {create.isError && !emailTaken && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(create.error)}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Cadastrando…" : "Cadastrar"}
        </Button>
      </DialogFooter>
    </form>
  );
}
