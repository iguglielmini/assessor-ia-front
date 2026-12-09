"use client";

import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { notificationsSupported } from "../alerts";
import { useAlertsPrefs } from "../alerts-store";

/**
 * Como a pessoa quer ser avisada neste navegador. O aviso na tela e o número no menu valem sempre;
 * aqui se liga a notificação do sistema (pede permissão ao navegador) e o som.
 */
export function AlertsMenu() {
  const desktop = useAlertsPrefs((s) => s.desktop);
  const sound = useAlertsPrefs((s) => s.sound);
  const setDesktop = useAlertsPrefs((s) => s.setDesktop);
  const setSound = useAlertsPrefs((s) => s.setSound);
  const supported = notificationsSupported();

  const toggleDesktop = async (on: boolean) => {
    if (!on) return setDesktop(false);
    const permission =
      Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (permission === "granted") {
      setDesktop(true);
      toast.success("Pronto: você recebe um aviso do sistema quando estiver em outra aba.");
    } else {
      setDesktop(false);
      toast.error("O navegador bloqueou as notificações. Libere nas configurações do site e tente de novo.");
    }
  };

  const on = desktop || sound;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {/* O estado fica escrito ao lado: o sino riscado sozinho não diz nada a quem chega. No celular, só o ícone. */}
        <Button variant="outline" className="max-sm:size-11 max-sm:px-0">
          {on ? <Bell aria-hidden="true" /> : <BellOff aria-hidden="true" />}
          <span className="max-sm:sr-only">
            Avisos <span className="font-normal text-muted-foreground">{on ? "ligados" : "desligados"}</span>
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="font-normal text-muted-foreground">
          Você é avisado quando uma conversa entra na fila, é transferida para você ou o cliente responde.
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem
          checked={desktop}
          disabled={!supported}
          onCheckedChange={(checked) => void toggleDesktop(checked === true)}
          onSelect={(e) => e.preventDefault()}
        >
          {supported ? "Notificação do navegador" : "Notificação do navegador (não disponível aqui)"}
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem
          checked={sound}
          onCheckedChange={(checked) => setSound(checked === true)}
          onSelect={(e) => e.preventDefault()}
        >
          Som ao chegar um aviso
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
