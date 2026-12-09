"use client";

import { Search, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/features/auth/hooks";

import { useMembers } from "../hooks";
import { useTeamUi } from "../store";
import type { Member } from "../types";
import { CreateMemberDialog } from "./create-member-dialog";
import { MemberDialogs } from "./member-dialogs";
import { MembersList } from "./members-list";
import { RolesGuide } from "./roles-guide";

const statusOrder: Record<Member["status"], number> = { invited: 0, active: 1, disabled: 2 };

const normalize = (text: string) => text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function TeamView() {
  const { data: members, isPending, isError, refetch } = useMembers();
  const { data: session } = useSession();
  const search = useTeamUi((s) => s.search);
  const setSearch = useTeamUi((s) => s.setSearch);
  const open = useTeamUi((s) => s.open);

  // Quem aguarda o primeiro acesso aparece primeiro (costuma pedir ação), os desativados por último.
  const term = normalize(search.trim());
  const visible = (members ?? [])
    .filter((m) => !term || normalize(`${m.name} ${m.email}`).includes(term))
    .sort((a, b) => statusOrder[a.status] - statusOrder[b.status] || a.name.localeCompare(b.name, "pt-BR"));
  const activeCount = members?.filter((m) => m.status !== "disabled").length ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <RolesGuide />

      <section aria-labelledby="members-title" className="overflow-hidden rounded-xl border bg-card">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div>
            <h2 id="members-title" className="text-base font-semibold">
              Pessoas
            </h2>
            {members && (
              <p className="text-xs text-muted-foreground">
                {activeCount} {activeCount === 1 ? "pessoa com acesso" : "pessoas com acesso"}
                {members.length > activeCount &&
                  ` · ${members.length - activeCount} ${members.length - activeCount === 1 ? "desativada" : "desativadas"}`}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(members?.length ?? 0) > 5 && (
              <div className="relative w-full sm:w-72">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <label htmlFor="team-search" className="sr-only">
                  Buscar por nome ou e-mail
                </label>
                <Input
                  id="team-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nome ou e-mail"
                  className="h-10 pl-9"
                />
              </div>
            )}
            <Button onClick={() => open({ type: "create" })}>
              <UserPlus aria-hidden="true" />
              Cadastrar pessoa
            </Button>
          </div>
        </header>

        {isPending ? (
          <div className="flex flex-col gap-3 p-5" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : isError ? (
          <div role="alert" className="flex flex-col items-start gap-3 p-5 text-sm">
            Não foi possível carregar a equipe.
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Tentar de novo
            </Button>
          </div>
        ) : !visible.length ? (
          <p className="p-5 text-sm text-muted-foreground">Ninguém encontrado para “{search.trim()}”.</p>
        ) : (
          <div className="animate-reveal">
            <MembersList members={visible} currentUserId={session?.id} />
          </div>
        )}
      </section>

      <CreateMemberDialog />
      <MemberDialogs />
    </div>
  );
}
