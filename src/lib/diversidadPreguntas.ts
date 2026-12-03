import type { ProfesorId } from "./contextoProyecto";
import type { LaminaPdf } from "./pdfLector";

export interface AnguloPregunta {
  id: string;
  etiqueta: string;
  instruccion: string;
}

export const ANGULOS_POR_PROFESOR: Record<ProfesorId, AnguloPregunta[]> = {
  jose: [
    {
      id: "jose_corte_red",
      etiqueta: "Falla en terreno / corte de red",
      instruccion:
        "Plantea un caso hipotético concreto de fallo operativo en terreno (corte de señal, dispositivo apagado o reconexión tardía) sobre lo que aparece en esta lámina."
    },
    {
      id: "jose_error_humano",
      etiqueta: "Error humano de usuario",
      instruccion:
        "Pregunta qué ocurre si un usuario real se equivoca, registra datos duplicados o hace una acción inesperada en el flujo mostrado."
    },
    {
      id: "jose_pico_carga",
      etiqueta: "Escalabilidad o pico de uso",
      instruccion:
        "Plantea qué pasaría si el volumen de operación crece 5 veces o varios usuarios operan simultáneamente sobre lo mostrado."
    },
    {
      id: "jose_recuperacion",
      etiqueta: "Recuperación ante contingencia",
      instruccion:
        "Pregunta cómo se recupera el sistema y los datos si ocurre una falla crítica en medio de la jornada laboral."
    }
  ],
  invitado: [
    {
      id: "inv_impacto_negocio",
      etiqueta: "Impacto económico / negocio",
      instruccion:
        "Pregunta desde una mirada de negocio: cómo se mide concretamente el ahorro, retorno o reducción de pérdidas que genera lo mostrado."
    },
    {
      id: "inv_adopcion_usuario",
      etiqueta: "Adopción por usuarios reales",
      instruccion:
        "Cuestiona si una persona con alfabetización digital básica realmente adoptaría esto sin volver al método tradicional."
    },
    {
      id: "inv_alternativa_mercado",
      etiqueta: "Alternativa comercial existente",
      instruccion:
        "Pregunta por qué desarrollar esto a medida en vez de usar una herramienta comercial, planilla o software ya existente."
    },
    {
      id: "inv_riesgo_operativo",
      etiqueta: "Riesgo operativo o legal",
      instruccion:
        "Identifica un riesgo práctico, de cumplimiento o de operación diaria que podría frenar la puesta en marcha real."
    }
  ],
  presidente: [
    {
      id: "pres_tradeoff_arq",
      etiqueta: "Alternativa descartada (trade-off)",
      instruccion:
        "Exige justificar qué alternativa técnica descartaron y cuál fue el trade-off principal de ingeniería detrás de la decisión mostrada."
    },
    {
      id: "pres_integridad_datos",
      etiqueta: "Integridad y consistencia de datos",
      instruccion:
        "Pregunta cómo garantizan integridad, trazabilidad o consistencia en los datos críticos que aparecen en esta lámina."
    },
    {
      id: "pres_mantenibilidad",
      etiqueta: "Mantenibilidad a 2 años",
      instruccion:
        "Pregunta cómo se mantiene, actualiza o diagnostica este componente en producción a 2 años plazo sin el equipo original."
    },
    {
      id: "pres_precision_termino",
      etiqueta: "Precisión conceptual / terminológica",
      instruccion:
        "Toma un concepto técnico o afirmación específica de la lámina o de lo dicho por el expositor y pide definirlo y respaldarlo con rigor."
    }
  ],
  profeseba: [
    {
      id: "seba_extremo",
      etiqueta: "Nivel Extremo / ???",
      instruccion: "Sigue estrictamente el modo especial activado para Profe Seba."
    }
  ]
};

const STOPWORDS_ES = new Set([
  "como", "para", "sobre", "entre", "desde", "hasta", "donde", "cuando", "porque",
  "cual", "cuales", "quien", "este", "esta", "esto", "estos", "estas", "unos", "unas",
  "todo", "toda", "todos", "todas", "puede", "pueden", "podria", "podrian", "hacer",
  "hacen", "sistema", "proyecto", "lamina", "diapositiva", "ustedes", "equipo", "caso",
  "tiene", "tienen", "seria", "pasaria", "garantizan", "aseguran", "manejan", "resuelven"
]);

function tokenizarPregunta(texto: string): Set<string> {
  const limpio = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");
  return new Set(
    limpio
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOPWORDS_ES.has(w))
  );
}

/**
 * Calcula similitud Jaccard (0..1) sobre tokens informativos de dos preguntas.
 */
export function calcularSimilitudPregunta(a: string, b: string): number {
  const ta = tokenizarPregunta(a);
  const tb = tokenizarPregunta(b);
  if (ta.size === 0 || tb.size === 0) return 0;
  let inter = 0;
  for (const w of ta) {
    if (tb.has(w)) inter += 1;
  }
  const union = ta.size + tb.size - inter;
  return union > 0 ? inter / union : 0;
}

/**
 * Devuelve true si la pregunta candidata repite en exceso alguna pregunta previa.
 */
