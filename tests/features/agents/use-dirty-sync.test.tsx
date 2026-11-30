import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "@jest/globals";

import { useDirtySync } from "@/features/agents/components/use-dirty-sync";
import { useAgentsUi } from "@/features/agents/store";

describe("sincronização de alterações não salvas", () => {
  beforeEach(() => useAgentsUi.getState().reset());

  it("atualiza o estado do editor e limpa ao desmontar", () => {
    const { rerender, unmount } = renderHook(({ dirty }) => useDirtySync(dirty), {
      initialProps: { dirty: false },
    });

    expect(useAgentsUi.getState().dirty).toBe(false);
    rerender({ dirty: true });
    expect(useAgentsUi.getState().dirty).toBe(true);

    act(() => unmount());
    expect(useAgentsUi.getState().dirty).toBe(false);
  });
});
