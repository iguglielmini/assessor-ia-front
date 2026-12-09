import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import AgentsPage from "@/app/(app)/agentes/page";
import ReceptionPage from "@/app/(app)/agentes/recepcao/page";
import { useAgentsUi } from "@/features/agents/store";
import { renderApp } from "@test/render";

beforeEach(() => useAgentsUi.getState().reset());

type User = Awaited<ReturnType<typeof renderApp>>["user"];

const list = () => screen.getByRole("group", { name: "Passar direto para uma pessoa quando…" });

async function addRule(user: User, text: string) {
  await user.click(within(list()).getByRole("button", { name: "Adicionar situação" }));
  const inputs = within(list()).getAllByRole("textbox");
  await user.type(inputs[inputs.length - 1], text);
}

describe("regras de encaminhamento (Precisa de uma pessoa)", () => {
  it("adiciona, edita e remove situações, com contador, limite e validação no campo", async () => {
    const { user } = await renderApp(<ReceptionPage />, { as: "marina" });
    expect(await screen.findByRole("heading", { name: "Recepção", level: 1 })).toBeInTheDocument();
    expect(within(list()).getByText("0 de 10")).toBeInTheDocument();
    expect(within(list()).queryByRole("list", { name: "Situações da empresa" })).not.toBeInTheDocument();

    // Adicionar: o campo novo recebe o foco.
    await user.click(within(list()).getByRole("button", { name: "Adicionar situação" }));
    await waitFor(() => expect(within(list()).getByLabelText("Situação 1")).toHaveFocus());
    await user.type(within(list()).getByLabelText("Situação 1"), "O cliente menciona Procon ou advogado");
    await addRule(user, "Problema de saúde como alergia");
    await addRule(user, "Pedido de reembolso em dobro");
    expect(within(list()).getByText("3 de 10")).toBeInTheDocument();

    // Editar e remover.
    const second = within(list()).getByLabelText("Situação 2");
    await user.clear(second);
    await user.type(second, "Assunto de saúde, como alergia ao material");
    await user.click(within(list()).getByRole("button", { name: "Remover situação 3" }));
    expect(within(list()).getByText("2 de 10")).toBeInTheDocument();

    // Texto curto, longo e repetido: o erro aparece embaixo do campo, ao salvar.
    await addRule(user, "ok");
    await addRule(user, "x".repeat(121));
    expect(within(list()).getByText("121 de 120 caracteres")).toBeInTheDocument();
    await addRule(user, "o cliente MENCIONA procon ou advogado");
    await user.click(screen.getByRole("button", { name: "Salvar rascunho" }));
    expect(await within(list()).findByText("Escreva a situação com pelo menos 3 caracteres.")).toBeInTheDocument();
    expect(within(list()).getByText("Use até 120 caracteres.")).toBeInTheDocument();
    expect(within(list()).getByText("Essa situação já está na lista.")).toBeInTheDocument();
    expect(within(list()).getByLabelText("Situação 4")).toHaveAttribute("aria-invalid", "true");
    for (const index of [5, 4, 3]) {
      await user.click(within(list()).getByRole("button", { name: `Remover situação ${index}` }));
    }

    // Até 10: o botão de adicionar desliga no limite.
    for (let i = 3; i <= 10; i += 1) await addRule(user, `Situação de teste número ${i}`);
    expect(within(list()).getByText("10 de 10 · limite atingido")).toBeInTheDocument();
    expect(within(list()).getByRole("button", { name: "Adicionar situação" })).toBeDisabled();
    for (let index = 10; index >= 3; index -= 1) {
      await user.click(within(list()).getByRole("button", { name: `Remover situação ${index}` }));
    }

    await user.click(screen.getByRole("button", { name: "Salvar rascunho" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Salvar rascunho" })).toBeDisabled());
    expect(within(list()).getByLabelText("Situação 1")).toHaveValue("O cliente menciona Procon ou advogado");
    expect(within(list()).getByLabelText("Situação 2")).toHaveValue("Assunto de saúde, como alergia ao material");
  });

  it("o fluxograma soma as situações e o simulador transfere pela regra, sem chamar assistente", async () => {
    const { user } = await renderApp(<AgentsPage />, { as: "marina" });
    // 3 situações fixas ligadas + 2 da empresa (salvas no teste anterior, mesma API simulada).
    expect(await screen.findByText(/Acontece em 5 situações/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Precisa de uma pessoa/ }));
    const summary = await screen.findByRole("dialog");
    expect(within(summary).getByText("O cliente menciona Procon ou advogado")).toBeInTheDocument();
    await user.click(within(summary).getByRole("button", { name: "Testar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    const input = await screen.findByPlaceholderText("Escreva como um cliente");
    await user.type(input, "Se não resolver vou acionar o Procon{Enter}");
    expect(
      await screen.findByText(/bateu com uma situação da empresa \(“O cliente menciona Procon ou advogado”\)/),
    ).toBeInTheDocument();
    await user.click(screen.getByText("Ver detalhes"));
    expect(
      screen.getByText(/^Regra de encaminhamento: O cliente menciona Procon ou advogado\. As regras de encaminhamento/),
    ).toBeInTheDocument();

    // Pergunta comum continua indo para o assistente certo.
    await user.type(input, "Quanto custa o tênis Trilha Pro?{Enter}");
    expect(await screen.findByText(/Respondeu Vendas/)).toBeInTheDocument();
  });
});
