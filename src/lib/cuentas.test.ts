// Todas las pantallas cuentan lo mismo: si un número aparece en dos lugares, es el mismo.
// Y editar algo desde un mes no cambia los meses anteriores.

import { describe, expect, it } from "vitest";
import {
  ahorro,
  alcanceDelMes,
  cierreDelMes,
  extrasDelMes,
  estadisticasPersona,
  categoriasDelMes,
  esCompraEnCuotas,
  cuotaDelMes,
  cuotasEnDolares,
  deudas,
  dolaresPorMes,
  gastosDe,
  saldoDolares,
  restaDeCompra,
  resumenTarjeta,
  pagosDelMes,
  paraGastarPorPersona,
  planMes,
  saldoPorDia,
  repartoMes,
  resumenMes,
} from "./calculos";
import { datosDemo } from "./demo";
import { mesDe, sumarMeses } from "./formato";
import * as op from "./operaciones";
import type { Datos } from "./tipos";

const suma = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const cerca = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.01);

const FECHA = "2026-11-12";
const MES = mesDe(FECHA);
const demo = () => datosDemo(FECHA);

describe("los números coinciden entre pantallas", () => {
  it("Inicio: la resta de la tarjeta cierra", () => {
    const p = planMes(demo(), MES);
    cerca(p.entra - p.gastado - p.faltan - p.paraCadaUno, p.paraGastar);
  });

  it("Inicio: lo de Gastón más lo de Jime es el número grande", () => {
    const d = demo();
    cerca(suma(paraGastarPorPersona(d, MES).map((x) => x.paraGastar)), planMes(d, MES).paraGastar);
  });

  it("Inicio: lo libre de Gastón más lo de Jime es el libre de la pareja", () => {
    const d = demo();
    cerca(suma(paraGastarPorPersona(d, MES).map((x) => x.libre)), planMes(d, MES).sobrante);
  });

  it("Inicio y Reparto: el libre de cada uno es su \"Queda para\" y es su dinero hoy menos lo que le falta poner", () => {
    const d = demo();
    const reparto = repartoMes(d, MES).miembros;
    for (const p of paraGastarPorPersona(d, MES)) {
      cerca(p.libre, reparto.find((r) => r.miembroId === p.miembroId)!.leQuedaPlan);
      cerca(p.libre, p.saldo - p.faltaPoner);
    }
  });

  it("Inicio: quien se adelanta a pagar no queda con libre negativo", () => {
    const d = demo();
    const [a] = d.miembros;
    const antes = paraGastarPorPersona(d, MES).find((p) => p.miembroId === a.id)!.libre;
    // Un gasto que entra en el techo (no cambia lo previsto): pagarlo antes no cambia su libre.
    const cat = categoriasDelMes(d, MES).find((c) => c.categoria.nombre !== "Ahorro" && c.techo - c.gastado - c.pendiente >= 100_000)!.categoria;
    const despues = op.agregarMovimiento(d, { id: "adelanto", fecha: FECHA, monto: 100_000, categoriaId: cat.id, detalle: "x", pagoPor: a.id, creadoEn: FECHA });
    const libreDespues = paraGastarPorPersona(despues, MES).find((p) => p.miembroId === a.id)!.libre;
    expect(Math.abs(libreDespues - antes)).toBeLessThan(1);
  });

  it("Inicio: tu dinero hoy = pagos que faltan + reservado + libre", () => {
    const p = planMes(demo(), MES);
    cerca(p.faltan + p.paraGastar + p.paraCadaUno, p.saldo);
  });

  it("Solo yo: lo de cada uno, sumado, es lo gastado de Inicio", () => {
    const d = demo();
    const porPersona = d.miembros.map((m) => gastosDe(d, MES, m.id));
    cerca(suma(porPersona.map((g) => g.gastado - g.entro)), planMes(d, MES).gastado);
    for (const g of porPersona) cerca(suma(g.categorias.map((c) => c.monto)), g.gastado);
  });

  it("Categorías: lo libre de todas las categorías es el número de Inicio", () => {
    const d = demo();
    cerca(suma(categoriasDelMes(d, MES).map((c) => c.libre)), planMes(d, MES).paraGastar);
  });

  it("Categorías: lo comprometido en pagos fijos es lo que falta pagar en Pagos", () => {
    const d = demo();
    cerca(suma(categoriasDelMes(d, MES).map((c) => c.pendiente)), suma(pagosDelMes(d, MES).filter((p) => !p.pagado).map((p) => p.monto)));
  });

  it("Pagos: lo que falta pagar es lo mismo que en Inicio", () => {
    const d = demo();
    cerca(suma(pagosDelMes(d, MES).filter((p) => !p.pagado).map((p) => p.monto)), planMes(d, MES).faltan);
  });

  it("Reparto: lo que puso cada uno suma lo gastado, y el ahorro ideal de los dos es el de Inicio", () => {
    const d = demo();
    const r = repartoMes(d, MES);
    cerca(suma(r.miembros.map((m) => m.puso)), resumenMes(d, MES).gastado);
    cerca(suma(r.miembros.map((m) => m.leQuedaPlan)), planMes(d, MES).sobrante);
  });

  it("Inicio: el saldo de los dos es lo que entró menos lo gastado, y lo de cada uno suma eso", () => {
    const d = demo();
    const p = planMes(d, MES);
    cerca(p.saldo, p.entra - p.gastado);
    cerca(suma(paraGastarPorPersona(d, MES).map((x) => x.saldo)), p.saldo);
  });

  it("Inicio: el saldo del último día con gastos es el de la tarjeta", () => {
    const d = demo();
    const q = saldoPorDia(d, MES);
    const ultimo = [...q.keys()].sort().at(-1)!;
    cerca(q.get(ultimo)!, planMes(d, MES).saldo);
  });

  it("Inicio: del saldo, restando pagos que faltan y ahorro, queda lo de 'para gastar'", () => {
    const p = planMes(demo(), MES);
    cerca(p.saldo - p.faltan - p.paraCadaUno, p.paraGastar);
  });

  it("cargar un gasto baja lo mismo en Inicio, en la categoría y en quien lo pagó", () => {
    const antes = demo();
    const cat = antes.categorias.find((c) => c.nombre === "Súper y comida")!;
    const despues = op.agregarMovimiento(antes, { id: "nuevo", fecha: FECHA, monto: 10_000, categoriaId: cat.id, detalle: "", pagoPor: "jime", creadoEn: "x" });
    const libre = (d: Datos) => categoriasDelMes(d, MES).find((c) => c.categoria.id === cat.id)!.libre;
    const jime = (d: Datos) => paraGastarPorPersona(d, MES).find((x) => x.miembroId === "jime")!.paraGastar;
    cerca(planMes(antes, MES).paraGastar - planMes(despues, MES).paraGastar, 10_000);
    cerca(libre(antes) - libre(despues), 10_000);
    expect(jime(antes) - jime(despues)).toBeGreaterThan(0);
  });

  it("pagar un pago fijo no cambia lo que queda para gastar (ya estaba comprometido)", () => {
    const d = demo();
    const pendiente = pagosDelMes(d, MES).find((p) => !p.pagado)!;
    const pagado = op.marcarPagado(d, pendiente.pagoFijo.id, MES, "gaston", "mov-pago", FECHA);
    cerca(planMes(pagado, MES).paraGastar, planMes(d, MES).paraGastar);
    cerca(suma(categoriasDelMes(pagado, MES).map((c) => c.libre)), planMes(pagado, MES).paraGastar);
  });
});

