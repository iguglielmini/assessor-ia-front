"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useChannels } from "../hooks";
import { EventsList } from "./events-list";
import { InternalCard } from "./internal-card";
import { TelegramCard } from "./telegram-card";
import { WhatsappCard } from "./whatsapp-card";

export function ChannelsView() {
  const { data: channels, isPending, isError, refetch } = useChannels();

  return (
    <div className="flex flex-col gap-6">
      {isPending ? (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      ) : isError || !channels ? (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border bg-card p-5 text-sm">
          Não foi possível carregar os canais.
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : (
        // Um cartão por canal, cada um com a sua situação e o próximo passo. Os cartões têm a mesma
        // estrutura, então dá para bater o olho e ver o que falta.
        <div className="grid animate-reveal grid-cols-[minmax(0,1fr)] items-stretch gap-5 md:grid-cols-2 2xl:grid-cols-3">
          <TelegramCard channel={channels.telegram} />
          <WhatsappCard channel={channels.whatsapp} />
          <InternalCard channel={channels.internal} />
        </div>
      )}

      <EventsList />
    </div>
  );
}
