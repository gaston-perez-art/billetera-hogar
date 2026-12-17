"use client";

import { useState } from "react";
import { Icono, IconoCategoria, ICONOS } from "@/components/Iconos";
import { SaldoFijo } from "@/components/SaldoFijo";
import { Cifras, Encabezado, FilaLista, Grupo, Hoja, MontoMovimiento, MontoQueda, Resumen } from "@/components/ui";
import { CATEGORIA_AHORRO, CATEGORIA_COMPENSACION, categoriasDelMes, extrasDelMes, gastosDe, gastosDeCategoria, historialCategoria, pagosDelMes, planMes, textoCuota } from "@/lib/calculos";
import { etiquetaDia, hoy, mesCorto, mesDe, nombreMes, pesos, pesosCortos } from "@/lib/formato";
import type { Mes } from "@/lib/tipos";
import { useBilletera } from "@/lib/store";
import { usePersonaVista } from "@/lib/vista";

export default function Categorias() {
  const persona = usePersonaVista();
  const [abierta, setAbierta] = useState<string | null>(null);
  return (
    <>
      {persona ? <CategoriasDeUno alAbrir={setAbierta} /> : <CategoriasDeLosDos alAbrir={setAbierta} />}
      <DetalleCategoria categoriaId={abierta} alCerrar={() => setAbierta(null)} />
    </>
  );
}

function CategoriasDeLosDos({ alAbrir }: { alAbrir: (id: string) => void }) {
  const { datos, mes } = useBilletera();
  const extras = extrasDelMes(datos, mes);
  const esExtra = new Set(extras.map((e) => e.categoria.id));
  // La plata extra (Uber, rendimientos) va en su grupo: no es gasto.
  const categorias = categoriasDelMes(datos, mes).filter((c) => !esExtra.has(c.categoria.id));
  const plan = planMes(datos, mes);
  const total = categorias.reduce((a, c) => ({ gastado: a.gastado + c.gastado, techo: a.techo + c.techo }), { gastado: 0, techo: 0 });
  // De mayor a menor gasto, como en la vista de cada uno; las que no tienen gastos, por techo.
  const activas = categorias
    .filter((c) => c.techo !== 0 || c.gastado !== 0)
    .sort((a, b) => b.gastado - a.gastado || b.techo - a.techo);
  // Compensación es del cierre del mes, no una categoría de gastos: no se nombra entre las vacías.
  const vacias = categorias.filter((c) => c.techo === 0 && c.gastado === 0 && c.categoria.nombre !== CATEGORIA_COMPENSACION);

  return (
    <>
      <Encabezado titulo="Categorías" conVista />
      <SaldoFijo monto={total.gastado} etiqueta="Gastado en el mes">
        <Resumen etiqueta="Gastado en el mes" monto={total.gastado}>
          <Barra parte={total.gastado} total={total.techo} />
          <div className="mt-2 flex justify-between text-[15px]">
            <span className="text-tenue tabular-nums">Techo {pesos(total.techo)}</span>
            <span className="text-tenue">
              Quedan <MontoQueda monto={plan.paraGastar} className="font-semibold" />
            </span>
          </div>
        </Resumen>
      </SaldoFijo>
      <p className="mx-5 mt-3 text-[13px] leading-5 text-tenue">
        Lo libre de cada categoría ya descuenta los pagos fijos que faltan. Tocá una para ver sus gastos.
      </p>

      <main className="mt-6 space-y-6">
        <Grupo titulo="Por categoría">
          {activas.map(({ categoria, gastado, techo, pendiente, libre }) => {
            const estado =
              categoria.nombre === CATEGORIA_AHORRO
                ? { texto: gastado >= 0 ? `Apartaron ${pesos(gastado, { ceroComoGuion: false })}` : `Retiraron ${pesos(-gastado)}`, alerta: false }
                : estadoCategoria(gastado, techo, pendiente);
            return (
              <button
                key={categoria.id}
                onClick={() => alAbrir(categoria.id)}
                aria-label={`Ver los gastos de ${categoria.nombre}`}
                className="fila flex min-h-16 w-full items-center gap-3 px-4 py-2.5 text-left"
              >
                <IconoCategoria nombre={categoria.nombre} icono={categoria.icono} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{categoria.nombre}</span>
                  <span className={`mt-0.5 block text-[13px] leading-[18px] ${estado.alerta ? "font-semibold text-pasaste" : "text-tenue"}`}>{estado.texto}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className={`block text-[15px] font-semibold tabular-nums ${libre < 0 ? "text-pasaste" : ""}`}>{pesos(Math.abs(libre), { ceroComoGuion: false })}</span>
                  <span className="mt-0.5 block text-[13px] text-tenue">{libre < 0 ? "faltan" : "quedan"}</span>
                </span>
                <Icono trazo={ICONOS.adelante} className="-mr-1 size-4 shrink-0 text-sutil" />
              </button>
            );
          })}
        </Grupo>

        {extras.length > 0 && (
          <Grupo titulo="Plata extra" detalle={`Entró ${pesos(plan.extra)}`}>
            {extras.map((e) => (
              <FilaLista
                key={e.categoria.id}
                onClick={() => alAbrir(e.categoria.id)}
                icono={<IconoCategoria nombre={e.categoria.nombre} icono={e.categoria.icono} />}
                titulo={e.categoria.nombre}
                bajada="Entró este mes"
                valor={<MontoMovimiento monto={-e.monto} />}
              />
            ))}
          </Grupo>
        )}

        {vacias.length > 0 && (
          <p className="px-5 text-[13px] leading-5 text-tenue">
            Sin techo ni gastos este mes: {vacias.map((c) => c.categoria.nombre).join(", ")}.
          </p>
        )}
      </main>
    </>
  );
}