describe("editar desde un mes no cambia los meses anteriores", () => {
  const anterior = sumarMeses(MES, -1);

  it("cambiar un sueldo vale desde el mes elegido", () => {
    const d = demo();
    const sueldo = d.ingresos.find((i) => i.miembroId === "gaston")!;
    const antes = planMes(d, anterior).entra;
    const cambio = op.planCambioIngreso(d, sueldo.id, sueldo.monto + 500_000, MES, "nuevo-sueldo");
    const nuevo = op.aplicarCambioIngreso(d, cambio);
    expect(planMes(nuevo, anterior).entra).toBe(antes);
    expect(planMes(nuevo, MES).entra).toBe(planMes(d, MES).entra + 500_000);
    expect(planMes(nuevo, sumarMeses(MES, 3)).entra).toBe(planMes(d, MES).entra + 500_000);
  });

  it("cambiarlo dos veces en el mismo mes no crea versiones de más", () => {
    const d = demo();
    const sueldo = d.ingresos.find((i) => i.miembroId === "gaston")!;
    const una = op.aplicarCambioIngreso(d, op.planCambioIngreso(d, sueldo.id, 1, MES, "v2"));
    const dos = op.aplicarCambioIngreso(una, op.planCambioIngreso(una, "v2", 2, MES, "v3"));
    expect(dos.ingresos.length).toBe(d.ingresos.length + 1);
    expect(planMes(dos, MES).entra).toBe(planMes(d, MES).entra - sueldo.monto + 2);
  });

  it("adelantar una baja (de enero a diciembre) no toca los meses pagados ni sus gastos", () => {
    const d = demo();
    const pf = d.pagosFijos.find((p) => p.concepto === "Luz")!;
    const anterior = sumarMeses(MES, -1);
    const dic = sumarMeses(MES, 1);
    // Pagado el mes pasado y este; baja programada para enero; después se adelanta a diciembre.
    let x = op.marcarPagado(d, pf.id, anterior, "gaston", "mov-ant", "2026-10-05");
    x = op.marcarPagado(x, pf.id, MES, "jime", "mov-act", FECHA);
    x = op.actualizarPagoFijo(x, pf.id, { activo: false, bajaDesde: sumarMeses(MES, 2) });
    expect(pagosDelMes(x, dic).some((p) => p.pagoFijo.id === pf.id)).toBe(true);
    const adelantada = op.actualizarPagoFijo(x, pf.id, { activo: false, bajaDesde: dic });
    expect(pagosDelMes(adelantada, dic).some((p) => p.pagoFijo.id === pf.id)).toBe(false);
    for (const m of [anterior, MES]) {
      expect(pagosDelMes(adelantada, m).find((p) => p.pagoFijo.id === pf.id)).toMatchObject({ pagado: true });
      expect(planMes(adelantada, m)).toEqual(planMes(x, m));
    }
    expect(adelantada.movimientos).toEqual(x.movimientos);
    expect(adelantada.pagosMes).toEqual(x.pagosMes);
  });

  it("dar de baja un pago fijo desde un mes lo deja en los meses anteriores", () => {
    const d = demo();
    const pf = d.pagosFijos.find((p) => p.concepto === "Luz")!;
    const baja = op.actualizarPagoFijo(d, pf.id, { activo: false, bajaDesde: MES });
    const tiene = (x: Datos, m: string) => pagosDelMes(x, m).some((p) => p.pagoFijo.id === pf.id);
    expect(tiene(baja, sumarMeses(MES, -2))).toBe(true);
    expect(tiene(baja, MES)).toBe(false);
    expect(tiene(baja, sumarMeses(MES, 1))).toBe(false);
  });

  it("agregar un pago fijo vale desde el mes elegido y suma a lo que falta pagar", () => {
    const d = demo();
    const pf = op.armarPagoFijo({ concepto: " Internet ", categoriaId: d.categorias[0].id, dia: 28, monto: 1000, esDeuda: false }, MES, "inet");
    const con = op.agregarPagoFijo(d, pf);
    const tiene = (x: Datos, m: string) => pagosDelMes(x, m).some((p) => p.pagoFijo.id === "inet");
    expect(pf.concepto).toBe("Internet");
    expect(tiene(con, sumarMeses(MES, -1))).toBe(false);
    expect(tiene(con, MES)).toBe(true);
    expect(planMes(con, sumarMeses(MES, -1))).toEqual(planMes(d, sumarMeses(MES, -1)));
    expect(planMes(con, MES).faltan).toBe(planMes(d, MES).faltan + 1000);
  });

  it("una compra en cuotas arranca el mes siguiente, dice qué cuota es y se va sola después de la última", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const pf = op.armarPagoFijo({ concepto: "Heladera", categoriaId: deuda.id, dia: 10, monto: 100, esDeuda: true, cuotas: 3 }, MES, "hel");
    const con = op.agregarPagoFijo(d, pf);
    const tiene = (m: string) => pagosDelMes(con, m).some((p) => p.pagoFijo.id === "hel");
    expect(pf.altaDesde).toBe(sumarMeses(MES, 1));
    expect(tiene(MES)).toBe(false);
    expect(planMes(con, MES)).toEqual(planMes(d, MES));
    expect(tiene(sumarMeses(MES, 1))).toBe(true);
    expect(cuotaDelMes(pf, sumarMeses(MES, 1))).toEqual({ numero: 1, total: 3 });
    expect(cuotaDelMes(pf, sumarMeses(MES, 3))).toEqual({ numero: 3, total: 3 });
    expect(tiene(sumarMeses(MES, 3))).toBe(true);
    expect(tiene(sumarMeses(MES, 4))).toBe(false);
  });

  it("una compra en cuotas suma al techo de Deuda y a lo que falta pagar, y las cuentas siguen cerrando", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const con = op.agregarPagoFijo(
      d,
      op.armarPagoFijo({ concepto: "Tele", categoriaId: deuda.id, dia: 28, monto: 500, esDeuda: true, cuotas: 6, primeraCuota: MES }, MES, "tele"),
    );
    const techo = (x: Datos) => categoriasDelMes(x, MES).find((c) => c.categoria.id === deuda.id)!.techo;
    expect(techo(con)).toBe(techo(d) + 500);
    expect(planMes(con, MES).faltan).toBe(planMes(d, MES).faltan + 500);
    cerca(suma(categoriasDelMes(con, MES).map((c) => c.libre)), planMes(con, MES).paraGastar);
    cerca(suma(paraGastarPorPersona(con, MES).map((x) => x.paraGastar)), planMes(con, MES).paraGastar);
    cerca(suma(categoriasDelMes(con, MES).map((c) => c.pendiente)), planMes(con, MES).faltan);
  });

  it("pagar una cuota crea el gasto con qué cuota es, y pagada sigue apareciendo aunque la compra se dé de baja", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const con = op.agregarPagoFijo(
      d,
      op.armarPagoFijo({ concepto: "Tele", categoriaId: deuda.id, dia: 28, monto: 500, esDeuda: true, cuotas: 6, primeraCuota: sumarMeses(MES, -1) }, MES, "tele"),
    );
    const pagada = op.marcarPagado(con, "tele", MES, "gaston", "mov-tele", FECHA);
    expect(pagada.movimientos.find((m) => m.id === "mov-tele")!.detalle).toBe("Tele, cuota 2 de 6");
    const baja = op.actualizarPagoFijo(pagada, "tele", { activo: false, bajaDesde: MES });
    expect(pagosDelMes(baja, MES).some((p) => p.pagoFijo.id === "tele" && p.pagado)).toBe(true);
    expect(pagosDelMes(baja, sumarMeses(MES, 1)).some((p) => p.pagoFijo.id === "tele")).toBe(false);
  });

  it("corregir una compra en cuotas: adelantar la primera cuota la trae a este mes, y las pagadas no se pierden", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const con = op.agregarPagoFijo(
      d,
      op.armarPagoFijo({ concepto: "Silla", categoriaId: deuda.id, dia: 28, monto: 300, esDeuda: true, cuotas: 3 }, MES, "silla"),
    );
    const tiene = (x: Datos, m: string) => pagosDelMes(x, m).some((p) => p.pagoFijo.id === "silla");
    expect(tiene(con, MES)).toBe(false);
    const corregida = op.actualizarPagoFijo(con, "silla", { altaDesde: MES, cuotas: 4 });
    expect(tiene(corregida, MES)).toBe(true);
    expect(cuotaDelMes(corregida.pagosFijos.find((p) => p.id === "silla")!, MES)).toEqual({ numero: 1, total: 4 });
    expect(planMes(corregida, MES).faltan).toBe(planMes(d, MES).faltan + 300);
    // Pagada la de este mes, si después se corre la primera cuota para adelante, la pagada sigue en su mes.
    const pagada = op.marcarPagado(corregida, "silla", MES, "gaston", "mov-silla", FECHA);
    const corrida = op.actualizarPagoFijo(pagada, "silla", { altaDesde: sumarMeses(MES, 1) });
    expect(pagosDelMes(corrida, MES).some((p) => p.pagoFijo.id === "silla" && p.pagado)).toBe(true);
  });

  it("borrar una tarjeta deja sus compras sin tarjeta y las cuentas no cambian", () => {
    const d = demo();
    const t = op.armarTarjeta({ banco: " Galicia ", ultimos4: "4321", miembroId: "jime" }, "tj");
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const con = op.agregarPagoFijo(
      op.agregarTarjeta(d, t),
      op.armarPagoFijo({ concepto: "Tele", categoriaId: deuda.id, dia: 28, monto: 500, esDeuda: true, cuotas: 6, primeraCuota: MES, tarjetaId: "tj" }, MES, "tele"),
    );
    expect(t.banco).toBe("Galicia");
    expect(con.pagosFijos.find((p) => p.id === "tele")!.tarjetaId).toBe("tj");
    const sin = op.borrarTarjeta(con, "tj");
    expect(sin.tarjetas!.some((x) => x.id === "tj")).toBe(false);
    expect(sin.pagosFijos.find((p) => p.id === "tele")!.tarjetaId).toBeNull();
    expect(planMes(sin, MES)).toEqual(planMes(con, MES));
  });

  it("un pago fijo común no guarda tarjeta aunque venga una", () => {
    const d = demo();
    const pf = op.armarPagoFijo({ concepto: "Gas", categoriaId: d.categorias[0].id, dia: 5, monto: 10, esDeuda: false, tarjetaId: "tj" }, MES, "gas");
    expect(pf.tarjetaId).toBeNull();
    expect(pf.cuotas).toBeNull();
  });

  it("Tarjetas: lo del mes de cada tarjeta (y sin tarjeta) suma las cuotas que hay en Pagos", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const con = op.agregarPagoFijo(
      d,
      op.armarPagoFijo({ concepto: "Silla", categoriaId: deuda.id, dia: 28, monto: 300, esDeuda: true, cuotas: 3, primeraCuota: MES }, MES, "silla"),
    );
    const cuotasEnPagos = suma(pagosDelMes(con, MES).filter((p) => esCompraEnCuotas(p.pagoFijo)).map((p) => p.monto));
    const porTarjeta = [...con.tarjetas!.map((t) => t.id), null].map((id) => resumenTarjeta(con, id, MES).delMes);
    cerca(suma(porTarjeta), cuotasEnPagos);
  });

  it("Tarjetas: las barras por mes suman lo que resta y bajan a cero después de la última cuota", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const t = op.armarTarjeta({ banco: "Banco", ultimos4: "1111", miembroId: "gaston" }, "tj-b");
    const con = op.agregarPagoFijo(
      op.agregarTarjeta(d, t),
      op.armarPagoFijo({ concepto: "Tele", categoriaId: deuda.id, dia: 28, monto: 100, esDeuda: true, cuotas: 3, primeraCuota: MES, tarjetaId: "tj-b" }, MES, "tele"),
    );
    const barras = [0, 1, 2, 3, 4, 5].map((i) => resumenTarjeta(con, "tj-b", sumarMeses(MES, i)).delMes);
    expect(barras).toEqual([100, 100, 100, 0, 0, 0]);
    expect(suma(barras)).toBe(resumenTarjeta(con, "tj-b", MES).resta);
  });

  it("Tarjetas: lo que resta cuenta desde este mes, sin las cuotas ya pagadas", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const pf = op.armarPagoFijo({ concepto: "Tele", categoriaId: deuda.id, dia: 28, monto: 100, esDeuda: true, cuotas: 6, primeraCuota: sumarMeses(MES, -2) }, MES, "tele");
    const con = op.agregarPagoFijo(d, pf);
    // Cuotas 3 a 6 desde este mes: 4 × 100.
    expect(restaDeCompra(con, pf, MES)).toEqual({ monto: 400, cuotas: 4 });
    const pagada = op.marcarPagado(con, "tele", MES, "gaston", "mov-tele", FECHA);
    expect(restaDeCompra(pagada, pf, MES)).toEqual({ monto: 300, cuotas: 3 });
    expect(restaDeCompra(pagada, pf, sumarMeses(MES, 4))).toEqual({ monto: 0, cuotas: 0 });
    // Dada de baja desde el mes que viene: resta solo la de este mes.
    const baja = op.actualizarPagoFijo(con, "tele", { activo: false, bajaDesde: sumarMeses(MES, 1) });
    expect(restaDeCompra(baja, baja.pagosFijos.find((p) => p.id === "tele")!, MES)).toEqual({ monto: 100, cuotas: 1 });
  });
});


