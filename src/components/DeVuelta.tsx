"use client";

// Al abrir la app después de dos días o más: qué cargaron mientras tanto, en una tarjeta que se
// cierra con la X. Así al volver se entiende dónde están parados sin leer toda la pantalla.

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icono, ICONOS } from "@/components/Iconos";
import { CLAVE_ULTIMA_VISITA, resumenDeVuelta, type DeVuelta as Resumen } from "@/lib/devuelta";
import { etiquetaDia, pesos } from "@/lib/formato";
import { useBilletera } from "@/lib/store";

export function DeVuelta() {
  const { datos, usuarioId } = useBilletera();
  const [resumen, setResumen] = useState<Resumen | null>(null);

  useEffect(() => {
    const guardar = () => {
      try {
        localStorage.setItem(CLAVE_ULTIMA_VISITA, new Date().toISOString());
      } catch {
        // Sin storage: no hay resumen al volver.
      }
    };
    try {
      setResumen(resumenDeVuelta(datos.movimientos, localStorage.getItem(CLAVE_ULTIMA_VISITA), new Date()));
    } catch {
      // Sin storage: no se muestra.
    }
    guardar();
    // La última visita es cuando se deja la app, no cuando se abrió.
    const alOcultar = () => document.visibilityState === "hidden" && guardar();
    document.addEventListener("visibilitychange", alOcultar);
    return () => document.removeEventListener("visibilitychange", alOcultar);
    // Solo al entrar: si cambian los datos mientras se ve, la tarjeta no se recalcula.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!resumen) return null;
  const dia = etiquetaDia(resumen.desde.slice(0, 10));
  const desde = `Desde el ${dia.charAt(0).toLowerCase()}${dia.slice(1)}`;
  const nombre = (id: string) => (id === usuarioId ? "vos" : datos.miembros.find((m) => m.id === id)?.nombre ?? "");
  const quienes = resumen.porPersona
    .sort((a, b) => b.cantidad - a.cantidad)
    .map((p) => `${nombre(p.miembroId)} ${p.cantidad}`)
    .join(", ");

  return (
    <section className="relative mx-5 mt-4 rounded-3xl superficie px-5 py-4 pr-12 shadow-tarjeta ring-1 ring-linea">
      <button onClick={() => setResumen(null)} aria-label="Cerrar" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-tenue">
        <Icono trazo={ICONOS.cerrar} className="size-4" />
      </button>
      {resumen.cantidad > 0 ? (
        <>
          <p className="text-[15px] font-semibold leading-5">
            {desde}: {resumen.cantidad === 1 ? "1 gasto nuevo" : `${resumen.cantidad} gastos nuevos`}
            {resumen.monto > 0 && ` por ${pesos(resumen.monto)}`}
          </p>
          {resumen.porPersona.length > 0 && <p className="mt-0.5 text-[14px] text-tenue">Cargaron {quienes}</p>}
        </>
      ) : (
        <>
          <p className="text-[15px] font-semibold leading-5">{desde} no cargaron nada</p>
          <Link href="/cargar" className="mt-1 inline-block text-[14px] font-semibold text-marca">
            ¿Falta algo? Cargar
          </Link>
        </>
      )}
    </section>
  );
}
