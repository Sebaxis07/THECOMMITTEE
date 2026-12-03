import { describe, expect, it } from "vitest";
import {
  acumularTiempoLamina,
  calcularDistribucionRecomendada300s,
  calcularResumenTemporal,
  inferirTituloLamina,
  normalizarPropuestaA300Segundos,
  OBJETIVO_DEFENSA_SEGUNDOS
} from "./tiemposDefensa";
import type { LaminaPdf } from "./pdfLector";

function crearLaminas(n: number): LaminaPdf[] {
  return Array.from({ length: n }, (_, i) => ({
    numero: i + 1,
    texto:
      i === 0
        ? "Portada · Proyecto de Título Pensión Señora Miriam"
        : i === 1
          ? "Problema central · Descuadre entre cuaderno y nómina minera con impacto mensual"
          : `Lámina ${i + 1} · Arquitectura y procesos técnicos de ingeniería del sistema`,
    imagenDataUrl: "",
    ancho: 800,
    alto: 450
  }));
}

describe("tiemposDefensa (registro acumulativo, exceso y redistribución exacta a 300s)", () => {
  it("acumula tiempo en una lámina al regresar a ella sin perder el registro previo", () => {
    let reg: Record<number, number> = {};
    reg = acumularTiempoLamina(reg, 1, 12);
    reg = acumularTiempoLamina(reg, 2, 30);
    reg = acumularTiempoLamina(reg, 1, 8); // regresó a lámina 1

    expect(reg[1]).toBe(20);
    expect(reg[2]).toBe(30);
  });

  it("calcula exceso cuando se superan los 300 segundos y compara Real vs Recomendado", () => {
    const laminas = crearLaminas(5);
    const resumen = calcularResumenTemporal(
      laminas,
      { 1: 18, 2: 90, 3: 80, 4: 84, 5: 70 },
      342
    );

    expect(resumen.objetivoSeg).toBe(300);
    expect(resumen.tiempoTotalSeg).toBe(342);
    expect(resumen.tiempoRestanteSeg).toBe(0);
    expect(resumen.excesoSeg).toBe(42);
    expect(resumen.laminas).toHaveLength(5);
    expect(resumen.laminas[0].realSeg).toBe(18);
  });

  it("garantiza suma EXACTA de 300 segundos para 3, 7, 14 y 20 láminas", () => {
    for (const cantidad of [3, 7, 14, 20]) {
      const dist = calcularDistribucionRecomendada300s(crearLaminas(cantidad));
      expect(dist).toHaveLength(cantidad);
      expect(dist.reduce((a, b) => a + b, 0)).toBe(OBJETIVO_DEFENSA_SEGUNDOS);
      expect(dist.every((s) => s >= 5)).toBe(true);
    }

    // Normalizar propuesta arbitraria de la IA
    const norm = normalizarPropuestaA300Segundos([12, 45, 33, 50, 28, 19, 41, 22, 18, 25, 30, 15, 20, 14]);
    expect(norm).toHaveLength(14);
    expect(norm.reduce((a, b) => a + b, 0)).toBe(300);
  });

  it("infiere títulos legibles desde el texto de cada lámina", () => {
    expect(
      inferirTituloLamina(
        { numero: 1, texto: "Portada\nProyecto TIHI84", imagenDataUrl: "", ancho: 800, alto: 450 },
        0
      )
    ).toBe("Portada");
    expect(inferirTituloLamina(null, 3)).toBe("Diapositiva 4");
  });
});