describe("ahorro y préstamos", () => {
  const conAhorro = (d: Datos, monto: number, quien = "gaston", id = "ap") => {
    const conCat = d.categorias.some((c) => c.nombre === "Ahorro") ? d : op.agregarCategoria(d, "cat-ahorro", "Ahorro");
    const cat = conCat.categorias.find((c) => c.nombre === "Ahorro")!;
    return op.agregarMovimiento(conCat, { id, fecha: FECHA, monto, categoriaId: cat.id, detalle: "", pagoPor: quien, creadoEn: id });
  };

  it("apartar baja lo que tienen y lo de quien apartó; las cuentas siguen cerrando", () => {
    const antes = demo();
    const d = conAhorro(antes, 50_000);
    expect(ahorro(d, MES)).toMatchObject({ saldo: 50_000, delMes: 50_000 });
    cerca(planMes(antes, MES).saldo - planMes(d, MES).saldo, 50_000);
    const gaston = (x: Datos) => paraGastarPorPersona(x, MES).find((p) => p.miembroId === "gaston")!.saldo;
    cerca(gaston(antes) - gaston(d), 50_000);
    // No toca lo de la casa: sale de lo que le queda a cada uno.
    cerca(planMes(d, MES).paraGastar, planMes(antes, MES).paraGastar);
    cerca(suma(categoriasDelMes(d, MES).map((c) => c.libre)), planMes(d, MES).paraGastar);
    cerca(suma(paraGastarPorPersona(d, MES).map((x) => x.paraGastar)), planMes(d, MES).paraGastar);
  });

  it("retirar baja lo apartado y la plata vuelve", () => {
    const d = conAhorro(conAhorro(demo(), 50_000, "gaston", "ap1"), -20_000, "jime", "ap2");
    const a = ahorro(d, MES);
    expect(a.saldo).toBe(30_000);
    expect(a.porPersona).toEqual([
      { miembroId: "gaston", monto: 50_000 },
      { miembroId: "jime", monto: -20_000 },
    ]);
    cerca(suma(categoriasDelMes(d, MES).map((c) => c.libre)), planMes(d, MES).paraGastar);
  });

  it("un préstamo va en Fijos con su cuota, no en Tarjetas, y se paga con el monto que manda el banco", () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const pf = op.armarPagoFijo(
      { concepto: "Personal", categoriaId: deuda.id, dia: 11, monto: 300_000, esDeuda: true, cuotas: 36, primeraCuota: sumarMeses(MES, -4), prestamo: true, uva: true, tarjetaId: "tj-galicia" },
      MES,
      "prestamo",
    );
    expect(pf).toMatchObject({ prestamo: true, uva: true, tarjetaId: null });
    const con = op.agregarPagoFijo(d, pf);
    expect(cuotaDelMes(pf, MES)).toEqual({ numero: 5, total: 36 });
    expect(resumenTarjeta(con, null, MES).delMes).toBe(resumenTarjeta(d, null, MES).delMes);
    cerca(planMes(con, MES).faltan - planMes(d, MES).faltan, 300_000);

    const pagado = op.marcarPagado(con, "prestamo", MES, "gaston", "mov-p", FECHA, 310_578.56);
    expect(pagado.movimientos.find((m) => m.id === "mov-p")).toMatchObject({ monto: 310_578.56, detalle: "Personal, cuota 5 de 36" });
    expect(pagosDelMes(pagado, MES).find((p) => p.pagoFijo.id === "prestamo")).toMatchObject({ pagado: true, monto: 310_578.56 });
    cerca(suma(categoriasDelMes(pagado, MES).map((c) => c.libre)), planMes(pagado, MES).paraGastar);
  });

  it("convertir un pago fijo en préstamo mantiene los meses ya pagados", () => {
    const d = demo();
    const anterior = sumarMeses(MES, -1);
    const pagadoAntes = op.marcarPagado(d, "pf-prestamo", anterior, "gaston", "mov-ant", "2026-10-05");
    const convertido = op.actualizarPagoFijo(pagadoAntes, "pf-prestamo", { cuotas: 36, altaDesde: MES, prestamo: true, uva: true });
    expect(pagosDelMes(convertido, anterior).find((p) => p.pagoFijo.id === "pf-prestamo")).toMatchObject({ pagado: true, monto: 180_000 });
    expect(cuotaDelMes(convertido.pagosFijos.find((p) => p.id === "pf-prestamo")!, MES)).toEqual({ numero: 1, total: 36 });
  });
});

