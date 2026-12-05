import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, jest } from "@jest/globals";

import { aiApi } from "@/features/ai/api";
import { SetupTab } from "@/features/ai/components/setup-tab";
import { getAiConfig } from "@/lib/api/mock/ai";

function renderSetupTab() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <SetupTab config={getAiConfig()} />
    </QueryClientProvider>,
  );
}

describe("configuração de provedores e orçamento de IA", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("permite trocar uma chave e salva o valor digitado", async () => {
    const saveKey = jest.spyOn(aiApi, "saveKey").mockResolvedValue(getAiConfig());
    renderSetupTab();

    fireEvent.click(screen.getAllByRole("button", { name: "Trocar chave" })[0]);
    fireEvent.change(screen.getByLabelText("Chave de API"), {
      target: { value: "sk-proj-abcdefghijklmnopqrstuvWXYZ" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Validar e salvar" }));

    await waitFor(() => expect(saveKey).toHaveBeenCalledWith("openai", "sk-proj-abcdefghijklmnopqrstuvWXYZ"));
  });

  it("converte o valor digitado em reais antes de salvar o orçamento", async () => {
    const saveBudget = jest.spyOn(aiApi, "saveBudget").mockResolvedValue(getAiConfig());
    renderSetupTab();

    fireEvent.change(screen.getByLabelText("Limite por mês (R$)"), { target: { value: "750,50" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar orçamento" }));

    await waitFor(() => expect(saveBudget).toHaveBeenCalledWith({ monthlyLimit: 750.5, onLimit: "alert" }));
  });

  it("avisa que rebaixar não muda nada nas etapas que já estão no modelo mais econômico", () => {
    const config = getAiConfig();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { rerender } = render(
      <QueryClientProvider client={queryClient}>
        <SetupTab config={config} />
      </QueryClientProvider>,
    );
    // Só avisar: nenhum aviso de rebaixamento.
    expect(screen.queryByText(/já estão no modelo mais econômico/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /modelos mais econômicos/ }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Recepção, Assistentes e Leitura de documentos já estão no modelo mais econômico: nelas, trocar de modelo não muda nada e só o aviso vale.",
    );

    // Orçamento salvo com rebaixamento: cada etapa no mais barato também avisa no próprio cartão.
    const saved = { ...config, budget: { ...config.budget, onLimit: "downgrade" as const } };
    rerender(
      <QueryClientProvider client={queryClient}>
        <SetupTab config={saved} />
      </QueryClientProvider>,
    );
    expect(screen.getAllByText(/Esta etapa já está no modelo mais econômico/)).toHaveLength(3);

    const one = { ...saved, stages: saved.stages.map((s) => ({ ...s, atCheapest: s.stage === "router" })) };
    rerender(
      <QueryClientProvider client={queryClient}>
        <SetupTab config={one} />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Recepção já está no modelo mais econômico: nela,");

    const all = { ...saved, stages: saved.stages.map((s) => ({ ...s, atCheapest: true })) };
    rerender(
      <QueryClientProvider client={queryClient}>
        <SetupTab config={all} />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent(/^Todas as etapas já estão no modelo mais econômico/);
  });
});
