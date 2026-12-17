// Al volver a la app después de unos días: qué pasó mientras tanto, en una frase.

import type { Movimiento } from "./tipos";

/** Desde cuántas horas sin abrir la app se muestra el resumen. */
export const HORAS_AUSENCIA = 48;
export const CLAVE_ULTIMA_VISITA = "billetera.ultimaVisita";

export interface DeVuelta {
  /** Cuándo fue la última visita (ISO). */
  desde: string;
  cantidad: number;
  monto: number;
  /** Cuántos cargó cada uno (solo los que cargaron algo). */
  porPersona: { miembroId: string; cantidad: number }[];
}

/**
 * Lo cargado desde la última visita, si pasaron al menos HORAS_AUSENCIA. Solo gastos (lo que
 * entra no suma al monto, sí a la cantidad). null si no hace falta mostrar nada.
 */
export function resumenDeVuelta(movimientos: Movimiento[], ultimaVisita: string | null, ahora: Date): DeVuelta | null {
  if (!ultimaVisita) return null;
  const desde = new Date(ultimaVisita);
  if (Number.isNaN(desde.getTime()) || ahora.getTime() - desde.getTime() < HORAS_AUSENCIA * 3_600_000) return null;
  const nuevos = movimientos.filter((m) => new Date(m.creadoEn) > desde);
  const cuenta = new Map<string, number>();
  for (const m of nuevos) cuenta.set(m.pagoPor, (cuenta.get(m.pagoPor) ?? 0) + 1);
  return {
    desde: ultimaVisita,
    cantidad: nuevos.length,
    monto: nuevos.reduce((a, m) => a + Math.max(m.monto, 0), 0),
    porPersona: [...cuenta].map(([miembroId, cantidad]) => ({ miembroId, cantidad })),
  };
}