describe("préstamo en dólares", () => {
  // US$ 6.000, mínimo US$ 400 por mes, primera cuota el mes que viene, dólar a $1.400.
  const conDolares = () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const pf = op.armarPagoFijo(
      { concepto: "Papá", categoriaId: deuda.id, dia: 10, monto: 400 * 1400, esDeuda: true, cuotas: 15, primeraCuota: sumarMeses(MES, 1), prestamo: true, usdTotal: 6000, usdCuota: 400 },
      MES,
      "usd",
    );
    return op.agregarPagoFijo(d, pf);
  };
  const DIC = sumarMeses(MES, 1);
  const prestamo = (d: Datos) => d.pagosFijos.find((p) => p.id === "usd")!;

  it("pagando el mínimo son 15 cuotas desde el mes que viene, estimadas al dólar cargado", () => {
    const d = conDolares();
    const pf = prestamo(d);
    expect(pf).toMatchObject({ usdTotal: 6000, usdCuota: 400, uva: false, altaDesde: DIC });
    expect(cuotasEnDolares(d, pf)).toBe(15);
    expect(pagosDelMes(d, MES).some((p) => p.pagoFijo.id === "usd")).toBe(false);
    expect(pagosDelMes(d, DIC).find((p) => p.pagoFijo.id === "usd")).toMatchObject({ monto: 560_000, pagado: false });
    expect(restaDeCompra(d, pf, MES)).toEqual({ monto: 6000 * 1400, cuotas: 15 });
  });

  it("pagar más que el mínimo se descuenta de lo que deben y termina antes; el mes siguiente vuelve al mínimo", () => {
    const pagado = op.marcarPagado(conDolares(), "usd", DIC, "gaston", "mov-usd", "2026-12-10", 1_000 * 1450, 1_000);
    const pf = prestamo(pagado);
    expect(pagado.movimientos.find((m) => m.id === "mov-usd")).toMatchObject({ monto: 1_450_000, detalle: "Papá, cuota 1 de 15" });
    expect(pagado.pagosMes.find((p) => p.pagoFijoId === "usd" && p.mes === DIC)).toMatchObject({ usd: 1_000, monto: 1_450_000, pagado: true });
    expect(saldoDolares(pagado, pf)).toBe(5_000);
    // 1 pagada + 12 de 400 + una de 200.
    expect(pf.cuotas).toBe(14);
    const porMes = dolaresPorMes(pagado, pf);
    expect(porMes.get(sumarMeses(DIC, 1))).toBe(400);
    expect(porMes.get(sumarMeses(DIC, 13))).toBe(200);
    expect(suma([...porMes.values()])).toBe(5_000);
    expect(pagosDelMes(pagado, sumarMeses(DIC, 14)).some((p) => p.pagoFijo.id === "usd")).toBe(false);
  });

  it("desmarcar el pago devuelve la deuda y las cuotas", () => {
    const pagado = op.marcarPagado(conDolares(), "usd", DIC, "gaston", "mov-usd", "2026-12-10", 1_450_000, 1_000);
    const vuelta = op.desmarcarPagado(pagado, "usd", DIC);
    expect(saldoDolares(vuelta, prestamo(vuelta))).toBe(6_000);
    expect(prestamo(vuelta).cuotas).toBe(15);
  });

  it("pagado sin decir cuántos dólares (desde Fijos), cuenta lo que le toca al mes", () => {
    const pagado = op.marcarPagado(conDolares(), "usd", DIC, "jime", "mov-usd", "2026-12-10");
    expect(pagado.pagosMes.find((p) => p.pagoFijoId === "usd" && p.mes === DIC)).toMatchObject({ usd: 400, monto: 560_000 });
    expect(saldoDolares(pagado, prestamo(pagado))).toBe(5_600);
  });

  it("las cuentas siguen cerrando con un préstamo en dólares pagado", () => {
    // En este mes, para que los datos de demo no pasen lo que entra.
    const d0 = conDolares();
    const d1 = op.actualizarPagoFijo(d0, "usd", { altaDesde: MES, monto: 400 * 500 });
    const d = op.marcarPagado(d1, "usd", MES, "gaston", "mov-usd", FECHA, 500 * 510, 500);
    const p = planMes(d, MES);
    expect(p.paraCadaUno).toBeGreaterThan(0);
    cerca(p.entra - p.gastado - p.faltan - p.paraCadaUno, p.paraGastar);
    cerca(suma(categoriasDelMes(d, MES).map((c) => c.libre)), p.paraGastar);
    cerca(suma(categoriasDelMes(d, MES).map((c) => c.pendiente)), suma(pagosDelMes(d, MES).filter((x) => !x.pagado).map((x) => x.monto)));
  });
});

