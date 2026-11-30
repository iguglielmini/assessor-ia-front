"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePermission } from "@/features/auth/hooks";
import { generateTemporaryPassword } from "@/features/auth/password";
import { errorMessage } from "@/lib/api/errors";
import { roleLabels, type Role } from "@/lib/permissions";

import { useMembers, useResetPassword, useUpdateMember } from "../hooks";
import { useTeamUi, type TeamDialog } from "../store";
import { temporaryPasswordSchema, type Member } from "../types";
import { CredentialsBox } from "./credentials-box";
import { RolePicker } from "./role-picker";
import { TemporaryPasswordField } from "./temporary-password-field";

/** Pessoa da janela aberta, lida do cache da lista. */
function useDialogMember(type: Exclude<TeamDialog["type"], "create">) {
  const dialog = useTeamUi((s) => s.dialog);
  const { data: members = [] } = useMembers();
  const memberId = dialog && dialog.type === type ? dialog.memberId : null;
  return { member: members.find((m) => m.id === memberId) ?? null, members };
}

/** A empresa nunca fica sem um administrador ativo (o backend também recusa). */
export function isLastAdmin(member: Member, members: Member[]) {
  return member.role === "admin" && members.filter((m) => m.role === "admin" && m.status !== "disabled").length <= 1;
}

export function MemberDialogs() {
  return (
    <>
      <RoleDialog />
      <PasswordDialog />
      <AccessDialog />
    </>
  );
}

function RoleDialog() {
  const { member, members } = useDialogMember("role");
  const close = useTeamUi((s) => s.close);
  return (
    <Dialog open={!!member} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-xl">
        {member && <RoleForm member={member} lastAdmin={isLastAdmin(member, members)} onClose={close} />}
      </DialogContent>
    </Dialog>
  );
}

function RoleForm({ member, lastAdmin, onClose }: { member: Member; lastAdmin: boolean; onClose: () => void }) {
  const update = useUpdateMember(member.id);
  const canManageAdmins = usePermission("team:manage_admins");
  const [role, setRole] = useState<Role>(member.role);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Mudar o perfil de {member.name}</DialogTitle>
        <DialogDescription>A mudança vale a partir da próxima tela que a pessoa abrir.</DialogDescription>
      </DialogHeader>
      <span id="change-role-label" className="sr-only">
        Perfil
      </span>
      <RolePicker
        labelledBy="change-role-label"
        value={role}
        onChange={setRole}
        disabledRoles={lastAdmin ? ["manager", "agent"] : canManageAdmins ? [] : ["admin"]}
      />
      {lastAdmin && (
        <p className="rounded-lg bg-warning-soft px-3 py-2.5 text-sm text-warning">
          {member.name} é o único administrador. Cadastre ou promova outra pessoa antes de mudar este perfil.
        </p>
      )}
      {update.isError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(update.error)}
        </p>
      )}
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          disabled={role === member.role || update.isPending}
          onClick={() => update.mutate({ role }, { onSuccess: onClose })}
        >
          {update.isPending ? "Salvando…" : `Mudar para ${roleLabels[role]}`}
        </Button>
      </DialogFooter>
    </>
  );
}

function PasswordDialog() {
  const { member } = useDialogMember("password");
  const close = useTeamUi((s) => s.close);
  return (
    <Dialog open={!!member} onOpenChange={(o) => !o && close()}>
      <DialogContent>{member && <PasswordForm member={member} onClose={close} />}</DialogContent>
    </Dialog>
  );
}

function PasswordForm({ member, onClose }: { member: Member; onClose: () => void }) {
  const reset = useResetPassword(member.id);
  const [password, setPassword] = useState(generateTemporaryPassword);
  const [error, setError] = useState<string>();

  if (reset.isSuccess) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Senha redefinida</DialogTitle>
          <DialogDescription>
            A senha antiga de {member.name} parou de funcionar. Passe os dados abaixo para a pessoa.
          </DialogDescription>
        </DialogHeader>
        <CredentialsBox email={member.email} password={reset.variables} />
        <DialogFooter>
          <Button onClick={onClose}>Concluir</Button>
        </DialogFooter>
      </>
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = temporaryPasswordSchema.safeParse(password);
        if (!parsed.success) return setError(parsed.error.issues[0]?.message);
        reset.mutate(password);
      }}
    >
      <DialogHeader>
        <DialogTitle>Redefinir a senha de {member.name}</DialogTitle>
        <DialogDescription>
          Use quando a pessoa esqueceu a senha. Ela entra com esta senha provisória e cria uma nova em seguida.
        </DialogDescription>
      </DialogHeader>
      <TemporaryPasswordField
        value={password}
        onChange={(v) => {
          setPassword(v);
          setError(undefined);
        }}
        error={error}
      />
      {reset.isError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(reset.error)}
        </p>
      )}
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={reset.isPending}>
          {reset.isPending ? "Redefinindo…" : "Redefinir senha"}
        </Button>
      </DialogFooter>
    </form>
  );
}

function AccessDialog() {
  const { member, members } = useDialogMember("access");
  const close = useTeamUi((s) => s.close);
  return (
    <Dialog open={!!member} onOpenChange={(o) => !o && close()}>
      <DialogContent>
        {member && <AccessForm member={member} lastAdmin={isLastAdmin(member, members)} onClose={close} />}
      </DialogContent>
    </Dialog>
  );
}

function AccessForm({ member, lastAdmin, onClose }: { member: Member; lastAdmin: boolean; onClose: () => void }) {
  const update = useUpdateMember(member.id);
  const disabling = member.status !== "disabled";

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {disabling ? `Desativar o acesso de ${member.name}?` : `Reativar o acesso de ${member.name}?`}
        </DialogTitle>
        <DialogDescription>
          {disabling
            ? "A pessoa sai do painel na hora e não consegue mais entrar. As conversas que estavam com ela voltam para a fila da equipe. O histórico continua guardado."
            : "A pessoa volta a entrar com a senha que já tinha, no mesmo perfil de antes."}
        </DialogDescription>
      </DialogHeader>
      {disabling && lastAdmin && (
        <p className="rounded-lg bg-warning-soft px-3 py-2.5 text-sm text-warning">
          {member.name} é o único administrador e não pode ser desativado. Cadastre ou promova outra pessoa antes.
        </p>
      )}
      {update.isError && (
        <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger">
          {errorMessage(update.error)}
        </p>
      )}
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          variant={disabling ? "destructive" : "default"}
          disabled={(disabling && lastAdmin) || update.isPending}
          onClick={() => update.mutate({ active: !disabling }, { onSuccess: onClose })}
        >
          {update.isPending ? "Salvando…" : disabling ? "Desativar acesso" : "Reativar acesso"}
        </Button>
      </DialogFooter>
    </>
  );
}
