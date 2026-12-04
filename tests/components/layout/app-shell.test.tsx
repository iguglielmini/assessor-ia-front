import "@test/mock-api";
import { render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";

import AppLayout from "@/app/(app)/layout";
import CompanyError from "@/app/(app)/error";
import { Providers } from "@/app/providers";
import { navigation } from "@test/navigation";
import { loginAs, renderApp } from "@test/render";

import { useUiStore } from "@/stores/ui-store";

describe("estrutura do painel", () => {
  it("mostra só o menu do perfil, marca a página atual e abre a gaveta no celular", async () => {
    navigation.setPath("/conversas");
    const { user } = await renderApp(
      <AppLayout params={Promise.resolve({})}>
        <p>conteúdo</p>
      </AppLayout>,
      { as: "carlos" },
    );
    const nav = await screen.findByRole("navigation", { name: "Principal" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Painel", "Conversas", "Conhecimento"]);
    expect(within(nav).getByRole("link", { name: "Conversas" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Funcionário")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(useUiStore.getState().mobileNavOpen).toBe(true);
    await user.click(screen.getAllByRole("button", { name: "Fechar menu" })[0]);
    expect(useUiStore.getState().mobileNavOpen).toBe(false);

    await user.click(screen.getByRole("button", { name: /Carlos Nunes/ }));
    await user.click(await screen.findByRole("menuitem", { name: "Sair" }));
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/login"));
  });

  it("mostra no menu e na aba quantas conversas precisam da pessoa", async () => {
    navigation.reset();
    navigation.setPath("/conhecimento");
    document.head.innerHTML = "<title>Conhecimento · AssessorIA</title>";
    await renderApp(
      <AppLayout params={Promise.resolve({})}>
        <p>conteúdo</p>
      </AppLayout>,
      { as: "carlos" },
    );
    const nav = await screen.findByRole("navigation", { name: "Principal" });
    // A Larissa está na fila: todo mundo que atende vê o número, em qualquer tela.
    expect(await within(nav).findByRole("link", { name: "Conversas , 1 precisam de você" })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("(1) Conhecimento · AssessorIA"));
  });

  it("sem sessão manda para o login e com senha provisória para o primeiro acesso", async () => {
    navigation.setPath("/painel");
    await renderApp(
      <AppLayout params={Promise.resolve({})}>
        <p>conteúdo</p>
      </AppLayout>,
    );
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/login?next=%2Fpainel"));

    navigation.reset();
    await renderApp(
      <AppLayout params={Promise.resolve({})}>
        <p>conteúdo</p>
      </AppLayout>,
      { as: "diego" },
    );
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/primeiro-acesso"));
    expect(screen.queryByText("conteúdo")).not.toBeInTheDocument();
  });

  it("tela de erro do grupo e provedores do app", async () => {
    const reset = jest.fn();
    const { user } = await renderApp(<CompanyError error={new Error("x")} reset={reset} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Algo deu errado");
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(reset).toHaveBeenCalled();

    await loginAs("marina");
    render(
      <Providers>
        <p>dentro</p>
      </Providers>,
    );
    expect(screen.getByText("dentro")).toBeInTheDocument();
  });
});
