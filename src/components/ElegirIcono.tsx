"use client";

// Elegir el ícono de una categoría: el que tiene arriba y, al tocarlo, la biblioteca con buscador.

import { useState } from "react";
import { buscarIconos, Icono, IconoCategoria, iconoDeCategoria, ICONOS } from "@/components/Iconos";

export function ElegirIcono({ nombre, valor, onCambio }: { nombre: string; valor: string | null; onCambio: (icono: string | null) => void }) {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const actual = iconoDeCategoria(nombre, valor);
  const iconos = buscarIconos(busqueda);

  return (
    <div className="rounded-2xl bg-relleno">
      <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left">
        <IconoCategoria nombre={nombre} icono={valor} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium">Ícono</span>
          <span className="block text-[13px] text-tenue">{valor ? "Elegido" : actual ? "Puesto solo según el nombre" : "Sin ícono, va la inicial"}</span>
        </span>
        <Icono trazo={abierto ? ICONOS.cerrar : ICONOS.lapiz} className="size-4 shrink-0 text-sutil" />
      </button>

      {abierto && (
        <div className="px-3 pb-4">
          <label className="flex h-11 items-center gap-2 rounded-full bg-tarjeta px-4">
            <Icono trazo={ICONOS.buscar} className="size-[18px] shrink-0 text-tenue" />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar: pelo, nafta, regalo…"
              aria-label="Buscar ícono"
              className="min-w-0 flex-1 bg-transparent text-[16px] font-medium outline-none placeholder:text-sutil"
            />
          </label>
          <div className="mt-3 grid grid-cols-6 gap-1" role="radiogroup" aria-label="Íconos">
            {iconos.map((i) => (
              <button
                key={i.clave}
                type="button"
                role="radio"
                aria-checked={actual === i.clave}
                aria-label={i.nombre}
                title={i.nombre}
                onClick={() => onCambio(i.clave)}
                className="grid aspect-square place-items-center rounded-full text-texto aria-checked:bg-marca aria-checked:text-sobre-marca"
              >
                <Icono trazo={i.trazo} className="size-6" />
              </button>
            ))}
          </div>
          {iconos.length === 0 && <p className="mt-3 px-1 text-[14px] text-tenue">No hay íconos con «{busqueda.trim()}». Probá con otra palabra.</p>}
          {valor && (
            <button type="button" onClick={() => onCambio(null)} className="mt-3 px-1 text-[14px] font-semibold text-marca">
              Volver al ícono automático
            </button>
          )}
        </div>
      )}
    </div>
  );
}