describe("lo que deben entre tarjetas y préstamos", () => {
  const conTodo = () => {
    const d = demo();
    const deuda = d.categorias.find((c) => c.nombre === "Deuda")!;
    const pf = op.armarPagoFijo(
      { concepto: "Papá", categoriaId: deuda.id, dia: 10, monto: 560_000, esDeuda: true, cuotas: 15, primeraCuota: MES, prestamo: true, usdTotal: 6000, usdCuota: 400 },
      MES,
      "usd",
    );
    return op.agregarPagoFijo(d, pf);
  };

  it("lo del mes es lo que suman Tarjetas y Préstamos", () => {
    const d = conTodo();
    const r = deudas(d, MES);
    const tarjetas = [...(d.tarjetas ?? []).map((t) => t.id), null];
    cerca(r.delMes.tarjetas, suma(tarjetas.map((t) => resumenTarjeta(d, t, MES).delMes)));
    cerca(r.delMes.prestamos, suma(pagosDelMes(d, MES).filter((p) => p.pagoFijo.prestamo).map((p) => p.monto)));
    expect(r.porMes[0]).toMatchObject({ mes: MES, tarjetas: r.delMes.tarjetas, prestamos: r.delMes.prestamos });
  });

  it("lo que resta es lo que dicen las tarjetas y los préstamos, y en dólares cierra con lo que deben", () => {
    const d = conTodo();
    const r = deudas(d, MES);
    const tarjetas = [...(d.tarjetas ?? []).map((t) => t.id), null];
    cerca(r.resta.tarjetas, suma(tarjetas.map((t) => resumenTarjeta(d, t, MES).resta)));
    cerca(r.resta.prestamos, suma(d.pagosFijos.filter((p) => p.prestamo).map((p) => restaDeCompra(d, p, MES).monto)));
    expect(r.usd).toBe(6_000);
    cerca(restaDeCompra(d, d.pagosFijos.find((p) => p.id === "usd")!, MES).monto, 6_000 * 1_400);
  });

  it("mes por mes: sin pagar nada, lo que falta de los meses suma lo que resta", () => {
    const d = conTodo();
    const r = deudas(d, MES, 60);
    cerca(suma(r.porMes.map((m) => m.tarjetas + m.prestamos)) - suma(pagosDelMes(d, MES).filter((p) => p.pagado && (p.pagoFijo.prestamo || esCompraEnCuotas(p.pagoFijo))).map((p) => p.monto)), r.resta.tarjetas + r.resta.prestamos);
  });
});