/**
 * Vista de una persona: en qué gastó este mes. Los techos son de los dos, así que acá no se comparan:
 * se dice cuánto fue a cada categoría y qué parte de lo suyo es.
 */
function CategoriasDeUno({ alAbrir }: { alAbrir: (id: string) => void }) {
  const { datos, mes } = useBilletera();
  const persona = usePersonaVista()!;
  const g = gastosDe(datos, mes, persona.id);
  const t = persona.vos
    ? { gasto: "Gastaste este mes", suyo: "de lo tuyo", aclaracion: "Solo lo que cargaste vos, pagos fijos incluidos.", ninguno: "Todavía no cargaste gastos este mes." }
    : { gasto: `Gastó ${persona.nombre} este mes`, suyo: "de lo suyo", aclaracion: `Solo lo que cargó ${persona.nombre}, pagos fijos incluidos.`, ninguno: `${persona.nombre} todavía no cargó gastos este mes.` };
  const top = g.categorias.slice(0, 4);
  return (
    <>
      <Encabezado titulo="Categorías" conVista />
      <SaldoFijo monto={g.gastado} etiqueta={t.gasto}>
        <Resumen etiqueta={t.gasto} monto={g.gastado}>
          {g.gastado > 0 && (
            <div className="mb-4 flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`En qué se fue lo ${persona.vos ? "tuyo" : "suyo"}`}>
              {top.map((c, i) => (
                <span key={c.categoria.id} className={i === 0 ? "bg-marca" : i === 1 ? "bg-marca/60" : i === 2 ? "bg-marca/35" : "bg-sutil"} style={{ flexGrow: c.monto }} />
              ))}
              {g.categorias.length > top.length && <span className="bg-relleno" style={{ flexGrow: g.categorias.slice(top.length).reduce((a, c) => a + c.monto, 0) }} />}
            </div>
          )}
          <Cifras
            items={[
              { etiqueta: "Gastos", valor: g.cantidad },
              { etiqueta: "Más en", valor: g.categorias[0]?.categoria.nombre ?? "–" },
            ]}
          />
        </Resumen>
      </SaldoFijo>
      <p className="mx-5 mt-3 text-[13px] leading-5 text-tenue">{t.aclaracion} Los techos son de los dos: se ven en la vista de la pareja.</p>

      <main className="mt-6">
        {g.categorias.length === 0 ? (
          <p className="px-9 py-10 text-center text-[15px] text-tenue">{t.ninguno}</p>
        ) : (
          <Grupo titulo="Por categoría">
            {g.categorias.map((c) => (
              <FilaLista
                key={c.categoria.id}
                onClick={() => alAbrir(c.categoria.id)}
                icono={<IconoCategoria nombre={c.categoria.nombre} icono={c.categoria.icono} />}
                titulo={c.categoria.nombre}
                bajada={`${c.cantidad === 1 ? "1 gasto" : `${c.cantidad} gastos`}, ${Math.round(c.parte * 100)}% ${t.suyo}`}
                valor={pesos(c.monto)}
              />
            ))}
          </Grupo>
        )}
      </main>
    </>
  );
}

type Orden = "recientes" | "grandes";

/**
 * Revisión de una categoría: sus gastos del mes, ordenados por fecha o por monto, y los pagos
 * fijos que todavía tiene reservados. En la vista de una persona, solo lo que cargó esa persona.
 */
