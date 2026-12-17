import { describe, expect, it } from "vitest";
import { buscarIconos, categoriaCoincide, iconoDeCategoria, ICONOS_ELEGIBLES } from "../components/Iconos";
import { cambiarIconoCategoria } from "./operaciones";
import { datosDemo } from "./demo";

describe("íconos de categoría", () => {
  it("las claves no se repiten", () => {
    const claves = ICONOS_ELEGIBLES.map((i) => i.clave);
    expect(new Set(claves).size).toBe(claves.length);
  });

  it("el elegido gana; si no, el de siempre; si no, se adivina por una palabra del nombre", () => {
    expect(iconoDeCategoria("Súper y comida", "regalo")).toBe("regalo");
    expect(iconoDeCategoria("Súper y comida")).toBe("super");
    expect(iconoDeCategoria("Peluqueria")).toBe("tijera");
    expect(iconoDeCategoria("Mascotas")).toBe("pata");
    expect(iconoDeCategoria("Zzz")).toBeNull();
    // Una clave que ya no existe no rompe: vuelve al automático.
    expect(iconoDeCategoria("Mascotas", "no-existe")).toBe("pata");
  });

  it("buscar íconos sin tildes y por palabra clave", () => {
    expect(buscarIconos("peluqueria").map((i) => i.clave)).toContain("tijera");
    expect(buscarIconos("pelu").map((i) => i.clave)).toContain("tijera");
    expect(buscarIconos("netflix").map((i) => i.clave)).toContain("pelicula");
  });

  it("buscar categorías por nombre o por lo que dice su ícono", () => {
    expect(categoriaCoincide({ nombre: "Peluquería" }, "pelu")).toBe(true);
    expect(categoriaCoincide({ nombre: "Peluquería" }, "barberia")).toBe(true);
    expect(categoriaCoincide({ nombre: "Súper y comida" }, "SUPER")).toBe(true);
    expect(categoriaCoincide({ nombre: "Delivery" }, "nafta")).toBe(false);
  });

  it("cambiar el ícono solo toca esa categoría", () => {
    const d = datosDemo("2026-10-01");
    const id = d.categorias[0].id;
    const e = cambiarIconoCategoria(d, id, "regalo");
    expect(e.categorias[0].icono).toBe("regalo");
    expect(e.categorias.slice(1)).toEqual(d.categorias.slice(1));
  });
});