describe("¿hasta cuándo alcanza?", () => {
  it("te queda = lo que tienen hoy − los pagos que faltan, y a fin de mes cierra con lo del día a día", () => {
    const d = demo();
    const a = alcanceDelMes(d, MES, FECHA)!;
    const p = planMes(d, MES);
    cerca(a.teQueda, p.saldo - p.faltan);
    cerca(a.teQueda - a.porDia * (30 - 12), a.finDeMes);
  });

  it("si a fin de mes sobra, no se acaba; si falta, dice el día", () => {
    const a = alcanceDelMes(demo(), MES, FECHA)!;
    if (Math.round(a.finDeMes) >= 0) expect(a.seAcaba).toBeNull();
    else expect(a.seAcaba! > FECHA).toBe(true);
  });

  it("gastar más por día adelanta el día en que se acaba", () => {
    const d = demo();
    const cat = d.categorias.find((c) => c.nombre !== "Ahorro")!;
    const caro = { ...d, movimientos: [...d.movimientos, { id: "x", fecha: "2026-11-01", monto: 50_000_000, categoriaId: cat.id, detalle: "", pagoPor: d.miembros[0].id, creadoEn: "" }] };
    const a = alcanceDelMes(caro, MES, FECHA)!;
    expect(a.seAcaba).not.toBeNull();
  });

  it("los pagos fijos pagados y el ahorro no cuentan como gasto del día a día", () => {
    const d = demo();
    const pagado = pagosDelMes(d, MES).find((p) => p.pagado && p.movimientoId);
    if (!pagado) return;
    const sin = { ...d, movimientos: d.movimientos.filter((m) => m.id !== pagado.movimientoId) };
    cerca(alcanceDelMes(d, MES, FECHA)!.porDia, alcanceDelMes(sin, MES, FECHA)!.porDia);
  });

  it("un préstamo que entra y se usa para cancelar deudas no cambia el ritmo", () => {
    const d = demo();
    const cat = d.categorias.find((c) => c.nombre === "Deuda")!;
    const mov = (id: string, monto: number) => ({ id, fecha: "2026-11-05", monto, categoriaId: cat.id, detalle: "", pagoPor: d.miembros[0].id, creadoEn: "" });
    const conPrestamo = { ...d, movimientos: [...d.movimientos, mov("entra", -5_000_000), mov("cancela", 5_000_000)] };
    cerca(alcanceDelMes(conPrestamo, MES, FECHA)!.porDia, alcanceDelMes(d, MES, FECHA)!.porDia);
  });

  it("lo que pueden gastar por día hasta fin de mes, por los días que faltan, es lo que queda", () => {
    const a = alcanceDelMes(demo(), MES, FECHA)!;
    expect(a.dias).toBe(30 - 12 + 1);
    cerca(a.paraLlegar * a.dias, Math.max(a.teQueda, 0));
  });

  it("otro mes no proyecta", () => {
    expect(alcanceDelMes(demo(), sumarMeses(MES, -1), FECHA)).toBeNull();
  });
});

