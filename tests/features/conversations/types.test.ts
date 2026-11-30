import { describe, expect, it } from "@jest/globals";

import { handoffInputSchema } from "@/features/conversations/types";

describe("contrato de transbordo", () => {
  const validInput = {
    reason: "customer_requested",
    note: "Precisa falar com a equipe",
    assignTo: "queue",
    notifyCustomer: true,
  };

  it("aceita motivo e destino válidos", () => {
    expect(handoffInputSchema.safeParse(validInput).success).toBe(true);
  });

  it("rejeita motivo desconhecido e observação acima do limite", () => {
    expect(handoffInputSchema.safeParse({ ...validInput, reason: "unknown" }).success).toBe(false);
    expect(handoffInputSchema.safeParse({ ...validInput, note: "x".repeat(281) }).success).toBe(false);
  });
});
