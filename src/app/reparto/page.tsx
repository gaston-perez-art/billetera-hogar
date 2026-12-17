"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Icono, IconoCategoria, ICONOS } from "@/components/Iconos";
import { Avatar, Cifras, Encabezado, MontoGrande, MontoQueda } from "@/components/ui";
import { estadisticasPersona, ingresosDelMes, planMes, previstoPorTipo, repartoMes, type EstadisticasPersona, type RepartoMiembro } from "@/lib/calculos";
import { fechaCorta, hoy, mesDe, nombreMes, pesos, sumarMeses } from "@/lib/formato";
import { SaldoFijo } from "@/components/SaldoFijo";
import { FilaCierre } from "@/components/Cierre";
import { datoCurioso, FUENTE_URL } from "@/lib/indec";
import { prepararFoto, useFotos } from "@/lib/fotos";
import { useBilletera } from "@/lib/store";

const CAMARA = ["M4 8h3l2-3h6l2 3h3v11H4z", "M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"];

export default function Reparto() {
  const { datos, mes } = useBilletera();
  const { previsto, miembros } = repartoMes(datos, mes);
  const { fijos, variables } = previstoPorTipo(datos, mes);
  const entra = ingresosDelMes(datos, mes);
  const [a, b] = miembros;
  const futuro = mes > mesDe(hoy());
  // Es lo previsto (por categoría, el techo o lo gastado si se pasaron), no lo gastado: sobre eso
  // se reparte. Se dice con esas palabras y debajo va lo gastado, el mismo número de Categorías.
  const etiqueta = futuro ? "Gastos previstos, entre los dos" : "Previsto para el mes, entre los dos";
  const plan = planMes(datos, mes);
  const yaGastaron = plan.gastado + plan.extra;

  return (
    <>
      <Encabezado titulo="Reparto" />
      <SaldoFijo monto={previsto} etiqueta={etiqueta}>
      <TarjetaQueGira
        frente={
          <>
            <MontoGrande monto={previsto} className="self-center text-[40px]" />
            <p className="mt-2 text-[14px] text-tenue">{etiqueta}</p>
            {!futuro && <p className="mt-1 text-[13px] text-tenue tabular-nums">Ya gastaron {pesos(yaGastaron, { ceroComoGuion: false })}</p>}
            <div className="mt-5 border-t border-linea pt-4">
              {a && b && (
                <div className="mb-5 flex items-center gap-3">
                  <Avatar id={a.miembroId} nombre={a.nombre} tamano={36} />
                  <div className="flex-1">
                    <div className="flex h-2 gap-1">
                      <span className="rounded-full bg-marca" style={{ width: `${a.proporcion * 100}%` }} />
                      <span className="rounded-full bg-marca/35" style={{ width: `${b.proporcion * 100}%` }} />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[13px] font-semibold">
                      <span>{Math.round(a.proporcion * 100)}%</span>
                      <span className="text-tenue">{Math.round(b.proporcion * 100)}%</span>
                    </div>
                  </div>
                  <Avatar id={b.miembroId} nombre={b.nombre} tamano={36} />
                </div>
              )}
              <Cifras
                items={[
                  { etiqueta: "Fijos", valor: pesos(fijos) },
                  { etiqueta: "Variables", valor: pesos(variables) },
                ]}
              />
            </div>
          </>
        }
        dorso={<Ingresos entra={entra} miembros={miembros} />}
        etiqueta={(vuelta) => (vuelta ? "Tarjeta de ingresos. Tocá para volver a los gastos del mes" : "Tarjeta de gastos. Tocá para ver cuánto entra")}
        pistas={{
          frente: (
            <>
              Tocá para ver cuánto entra
              <Icono trazo={ICONOS.adelante} className="size-4" />
            </>
          ),
          dorso: (
            <>
              <Icono trazo={ICONOS.atras} className="size-4" />
              Volver a los gastos
            </>
          ),
        }}
      />
      </SaldoFijo>
      <FilaCierre />

      <p className="mx-5 mt-7 text-[13px] leading-5 text-tenue">Cada uno pone para la casa según lo que gana. Lo que sobra después de poner su parte es de cada uno.</p>

      <main className="mt-5 space-y-4 px-5">
        {miembros.map((m) => (
          <TarjetaPersona
            key={m.miembroId}
            m={m}
            fijos={fijos * m.proporcion}
            variables={variables * m.proporcion}
            estadisticas={estadisticasPersona(datos, mes, m.miembroId, sumarMeses(mes, -1))}
            mesAnterior={nombreMes(sumarMeses(mes, -1)).split(" ")[0].toLowerCase()}
            mesActual={nombreMes(mes).split(" ")[0]}
            futuro={futuro}
          />
        ))}
      </main>
    </>
  );
}

