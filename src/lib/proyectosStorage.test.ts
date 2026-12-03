import { describe, expect, it } from "vitest";
import {
  limpiarTituloDesdeArchivo,
  ordenarProyectos,
  proyectoAPresentacion,
  type ProyectoGuardado
} from "./proyectosStorage";

function crearProyecto(parcial: Partial<ProyectoGuardado>): ProyectoGuardado {
  return {
    id: parcial.id ?? "p1",
    titulo: parcial.titulo ?? "Proyecto",
    nombreArchivo: parcial.nombreArchivo ?? "demo.pdf",
    creadoEn: parcial.creadoEn ?? "2026-12-01T10:00:00.000Z",
    actualizadoEn: parcial.actualizadoEn ?? "2026-12-01T10:00:00.000Z",
    totalLaminas: parcial.totalLaminas ?? 1,
    miniaturaDataUrl: parcial.miniaturaDataUrl ?? "data:image/png;base64,AA==",
    laminas: parcial.laminas ?? [
      { numero: 1, texto: "Portada", imagenDataUrl: "data:image/png;base64,AA==", ancho: 800, alto: 450 }
    ],
    esPredeterminado: parcial.esPredeterminado ?? false
  };
}

describe("proyectosStorage (biblioteca persistente de presentaciones)", () => {
  it("limpia el título quitando .pdf y guiones", () => {
    expect(limpiarTituloDesdeArchivo("Defensa_Pension-Miriam_v2.PDF")).toBe(
      "Defensa Pension Miriam v2"
    );
    expect(limpiarTituloDesdeArchivo(".pdf")).toBe("Presentación sin título");
  });

  it("ordena priorizando el proyecto predeterminado y luego los más recientes", () => {
    const lista = ordenarProyectos([
      crearProyecto({ id: "a", actualizadoEn: "2026-12-01T12:00:00.000Z", esPredeterminado: false }),
      crearProyecto({ id: "b", actualizadoEn: "2026-12-02T09:00:00.000Z", esPredeterminado: false }),
      crearProyecto({ id: "c", actualizadoEn: "2026-11-30T08:00:00.000Z", esPredeterminado: true })
    ]);
    expect(lista.map((p) => p.id)).toEqual(["c", "b", "a"]);
  });

  it("convierte un ProyectoGuardado a PresentacionCargada conservando todas las láminas", () => {
    const p = crearProyecto({ nombreArchivo: "Tesis_Final.pdf" });
    const pres = proyectoAPresentacion(p);
    expect(pres.nombreArchivo).toBe("Tesis_Final.pdf");
    expect(pres.laminas).toHaveLength(1);
  });
});