function DetalleCategoria({ categoriaId, alCerrar }: { categoriaId: string | null; alCerrar: () => void }) {
  const { datos, mes, usuarioId } = useBilletera();
  const persona = usePersonaVista();
  const [orden, setOrden] = useState<Orden>("recientes");
  const soloYo = persona !== null;
  const c = categoriasDelMes(datos, mes).find((x) => x.categoria.id === categoriaId);
  const gastos = categoriaId ? gastosDeCategoria(datos, mes, categoriaId, persona?.id) : [];
  const lista = orden === "grandes" ? [...gastos].sort((a, b) => b.monto - a.monto) : gastos;
  const total = gastos.reduce((a, m) => a + m.monto, 0);
  const fijos = pagosDelMes(datos, mes).filter((p) => !p.pagado && p.pagoFijo.categoriaId === categoriaId);
  const miembro = (id: string) => datos.miembros.find((m) => m.id === id)?.nombre ?? "";
  const esExtra = !!c && Math.round(c.gastado) < 0 && c.categoria.nombre !== CATEGORIA_AHORRO;
  const estado = c && (esExtra ? { texto: "Plata extra del mes", alerta: false } : estadoCategoria(c.gastado, c.techo, c.pendiente));

  return (
    <Hoja abierta={categoriaId !== null} alCerrar={alCerrar} titulo={c ? (esExtra ? c.categoria.nombre : `Gastos de ${c.categoria.nombre}`) : "Gastos de la categoría"}>
      {c && (
        <>
          <div className="flex items-center gap-3">
            <IconoCategoria nombre={c.categoria.nombre} icono={c.categoria.icono} tamano="lg" />
            <div className="min-w-0">
              <p className="truncate text-[20px] font-bold tracking-[-0.01em]">{c.categoria.nombre}</p>
              <p className={`text-[14px] ${!soloYo && estado?.alerta ? "font-semibold text-pasaste" : "text-tenue"}`}>
                {persona ? (persona.vos ? "Solo lo que cargaste vos" : `Solo lo que cargó ${persona.nombre}`) : estado?.texto}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-relleno px-4 py-3 text-center">
            <Cifras
              items={
                esExtra && !soloYo
                  ? [
                      { etiqueta: "Entró", valor: <span className="text-queda">{pesos(-c.gastado)}</span> },
                      { etiqueta: "Movimientos", valor: gastos.length },
                    ]
                  : soloYo
                  ? [
                      { etiqueta: persona?.vos ? "Gastaste" : "Gastó", valor: pesos(total, { ceroComoGuion: false }) },
                      { etiqueta: "Gastos", valor: gastos.length },
                    ]
                  : [
                      { etiqueta: "Gastado", valor: pesos(c.gastado, { ceroComoGuion: false }) },
                      { etiqueta: "Techo", valor: c.techo > 0 ? pesos(c.techo) : "Sin techo" },
                      { etiqueta: c.libre < 0 ? "Faltan" : "Quedan", valor: <span className={c.libre < 0 ? "text-pasaste" : ""}>{pesos(Math.abs(c.libre), { ceroComoGuion: false })}</span> },
                    ]
              }
            />
          </div>

          {!esExtra && categoriaId && <HistorialBarras categoriaId={categoriaId} mes={mes} miembroId={persona?.id} />}

          {fijos.length > 0 && (
            <section className="mt-5">
              <h3 className="text-[15px] font-semibold">Pagos fijos que faltan</h3>
              <div className="mt-1">
                {fijos.map((p) => (
                  <div key={p.pagoFijo.id} className="flex items-center justify-between gap-3 py-2 text-[15px]">
                    <span className="min-w-0 truncate">
                      {p.pagoFijo.concepto}
                      <span className="text-tenue">
                        {textoCuota(p.pagoFijo, p.mes) && `, ${textoCuota(p.pagoFijo, p.mes)?.toLowerCase()}`}, vence el {p.pagoFijo.dia}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{pesos(p.monto)}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[15px] font-semibold">{gastos.length === 1 ? "1 gasto" : `${gastos.length} gastos`}</h3>
              {gastos.length > 1 && (
                <div className="flex rounded-full bg-relleno p-0.5" role="radiogroup" aria-label="Ordenar">
                  {(
                    [
                      ["recientes", "Recientes"],
                      ["grandes", "Más grandes"],
                    ] as [Orden, string][]
                  ).map(([valor, texto]) => (
                    <button
                      key={valor}
                      role="radio"
                      aria-checked={orden === valor}
                      onClick={() => setOrden(valor)}
                      className="h-9 rounded-full px-3.5 text-[13px] font-semibold text-tenue aria-checked:bg-marca aria-checked:text-sobre-marca"
                    >
                      {texto}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {gastos.length === 0 ? (
              <p className="py-6 text-center text-[15px] text-tenue">{persona ? (persona.vos ? "No cargaste gastos en esta categoría este mes." : `${persona.nombre} no cargó gastos en esta categoría este mes.`) : "Sin gastos este mes."}</p>
            ) : (
              <div className="-mx-4 mt-1">
                {lista.map((m) => (
                  <FilaLista
                    key={m.id}
                    titulo={m.detalle || c.categoria.nombre}
                    bajada={soloYo || m.pagoPor === usuarioId ? etiquetaDia(m.fecha) : `${etiquetaDia(m.fecha)}, pagó ${miembro(m.pagoPor)}`}
                    valor={<MontoMovimiento monto={m.monto} />}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </Hoja>
  );
}

/** Barra de avance de la tarjeta de arriba (el único gráfico de la pantalla). Rojo si se pasa. */
function Barra({ parte, total }: { parte: number; total: number }) {
  const pasada = parte > total;
  const avance = total > 0 ? Math.min(parte / total, 1) : parte > 0 ? 1 : 0;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-relleno">
      <div className={`h-full rounded-full ${pasada ? "bg-pasaste" : "bg-marca"}`} style={{ width: `${avance * 100}%` }} />
    </div>
  );
}

/**
 * El estado de una categoría con palabras, en lugar de una barra. Si tiene pagos fijos
 * sin pagar, lo dice: esa plata ya está comprometida y no cuenta como libre.
 */
function estadoCategoria(gastado: number, techo: number, pendiente: number): { texto: string; alerta: boolean } {
  const fijos = pendiente > 0 ? `, reservado ${pesos(pendiente)} para fijos` : "";
  if (techo <= 0) return { texto: `${pesos(gastado, { ceroComoGuion: false })} gastado, sin techo`, alerta: false };
  if (gastado > techo) return { texto: `Te pasaste ${pesos(gastado - techo)} del techo`, alerta: true };
  if (techo - gastado < pendiente) return { texto: `No alcanza para los pagos fijos que faltan`, alerta: true };
  const uso = Math.round((gastado / techo) * 100);
  if (gastado <= 0) return { texto: `Sin gastos todavía${fijos}`, alerta: false };
  if (uso >= 80) return { texto: `Ojo, usaron el ${uso}%${fijos}`, alerta: false };
  return { texto: pendiente > 0 ? `Usaron el ${uso}%${fijos}` : `Usaron el ${uso}% de ${pesos(techo)}`, alerta: false };
}

/**
 * Mes por mes, lo que se gastó en la categoría (como el análisis de MP): barras de los últimos
 * meses, la del mes elegido en salmón, y una frase contra el promedio de los anteriores.
 */
function HistorialBarras({ categoriaId, mes, miembroId }: { categoriaId: string; mes: Mes; miembroId?: string }) {
  const { datos } = useBilletera();
  const { meses, promedioAnterior } = historialCategoria(datos, mes, categoriaId, miembroId);
  if (meses.length < 2) return null;
  const maximo = Math.max(...meses.map((m) => m.monto), 1);
  const actual = meses[meses.length - 1].monto;
  const enCurso = mes === mesDe(hoy());
  let frase = "";
  if (promedioAnterior !== null && promedioAnterior > 0) {
    const dif = actual - promedioAnterior;
    const pct = Math.round((Math.abs(dif) / promedioAnterior) * 100);
    frase =
      pct < 5
        ? `${enCurso ? "Van" : "Fue"} parecido al promedio de los meses anteriores (${pesos(promedioAnterior)}).`
        : enCurso && dif < 0
          ? `Van ${pesos(actual, { ceroComoGuion: false })}; el promedio de los meses anteriores es ${pesos(promedioAnterior)}.`
          : `${dif > 0 ? `${pct}% más` : `${pct}% menos`} que el promedio de los meses anteriores (${pesos(promedioAnterior)}).`;
  }
  return (
    <section className="mt-5">
      <h3 className="text-[15px] font-semibold">Mes por mes</h3>
      <div className="mt-3 flex h-36 items-end gap-2" role="img" aria-label={`Gastos por mes: ${meses.map((m) => `${nombreMes(m.mes)} ${pesos(m.monto, { ceroComoGuion: false })}`).join(", ")}`}>
        {meses.map((m, i) => {
          const elegido = i === meses.length - 1;
          const monto = Math.max(m.monto, 0);
          return (
            <div key={m.mes} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
              <span className={`mb-1 whitespace-nowrap text-[11px] font-semibold tabular-nums ${elegido ? "text-texto" : "text-tenue"}`}>{monto > 0 ? pesosCortos(monto) : "–"}</span>
              <div
                className={`w-full max-w-[36px] rounded-[8px] ${elegido ? "bg-marca" : "bg-marca-suave"}`}
                style={{ height: monto > 0 ? `${Math.max((monto / maximo) * 75, 4)}%` : "3px" }}
              />
              <span className={`mt-1.5 text-[12px] capitalize ${elegido ? "font-semibold" : "text-tenue"}`}>{mesCorto(m.mes)}</span>
            </div>
          );
        })}
      </div>
      {frase && <p className="mt-3 text-[14px] leading-5 text-tenue">{frase}</p>}
    </section>
  );
}