describe("plata extra (Uber, rendimientos)", () => {
  const conUber = (monto: number) => {
    const d = demo();
    const uber = { id: "uber", nombre: "Uber Driver", orden: 99, techo: 0 };
    return {
      ...d,
      categorias: [...d.categorias, uber],
      movimientos: [...d.movimientos, { id: "u1", fecha: "2026-11-10", monto: -monto, categoriaId: uber.id, detalle: "", pagoPor: d.miembros[0].id, creadoEn: "" }],
    };
  };

  it("suma a lo que tienen y aparece aparte, por categoría", () => {
    const d = conUber(27_900);
    cerca(planMes(d, MES).saldo - planMes(demo(), MES).saldo, 27_900);
    cerca(planMes(d, MES).extra, 27_900);
    expect(extrasDelMes(d, MES).map((e) => e.categoria.nombre)).toContain("Uber Driver");
  });

  it("sueldos + extra − gastos = tienen hoy", () => {
    const p = planMes(conUber(27_900), MES);
    cerca(p.entra + p.extra - (p.gastado + p.extra), p.saldo);
  });

  it("no baja el ritmo de gasto: ya sube lo que les queda", () => {
    const con = alcanceDelMes(conUber(500_000), MES, FECHA)!;
    const sin = alcanceDelMes(demo(), MES, FECHA)!;
    cerca(con.porDia, sin.porDia);
    cerca(con.teQueda - sin.teQueda, 500_000);
  });

  it("el ahorro retirado no es plata extra", () => {
    const d = demo();
    const ahorro = { id: "ah", nombre: "Ahorro", orden: 98, techo: 0 };
    const conRetiro = { ...d, categorias: [...d.categorias, ahorro], movimientos: [...d.movimientos, { id: "r", fecha: "2026-11-10", monto: -10_000, categoriaId: "ah", detalle: "", pagoPor: d.miembros[0].id, creadoEn: "" }] };
    expect(extrasDelMes(conRetiro, MES)).toHaveLength(0);
  });
});