/**
 * Tarjeta de cada uno. Al tocarla muestra en qué gasta, en el mismo lugar y sin cambiar
 * de alto: las estadísticas tapan la cara del reparto, que sigue marcando el tamaño.
 */
function TarjetaPersona({
  m,
  fijos,
  variables,
  estadisticas,
  mesAnterior,
  mesActual,
  futuro,
}: {
  m: RepartoMiembro;
  fijos: number;
  variables: number;
  estadisticas: EstadisticasPersona;
  mesAnterior: string;
  mesActual: string;
  futuro: boolean;
}) {
  const avance = m.leToca > 0 ? Math.min(m.puso / m.leToca, 1) : 0;
  const d = Math.round(m.diferencia);
  const sobrante = Math.round(m.leQuedaPlan);

  return (
    <TarjetaQueGira
      mismoAlto
      className="mx-0 mt-0"
      cara="p-5 text-left"
      etiqueta={(vuelta) => (vuelta ? `En qué gasta ${m.nombre}. Tocá para volver al reparto` : `Reparto de ${m.nombre}. Tocá para ver en qué gasta`)}
      frente={
      <>
      <div className="flex items-center gap-3">
        <FotoEditable id={m.miembroId} nombre={m.nombre} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] font-bold leading-tight">{m.nombre}</h2>
          <p className="mt-0.5 text-[13px] text-tenue tabular-nums">
            Gana {pesos(m.ingresa)}, pone el {Math.round(m.proporcion * 100)}%
          </p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-relleno text-texto" aria-hidden>
          <Icono trazo={ICONOS.categorias} className="size-[18px]" />
        </span>
      </div>

      <dl className="mt-5 space-y-2.5 text-[15px] tabular-nums">
        <Renglon etiqueta="Le toca poner" valor={pesos(m.leToca)} fuerte />
        <Renglon etiqueta="Fijos" valor={pesos(fijos)} sangria />
        <Renglon etiqueta="Variables" valor={pesos(variables)} sangria />
      </dl>

      <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-linea pt-4 text-[15px]">
        <span>
          <span className="block text-tenue">Lleva puesto</span>
          <span className="mt-0.5 block text-[13px] text-tenue">{Math.round(avance * 100)}% de lo que le toca</span>
        </span>
        <span className="font-semibold tabular-nums">{pesos(m.puso, { ceroComoGuion: false })}</span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-marca-suave p-3.5">
          <p className="text-[13px] text-tenue">{sobrante >= 0 ? `Queda para ${m.nombre}` : "No le alcanza"}</p>
          <p className={`mt-1 text-[18px] font-bold tabular-nums ${sobrante >= 0 ? "text-marca" : "text-pasaste"}`}>{pesos(Math.abs(m.leQuedaPlan), { ceroComoGuion: false })}</p>
          <p className="mt-0.5 text-[12px] leading-4 text-tenue">{sobrante >= 0 ? "Lo que gana menos su parte de la casa" : "Su parte de la casa supera lo que gana"}</p>
        </div>
        <div className="rounded-2xl bg-relleno p-3.5">
          <p className="text-[13px] text-tenue">Tiene hoy</p>
          <p className={`mt-1 text-[18px] font-bold tabular-nums ${Math.round(m.leQuedaReal) < 0 ? "text-pasaste" : ""}`}>{pesos(m.leQuedaReal, { ceroComoGuion: false })}</p>
          <p className="mt-0.5 text-[12px] leading-4 text-tenue">Lo que le entró menos lo que ya puso</p>
        </div>
      </div>

      <div className="mt-4 border-t border-linea pt-4">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">{d > 0 ? "Le falta poner" : d < 0 ? "Puso de más" : "Está al día"}</span>
          <MontoQueda monto={m.diferencia} className="text-[17px] font-bold" />
        </div>
        {d < 0 && (
          <p className="mt-1 text-[13px] leading-5 text-tenue">
            Puso {pesos(-m.diferencia)} más que su parte: eso sale de lo que le queda para {m.nombre}. Al cerrar el mes, se compensa entre los dos.
          </p>
        )}
      </div>
      </>
      }
      dorso={<EnQueGasta nombre={m.nombre} id={m.miembroId} e={estadisticas} mesAnterior={mesAnterior} mesActual={mesActual} futuro={futuro} />}
    />
  );
}

