import { describe, expect, it } from "vitest";
import {
  actualizarMetricasPublicoPitch,
  calcularPitchReport,
  cantidadEspectadoresPorDensidad,
  elegirEventoDinamicoPitch,
  ESPECIALISTAS_PITCH,
  EVENTOS_DINAMICOS_PITCH,
  METRICAS_PITCH_INICIALES,
  type TipoEventoDinamicoPitch
} from "./pitchLogica";

describe("pitchLogica", () => {
  it("define los 5 especialistas IA con perfiles diferenciados", () => {
    expect(ESPECIALISTAS_PITCH).toHaveLength(5);
    const ids = new Set(ESPECIALISTAS_PITCH.map((e) => e.especialistaId));
    expect(ids).toEqual(
      new Set(["inversionista", "tecnico", "comercial", "comunicacion", "publico"])
    );
  });

  it("calcula la cantidad de espectadores según densidad (80 / 112 / 144)", () => {
    expect(cantidadEspectadoresPorDensidad("baja")).toBe(80);
    expect(cantidadEspectadoresPorDensidad("media")).toBe(112);
    expect(cantidadEspectadoresPorDensidad("alta")).toBe(144);
  });

  it("actualiza métricas del público al hablar fluidamente y al estancarse en silencio", () => {
    const subiendo = actualizarMetricasPublicoPitch(METRICAS_PITCH_INICIALES, {
      palabrasRecientes: 18,
      segundosEnLaminaActual: 15,
      esCambioLamina: true
    });
    expect(subiendo.atencion).toBeGreaterThan(METRICAS_PITCH_INICIALES.atencion);
    expect(subiendo.interes).toBeGreaterThan(METRICAS_PITCH_INICIALES.interes);

    const bajando = actualizarMetricasPublicoPitch(
      {
        atencion: 52,
        comprension: 60,
        interes: 55,
        estadoAnimo: "curioso",
        mensajeEstado: ""
      },
      {
        palabrasRecientes: 0,
        segundosEnLaminaActual: 65,
        eventoActivo: "publico_distraido"
      }
    );
    expect(bajando.atencion).toBeLessThan(52);
    expect(bajando.estadoAnimo).toBe("distraido");
  });

  it("elige eventos dinámicos sin repetir hasta agotarlos", () => {
    const elegidos: TipoEventoDinamicoPitch[] = [];
    for (let i = 0; i < EVENTOS_DINAMICOS_PITCH.length; i++) {
      const ev = elegirEventoDinamicoPitch(elegidos, () => 0);
      expect(ev).not.toBeNull();
      if (ev) elegidos.push(ev.tipo);
    }
    expect(new Set(elegidos).size).toBe(EVENTOS_DINAMICOS_PITCH.length);
    expect(elegirEventoDinamicoPitch(elegidos)).toBeNull();
  });

  it("calcula el Pitch Report con 6 dimensiones, rango S-D y curva de atención", () => {
    const report = calcularPitchReport({
      metricasFinales: {
        atencion: 92,
        comprension: 90,
        interes: 94,
        estadoAnimo: "entusiasmado",
        mensajeEstado: "Ovación"
      },
      curvaAtencion: [
        { segundo: 0, atencion: 75, interes: 74 },
        { segundo: 120, atencion: 88, interes: 90 },
        { segundo: 280, atencion: 92, interes: 94 }
      ],
      resumenTemporal: {
        tiempoTotalSeg: 280,
        objetivoSeg: 300,
        tiempoRestanteSeg: 20,
        excesoSeg: 0,
        laminas: [
          { numero: 1, titulo: "Problema", realSeg: 90, recomendadoSeg: 100, deltaSeg: -10 },
          { numero: 2, titulo: "Solución", realSeg: 95, recomendadoSeg: 100, deltaSeg: -5 },
          { numero: 3, titulo: "Modelo", realSeg: 95, recomendadoSeg: 100, deltaSeg: -5 }
        ]
      },
      historialPreguntas: [
        {
          profesor: ESPECIALISTAS_PITCH[0],
          pregunta: "¿Cuál es el margen bruto?",
          referencia: "Lámina 3",
          respuesta: "68% recurrente SaaS.",
          evaluacion: {
            nota: 6.6,
            veredicto: "Sólido",
            fortalezas: "Métricas claras",
            mejoras: "Detallar CAC",
            replicaBreve: "Buen dato financiero."
          }
        }
      ],
      eventosSuperados: 2
    });

    expect(report.puntuacionGlobal).toBeGreaterThanOrEqual(85);
    expect(["S", "A"]).toContain(report.rangoLetra);
    expect(report.curvaAtencion).toHaveLength(3);
    expect(report.dimensiones.claridad).toBeGreaterThan(80);
    expect(report.dimensiones.gestionTiempo).toBe(100);
    expect(report.momentosClave.length).toBeGreaterThan(0);
  });
});
