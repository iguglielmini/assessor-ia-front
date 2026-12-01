import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, jest } from "@jest/globals";

import { RolePicker } from "@/features/team/components/role-picker";

describe("seletor de perfil", () => {
  it("expõe os perfis e emite a escolha habilitada", () => {
    const onChange = jest.fn();
    render(<RolePicker value="agent" onChange={onChange} labelledBy="role-label" disabledRoles={["admin"]} />);

    expect(screen.getByRole("radio", { name: /Funcionário/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Administrador/ })).toBeDisabled();
    expect(screen.getByText("Só um administrador pode criar outro.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: /Gerente/ }));
    expect(onChange).toHaveBeenCalledWith("manager");
  });
});