/** La otra cara de la tarjeta de cada uno: en qué categorías gastó este mes (todas), con palabras y sin barras. */
function EnQueGasta({
  nombre,
  id,
  e,
  mesAnterior,
  mesActual,
  futuro,
}: {
  nombre: string;
  id: string;
  e: EstadisticasPersona;
  mesAnterior: string;
  mesActual: string;
  futuro: boolean;
}) {
  const cambio = e.totalAnterior > 0 ? Math.round(((e.total - e.totalAnterior) / e.totalAnterior) * 100) : null;
  const comparacion =
    cambio === null
      ? null
      : cambio === 0
        ? `Igual que en ${mesAnterior}`
        : `${Math.abs(cambio)}% ${cambio > 0 ? "más" : "menos"} que en ${mesAnterior}`;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-3">
        <Avatar id={id} nombre={nombre} tamano={40} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-bold leading-tight">En qué gasta {nombre}</h2>
          <p className="mt-0.5 text-[13px] text-tenue">
            <span className="capitalize">{mesActual}</span>, pagos fijos incluidos
          </p>
        </div>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-relleno text-texto" aria-hidden>
          <Icono trazo={ICONOS.cerrar} className="size-[18px]" />
        </span>
      </div>

      {e.cantidad === 0 ? (
        <p className="m-auto px-4 text-center text-[15px] text-tenue">{futuro ? <><span className="capitalize">{mesActual}</span> todavía no empezó.</> : <>No cargó gastos en {mesActual}.</>}</p>
      ) : (
        <>
          <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-linea pt-4">
            <span>
              <span className="block text-[15px] text-tenue">
                En {e.categorias.length === 1 ? "1 categoría" : `${e.categorias.length} categorías`}
              </span>
              <span className="mt-0.5 block text-[13px] text-tenue">
                {[e.cantidad === 1 ? "1 gasto" : `${e.cantidad} gastos`, comparacion?.toLowerCase()].filter(Boolean).join(", ")}
              </span>
            </span>
            <span className="text-[20px] font-bold tabular-nums">{pesos(e.total, { ceroComoGuion: false })}</span>
          </div>

          {/*
            Todas las categorías en las que gastó, de mayor a menor. La tarjeta no cambia de alto:
            si no entran, la lista se desliza adentro (con un desvanecido abajo que avisa que hay más).
            Deslizar no da vuelta la tarjeta; solo un toque.
          */}
          <ListaCategorias categorias={e.categorias} />

          <div className="mt-3 border-t border-linea pt-3">
            {e.mayor && (
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-[13px] text-tenue">Su compra más grande, sin fijos</span>
                  <span className="mt-0.5 block truncate text-[15px] font-medium">
                    {e.mayor.detalle || "Sin detalle"}, el {fechaCorta(e.mayor.fecha).slice(0, 5)}
                  </span>
                </span>
                <span className="shrink-0 text-[15px] font-semibold tabular-nums">{pesos(e.mayor.monto)}</span>
              </div>
            )}
            {e.pagosFijos.length > 0 && (
              <p className="mt-2 text-[13px] leading-[18px] text-tenue">
                Pagó {pesos(e.fijos)} de fijos: {listaDeFijos(e.pagosFijos.map((p) => p.concepto))}.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/** Lista de categorías del dorso: entra en el alto que queda y, si sobra, se desliza adentro. */
function ListaCategorias({ categorias }: { categorias: EstadisticasPersona["categorias"] }) {
  const lista = useRef<HTMLUListElement>(null);
  const [masAbajo, setMasAbajo] = useState(false);
  useLayoutEffect(() => {
    const el = lista.current;
    if (!el) return;
    const medir = () => setMasAbajo(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    el.addEventListener("scroll", medir, { passive: true });
    return () => {
      obs.disconnect();
      el.removeEventListener("scroll", medir);
    };
  }, [categorias]);
  return (
    <div className="relative mt-2 flex min-h-0 flex-1 flex-col">
      <ul ref={lista} className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categorias.map((c) => (
          <li key={c.categoria.id} className="flex items-center gap-2 py-1">
            <IconoCategoria nombre={c.categoria.nombre} icono={c.categoria.icono} tamano="sm" />
            <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{c.categoria.nombre}</span>
            <span className="w-9 shrink-0 text-right text-[13px] text-tenue tabular-nums">{c.parte < 0.01 ? "<1%" : `${Math.round(c.parte * 100)}%`}</span>
            <span className="min-w-[4.5rem] shrink-0 text-right text-[15px] font-semibold tabular-nums">{pesos(c.monto)}</span>
          </li>
        ))}
      </ul>
      {masAbajo && (
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex h-12 items-end justify-center bg-gradient-to-t from-tarjeta via-tarjeta/85 to-transparent">
          <Icono trazo={ICONOS.adelante} className="size-4 rotate-90 text-tenue" />
        </span>
      )}
    </div>
  );
}

function Renglon({ etiqueta, valor, fuerte = false, sangria = false }: { etiqueta: string; valor: string; fuerte?: boolean; sangria?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between ${sangria ? "pl-3 text-[14px]" : ""}`}>
      <dt className={fuerte ? "font-semibold" : "text-tenue"}>{etiqueta}</dt>
      <dd className={fuerte ? "font-bold" : "text-tenue"}>{valor}</dd>
    </div>
  );
}

/** Avatar que se toca para cargar una foto. Se guarda con los datos del hogar: la ven los dos. */
function FotoEditable({ id, nombre }: { id: string; nombre: string }) {
  const { fotos, setFoto } = useFotos();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <label className="relative block cursor-pointer rounded-full" aria-label={fotos[id] ? `Cambiar foto de ${nombre}` : `Agregar foto de ${nombre}`}>
        <Avatar id={id} nombre={nombre} tamano={52} />
        <span className="absolute -bottom-0.5 -right-0.5 grid size-6 place-items-center rounded-full bg-tarjeta text-texto ring-2 ring-tarjeta">
          <Icono trazo={CAMARA} className="size-4" />
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const archivo = e.target.files?.[0];
            e.target.value = "";
            if (!archivo) return;
            try {
              setFoto(id, await prepararFoto(archivo));
              setError(null);
            } catch (err) {
              setError(err instanceof Error ? err.message : "No se pudo cargar la foto.");
            }
          }}
        />
      </label>
      {error && <p className="absolute left-0 top-full mt-1 w-48 text-[12px] text-pasaste">{error}</p>}
    </div>
  );
}

/**
 * Tarjeta que se da vuelta al tocarla, como la del perfil de Airbnb.
 * La tarjeta toma el alto de la cara visible: la otra sale del flujo. El cambio de alto
 * se hace a mitad del giro, cuando la tarjeta está de canto y no se ve.
 * Con `mismoAlto`, el dorso ocupa el alto del frente y la tarjeta no cambia de tamaño.
 * Con `pistas`, cada cara lleva abajo el texto que dice qué pasa al tocarla.
 */
function TarjetaQueGira({
  frente,
  dorso,
  pistas,
  etiqueta,
  mismoAlto = false,
  className = "mx-5 mt-4",
  cara: claseCara = "px-5 pb-5 pt-6 text-center",
}: {
  frente: React.ReactNode;
  dorso: React.ReactNode;
  pistas?: { frente: React.ReactNode; dorso: React.ReactNode };
  etiqueta: (vuelta: boolean) => string;
  mismoAlto?: boolean;
  className?: string;
  cara?: string;
}) {
  const [vuelta, setVuelta] = useState(false);
  const caraFrente = useRef<HTMLSpanElement>(null);
  const caraDorso = useRef<HTMLSpanElement>(null);
  const [alto, setAlto] = useState<number>();
  // La tarjeta cambia de alto al mismo ritmo que gira: empuja lo de abajo en vez de taparlo.
  useLayoutEffect(() => {
    const visible = (vuelta && !mismoAlto ? caraDorso : caraFrente).current;
    if (!visible) return;
    const medir = () => setAlto(visible.offsetHeight);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(visible);
    return () => obs.disconnect();
  }, [vuelta, mismoAlto]);
  const cara = `absolute inset-x-0 top-0 flex flex-col rounded-3xl superficie shadow-tarjeta ring-1 ring-linea ${claseCara}`;
  const pista = "mt-4 flex items-center justify-center gap-1 text-[13px] font-semibold text-marca";
  const alternar = () => setVuelta((v) => !v);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={alternar}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          alternar();
        }
      }}
      aria-pressed={vuelta}
      aria-label={etiqueta(vuelta)}
      className={`giro block cursor-pointer select-none text-left ${className}`}
    >
      <span className="giro-interior relative block transition-[height] duration-[450ms] ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:transition-none" style={{ height: alto }} data-dada-vuelta={vuelta}>
        <span ref={caraFrente} className={cara} aria-hidden={vuelta}>
          {frente}
          {pistas && <span className={pista}>{pistas.frente}</span>}
        </span>
        <span ref={caraDorso} className={`${cara} ${mismoAlto ? "bottom-0" : ""}`} aria-hidden={!vuelta}>
          {dorso}
          {pistas && <span className={pista}>{pistas.dorso}</span>}
        </span>
      </span>
    </div>
  );
}

/** Dorso: cuánto entra al hogar, de quién, y el dato del INDEC. */
function Ingresos({ entra, miembros }: { entra: number; miembros: RepartoMiembro[] }) {
  const dato = datoCurioso(entra);
  return (
    <>
      <MontoGrande monto={entra} className="self-center text-[40px]" />
      <p className="mt-2 text-[14px] text-tenue">Entra al hogar por mes</p>
      <div className="mt-5 space-y-3 border-t border-linea pt-4 text-left">
        {miembros.map((m) => (
          <div key={m.miembroId} className="flex items-center gap-3">
            <Avatar id={m.miembroId} nombre={m.nombre} tamano={32} />
            <span className="flex-1 text-[15px] font-medium">{m.nombre}</span>
            <span className="text-right">
              <span className="block text-[15px] font-semibold tabular-nums">{pesos(m.ingresa, { ceroComoGuion: false })}</span>
              <span className="block text-[12px] text-tenue">{Math.round(m.proporcion * 100)}% del total</span>
            </span>
          </div>
        ))}
      </div>
      {entra > 0 && (
        <div className="mt-4 rounded-2xl bg-marca-suave px-3.5 py-2.5 text-left">
          <p className="text-[13px] font-semibold leading-[18px] text-marca">{dato.titulo}</p>
          <p className="mt-0.5 text-[12px] leading-4 text-tenue">
            {dato.detalle}{" "}
            <a
              href={FUENTE_URL}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="font-semibold text-marca underline underline-offset-2"
            >
              Ver informe
            </a>
          </p>
        </div>
      )}
    </>
  );
}

/** "Alquiler, Luz y Escuela" o, si son muchos, "Alquiler, Luz y 3 más". */
function listaDeFijos(conceptos: string[]): string {
  if (conceptos.length <= 3) return conceptos.length === 1 ? conceptos[0] : `${conceptos.slice(0, -1).join(", ")} y ${conceptos[conceptos.length - 1]}`;
  return `${conceptos.slice(0, 2).join(", ")} y ${conceptos.length - 2} más`;
}
