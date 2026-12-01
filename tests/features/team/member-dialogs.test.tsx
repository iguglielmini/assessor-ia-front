import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, jest } from "@jest/globals";

import TeamPage from "@/app/(app)/equipe/page";
import { renderApp } from "@test/render";

import { useTeamUi } from "@/features/team/store";

beforeEach(() => useTeamUi.getState().reset());

async function openAction(user: Awaited<ReturnType<typeof renderApp>>["user"], person: string, action: string) {
  await user.click(await screen.findByRole("button", { name: `Ações para ${person}` }));
  await user.click(await screen.findByRole("menuitem", { name: action }));
  return screen.findByRole("dialog");
}

describe("ações na Equipe", () => {
  it("muda perfil, redefine senha e desativa e reativa o acesso", async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    const { user } = await renderApp(<TeamPage />, { as: "admin" });
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    let dialog = await openAction(user, "Carlos Nunes", "Mudar perfil");
    expect(within(dialog).getByRole("button", { name: /Mudar para/ })).toBeDisabled();
    await user.click(within(dialog).getByRole("radio", { name: /Gerente/ }));
    await user.click(within(dialog).getByRole("button", { name: "Mudar para Gerente" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    dialog = await openAction(user, "Carlos Nunes", "Redefinir senha");
    const field = within(dialog).getByLabelText("Senha provisória");
    await user.clear(field);
    await user.type(field, "curta");
    await user.click(within(dialog).getByRole("button", { name: "Redefinir senha" }));
    expect(within(dialog).getByText(/pelo menos 8 caracteres/, { selector: "p" })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Gerar outra" }));
    await user.click(within(dialog).getByRole("button", { name: "Redefinir senha" }));
    expect(await within(dialog).findByText("Senha redefinida")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Copiar mensagem com os dados" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("carlos@auroracalcados.com.br"));
    await user.click(within(dialog).getByRole("button", { name: "Concluir" }));

    dialog = await openAction(user, "Carlos Nunes", "Desativar acesso");
    await user.click(within(dialog).getByRole("button", { name: "Desativar acesso" }));
    expect(await screen.findByText(/Acesso de Carlos Nunes desativado/)).toBeInTheDocument();

    dialog = await openAction(user, "Carlos Nunes", "Reativar acesso");
    await user.click(within(dialog).getByRole("button", { name: "Reativar acesso" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("protege o único administrador e explica os perfis", async () => {
    const { user } = await renderApp(<TeamPage />, { as: "admin" });
    await user.click(await screen.findByText("O que cada perfil pode fazer"));
    expect(screen.getByText("Consultar o conhecimento")).toBeInTheDocument();

    // Promove a Bianca, depois tenta rebaixar e desativar o Ítalo (que não aparece com ações para si).
    let dialog = await openAction(user, "Bianca Rocha", "Mudar perfil");
    await user.click(within(dialog).getByRole("radio", { name: /Administrador/ }));
    await user.click(within(dialog).getByRole("button", { name: "Mudar para Administrador" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Ações para Ítalo Guglielmini" })).not.toBeInTheDocument();

    dialog = await openAction(user, "Bianca Rocha", "Desativar acesso");
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
  });

  it("gerente não cria administrador e busca por nome", async () => {
    const { user } = await renderApp(<TeamPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Cadastrar pessoa" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("radio", { name: /Administrador/ })).toBeDisabled();
    expect(within(dialog).getByText("Só um administrador pode criar outro.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar" }));
    expect(within(dialog).getByText("Informe o nome completo.")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));

    expect(screen.queryByRole("button", { name: "Ações para Ítalo Guglielmini" })).not.toBeInTheDocument();
    const search = screen.getByLabelText("Buscar por nome ou e-mail");
    await user.type(search, "paula");
    expect(screen.getByText("paula@auroracalcados.com.br")).toBeInTheDocument();
    expect(screen.queryByText("diego@auroracalcados.com.br")).not.toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "ninguem");
    expect(screen.getByText(/Ninguém encontrado/)).toBeInTheDocument();
  });
});
