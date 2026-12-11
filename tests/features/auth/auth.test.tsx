import "@test/mock-api";
import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "@jest/globals";

import AuthLayout from "@/app/(auth)/layout";
import LoginPage from "@/app/(auth)/login/page";
import FirstAccessPage from "@/app/(auth)/primeiro-acesso/page";
import { navigation } from "@test/navigation";
import { renderApp } from "@test/render";

async function signIn(user: Awaited<ReturnType<typeof renderApp>>["user"], email: string, password: string) {
  const emailInput = screen.getByLabelText("E-mail");
  const passwordInput = screen.getByLabelText("Senha", { exact: true });
  await user.clear(emailInput);
  await user.type(emailInput, email);
  await user.clear(passwordInput);
  if (password) await user.type(passwordInput, password);
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("login", () => {
  it("valida, mostra os erros de credencial e de acesso desativado", async () => {
    const { user } = await renderApp(
      <AuthLayout params={Promise.resolve({})}>
        <LoginPage />
      </AuthLayout>,
    );
    await signIn(user, "x", "");
    expect(await screen.findByText(/e-mail válido/i)).toBeInTheDocument();

    await signIn(user, "marina@auroracalcados.com.br", "errada");
    expect(await screen.findByText(/E-mail ou senha incorretos/)).toBeInTheDocument();

    await signIn(user, "paula@auroracalcados.com.br", "demo");
    expect(await screen.findByText(/Seu acesso foi desativado/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Mostrar" }));
    expect(screen.getByLabelText("Senha", { exact: true })).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Esqueci minha senha" }));
    expect(screen.getByText(/redefinir a sua senha na tela Equipe/)).toBeInTheDocument();
  });

  it("depois de muitas senhas erradas, mostra quanto tempo esperar", async () => {
    const { user } = await renderApp(<LoginPage />);
    for (let i = 0; i < 5; i++) {
      await signIn(user, "bloqueio@auroracalcados.com.br", "errada");
      expect(await screen.findByText(/E-mail ou senha incorretos/)).toBeInTheDocument();
    }
    await signIn(user, "bloqueio@auroracalcados.com.br", "errada");
    expect(await screen.findByText(/Muitas tentativas de entrar. Tente de novo em 1 minuto/)).toBeInTheDocument();
  });

  it("leva cada perfil para a sua tela e respeita o next interno", async () => {
    navigation.setPath("/login?next=%2Fconhecimento");
    const { user } = await renderApp(<LoginPage />);
    await signIn(user, "marina@auroracalcados.com.br", "demo");
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/conhecimento"));

    navigation.setPath("/login?next=%2F%2Fevil.com");
    await signIn(user, "carlos@auroracalcados.com.br", "demo");
    await waitFor(() => expect(navigation.router.replace).toHaveBeenLastCalledWith("/conversas"));

    await signIn(user, "diego@auroracalcados.com.br", "vemo-4827-tasu");
    await waitFor(() => expect(navigation.router.replace).toHaveBeenLastCalledWith("/primeiro-acesso"));
  });
});

describe("primeiro acesso", () => {
  it("exige senha forte e igual nos dois campos, e depois entra", async () => {
    const { user } = await renderApp(<FirstAccessPage />, { as: "diego" });
    expect(await screen.findByText(/Olá, Diego/)).toBeInTheDocument();

    const password = screen.getByLabelText("Nova senha", { exact: true });
    await user.type(password, "abcdefgh");
    await user.click(screen.getByRole("button", { name: "Salvar e entrar" }));
    expect(await screen.findByText("A senha precisa ter um número.")).toBeInTheDocument();

    await user.clear(password);
    await user.type(password, "vemo-4827-tasu");
    await user.type(screen.getByLabelText("Repita a nova senha"), "outra-1234");
    await user.click(screen.getByRole("button", { name: "Salvar e entrar" }));
    expect(await screen.findByText("As duas senhas não são iguais.")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Repita a nova senha"));
    await user.type(screen.getByLabelText("Repita a nova senha"), "vemo-4827-tasu");
    await user.click(screen.getByRole("button", { name: "Salvar e entrar" }));
    expect(await screen.findByText(/diferente da provisória/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Mostrar a senha" }));
    await user.clear(password);
    await user.type(password, "minhasenha9");
    await user.clear(screen.getByLabelText("Repita a nova senha"));
    await user.type(screen.getByLabelText("Repita a nova senha"), "minhasenha9");
    await user.click(screen.getByRole("button", { name: "Salvar e entrar" }));
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/conversas"));
  });

  it("sem sessão volta ao login, e quem já tem senha vai para a sua tela", async () => {
    await renderApp(<FirstAccessPage />);
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/login"));
    navigation.reset();
    await renderApp(<FirstAccessPage />, { as: "marina" });
    await waitFor(() => expect(navigation.router.replace).toHaveBeenCalledWith("/painel"));
  });
});