describe("Reparto y Categorías dicen lo mismo de cada uno", () => {
  it("lo de cada categoría en Reparto es lo de Categorías en la vista de esa persona", () => {
    const d = demo();
    for (const m of d.miembros) {
      const reparto = estadisticasPersona(d, MES, m.id, sumarMeses(MES, -1));
      const categorias = gastosDe(d, MES, m.id);
      cerca(reparto.total, categorias.gastado);
      for (const c of reparto.categorias) {
        cerca(c.monto, categorias.categorias.find((x) => x.categoria.id === c.categoria.id)!.monto);
      }
      cerca(reparto.fijos, reparto.pagosFijos.reduce((a, p) => a + p.monto, 0));
    }
  });
});

describe("Reparto y Categorías: previsto y gastado", () => {
  it("el 'ya gastaron' de Reparto es el gastado de Categorías, y lo previsto suma lo que queda de los techos", () => {
    // Con plata extra (Uber), que no es gasto ni entra en lo previsto.
    const base = demo();
    const uber = { id: "uber", nombre: "Uber Driver", orden: 99, techo: 0 };
    const d = {
      ...base,
      categorias: [...base.categorias, uber],
      movimientos: [...base.movimientos, { id: "u1", fecha: "2026-11-10", monto: -27_900, categoriaId: "uber", detalle: "", pagoPor: base.miembros[0].id, creadoEn: "" }],
    };
    const p = planMes(d, MES);
    const extras = new Set(extrasDelMes(d, MES).map((e) => e.categoria.id));
    const deCategorias = categoriasDelMes(d, MES).filter((c) => !extras.has(c.categoria.id));
    cerca(p.gastado + p.extra, suma(deCategorias.map((c) => c.gastado)));
    cerca(
      repartoMes(d, MES).previsto - (p.gastado + p.extra),
      suma(deCategorias.map((c) => Math.max(c.techo - c.gastado, 0))),
    );
  });
});

describe("cerrar el mes", () => {
  const conCompensacion = (d: ReturnType<typeof demo>, de: string, a: string, monto: number) => {
    const comp = { id: "comp", nombre: "Compensación", orden: 98, techo: 0 };
    const mov = (id: string, m: number, quien: string) => ({ id, fecha: "2026-11-30", monto: m, categoriaId: "comp", detalle: "", pagoPor: quien, creadoEn: "" });
    return { ...d, categorias: [...d.categorias, comp], movimientos: [...d.movimientos, mov("c1", monto, de), mov("c2", -monto, a)] };
  };

  it("lo que le toca a cada uno suma lo gastado, y lo que deben se cancela entre los dos", () => {
    const c = cierreDelMes(demo(), MES);
    cerca(suma(c.personas.map((p) => p.leTocaba)), c.gastaron);
    cerca(suma(c.personas.map((p) => p.puso)), c.gastaron);
    cerca(suma(c.personas.map((p) => p.debe)), 0);
  });

  it("compensar deja el mes cerrado, sin cambiar lo que tienen", () => {
    const d = demo();
    const c = cierreDelMes(d, MES);
    expect(c.transferencia).not.toBeNull();
    const t = c.transferencia!;
    const despues = conCompensacion(d, t.de, t.a, t.monto);
    const c2 = cierreDelMes(despues, MES);
    expect(c2.hecho).toBe(true);
    cerca(planMes(despues, MES).saldo, planMes(d, MES).saldo);
    cerca(c2.gastaron, c.gastaron);
    // En Reparto, lo puesto por quien pagó sube y lo del otro baja en lo mismo.
    const puso = (x: typeof d, id: string) => repartoMes(x, MES).miembros.find((m) => m.miembroId === id)!.puso;
    cerca(puso(despues, t.de) - puso(d, t.de), t.monto);
    cerca(puso(despues, t.a) - puso(d, t.a), -t.monto);
  });

  it("la compensación no aparece como gasto ni como plata extra", () => {
    const d = demo();
    const t = cierreDelMes(d, MES).transferencia!;
    const despues = conCompensacion(d, t.de, t.a, t.monto);
    expect(extrasDelMes(despues, MES).map((e) => e.categoria.nombre)).not.toContain("Compensación");
    cerca(gastosDe(despues, MES, t.de).gastado, gastosDe(d, MES, t.de).gastado);
    cerca(alcanceDelMes(despues, MES, FECHA)!.porDia, alcanceDelMes(d, MES, FECHA)!.porDia);
  });
});

describe("historial de una categoría", () => {
  it("cada mes suma lo mismo que Categorías y el promedio no cuenta el mes elegido", async () => {
    const { historialCategoria, categoriasDelMes } = await import("./calculos");
    const { datosDemo } = await import("./demo");
    const mes = "2026-10-01";
    const d = datosDemo(mes);
    const cat = d.categorias[0];
    const h = historialCategoria(d, mes, cat.id);
    expect(h.meses[h.meses.length - 1].mes).toBe(mes);
    for (const m of h.meses) {
      const enCategorias = categoriasDelMes(d, m.mes).find((c) => c.categoria.id === cat.id)!.gastado;
      expect(m.monto).toBeCloseTo(enCategorias, 2);
    }
    const anteriores = h.meses.slice(0, -1);
    if (anteriores.length) expect(h.promedioAnterior).toBeCloseTo(anteriores.reduce((a, x) => a + x.monto, 0) / anteriores.length, 2);
  });
});
