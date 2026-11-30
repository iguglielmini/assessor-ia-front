"use client";

import type { FieldErrors, FieldValues, Path, UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { ValidityInput } from "../types";

/** Início e fim da validade, digitados no fuso da empresa. Reutilizado no upload, no texto e no detalhe. */
export function ValidityFields<T extends FieldValues & ValidityInput>({
  register,
  errors,
  timeZoneLabel,
  idPrefix,
}: {
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  timeZoneLabel: string;
  idPrefix: string;
}) {
  const untilError = errors.validUntil?.message as string | undefined;
  return (
    <fieldset className="@container flex flex-col gap-3">
      <legend className="mb-2 text-sm font-semibold">
        Validade <span className="font-normal text-muted-foreground">(opcional)</span>
      </legend>
      {/* Lado a lado só quando o próprio bloco tem espaço (container query), não pela largura da tela. */}
      <div className="grid gap-3 @md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-from`} className="font-normal text-muted-foreground">
            Começa em
          </Label>
          <Input id={`${idPrefix}-from`} type="datetime-local" {...register("validFrom" as Path<T>)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-until`} className="font-normal text-muted-foreground">
            Termina em (não incluso)
          </Label>
          <Input
            id={`${idPrefix}-until`}
            type="datetime-local"
            aria-invalid={!!untilError}
            aria-describedby={untilError ? `${idPrefix}-until-error` : undefined}
            {...register("validUntil" as Path<T>)}
          />
        </div>
      </div>
      {untilError && (
        <p id={`${idPrefix}-until-error`} className="text-xs text-danger">
          {untilError}
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted-foreground">
        Horário de {timeZoneLabel}. Sem datas, vale a partir de agora e sem prazo. No horário de término, ele deixa de
        ser usado.
      </p>
    </fieldset>
  );
}

/** Nome amigável do fuso para mostrar na tela. */
export function timeZoneLabel(timeZone: string) {
  const known: Record<string, string> = {
    "America/Sao_Paulo": "Brasília",
    "America/Fortaleza": "Fortaleza",
    "America/Recife": "Recife",
    "America/Manaus": "Manaus",
  };
  return known[timeZone] ?? timeZone;
}
