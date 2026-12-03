import { describe, expect, it } from "vitest";
import {
  calcularSimilitudPregunta,
  esPreguntaRepetitiva,
  seleccionarObjetivoPregunta
} from "./diversidadPreguntas";
import type { LaminaPdf } from "./pdfLector";

function crearLaminas(n: number): LaminaPdf[] {
  return Array.from({ length: n }, (_, i) => ({
    numero: i + 1,
    texto: `Lámina ${i + 1}: explicación técnica detallada sobre arquitectura, seguridad y operación del módulo ${i + 1}.`,
    imagenDataUrl: "",
    ancho: 800,
    alto: 450
  }));
}

describe("diversidadPreguntas (rotación de láminas, ángulos y filtro anti-repetición)", () => {
  it("prioriza láminas con alertas en vivo y rota sin repetir la última lámina preguntada", () => {
    const laminas = crearLaminas(6);
    const sel1 = seleccionarObjetivoPregunta({
      profesorId: "presidente",
      laminasTodas: laminas,
      indicesVistos: [0, 1, 2, 3, 4],
      laminaFallback: laminas[4],
      laminasYaPreguntadas: [],
      angulosUsados: [],
      alertasEnVivo: [{ laminaNumero: 3, observacion: "Contradicción en sincronización offline" }],
      randomFn: () => 0.1
    });
    expect(sel1.laminaObjetivo.numero).toBe(3);
    expect(sel1.alertaRelacionada).toContain("offline");

    // Siguiente turno: no debe volver a elegir la lámina 3 ni el mismo ángulo
    const sel2 = seleccionarObjetivoPregunta({
      profesorId: "presidente",
      laminasTodas: laminas,
      indicesVistos: [0, 1, 2, 3, 4],
      laminaFallback: laminas[4],
      laminasYaPreguntadas: [3],
      angulosUsados: [sel1.angulo.id],
      alertasEnVivo: [{ laminaNumero: 3, observacion: "Contradicción en sincronización offline" }],
      randomFn: () => 0.1
    });
    expect(sel2.laminaObjetivo.numero).not.toBe(3);
    expect(sel2.angulo.id).not.toBe(sel1.angulo.id);
  });

  it("detecta preguntas repetitivas y acepta preguntas genuinamente distintas", () => {
    const previa = "¿Cómo manejan los cortes prolongados de señal móvil en Paposo con PowerSync?";
    const repetida = "¿Cómo resuelven los cortes prolongados de señal móvil en Paposo usando PowerSync?";
    const distinta = "¿Cuál fue el criterio económico para descartar una pasarela de pago externa?";

    expect(calcularSimilitudPregunta(previa, repetida)).toBeGreaterThanOrEqual(0.5);
    expect(esPreguntaRepetitiva(repetida, [previa])).toBe(true);
    expect(esPreguntaRepetitiva(distinta, [previa])).toBe(false);
  });
});
