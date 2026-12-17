"use client";

// "En qué se fue": un bloque por categoría, alto según su parte del total, como el análisis de
// gastos de MP. Las cuatro más grandes con color; el resto, en "Otras", que se despliega.

import { useState } from "react";
import { Icono, IconoCategoria, ICONOS } from "@/components/Iconos";
import { pesos } from "@/lib/formato";

export interface ParteGasto {
  id: string;
  nombre: string;
  icono?: string | null;
  monto: number;
}

const COLORES = ["bg-bloque-1", "bg-bloque-2", "bg-bloque-3", "bg-bloque-4"];
/** Alto de todo el gráfico, repartido entre los bloques según su parte. */
const ALTO = 300;
const MINIMO = 64;

const porcentaje = (parte: number, total: number) => {
  const p = (parte / total) * 100;
  return p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`;
};

export function BloquesGasto({ partes, alAbrir }: { partes: ParteGasto[]; alAbrir: (id: string) => void }) {
  const [verOtras, setVerOtras] = useState(false);
  const positivas = partes.filter((p) => p.monto > 0).sort((a, b) => b.monto - a.monto);
  const total = positivas.reduce((a, p) => a + p.monto, 0);
  if (total <= 0) return null;
  // Con cinco o menos van todas; si no, cuatro y "Otras".
  const grandes = positivas.length <= 5 ? positivas : positivas.slice(0, 4);
  const otras = positivas.length <= 5 ? [] : positivas.slice(4);
  const montoOtras = otras.reduce((a, p) => a + p.monto, 0);
  const alto = (monto: number) => Math.max(MINIMO, Math.round((monto / total) * ALTO));

  return (
    <div className="flex flex-col gap-[2px] overflow-hidden rounded-2xl text-left" role="list" aria-label="En qué se fue">
      {grandes.map((p, i) => {
        const primero = i === 0;
        return (
          <button
            key={p.id}
            role="listitem"
            onClick={() => alAbrir(p.id)}
            aria-label={`${p.nombre}: ${pesos(p.monto)}, ${porcentaje(p.monto, total)} del total`}
            className={`relative flex w-full flex-col justify-between px-4 py-3 text-left text-sobre-bloque ${COLORES[i] ?? "bg-relleno text-texto"}`}
            style={{ minHeight: alto(p.monto) }}
          >
            <span className="flex items-center gap-2">
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{p.nombre}</span>
                <span className="block text-[14px] tabular-nums opacity-80">{pesos(p.monto)}</span>
              </span>
            </span>
            <span className={`self-end font-bold leading-none tracking-[-0.02em] ${primero ? "text-[40px]" : "text-[24px]"}`}>{porcentaje(p.monto, total)}</span>
          </button>
        );
      })}
      {otras.length > 0 && (
        <div className="bg-relleno">
          <button
            onClick={() => setVerOtras(!verOtras)}
            aria-expanded={verOtras}
            className="flex w-full items-center gap-3 px-4 py-3 text-left"
            style={{ minHeight: alto(montoOtras) }}
          >
            <span className="min-w-0 flex-1 self-start">
              <span className="flex items-center gap-2 text-[15px] font-semibold">
                Otras categorías
                <span className="rounded-full bg-tarjeta px-2 py-0.5 text-[12px] font-semibold">{otras.length}</span>
              </span>
              <span className="block text-[14px] tabular-nums text-tenue">{pesos(montoOtras)}</span>
            </span>
            <span className="flex flex-col items-end justify-between self-stretch">
              <Icono trazo={verOtras ? ICONOS.arriba : ICONOS.abajo} className="size-5 text-tenue" />
              <span className="text-[24px] font-bold leading-none tracking-[-0.02em]">{porcentaje(montoOtras, total)}</span>
            </span>
          </button>
          {verOtras && (
            <ul className="px-2 pb-2">
              {otras.map((p) => (
                <li key={p.id}>
                  <button onClick={() => alAbrir(p.id)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left active:bg-tarjeta">
                    <IconoCategoria nombre={p.nombre} icono={p.icono} tamano="sm" />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{p.nombre}</span>
                    <span className="shrink-0 text-[15px] font-semibold tabular-nums">{pesos(p.monto)}</span>
                    <span className="w-10 shrink-0 text-right text-[13px] text-tenue tabular-nums">{porcentaje(p.monto, total)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
