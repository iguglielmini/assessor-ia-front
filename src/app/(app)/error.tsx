"use client";

import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/api/errors";

export default function CompanyError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto mt-16 flex max-w-md flex-col items-center gap-4 text-center">
      <h1 className="font-display text-2xl font-semibold">Algo não carregou</h1>
      <p className="text-sm text-muted-foreground">{errorMessage(error)}</p>
      <Button onClick={reset}>Tentar de novo</Button>
    </div>
  );
}
