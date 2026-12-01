import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import { renderApp } from "@test/render";

import TeamPage from "@/app/(app)/equipe/page";

describe("tela de Equipe", () => {
  it("lista as pessoas e cadastra alguém com senha provisória", async () => {
    const { user } = await renderApp(<TeamPage />, { as: "admin" });

    expect(await screen.findByText("diego@auroracalcados.com.br")).toBeInTheDocument();
    expect(screen.getByText("(você)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cadastrar pessoa" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Nome"), "Ana Ribeiro");
    await user.type(within(dialog).getByLabelText("E-mail"), "carlos@auroracalcados.com.br");
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar" }));
    expect(await within(dialog).findByText("Já existe alguém com este e-mail na equipe.")).toBeInTheDocument();

    await user.clear(within(dialog).getByLabelText("E-mail"));
    await user.type(within(dialog).getByLabelText("E-mail"), "ana@auroracalcados.com.br");
    await user.click(within(dialog).getByRole("button", { name: "Gerar outra" }));
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar" }));
    expect(await within(dialog).findByText(/já está na equipe/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Concluir" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByText("ana@auroracalcados.com.br")).toBeInTheDocument();
  });
});