export function esPreguntaRepetitiva(
  candidata: string,
  previas: string[],
  umbral = 0.48
): boolean {
  const normCand = candidata.trim().toLowerCase();
  if (!normCand) return false;
  for (const p of previas) {
    if (!p?.trim()) continue;
    if (p.trim().toLowerCase() === normCand) return true;
    if (calcularSimilitudPregunta(candidata, p) >= umbral) return true;
  }
  return false;
}

const STORAGE_PREFIX = "defensa3d_hist_preguntas_v1_";
const MAX_MEMORIA_PDF = 25;

function clavePdf(nombrePdf: string): string {
  const norm = nombrePdf
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .slice(0, 60);
  return `${STORAGE_PREFIX}${norm || "default"}`;
}

export function cargarHistorialPreguntasPdf(nombrePdf: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(clavePdf(nombrePdf));
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function registrarPreguntaPdf(nombrePdf: string, pregunta: string): void {
  if (typeof window === "undefined" || !pregunta.trim()) return;
  try {
    const actuales = cargarHistorialPreguntasPdf(nombrePdf);
    const sinDup = actuales.filter(
      (p) => p.trim().toLowerCase() !== pregunta.trim().toLowerCase()
    );
    const nuevo = [...sinDup, pregunta.trim()].slice(-MAX_MEMORIA_PDF);
    window.localStorage.setItem(clavePdf(nombrePdf), JSON.stringify(nuevo));
  } catch {
    // noop
  }
}

export interface ObjetivoPreguntaSeleccionado {
  laminaObjetivo: LaminaPdf;
  angulo: AnguloPregunta;
  alertaRelacionada?: string;
}

/**
 * Director de Diversidad: elige una lámina vista distinta a las recientes
 * (priorizando alertas en vivo o láminas con poco tiempo) y un ángulo aún no usado.
 */
export function seleccionarObjetivoPregunta(params: {
  profesorId: ProfesorId;
  laminasTodas: LaminaPdf[];
  indicesVistos: number[];
  laminaFallback: LaminaPdf;
  laminasYaPreguntadas: number[];
  angulosUsados: string[];
  alertasEnVivo?: { laminaNumero: number; observacion: string }[];
  tiemposPorLamina?: Record<number, number>;
  randomFn?: () => number;
}): ObjetivoPreguntaSeleccionado {
  const rand = params.randomFn ?? Math.random;

  // 1. Elegir ángulo no usado para este profesor
  const poolAngulos = ANGULOS_POR_PROFESOR[params.profesorId] ?? ANGULOS_POR_PROFESOR.presidente;
  const disponiblesAngulo = poolAngulos.filter((a) => !params.angulosUsados.includes(a.id));
  const candidatosAngulo = disponiblesAngulo.length > 0 ? disponiblesAngulo : poolAngulos;
  const angulo = candidatosAngulo[Math.floor(rand() * candidatosAngulo.length)];

  // 2. Construir lista de láminas vistas válidas
  const vistas = params.indicesVistos
    .map((idx) => params.laminasTodas[idx])
    .filter((l): l is LaminaPdf => Boolean(l));

  const poolLaminas = vistas.length > 0 ? vistas : [params.laminaFallback];

  // Evitar repetir la última lámina preguntada (y preferir láminas aún no preguntadas)
  const ultimaPreguntada = params.laminasYaPreguntadas[params.laminasYaPreguntadas.length - 1];
  const noPreguntadas = poolLaminas.filter(
    (l) => !params.laminasYaPreguntadas.includes(l.numero)
  );
  const sinUltima = poolLaminas.filter((l) => l.numero !== ultimaPreguntada);
  const candidatasLamina =
    noPreguntadas.length > 0
      ? noPreguntadas
      : sinUltima.length > 0
        ? sinUltima
        : poolLaminas;

  // Priorizar si alguna candidata tiene una alerta en vivo
  const alertas = params.alertasEnVivo ?? [];
  const conAlerta = candidatasLamina.find((l) =>
    alertas.some((a) => a.laminaNumero === l.numero)
  );

  let laminaObjetivo: LaminaPdf;
  if (conAlerta) {
    laminaObjetivo = conAlerta;
  } else {
    // Preferir láminas con texto sustantivo (evitar portada #1 si hay otras)
    const sustantivas = candidatasLamina.filter(
      (l) => l.numero > 1 && (l.texto?.trim().length ?? 0) >= 35
    );
    const grupoFinal = sustantivas.length > 0 ? sustantivas : candidatasLamina;

    // Si hay registro de tiempos, dar ligero peso a láminas vistas muy rápido (< 12s)
    const tiempos = params.tiemposPorLamina ?? {};
    const rapidas = grupoFinal.filter((l) => {
      const seg = tiempos[l.numero];
      return typeof seg === "number" && seg > 0 && seg < 12;
    });
    const elegibles = rapidas.length > 0 && rand() < 0.65 ? rapidas : grupoFinal;
    laminaObjetivo = elegibles[Math.floor(rand() * elegibles.length)];
  }

  const alertaRelacionada = alertas.find(
    (a) => a.laminaNumero === laminaObjetivo.numero
  )?.observacion;

  return { laminaObjetivo, angulo, alertaRelacionada };
}
