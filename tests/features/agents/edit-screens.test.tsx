import "@test/mock-api";
import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import ReceptionPage from "@/app/(app)/agentes/recepcao/page";
import RulesPage from "@/app/(app)/agentes/regras/page";
import NewAgentPage from "@/app/(app)/agentes/novo/page";
import AgentPage from "@/app/(app)/agentes/assistentes/[id]/page";
import { navigation } from "@test/navigation";
import { renderApp } from "@test/render";

describe("telas de edição dos agentes", () => {
  it("edita as regras de conduta e desliga a revisão", async () => {
    const { user } = await renderApp(<RulesPage />, { as: "marina" });
    expect(await screen.findByRole("heading", { name: "Regras de conduta", level: 1 })).toBeInTheDocument();
    const save = screen.getByRole("button", { name: "Salvar rascunho" });
    expect(save).toBeDisabled();

    const review = screen.getByRole("checkbox", { name: /Revisar cada resposta/ });
    expect(review).toBeChecked();
    await user.click(review);
    expect(screen.getByText("Alterações não salvas")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(review).toBeChecked();

    const rules = screen.getByLabelText("Regras de conduta");
    await user.clear(rules);
    await user.click(save);
    expect(await screen.findByText("Escreva as regras de conduta do atendimento.")).toBeInTheDocument();

    await user.type(rules, "Nunca prometa desconto.");
    await user.click(review);
    await user.click(save);
    await waitFor(() => expect(screen.getByRole("button", { name: "Salvar rascunho" })).toBeDisabled());
    expect(screen.getByRole("checkbox", { name: /Revisar cada resposta/ })).not.toBeChecked();
    expect(screen.getByRole("link", { name: "Voltar para o assessor" })).toHaveAttribute("href", "/agentes");
  });

  it("edita a recepção e o que fazer quando não entende", async () => {
    const { user } = await renderApp(<ReceptionPage />, { as: "marina" });
    expect(await screen.findByRole("heading", { name: "Recepção", level: 1 })).toBeInTheDocument();
    expect(screen.getByLabelText("Certeza mínima para responder")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Passar direto para a equipe" }));
    await user.click(screen.getByRole("checkbox", { name: /Der um erro/ }));
    await user.click(screen.getByRole("button", { name: "Salvar rascunho" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Salvar rascunho" })).toBeDisabled());
    expect(screen.getByRole("radio", { name: "Passar direto para a equipe" })).toBeChecked();
  });

  it("cria um assistente com sugestão da IA e abre a tela dele", async () => {
    const { user } = await renderApp(<NewAgentPage />, { as: "marina" });
    await user.click(await screen.findByRole("button", { name: "Criar assistente" }));
    expect(await screen.findByText("Dê um nome ao assistente.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sugerir com IA" })).toBeDisabled();
    expect(screen.getByText(/Sem bases, ele não tem o que consultar/)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Nome"), "Produtos");
    await user.click(screen.getByRole("button", { name: /Escolher/ }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Manual de produtos/ }));
    await user.keyboard("{Escape}");

    // O manual ainda está sendo lido: a IA não tem o que ler.
    await user.click(screen.getByRole("button", { name: "Sugerir com IA" }));
    expect(await screen.findByText(/ainda não têm documentos prontos/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Escolher/ }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: /Promoções/ }));
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Sugerir com IA" }));
    expect(await screen.findByText(/Sugestão preenchida pelos documentos/)).toBeInTheDocument();
    expect((screen.getByLabelText("Assuntos") as HTMLTextAreaElement).value).not.toBe("");

    await user.type(
      screen.getByLabelText("Como ele deve agir com o cliente"),
      "Responda com o preço e os tamanhos que estão no manual.",
    );
    await user.click(screen.getByRole("button", { name: "Criar assistente" }));
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalled());
    expect(navigation.router.replace).toHaveBeenLastCalledWith(expect.stringMatching(/^\/agentes\/assistentes\//));

    // O Next guarda a tela de criação montada (cacheComponents): ao voltar, ela está limpa.
    expect(screen.getByLabelText("Nome")).toHaveValue("");
    expect(screen.getByLabelText("Assuntos")).toHaveValue("");
    expect(screen.getByLabelText("Como ele deve agir com o cliente")).toHaveValue("");
    expect(screen.queryByText(/Sugestão preenchida pelos documentos/)).not.toBeInTheDocument();
    expect(screen.getByText(/Sem bases, ele não tem o que consultar/)).toBeInTheDocument();
  });

  it("edita um assistente existente e descarta", async () => {
    navigation.setParams({ id: "a_vendas" });
    const { user } = await renderApp(<AgentPage />, { as: "marina" });
    expect(await screen.findByRole("heading", { name: "Vendas", level: 1 })).toBeInTheDocument();
    const name = screen.getByLabelText("Nome");
    await user.clear(name);
    await user.type(name, "Vendas e promoções");
    await user.click(screen.getByRole("button", { name: "Descartar" }));
    expect(name).toHaveValue("Vendas");

    await user.click(screen.getByRole("checkbox", { name: "Atendendo" }));
    await user.click(screen.getByRole("button", { name: "Salvar rascunho" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Salvar rascunho" })).toBeDisabled());
  });

  it("mostra quando o assistente não existe", async () => {
    navigation.setParams({ id: "a_nao_existe" });
    await renderApp(<AgentPage />, { as: "marina" });
    expect(await screen.findByText("Assistente não encontrado")).toBeInTheDocument();
  });
});
