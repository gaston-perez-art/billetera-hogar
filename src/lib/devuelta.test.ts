import { describe, expect, it } from "vitest";
import { resumenDeVuelta } from "./devuelta";
import type { Movimiento } from "./tipos";

const mov = (id: string, monto: number, creadoEn: string, pagoPor = "g"): Movimiento =>
  ({ id, fecha: creadoEn.slice(0, 10), monto, categoriaId: "c", detalle: "", pagoPor, creadoEn }) as Movimiento;

describe("resumen al volver", () => {
  const ahora = new Date("2026-12-17T12:00:00Z");
  it("no aparece si no pasaron dos días o si es la primera vez", () => {
    expect(resumenDeVuelta([], null, ahora)).toBeNull();
    expect(resumenDeVuelta([], "2026-12-16T13:00:00Z", ahora)).toBeNull();
  });
  it("cuenta lo cargado desde la última visita; lo que entra no suma al monto", () => {
    const r = resumenDeVuelta(
      [mov("a", 1000, "2026-12-13T10:00:00Z"), mov("b", 5000, "2026-12-15T10:00:00Z", "j"), mov("c", -2000, "2026-12-16T10:00:00Z", "j")],
      "2026-12-14T10:00:00Z",
      ahora,
    );
    expect(r).toMatchObject({ cantidad: 2, monto: 5000, porPersona: [{ miembroId: "j", cantidad: 2 }] });
  });
});
