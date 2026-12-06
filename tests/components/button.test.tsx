import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";
import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";

describe("Button com loading", () => {
  it("desabilita, avisa o leitor de tela e mantém o texto", () => {
    const onClick = jest.fn();
    render(
      <Button loading onClick={onClick}>
        Salvando…
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Salvando…" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector("[data-spinner]")).not.toBeNull();

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("troca o ícone pelo spinner num botão só de ícone", () => {
    render(
      <Button size="icon" aria-label="Enviar resposta" loading>
        <Send data-testid="icone" />
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Enviar resposta" });
    expect(button.className).toContain("[&>svg:not([data-spinner])]:hidden");
    expect(screen.getByTestId("icone")).toBeInTheDocument();
    expect(button.querySelector("[data-spinner]")).not.toBeNull();
  });

  it("sem loading, funciona como antes", () => {
    render(<Button disabled>Salvar</Button>);
    const button = screen.getByRole("button", { name: "Salvar" });
    expect(button).toBeDisabled();
    expect(button).not.toHaveAttribute("aria-busy");
    expect(button.querySelector("[data-spinner]")).toBeNull();
  });
});
