"use client";

import { createContext, useContext } from "react";
import type { CambiosMovimiento, CambiosPagoFijo, NuevaTarjeta, NuevoMovimiento, NuevoPagoFijo } from "./operaciones";
import type { Datos, Mes } from "./tipos";

export interface Billetera {
  modo: "demo" | "nube";
  datos: Datos;
  /** Miembro que usa la app. En modo nube es el de la cuenta con la que se entró. */
  usuarioId: string;
  /** Solo en modo demo: cambiar quién usa la app sin login. */
  setUsuarioId?: (id: string) => void;
  mes: Mes;
  setMes: (mes: Mes) => void;
  agregarMovimiento: (m: NuevoMovimiento) => void;
  /** Corregir monto o detalle de un gasto cargado. Si venía de un pago fijo, el pago toma el monto nuevo. */
  editarMovimiento: (id: string, cambios: CambiosMovimiento) => void;
  borrarMovimiento: (id: string) => void;
  /**
   * Con `monto`, ese mes se paga con ese monto (la cuota que mandó el banco).
   * En un préstamo en dólares, `usd` son los dólares que se pagaron (`monto`, los pesos).
   */
  marcarPagado: (pagoFijoId: string, mes: Mes, monto?: number, usd?: number) => void;
  desmarcarPagado: (pagoFijoId: string, mes: Mes) => void;
  /** Crea una categoría para los dos y devuelve su id (para elegirla al toque). */
  agregarCategoria: (nombre: string) => string;
  /** En modo nube vale desde el mes elegido en adelante. */
  actualizarTecho: (categoriaId: string, techo: number) => void;
  /** Vale desde el mes elegido: los meses anteriores no cambian. */
  actualizarIngreso: (ingresoId: string, monto: number) => void;
  actualizarPagoFijo: (pagoFijoId: string, cambios: CambiosPagoFijo) => void;
  /** Cambiar el nombre. No toca montos ni el pasado (los gastos siguen la categoría por id). */
  renombrarCategoria: (categoriaId: string, nombre: string) => void;
  /** Ícono de la categoría, para los dos. null vuelve al que se adivina por el nombre. */
  cambiarIconoCategoria: (categoriaId: string, icono: string | null) => void;
  renombrarIngreso: (ingresoId: string, concepto: string) => void;
  /** Pago fijo nuevo, desde el mes elegido (los meses anteriores no cambian). */
  agregarPagoFijo: (nuevo: NuevoPagoFijo) => void;
  /** Tarjeta de crédito nueva; devuelve su id (para elegirla al toque). */
  agregarTarjeta: (t: NuevaTarjeta) => string;
  actualizarTarjeta: (tarjetaId: string, cambios: Partial<NuevaTarjeta>) => void;
  /** Sus compras quedan sin tarjeta, no se borran. */
  borrarTarjeta: (tarjetaId: string) => void;
  importarDatos: (d: Datos) => Promise<void>;
  /** Foto de perfil de cualquiera de los dos (null la saca). En modo nube la ven los dos. */
  guardarFoto: (miembroId: string, foto: string | null) => void;
  reiniciarDemo?: () => void;
  cerrarSesion?: () => void;
  /** El ojito: montos ocultos en este celular. */
  montosOcultos: boolean;
  alternarMontosOcultos: () => void;
  /** Email de la cuenta (modo nube). */
  email?: string;
}

export const ContextoBilletera = createContext<Billetera | null>(null);

export function useBilletera() {
  const ctx = useContext(ContextoBilletera);
  if (!ctx) throw new Error("useBilletera fuera de <ProveedorBilletera>");
  return ctx;
}

export function PantallaCentrada({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-dvh place-items-center px-6 text-center text-sm text-tenue">{children}</div>;
}
