import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, jest } from "@jest/globals";

import { useUnsavedChangesGuard } from "@/lib/use-unsaved-changes";

function Form({ dirty }: { dirty: boolean }) {
  useUnsavedChangesGuard(dirty);
  return <a href="/painel">Painel</a>;
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("aviso de alterações não salvas", () => {
  it("pergunta antes de sair por um link e fica na tela se a pessoa desistir", () => {
    const confirm = jest.spyOn(window, "confirm").mockReturnValue(false);
    render(<Form dirty />);
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    screen.getByRole("link").dispatchEvent(click);
    expect(confirm).toHaveBeenCalled();
    expect(click.defaultPrevented).toBe(true);
  });

  it("deixa sair quando a pessoa confirma, e não pergunta nada sem alterações", () => {
    const confirm = jest.spyOn(window, "confirm").mockReturnValue(true);
    const { rerender } = render(<Form dirty />);
    const first = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
    screen.getByRole("link").dispatchEvent(first);
    expect(first.defaultPrevented).toBe(false);

    confirm.mockClear();
    rerender(<Form dirty={false} />);
    fireEvent.click(screen.getByRole("link"));
    expect(confirm).not.toHaveBeenCalled();
  });

  it("avisa ao fechar a aba com alterações", () => {
    render(<Form dirty />);
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });
});
