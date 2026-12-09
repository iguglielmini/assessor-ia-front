"use client";

import { type Control, Controller, type FieldErrors, type FieldValues, type Path } from "react-hook-form";

import { DateTimeInput } from "@/components/ui/datetime-input";
import { Label } from "@/components/ui/label";

import type { ValidityInput } from "../types";

/** Início e fim da validade, digitados no fuso da empresa. Reutilizado no upload, no texto e no detalhe. */
export function ValidityFields<T extends FieldValues & ValidityInput>({
  control,
  errors,
  timeZoneLabel,
  idPrefix,
}: {
  control: Control<T>;
  errors: FieldErrors<T>;
  timeZoneLabel: string;
  idPrefix: string;
}) {
  const fromError = errors.validFrom?.message as string | undefined;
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
          <Controller
            control={control}
            name={"validFrom" as Path<T>}
            render={({ field }) => (
              <DateTimeInput
                id={`${idPrefix}-from`}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={!!fromError}
                aria-describedby={fromError ? `${idPrefix}-from-error` : undefined}
              />
            )}
          />
          {fromError && (
            <p id={`${idPrefix}-from-error`} className="text-xs text-danger">
              {fromError}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-until`} className="font-normal text-muted-foreground">
            Termina em (não incluso)
          </Label>
          <Controller
            control={control}
            name={"validUntil" as Path<T>}
            render={({ field }) => (
              <DateTimeInput
                id={`${idPrefix}-until`}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                aria-invalid={!!untilError}
                aria-describedby={untilError ? `${idPrefix}-until-error` : undefined}
              />
            )}
          />
          {untilError && (
            <p id={`${idPrefix}-until-error`} className="text-xs text-danger">
              {untilError}
            </p>
          )}
        </div>
      </div>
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
