import type { LaminaPdf } from "./pdfLector";

export const OBJETIVO_DEFENSA_SEGUNDOS = 300; // 5 minutos exactos

export const DIALOGO_PROTOCOLO_MARCELO =
  "Bien, jóvenes. Disponen de cinco minutos para realizar la defensa de su proyecto de título. Una vez finalizada la presentación, cada integrante de la comisión realizará sus respectivas preguntas. Mucho éxito, pueden comenzar.";

export interface TiempoLaminaComparado {
  numero: number;
  titulo: string;
  realSeg: number;
  recomendadoSeg: number;
  deltaSeg: number; // realSeg - recomendadoSeg
}

export interface ResumenTemporalDefensa {
  tiempoTotalSeg: number;
  objetivoSeg: number;
  tiempoRestanteSeg: number;
  excesoSeg: number;
  laminas: TiempoLaminaComparado[];
}

export interface PropuestaLamina300 {
  numero: number;
  titulo: string;
  segundosSugeridos: number;
  enfoque: string;
}

/**
 * Extrae un título breve y limpio de la lámina a partir de su texto PDF.
 */
export function inferirTituloLamina(lamina: LaminaPdf | null | undefined, idx: number): string {
  const num = lamina?.numero ?? idx + 1;
  const raw = (lamina?.texto ?? "").trim();
  if (!raw) {
    return num === 1 ? "Portada" : `Diapositiva ${num}`;
  }
  const primeraLinea =
    raw
      .split(/[\n\r•|·]+/)
      .map((s) => s.replace(/\s+/g, " ").trim())
      .find((s) => s.length >= 3) ?? "";

  if (!primeraLinea) {
    return num === 1 ? "Portada" : `Diapositiva ${num}`;
  }
  return primeraLinea.length > 36 ? `${primeraLinea.slice(0, 35).trim()}…` : primeraLinea;
}

/**
 * Acumula segundos adicionales en una lámina sin perder el registro previo
 * (soporta regresar a una diapositiva anterior).
 */
export function acumularTiempoLamina(
  registro: Record<number, number>,
  numeroLamina: number,
  deltaSegundos: number
): Record<number, number> {
  const delta = Math.max(0, Math.round(deltaSegundos));
  if (delta <= 0) return registro;
  return {
    ...registro,
    [numeroLamina]: (registro[numeroLamina] ?? 0) + delta
  };
}

/**
 * Normaliza una lista de tiempos propuestos por lámina para que su suma sea
 * EXACTAMENTE 300 segundos (5 minutos), respetando un mínimo de 5s por lámina.
 */
export function normalizarPropuestaA300Segundos(
  tiemposBrutos: number[],
  objetivo = OBJETIVO_DEFENSA_SEGUNDOS
): number[] {
  const n = tiemposBrutos.length;
  if (n === 0) return [];
  if (n === 1) return [objetivo];

  const minimoPorLamina = n * 5 <= objetivo ? 5 : 1;
  const limpios = tiemposBrutos.map((v) =>
    Number.isFinite(v) && v > 0 ? v : objetivo / n
  );
  const sumaBruta = limpios.reduce((a, b) => a + b, 0) || 1;

  const escalados = limpios.map((v) =>
    Math.max(minimoPorLamina, Math.round((v / sumaBruta) * objetivo))
  );

  let diff = objetivo - escalados.reduce((a, b) => a + b, 0);
  let guard = 0;
  while (diff !== 0 && guard < 1000) {
    guard += 1;
    if (diff > 0) {
      // Sumar 1s a la lámina con mayor peso relativo (evitando portada si hay >2 láminas)
      let mejorIdx = n > 2 ? 1 : 0;
      for (let i = 0; i < n; i++) {
        if (i === 0 && n > 2) continue;
        if (limpios[i] > limpios[mejorIdx]) mejorIdx = i;
      }
      escalados[mejorIdx] += 1;
      diff -= 1;
    } else {
      // Restar 1s de la lámina más larga que siga por encima del mínimo
      let maxIdx = -1;
      for (let i = 0; i < n; i++) {
        if (escalados[i] > minimoPorLamina) {
          if (maxIdx === -1 || escalados[i] > escalados[maxIdx]) maxIdx = i;
        }
      }
      if (maxIdx === -1) break;
      escalados[maxIdx] -= 1;
      diff += 1;
    }
  }

  return escalados;
}

/**
 * Calcula una distribución recomendada de exactamente 300 segundos considerando
 * la importancia y complejidad textual de cada lámina.
 */
export function calcularDistribucionRecomendada300s(laminas: LaminaPdf[]): number[] {
  const n = laminas.length;
  if (n === 0) return [];
  if (n === 1) return [OBJETIVO_DEFENSA_SEGUNDOS];

  const pesos = laminas.map((lam, idx) => {
    const txt = (lam.texto || "").toLowerCase();
    const len = txt.trim().length;
    // Portada o cierre suelen ser más breves
    if (idx === 0 || /\b(portada|gracias|fin|preguntas)\b/.test(txt)) {
      return 0.45;
    }
    if (idx === n - 1 && len < 140) {
      return 0.65;
    }
    // Láminas densas (arquitectura, solución, problema, resultados, demo) pesan más
    let peso = 1.0 + Math.min(0.85, len / 420);
    if (/\b(arquitectura|soluci[oó]n|problema|modelo|demo|resultados|alcance)\b/.test(txt)) {
      peso += 0.25;
    }
    return peso;
  });

  return normalizarPropuestaA300Segundos(pesos, OBJETIVO_DEFENSA_SEGUNDOS);
}

/**
 * Construye el resumen temporal completo comparando tiempos reales acumulados
 * frente a la distribución recomendada de 300 segundos.
 */
export function calcularResumenTemporal(
  laminas: LaminaPdf[],
  acumuladoPorLamina: Record<number, number>,
  tiempoTotalSeg: number
): ResumenTemporalDefensa {
  const recomendados = calcularDistribucionRecomendada300s(laminas);
  const totalSeguro = Math.max(0, Math.round(tiempoTotalSeg));

  const detalle: TiempoLaminaComparado[] = laminas.map((lam, idx) => {
    const realSeg = Math.max(0, Math.round(acumuladoPorLamina[lam.numero] ?? 0));
    const recomendadoSeg = recomendados[idx] ?? 20;
    return {
      numero: lam.numero,
      titulo: inferirTituloLamina(lam, idx),
      realSeg,
      recomendadoSeg,
      deltaSeg: realSeg - recomendadoSeg
    };
  });

  return {
    tiempoTotalSeg: totalSeguro,
    objetivoSeg: OBJETIVO_DEFENSA_SEGUNDOS,
    tiempoRestanteSeg: Math.max(0, OBJETIVO_DEFENSA_SEGUNDOS - totalSeguro),
    excesoSeg: Math.max(0, totalSeguro - OBJETIVO_DEFENSA_SEGUNDOS),
    laminas: detalle
  };
}

export function formatearMMSS(seg: number): string {
  const abs = Math.max(0, Math.round(seg));
  const m = Math.floor(abs / 60);
  const s = abs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
