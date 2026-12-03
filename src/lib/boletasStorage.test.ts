import { beforeEach, describe, expect, it } from "vitest";
import { COMISION_EVALUADORA } from "./contextoProyecto";
import { construirInformeFallbackLocal } from "./fireworksCliente";
import {
  actualizarBoletaGuardada,
  calcularRangoBoleta,
  eliminarBoletaGuardada,
  exportarBoletaComoTexto,
  guardarBoleta,
  listarBoletasGuardadas,
  type EntradaNuevaBoleta
} from "./boletasStorage";

function crearMemoriaLocalStorage(): Storage {
  const mapa = new Map<string, string>();
  return {
    get length() {
      return mapa.size;
    },
    clear() {
      mapa.clear();
    },
    getItem(key: string) {
      return mapa.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(mapa.keys())[index] ?? null;
    },
    removeItem(key: string) {
      mapa.delete(key);
    },
    setItem(key: string, value: string) {
      mapa.set(key, value);
    }
  };
}

function crearEntradaBase(): EntradaNuevaBoleta {
  const resumenTemporal = {
    tiempoTotalSeg: 285,
    objetivoSeg: 300,
    excesoSeg: 0,
    tiempoRestanteSeg: 15,
    laminas: [
      {
        numero: 1,
        titulo: "Portada",
        realSeg: 20,
        recomendadoSeg: 20,
        deltaSeg: 0
      }
    ]
  };
  return {
    nombreSala: "Defensa Pensión Señora Miriam",
    nombrePdf: "miriam-final.pdf",
    nombreExpositor: "Sebastián",
    modoJuego: "practica",
    historial: [
      {
        profesor: COMISION_EVALUADORA[0],
        pregunta: "¿Cómo aseguras la disponibilidad del sistema?",
        referencia: "Lámina 5",
        respuesta: "Mediante respaldos diarios y monitoreo activo.",
        evaluacion: {
          nota: 6.6,
          veredicto: "Aprobado con distinción",
          fortalezas: "Explicación clara y concreta.",
          mejoras: "Agregar métricas de recuperación.",
          replicaBreve: "Muy bien respondido."
        }
      }
    ],
    alertas: [],
    uso: {
      promptTokens: 500,
      completionTokens: 200,
      totalTokens: 700,
      costoEstimadoUsd: 0.0012,
      llamadas: 2
    },
    resumenTemporal,
    informeIa: construirInformeFallbackLocal({
      resumenTemporal,
      expositoresNombres: ["Sebastián"],
      cantidadPreguntas: 1,
      promedioNotas: 6.6
    })
  };
}

describe("boletasStorage (guardado, historial, rangos y exportación)", () => {
  beforeEach(() => {
    const fakeStorage = crearMemoriaLocalStorage();
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: fakeStorage },
      configurable: true,
      writable: true
    });
  });

  it("calcula correctamente los rangos S, A, B, C, D y sin historial", () => {
    expect(calcularRangoBoleta(6.8, true).letra).toBe("S");
    expect(calcularRangoBoleta(5.8, true).letra).toBe("A");
    expect(calcularRangoBoleta(4.7, true).letra).toBe("B");
    expect(calcularRangoBoleta(4.1, true).letra).toBe("C");
    expect(calcularRangoBoleta(3.2, true).letra).toBe("D");
    expect(calcularRangoBoleta(0, false).letra).toBe("—");
  });

  it("guarda, actualiza, lista y elimina boletas en localStorage", () => {
    const { boleta, lista } = guardarBoleta(crearEntradaBase());
    expect(lista).toHaveLength(1);
    expect(boleta.rangoLetra).toBe("S");
    expect(boleta.promedioNota).toBe(6.6);
    expect(listarBoletasGuardadas()).toHaveLength(1);

    const trasUpdate = actualizarBoletaGuardada(boleta.id, {
      informeIa: {
        ...boleta.informeIa,
        generadoConIa: true,
        conclusionGeneral: "Análisis IA completado."
      }
    });
    expect(trasUpdate[0].informeIa.generadoConIa).toBe(true);
    expect(trasUpdate[0].informeIa.conclusionGeneral).toBe("Análisis IA completado.");

    const trasEliminar = eliminarBoletaGuardada(boleta.id);
    expect(trasEliminar).toHaveLength(0);
  });

  it("exporta la boleta en formato texto legible con nota, rango y preguntas", () => {
    const { boleta } = guardarBoleta(crearEntradaBase());
    const txt = exportarBoletaComoTexto(boleta);
    expect(txt).toContain("THE COMMITTEE");
    expect(txt).toContain("Defensa Pensión Señora Miriam");
    expect(txt).toContain("Rango:        S");
    expect(txt).toContain("Nota Final:   6.6");
    expect(txt).toContain(COMISION_EVALUADORA[0].nombre);
  });
});
