import "@test/mock-api";
import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import SettingsPage from "@/app/(app)/configuracoes/page";
import { sessionKey } from "@/features/auth/hooks";
import type { SessionUser } from "@/features/auth/types";
import { noticePreview } from "@/features/settings/types";
import { resetSettings } from "@/lib/api/mock/settings";
import { renderApp } from "@test/render";

beforeEach(() => resetSettings());

describe("Configurações", () => {
  it("renomeia a empresa e atualiza a sessão", async () => {
    const { user, queryClient } = await renderApp(<SettingsPage />, { as: "admin" });
    const section = (await screen.findByRole("heading", { name: "Empresa" })).closest("section")!;
    const field = await within(section).findByLabelText("Nome da empresa");
    await waitFor(() => expect(field).toHaveValue("Aurora Calçados"));
    expect(within(section).getByRole("button", { name: "Salvar nome" })).toBeDisabled();

    await user.clear(field);
    await user.type(field, "A");
    await user.click(within(section).getByRole("button", { name: "Salvar nome" }));
    expect(within(section).getByText(/de 2 a 80 caracteres/)).toBeInTheDocument();

    await user.clear(field);
    await user.type(field, "Aurora Nordeste");
    await user.click(within(section).getByRole("button", { name: "Salvar nome" }));
    expect(await screen.findByText("Nome da empresa atualizado.")).toBeInTheDocument();
    await waitFor(() =>
      expect(queryClient.getQueryData<SessionUser>(sessionKey)?.company.name).toBe("Aurora Nordeste"),
    );
    expect(within(section).getByRole("button", { name: "Salvar nome" })).toBeDisabled();
  });

  it("muda o assessor com a prévia do aviso de privacidade", async () => {
    const { user } = await renderApp(<SettingsPage />, { as: "admin" });
    const section = (await screen.findByRole("heading", { name: "Assessor" })).closest("section")!;
    const name = await within(section).findByLabelText("Nome do assessor");
    const url = within(section).getByLabelText("Link da política de privacidade");
    expect(name).toHaveValue("Bidu");
    expect(within(section).getByText(/Sou o Bidu, o seu assessor IA/)).toBeInTheDocument();

    await user.clear(name);
    await user.type(name, "Lia");
    expect(within(section).getByText(/Sou o Lia, o seu assessor IA/)).toBeInTheDocument();
    await user.clear(url);
    await user.type(url, "site sem https");
    await user.click(within(section).getByRole("button", { name: "Salvar assessor" }));
    expect(within(section).getByText(/começando com https/)).toBeInTheDocument();

    await user.clear(url);
    await user.click(within(section).getByRole("button", { name: "Salvar assessor" }));
    expect(await screen.findByText("Assessor atualizado.")).toBeInTheDocument();
    expect(
      within(section).getByText(
        "Oi! Sou o Lia, o seu assessor IA. Suas mensagens ficam guardadas para a gente te atender.",
      ),
    ).toBeInTheDocument();

    await user.type(name, "na");
    await user.click(within(section).getByRole("button", { name: "Descartar" }));
    expect(name).toHaveValue("Lia");
  });

  it("gerente não vê a tela", async () => {
    await renderApp(<SettingsPage />, { as: "marina" });
    expect(await screen.findByText("Você não tem acesso a esta área")).toBeInTheDocument();
  });

  it("prévia sem nome e sem link", () => {
    expect(noticePreview("  ", "")).toBe(
      "Oi! Sou o …, o seu assessor IA. Suas mensagens ficam guardadas para a gente te atender.",
    );
    expect(noticePreview("Bia", " https://x.com ")).toMatch(/Saiba mais em https:\/\/x\.com\.$/);
  });
});
