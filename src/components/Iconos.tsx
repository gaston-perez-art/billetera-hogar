// Íconos de línea propios (24×24, trazo 1.6). Todos en el mismo tono: la categoría
// se reconoce por la forma, no por el color.

import { BIBLIOTECA_ICONOS, type IconoDeCategoria } from "./bibliotecaIconos";

type Trazo = string | string[];

const TRAZOS: Record<string, Trazo> = {
  super: ["M3 4h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.2", "M9 20h.01M17 20h.01"],
  delivery: ["M4 8h16l-1.5 11a1 1 0 0 1-1 .9h-11a1 1 0 0 1-1-.9z", "M9 8V6a3 3 0 0 1 6 0v2"],
  nafta: ["M4 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M3 20h11M4 10h9", "M13 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V9l-3-3"],
  uber: ["M5 16v2M19 16v2M4 16h16v-4l-2-5H6l-2 5z", "M4 12h16"],
  casa: ["M3 11l9-7 9 7", "M5 10v10h14V10M10 20v-5h4v5"],
  izan: ["M12 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z", "M8 21v-6l-2-3 3-2h6l3 2-2 3v6"],
  santino: ["M7 8V6a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v2", "M5 8h14v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z", "M9 13h6"],
  entrenamientos: ["M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12"],
  salud: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  personal: ["M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  deuda: ["M3 6h18v12H3z", "M3 10h18M7 15h4"],
  salidas: ["M8 3h8l-1 7a3 3 0 0 1-6 0z", "M12 13v7M8 21h8"],
  jardin: ["M4 20h16M6 20V10l6-5 6 5v10", "M10 20v-4h4v4"],
  seguro: ["M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"],
  otros: ["M5 12h.01M12 12h.01M19 12h.01"],
  chicos: ["M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M3 20a5 5 0 0 1 10 0M11 20a5 5 0 0 1 10 0"],
  entra: ["M12 19V5M6 11l6-6 6 6"],
  banco: ["M3 9l9-5 9 5", "M4 9h16M6 9v8M10 9v8M14 9v8M18 9v8M3 20h18M4 17h16"],
  compensacion: ["M4 8h14l-3-3M20 16H6l3 3"],
  // Chanchito, como las reservas de MP.
  ahorro: ["M4.5 11.5a7 5.5 0 0 1 12.6-3.3H19v3.3l1.5.8v2.4l-1.8.5a6.6 6.6 0 0 1-2.2 2.2V20h-2.6v-1.8h-4V20H7.3v-2.6a5.6 5.6 0 0 1-2.8-5.9z", "M15.5 11h.01M9.5 7.2h3.5"],
};

const CATEGORIAS: Record<string, keyof typeof TRAZOS> = {
  "super y comida": "super",
  delivery: "delivery",
  "nafta y transporte": "nafta",
  uber: "uber",
  "casa y servicios": "casa",
  izan: "izan",
  santino: "santino",
  chicos: "chicos",
  entrenamientos: "entrenamientos",
  salud: "salud",
  personal: "personal",
  deuda: "deuda",
  "salidas con jime": "salidas",
  jardin: "jardin",
  "seguro del auto": "seguro",
  otros: "otros",
  ahorro: "ahorro",
  banco: "banco",
  "sin anotar": "banco",
  compensacion: "compensacion",
};

export function normalizar(nombre: string) {
  return nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function Icono({ trazo, className = "size-5" }: { trazo: Trazo; className?: string }) {
  const paths = Array.isArray(trazo) ? trazo : [trazo];
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Íconos propios que se pueden elegir, con su nombre para el buscador. */
const PROPIOS_ELEGIBLES: { clave: keyof typeof TRAZOS; nombre: string; palabras: string[] }[] = [
  { clave: "super", nombre: "Súper", palabras: ["super", "comida"] },
  { clave: "delivery", nombre: "Delivery", palabras: ["delivery", "pedidos", "rappi"] },
  { clave: "nafta", nombre: "Nafta", palabras: ["nafta", "transporte"] },
  { clave: "uber", nombre: "Auto", palabras: ["uber", "auto"] },
  { clave: "casa", nombre: "Casa", palabras: ["casa", "servicios", "alquiler"] },
  { clave: "izan", nombre: "Hijo", palabras: ["izan", "hijo", "nene"] },
  { clave: "santino", nombre: "Mochila", palabras: ["santino", "mochila"] },
  { clave: "chicos", nombre: "Chicos", palabras: ["chicos", "hijos"] },
  { clave: "entrenamientos", nombre: "Entrenamiento", palabras: ["entrenamiento", "gimnasio"] },
  { clave: "salud", nombre: "Corazón", palabras: ["salud"] },
  { clave: "personal", nombre: "Persona", palabras: ["personal"] },
  { clave: "deuda", nombre: "Deuda", palabras: ["deuda", "cuotas"] },
  { clave: "salidas", nombre: "Copa", palabras: ["salidas", "copa", "trago"] },
  { clave: "jardin", nombre: "Jardín", palabras: ["jardin", "escuela"] },
  { clave: "seguro", nombre: "Escudo", palabras: ["seguro"] },
  { clave: "ahorro", nombre: "Chanchito", palabras: ["ahorro"] },
  { clave: "banco", nombre: "Banco", palabras: ["banco"] },
  { clave: "otros", nombre: "Otros", palabras: ["otros", "varios"] },
];

/** Todo lo que se puede elegir como ícono de categoría: los propios primero, después la biblioteca. */
export const ICONOS_ELEGIBLES: IconoDeCategoria[] = [
  ...PROPIOS_ELEGIBLES.map((i) => ({ ...i, trazo: ([] as string[]).concat(TRAZOS[i.clave]) })),
  ...BIBLIOTECA_ICONOS,
];

const PORCLAVE = new Map(ICONOS_ELEGIBLES.map((i) => [i.clave, i.trazo]));

/** Palabras sueltas, sin tildes ni mayúsculas: "Ropa Jime zara" → ["ropa", "jime", "zara"]. */
export function palabrasDe(texto: string): string[] {
  return normalizar(texto).split(/[^a-z0-9ñ]+/).filter(Boolean);
}

/**
 * El ícono de una categoría: el elegido; si no, el de su nombre (las de siempre); si no, el
 * primero de la biblioteca con una palabra del nombre ("Peluqueria" → tijera). Sin nada, null.
 */
export function iconoDeCategoria(nombre: string, icono?: string | null): string | null {
  if (icono && PORCLAVE.has(icono)) return icono;
  const propio = CATEGORIAS[normalizar(nombre)];
  if (propio) return propio;
  const palabras = palabrasDe(nombre);
  const hallado = BIBLIOTECA_ICONOS.find((i) => i.palabras.some((p) => palabras.includes(p)));
  return hallado?.clave ?? null;
}

/**
 * ¿La categoría coincide con lo buscado? Por su nombre ("pelu" → Peluquería) o por las palabras
 * de su ícono ("corte" → Peluquería, "netflix" → la del ícono de streaming).
 */
export function categoriaCoincide(c: { nombre: string; icono?: string | null }, texto: string): boolean {
  const q = normalizar(texto);
  if (!q) return true;
  if (normalizar(c.nombre).includes(q)) return true;
  if (q.length < 3) return false;
  const clave = iconoDeCategoria(c.nombre, c.icono);
  const icono = ICONOS_ELEGIBLES.find((i) => i.clave === clave);
  return !!icono?.palabras.some((p) => p.startsWith(q));
}

/** Buscar íconos por nombre o palabra clave ("pelo", "nafta", "regalo"). */
export function buscarIconos(texto: string): IconoDeCategoria[] {
  const q = normalizar(texto);
  if (!q) return ICONOS_ELEGIBLES;
  return ICONOS_ELEGIBLES.filter((i) => normalizar(i.nombre).includes(q) || i.palabras.some((p) => p.startsWith(q)));
}

/**
 * Círculo con borde fino y el ícono en línea, sin relleno (como MP): liviano a la vista.
 * Lo que entra lleva el ícono en verde. Sin ícono elegido ni adivinado, muestra la inicial.
 */
export function IconoCategoria({
  nombre,
  icono,
  tamano = "md",
  entra = false,
}: {
  nombre: string;
  icono?: string | null;
  tamano?: "sm" | "md" | "lg";
  entra?: boolean;
}) {
  const clave = entra ? "entra" : iconoDeCategoria(nombre, icono);
  const trazo = clave ? (clave in TRAZOS ? TRAZOS[clave] : PORCLAVE.get(clave)) : undefined;
  const caja = tamano === "lg" ? "size-14" : tamano === "sm" ? "size-8" : "size-11";
  return (
    <span className={`grid shrink-0 place-items-center rounded-full border-[1.5px] border-linea ${entra ? "text-queda" : "text-texto"} ${caja}`}>
      {trazo ? (
        <Icono trazo={trazo} className={tamano === "lg" ? "size-6" : tamano === "sm" ? "size-4" : "size-5"} />
      ) : (
        <span className={`${tamano === "sm" ? "text-[13px]" : "text-[15px]"} font-semibold`}>{nombre.charAt(0).toUpperCase()}</span>
      )}
    </span>
  );
}

export const ICONOS = {
  atras: "M15 6l-6 6 6 6",
  adelante: "M9 6l6 6-6 6",
  abajo: "M6 9l6 6 6-6",
  arriba: "M6 15l6-6 6 6",
  mas: "M12 5v14M5 12h14",
  cerrar: "M6 6l12 12M18 6L6 18",
  // Borrar del teclado: etiqueta que apunta a la izquierda con una cruz.
  borrarTecla: "M21 5H9l-7 7 7 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1zM17 9.5l-5 5M12 9.5l5 5",
  // Engranaje, por convención (las barras con perillas se leían como filtros).
  ajustes: [
    "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
    "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  ],
  inicio: ["M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"],
  categorias: ["M5 20V12M12 20V5M19 20v-9"],
  pagos: ["M4 6h16v14H4z", "M4 10h16M9 3v5M15 3v5"],
  reparto: ["M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"],
  check: "M5 12.5l4.5 4.5L19 7",
  buscar: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "M20 20l-4-4"],
  ojo: ["M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  ojoTachado: ["M3 3l18 18", "M10.6 5.6A10.6 10.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.6 6.6C3.9 8.4 2.5 12 2.5 12s3.5 6.5 9.5 6.5a9.6 9.6 0 0 0 4.5-1.1", "M9.9 9.9a3 3 0 0 0 4.2 4.2"],
  // Exportar: la flecha sale de la bandeja. Importar: entra.
  exportar: ["M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5", "M12 15V4M7.5 8.5 12 4l4.5 4.5"],
  importar: ["M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5", "M12 4v11M7.5 10.5 12 15l4.5-4.5"],
  lapiz: ["M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16z", "M13.5 6.5l4 4"],
  // Tarjeta de crédito: banda y chip.
  tarjeta: ["M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M3 10h18M7 15h3"],
  campana: ["M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z", "M10 20a2 2 0 0 0 4 0"],
} satisfies Record<string, Trazo>;
