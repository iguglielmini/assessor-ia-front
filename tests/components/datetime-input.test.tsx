import { describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

import { DateTimeInput, isCompleteDateTime } from "@/components/ui/datetime-input";

function Harness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <label htmlFor="d">Quando</label>
      <DateTimeInput id="d" value={value} onChange={setValue} />
      <output>{value}</output>
    </>
  );
}

describe("DateTimeInput", () => {
  it("mostra em pt-BR e guarda no formato do datetime-local", () => {
    render(<Harness initial="2026-12-10T10:00" />);
    const input = screen.getByLabelText("Quando");
    expect(input).toHaveValue("10/12/2026 10:00");
    fireEvent.change(input, { target: { value: "251220261830" } });
    expect(input).toHaveValue("25/12/2026 18:30");
    expect(screen.getByRole("status")).toHaveTextContent("2026-12-25T18:30");
  });

  it("só a data vale como meia-noite; texto parcial ou data impossível fica incompleto", () => {
    render(<Harness />);
    const input = screen.getByLabelText("Quando");
    fireEvent.change(input, { target: { value: "01022027" } });
    expect(input).toHaveValue("01/02/2027");
    fireEvent.change(input, { target: { value: "01/02/2027 0930" } });
    expect(screen.getByRole("status")).toHaveTextContent("2027-02-01T09:30");
    fireEvent.change(input, { target: { value: "01022027" } });
    fireEvent.blur(input);
    expect(screen.getByRole("status")).toHaveTextContent("2027-02-01T00:00");
    fireEvent.change(input, { target: { value: "3102" } });
    expect(input).toHaveValue("31/02");
    expect(isCompleteDateTime("31/02")).toBe(false);
    fireEvent.change(input, { target: { value: "310220271000" } });
    expect(isCompleteDateTime(screen.getByRole("status").textContent ?? "")).toBe(false);
    fireEvent.change(input, { target: { value: "" } });
    expect(isCompleteDateTime("")).toBe(true);
  });
});
