import type { EstadoReaccionDocente } from "./comprensionComision";
import type { ProfesorComision, ProfesorId } from "./contextoProyecto";
import { esPreguntaRepetitiva } from "./diversidadPreguntas";
import type { LaminaPdf } from "./pdfLector";
import {
  normalizarPropuestaA300Segundos,
  OBJETIVO_DEFENSA_SEGUNDOS,
  type PropuestaLamina300,
  type ResumenTemporalDefensa
} from "./tiemposDefensa";

export type ModeloFireworksId =
  | "accounts/fireworks/models/deepseek-v4p1-flash"
  | "accounts/fireworks/models/qwen4-max";

export interface InfoModeloFireworks {
  id: ModeloFireworksId;
  nombre: string;
  descripcion: string;
  usdPorMillonTokens: number;
}

export const MODELOS_FIREWORKS: Record<ModeloFireworksId, InfoModeloFireworks> = {
  "accounts/fireworks/models/deepseek-v4p1-flash": {
    id: "accounts/fireworks/models/deepseek-v4p1-flash",
    nombre: "DeepSeek V4.1 Flash (Ahorro · Recomendado)",
    descripcion: "Ultrarrápido y económico (~$0.20 / 1M tokens · sin tokens ocultos)",
    usdPorMillonTokens: 0.2
  },
  "accounts/fireworks/models/qwen4-max": {
    id: "accounts/fireworks/models/qwen4-max",
    nombre: "Qwen 4 Max (Modo Exigente)",
    descripcion: "Mayor rigor técnico para ensayos finales (~$0.90 / 1M tokens)",
    usdPorMillonTokens: 0.9
  }
};

export interface UsoPresupuesto {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costoEstimadoUsd: number;
  llamadas: number;
}

export interface ResultadoRevisionVivo {
  ok: boolean;
  profesorId: ProfesorId;
  severidad: "leve" | "importante" | "critica";
  observacion: string;
  comprension?: number;
  reaccionDocente?: EstadoReaccionDocente;
}

export interface ResultadoPregunta {
  pregunta: string;
  referencia: string;
  sinDudas?: boolean;
}

export interface ResultadoEvaluacion {
  nota: number;
  veredicto: string;
  fortalezas: string;
  mejoras: string;
  replicaBreve: string;
}

export function truncarTexto(texto: string, maxChars: number): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= maxChars) return limpio;
  return `${limpio.slice(0, maxChars - 1)}…`;
}

export function calcularCostoUsd(totalTokens: number, modelo: ModeloFireworksId): number {
  const precio = MODELOS_FIREWORKS[modelo]?.usdPorMillonTokens ?? 0.2;
  return (totalTokens / 1_000_000) * precio;
}

/**
 * Extrae el primer bloque JSON válido de una respuesta LLM, tolerando bloques ```json.
 */
export function parsearJsonSeguro<T>(raw: string, fallback: T): T {
  const limpio = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const inicio = limpio.indexOf("{");
  const fin = limpio.lastIndexOf("}");
  if (inicio === -1 || fin === -1 || fin <= inicio) return fallback;
  try {
    return JSON.parse(limpio.slice(inicio, fin + 1)) as T;
  } catch {
    return fallback;
  }
}

export interface ConfigLlamadaFireworks {
  modelo: ModeloFireworksId;
  apiKeyOpcional?: string;
  usoActual: UsoPresupuesto;
  topeUsdSesion: number;
  onActualizarUso: (nuevoUso: UsoPresupuesto) => void;
}

export async function llamarFireworksChat(
  cfg: ConfigLlamadaFireworks,
  messages: { role: "system" | "user"; content: string }[],
  maxTokens: number,
  temperature: number
): Promise<string> {
  if (cfg.usoActual.costoEstimadoUsd >= cfg.topeUsdSesion) {
    throw new Error(
      `Se alcanzó el tope de seguridad de la sesión ($${cfg.topeUsdSesion.toFixed(2)} USD). Puedes subirlo en Ajustes si deseas continuar.`
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };
  if (cfg.apiKeyOpcional?.trim()) {
    headers["x-fireworks-key"] = cfg.apiKeyOpcional.trim();
  }

  const res = await fetch("/api/fireworks/chat", {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: cfg.modelo,
      messages,
      max_tokens: maxTokens,
      temperature,
      reasoning_effort: "none"
    })
  });

  const data = (await res.json().catch(() => ({}))) as {
    error?: string | { message?: string };
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
  };

  if (!res.ok) {
    const msg =
      typeof data.error === "string"
        ? data.error
        : data.error?.message || `Error Fireworks HTTP ${res.status}`;
    throw new Error(msg);
  }

  const pTok = data.usage?.prompt_tokens ?? 0;
  const cTok = data.usage?.completion_tokens ?? 0;
  const tTok = data.usage?.total_tokens ?? pTok + cTok;
  const deltaUsd = calcularCostoUsd(tTok, cfg.modelo);

  cfg.onActualizarUso({
    promptTokens: cfg.usoActual.promptTokens + pTok,
    completionTokens: cfg.usoActual.completionTokens + cTok,
    totalTokens: cfg.usoActual.totalTokens + tTok,
    costoEstimadoUsd: cfg.usoActual.costoEstimadoUsd + deltaUsd,
    llamadas: cfg.usoActual.llamadas + 1
  });

  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

/**
 * Monitor en vivo de bajo costo: revisa si lo que acaba de exponer el alumno
 * contradice la lámina actual o usa términos imprecisos (sin asumir láminas futuras).
 */
export async function revisarExplicacionEnVivo(
  cfg: ConfigLlamadaFireworks,
  params: { lamina: LaminaPdf; transcripcion: string }
): Promise<ResultadoRevisionVivo> {
  const textoLamina = truncarTexto(params.lamina.texto || "(lámina visual sin texto)", 1100);
  const dicho = truncarTexto(params.transcripcion, 850);

  const raw = await llamarFireworksChat(
    cfg,
    [
      {
        role: "system",
        content: `Eres el auditor silencioso de una defensa de título de Ingeniería en Informática en Chile. Responde SOLO JSON válido sin texto extra.
REGLA ESTRICTA: Solo conoces el texto de la lámina actual y lo que acaba de decir el expositor. NO asumas ni inventes información de láminas futuras.
Evalúa también "comprension" (0 a 100, qué tan claro y entendible fue) y "reaccionDocente" ("le_gusta"|"dudas"|"no_gusta"|"no_entiende").
Si la exposición es coherente y clara, responde: {"ok":true,"profesorId":"presidente","severidad":"leve","observacion":"","comprension":85,"reaccionDocente":"le_gusta"}
Solo marca ok:false si hay una contradicción clara con la lámina actual, explicación muy confusa o un error conceptual/terminológico real.
Formato: {"ok":boolean,"profesorId":"jose"|"invitado"|"presidente","severidad":"leve"|"importante"|"critica","observacion":"máximo 25 palabras en español directo","comprension":0..100,"reaccionDocente":"le_gusta"|"dudas"|"no_gusta"|"no_entiende"}`
      },
      {
        role: "user",
        content: `Lámina actual #${params.lamina.numero}: ${textoLamina}\nExposición oral escuchada: "${dicho}"`
      }
    ],
    165,
    0.2
  );

  return parsearJsonSeguro<ResultadoRevisionVivo>(raw, {
    ok: true,
    profesorId: "presidente",
    severidad: "leve",
    observacion: "",
    comprension: 75,
    reaccionDocente: "le_gusta"
  });
}

export type ModoProfeSeba = "compleja" | "absurda";

export function elegirModoProfeSeba(randomFn: () => number = Math.random): ModoProfeSeba {
  return randomFn() < 0.5 ? "compleja" : "absurda";
}

/**
 * Genera una pregunta de comisión basada ESTRICTAMENTE en las diapositivas
 * ya vistas hasta ahora y lo que el expositor habló/escribió.
 */
export async function generarPreguntaComision(
  cfg: ConfigLlamadaFireworks,
  params: {
    profesor: ProfesorComision;
    laminaActual: LaminaPdf;
    laminasVistasResumen: string;
    transcripcionEscuchada: string;
    preguntasPrevias: string[];
    preguntasProhibidasExtra?: string[];
    anguloForzado?: string;
    alertaRelacionada?: string;
    modoProfeSebaForzado?: ModoProfeSeba;
  }
): Promise<ResultadoPregunta> {
  const textoLamina = truncarTexto(params.laminaActual.texto || "(lámina visual sin texto)", 1100);
  const vistas = truncarTexto(params.laminasVistasResumen || "(solo la lámina actual)", 750);
  const transcripcion = truncarTexto(
    params.transcripcionEscuchada || "(el expositor todavía no ha hablado en voz alta)",
    850
  );
  const todasPrevias = [
    ...params.preguntasPrevias,
    ...(params.preguntasProhibidasExtra ?? [])
  ].filter(Boolean);
  const previasTexto = truncarTexto(
    todasPrevias
      .slice(-12)
      .map((p, i) => `${i + 1}) ${p}`)
      .join(" | "),
    900
  );

  let systemContent = "";
  if (params.profesor.id === "profeseba") {
    const modo = params.modoProfeSebaForzado ?? elegirModoProfeSeba();
    if (modo === "compleja") {
      systemContent = `Eres Profe Seba (Cuarto Miembro Especial) en una defensa de título de Ingeniería en Informática en Chile.
MODO ACTIVADO: LA PREGUNTA MÁS COMPLEJA DEL MUNDO SOBRE EL PROYECTO.
Formula UNA pregunta brutalmente compleja, profunda y de nivel doctorado/arquitecto principal sobre lo que aparece en las láminas vistas o lo que escuchaste del expositor (por ejemplo: consistencia distribuida, condiciones de carrera extremas, complejidad algorítmica, tolerancia a particiones de red, seguridad criptográfica o trade-offs arquitectónicos profundos).
Debe ser concreta, directa (máximo 40 palabras), en español chileno formal, sin repetir preguntas previas.
Responde SOLO JSON válido: {"sinDudas":false,"pregunta":"...","referencia":"Profe Seba · Nivel Extremo"}`;
    } else {
      systemContent = `Eres Profe Seba (Cuarto Miembro Especial) en una defensa de título de Ingeniería en Informática en Chile.
MODO ACTIVADO: LA PREGUNTA MÁS ABSURDA Y NADA QUE VER DEL MUNDO.
Formula UNA pregunta completamente absurda, surrealista, graciosa y 100% fuera de tema (que NO tenga nada que ver con informática ni con el proyecto: por ejemplo sobre empanadas de pino, pingüinos en el desierto, horóscopos, extraterrestres, tostadoras o física de completos italianos), PERO formulada con total seriedad académica y tono formal de profesor chileno en defensa de título.
Máximo 35 palabras, sin repetir preguntas previas.
Responde SOLO JSON válido: {"sinDudas":false,"pregunta":"...","referencia":"Profe Seba · ???"}`;
    }
  } else {
    const reglaSinDudas = params.profesor.puedeNoTenerDudas
      ? `Si lo visto hasta ahora (por ejemplo solo una portada o lámina introductoria) está claro y no te genera una duda genuina, responde con "sinDudas":true y en "pregunta" pon un comentario breve natural (ej. "Por ahora todo claro en lo que han mostrado, no tengo dudas todavía.").`
      : `Si lo visto hasta ahora es demasiado escaso (por ejemplo solo una portada sin explicación oral) y no alcanza para una pregunta genuina, puedes responder con "sinDudas":true y un comentario breve, o hacer una pregunta muy puntual solo sobre lo que sí aparece visible en esa lámina.`;

    const bloqueAngulo = params.anguloForzado
      ? `\nÁNGULO OBLIGATORIO DE ESTA PREGUNTA: ${params.anguloForzado}`
      : "";
    const bloqueAlerta = params.alertaRelacionada
      ? `\nOBSERVACIÓN DETECTADA EN VIVO EN ESTA LÁMINA (puedes interpelar directamente sobre esto): "${truncarTexto(params.alertaRelacionada, 180)}"`
      : "";

    systemContent = `Eres ${params.profesor.nombre} (${params.profesor.cargo}) en una defensa de título de Ingeniería en Informática en Chile.
Tu foco: ${params.profesor.foco}
Tu estilo al preguntar: ${params.profesor.estiloPregunta}${bloqueAngulo}${bloqueAlerta}
REGLA FUNDAMENTAL DE CONOCIMIENTO Y DIVERSIDAD:
- NO conoces el proyecto de antemano.
- SOLO sabes lo que aparece en las diapositivas que ya se mostraron hasta ahora y lo que escuchaste decir al expositor.
- Está PROHIBIDO preguntar, suponer o mencionar tecnologías, leyes, módulos o diapositivas futuras que NO aparezcan explícitamente en lo visto o escuchado.
- PROHIBIDO repetir preguntas, temas o estructuras equivalentes a las preguntas ya hechas (evita clichés genéricos repetidos).
- ${reglaSinDudas}
- Si haces una pregunta, debe ser concreta, original, directa (máximo 35 palabras), en español chileno formal, enfocada en la lámina objetivo #${params.laminaActual.numero}.
Responde SOLO JSON válido: {"sinDudas":false,"pregunta":"...","referencia":"Lámina ${params.laminaActual.numero} o Exposición oral"}`;
  }

  const solicitarUnaVez = async (temperatura: number, notaExtra = ""): Promise<ResultadoPregunta> => {
    const raw = await llamarFireworksChat(
      cfg,
      [
        {
          role: "system",
          content: systemContent
        },
        {
          role: "user",
          content: `Lámina objetivo (#${params.laminaActual.numero}): ${textoLamina}
Diapositivas vistas hasta el momento: ${vistas}
Lo que escuchaste decir al expositor: ${transcripcion}
Preguntas PROHIBIDAS (ya hechas en esta defensa o ensayos recientes — NO repetir tema ni enfoque): ${previasTexto || "ninguna"}${notaExtra}`
        }
      ],
      180,
      temperatura
    );

    const parsed = parsearJsonSeguro<ResultadoPregunta>(raw, {
      sinDudas: false,
      pregunta:
        raw.replace(/[{}"]/g, "").slice(0, 180) ||
        `Respecto a lo mostrado en la lámina ${params.laminaActual.numero}, ¿podrían profundizar un poco más en ese punto?`,
      referencia: `Lámina ${params.laminaActual.numero}`
    });

    return {
      pregunta: parsed.pregunta,
      referencia: parsed.referencia || `Lámina ${params.laminaActual.numero}`,
      sinDudas: Boolean(parsed.sinDudas)
    };
  };

  const tempBase = params.profesor.id === "profeseba" ? 0.85 : 0.78;
  let resultado = await solicitarUnaVez(tempBase);

  // Filtro anti-repetición: si el modelo igual devolvió una pregunta muy similar, reintentar 1 vez con otro ángulo
  if (
    !resultado.sinDudas &&
    todasPrevias.length > 0 &&
    esPreguntaRepetitiva(resultado.pregunta, todasPrevias)
  ) {
    resultado = await solicitarUnaVez(
      0.88,
      `\nIMPORTANTE: Tu intento anterior ("${truncarTexto(resultado.pregunta, 120)}") fue demasiado parecido a una pregunta ya hecha. Formula una pregunta COMPLETAMENTE DISTINTA sobre otro detalle concreto de la lámina #${params.laminaActual.numero}.`
    );
  }

  return resultado;
}

/**
 * Evalúa la respuesta del estudiante con escala chilena (1.0 - 7.0),
 * basándose solo en la pregunta, la lámina vista y la respuesta dada.
 */
export async function evaluarRespuestaComision(
  cfg: ConfigLlamadaFireworks,
  params: {
    profesor: ProfesorComision;
    pregunta: string;
    laminaActual: LaminaPdf;
    respuestaUsuario: string;
  }
): Promise<ResultadoEvaluacion> {
  const raw = await llamarFireworksChat(
    cfg,
    [
      {
        role: "system",
        content: `Eres ${params.profesor.nombre} (${params.profesor.cargo}) evaluando una respuesta de defensa de título en Chile (escala 1.0 a 7.0).
Tu foco: ${params.profesor.foco}
Evalúa estrictamente la claridad, precisión y respaldo de la respuesta del estudiante respecto a tu pregunta y la lámina mostrada (sin asumir información externa que no se haya presentado).
Sé riguroso pero constructivo. Responde SOLO JSON válido:
{"nota":6.2,"veredicto":"Sólida|Parcial|Débil","fortalezas":"máx 20 palabras","mejoras":"máx 20 palabras","replicaBreve":"comentario oral breve del profesor, máx 22 palabras"}`
      },
      {
        role: "user",
        content: `Pregunta: ${params.pregunta}
Lámina #${params.laminaActual.numero}: ${truncarTexto(params.laminaActual.texto, 600)}
Respuesta del estudiante: "${truncarTexto(params.respuestaUsuario, 900)}"`
      }
    ],
    200,
    0.3
  );

  const parsed = parsearJsonSeguro<ResultadoEvaluacion>(raw, {
    nota: 5.5,
    veredicto: "Parcial",
    fortalezas: "Respuesta coherente con la pregunta planteada.",
    mejoras: "Profundizar en la precisión técnica y argumentos concretos.",
    replicaBreve: "Bien encaminado, aunque conviene precisar un poco más el sustento técnico."
  });

  return {
    ...parsed,
    nota: Math.min(7.0, Math.max(1.0, Number(parsed.nota) || 5.0))
  };
}

export interface ResultadoCopilotoJuezPvp {
  incoherencias: { titulo: string; detalle: string }[];
  preguntasSugeridas: { pregunta: string; categoria: string }[];
}

/**
 * Copiloto IA para el Notebook del Juez Humano (Modo Defensa PvP).
 * Analiza estrictamente las diapositivas vistas y lo escuchado hasta ahora.
 */
export async function analizarCopilotoJuezPvp(
  cfg: ConfigLlamadaFireworks,
  params: {
    laminaActual: LaminaPdf;
    laminasVistasResumen: string;
    transcripcionEscuchada: string;
  }
): Promise<ResultadoCopilotoJuezPvp> {
  const textoLamina = truncarTexto(params.laminaActual.texto || "(lámina visual)", 900);
  const vistas = truncarTexto(params.laminasVistasResumen || "(solo lámina actual)", 650);
  const dicho = truncarTexto(
    params.transcripcionEscuchada || "(aún no hay intervención oral registrada)",
    800
  );

  const raw = await llamarFireworksChat(
    cfg,
    [
      {
        role: "system",
        content: `Eres el copiloto IA en el notebook privado de un juez humano en una defensa de título de Ingeniería en Informática en Chile.
REGLA DE CONOCIMIENTO PROGRESIVO: Solo analiza las diapositivas ya vistas y lo efectivamente dicho por los expositores. NO inventes ni menciones diapositivas futuras.
Devuelve SOLO JSON válido:
{"incoherencias":[{"titulo":"máx 4 palabras","detalle":"máx 22 palabras"}],"preguntasSugeridas":[{"pregunta":"máx 26 palabras","categoria":"Arquitectura|Contingencia|Decisiones de ingeniería|Negocio"}]}
Genera 0 a 2 incoherencias reales (solo si existen) y exactamente 3 preguntas sugeridas útiles para el juez.`
      },
      {
        role: "user",
        content: `Diapositiva actual #${params.laminaActual.numero}: ${textoLamina}
Diapositivas vistas: ${vistas}
Lo escuchado hasta ahora: ${dicho}`
      }
    ],
    260,
    0.45
  );

  const parsed = parsearJsonSeguro<ResultadoCopilotoJuezPvp>(raw, {
    incoherencias: [],
    preguntasSugeridas: [
      {
        pregunta: `¿Cómo justifican las decisiones técnicas presentadas en la lámina ${params.laminaActual.numero}?`,
        categoria: "Decisiones de ingeniería"
      }
    ]
  });

  return {
    incoherencias: Array.isArray(parsed.incoherencias) ? parsed.incoherencias.slice(0, 3) : [],
    preguntasSugeridas: Array.isArray(parsed.preguntasSugeridas)
      ? parsed.preguntasSugeridas.slice(0, 3)
      : []
  };
}

export interface ResultadoRepreguntaPvp {
  advertencia: string;
  sugerencias: string[];
}

/**
 * Copiloto focalizado durante la interrogación individual de un expositor específico.
 */
export async function sugerirRepreguntaFocalizadaPvp(
  cfg: ConfigLlamadaFireworks,
  params: {
    expositorNombre: string;
    fragmentosExpositor: string[];
    laminasVistasResumen: string;
    mensajesInterrogacion: { rol: string; texto: string }[];
  }
): Promise<ResultadoRepreguntaPvp> {
  const frag = truncarTexto(
    params.fragmentosExpositor.join(" | ") || "(participación oral muy baja)",
    650
  );
  const hist = truncarTexto(
    params.mensajesInterrogacion.map((m) => `${m.rol}: ${m.texto}`).join(" | ") || "(sin preguntas aún)",
    700
  );

  const raw = await llamarFireworksChat(
    cfg,
    [
      {
        role: "system",
        content: `Eres el copiloto IA del juez durante una interrogación individual a ${params.expositorNombre}.
Conoces SOLO las láminas presentadas, lo que dijo este expositor y el diálogo actual.
Si la última respuesta del expositor fue evasiva o superficial, indícalo en "advertencia" (máx 18 palabras, o "" si respondió bien).
Sugiere exactamente 2 preguntas o repreguntas directas (máx 24 palabras cada una).
Responde SOLO JSON válido: {"advertencia":"...","sugerencias":["...","..."]}`
      },
      {
        role: "user",
        content: `Resumen de láminas vistas: ${truncarTexto(params.laminasVistasResumen, 550)}
Intervenciones previas de ${params.expositorNombre}: ${frag}
Diálogo actual de interrogación: ${hist}`
      }
    ],
    200,
    0.5
  );

  const parsed = parsearJsonSeguro<ResultadoRepreguntaPvp>(raw, {
    advertencia: "",
    sugerencias: [
      `¿Cuál fue tu contribución técnica directa en lo presentado?`,
      `¿Cómo resolverías una falla crítica en ese componente?`
    ]
  });

  return {
    advertencia: typeof parsed.advertencia === "string" ? parsed.advertencia : "",
    sugerencias: Array.isArray(parsed.sugerencias) ? parsed.sugerencias.slice(0, 3) : []
  };
}

export interface EvaluacionIndividualExpositorIa {
  nombre: string;
  nivel: string;
  observacion: string;
}

export interface RecomendacionLaminaIa {
  numero: number;
  titulo: string;
  ajusteSeg: number; // negativo = reducir X s, positivo = profundizar X s
  accion: string;
  detalle: string;
}

export interface InformeFinalDefensaIa {
  evaluacionGeneral: string;
  evaluacionExpositores: EvaluacionIndividualExpositorIa[];
  analisisRespuestas: string;
  recomendacionesPorLamina: RecomendacionLaminaIa[];
  propuestaDistribucion300s: PropuestaLamina300[];
  conclusionGeneral: string;
  mejorasProximoEnsayo: string[];
  generadoConIa: boolean;
}

/**
 * Genera un informe estructurado local inmediato (fallback o estado inicial mientras responde la IA)
 * asegurando siempre 300 segundos exactos en la propuesta optimizada.
 */
export function construirInformeFallbackLocal(params: {
  resumenTemporal: ResumenTemporalDefensa;
  expositoresNombres: string[];
  cantidadPreguntas: number;
  promedioNotas: number;
}): InformeFinalDefensaIa {
  const { resumenTemporal, expositoresNombres, cantidadPreguntas, promedioNotas } = params;
  const nombres = expositoresNombres.length > 0 ? expositoresNombres : ["Expositor"];

  const laminasConDesvio = [...resumenTemporal.laminas]
    .filter((l) => Math.abs(l.deltaSeg) >= 4 || l.realSeg === 0)
    .sort((a, b) => Math.abs(b.deltaSeg) - Math.abs(a.deltaSeg))
    .slice(0, 4);

  const recomendacionesPorLamina: RecomendacionLaminaIa[] = laminasConDesvio.map((l) => {
    if (l.realSeg === 0) {
      return {
        numero: l.numero,
        titulo: l.titulo,
        ajusteSeg: l.recomendadoSeg,
        accion: `Dedicar ${l.recomendadoSeg} segundos`,
        detalle: `Esta diapositiva no registró tiempo de exposición. Inclúyela con una síntesis concreta de ${l.recomendadoSeg} s para no dejar vacíos ante la comisión.`
      };
    }
    if (l.deltaSeg > 0) {
      return {
        numero: l.numero,
        titulo: l.titulo,
        ajusteSeg: -l.deltaSeg,
        accion: `Reducir ${l.deltaSeg} segundos`,
        detalle: `Permaneciste ${l.realSeg} s frente a los ${l.recomendadoSeg} s recomendados. Sintetiza ideas repetitivas y enfócate solo en el dato o decisión central de esta lámina.`
      };
    }
    const faltante = Math.abs(l.deltaSeg);
    return {
      numero: l.numero,
      titulo: l.titulo,
      ajusteSeg: faltante,
      accion: `Profundizar +${faltante} segundos`,
      detalle: `Pasaste muy rápido (${l.realSeg} s vs. ${l.recomendadoSeg} s recomendados). Destina unos segundos extra a justificar las decisiones clave frente a la comisión.`
    };
  });

  const pesos = resumenTemporal.laminas.map((l) => l.recomendadoSeg);
  const normalizados = normalizarPropuestaA300Segundos(pesos, OBJETIVO_DEFENSA_SEGUNDOS);
  const propuestaDistribucion300s: PropuestaLamina300[] = resumenTemporal.laminas.map((l, idx) => ({
    numero: l.numero,
    titulo: l.titulo,
    segundosSugeridos: normalizados[idx] ?? l.recomendadoSeg,
    enfoque:
      idx === 0
        ? "Presentación directa del título y contexto."
        : l.deltaSeg > 5
          ? "Sintetizar conceptos clave sin enumerar detalles redundantes."
          : "Mantener ritmo claro y énfasis en decisiones técnicas."
  }));

  const evalExpositores: EvaluacionIndividualExpositorIa[] = nombres.map((nombre) => ({
    nombre,
    nivel:
      cantidadPreguntas > 0
        ? promedioNotas >= 5.5
          ? "Sólido"
          : promedioNotas >= 4.0
            ? "Adecuado"
            : "Por reforzar"
        : "Participación registrada",
    observacion:
      nombres.length > 1
        ? "Verifica que el tiempo de habla se reparta de forma equilibrada entre todos los integrantes y que cada uno domine tanto su sección como la arquitectura global."
        : "Mantén ritmo constante, contacto visual con los tres evaluadores y cierres claros al pasar de lámina."
  }));

  return {
    evaluacionGeneral:
      resumenTemporal.excesoSeg > 0
        ? `La exposición superó el objetivo de 05:00 por +${resumenTemporal.excesoSeg} s. El contenido aborda el proyecto, pero requiere recortar explicaciones extensas en las láminas con mayor desvío para cerrar dentro de los 5 minutos.`
        : `La exposición se mantuvo dentro del límite de 05:00 (${resumenTemporal.tiempoTotalSeg} s en total). Ajustar el reparto interno entre láminas permitirá dar mayor profundidad a los puntos críticos del proyecto.`,
    evaluacionExpositores: evalExpositores,
    analisisRespuestas:
      cantidadPreguntas > 0
        ? `Se respondieron ${cantidadPreguntas} pregunta(s) de la comisión con un promedio de ${promedioNotas.toFixed(1)}. Revisa los puntos "por mejorar" de cada juez para fortalecer tus justificaciones técnicas.`
        : "No se ejecutó la ronda de preguntas en este ensayo. En el próximo intento, avanza a la ronda de preguntas para evaluar tu capacidad de defensa bajo presión.",
    recomendacionesPorLamina,
    propuestaDistribucion300s,
    conclusionGeneral:
      resumenTemporal.excesoSeg > 0
        ? `Prioriza recortar ${resumenTemporal.excesoSeg} segundos en las láminas más largas sin sacrificar la explicación del problema, la solución y la arquitectura.`
        : "Buen control general del tiempo. En el próximo ensayo refuerza las respuestas con métricas reales del sistema y cierra cada lámina conectándola con la siguiente.",
    mejorasProximoEnsayo: [
      resumenTemporal.excesoSeg > 0
        ? `Recortar exactamente ${resumenTemporal.excesoSeg} s siguiendo la distribución propuesta de 300 s.`
        : "Practicar transiciones fluidas entre láminas manteniendo el ritmo bajo 05:00.",
      "Evitar leer listas extensas en pantalla; resumir por categorías e impacto.",
      "Preparar respuestas breves (30–45 s) con datos concretos para preguntas de la comisión."
    ],
    generadoConIa: false
  };
}

/**
 * Genera el informe final inteligente combinando tiempos reales por lámina,
 * contenido expuesto y respuestas a la comisión, garantizando suma exacta de 300 s.
 */
export async function generarInformeFinalDefensa(
  cfg: ConfigLlamadaFireworks,
  params: {
    laminas: LaminaPdf[];
    resumenTemporal: ResumenTemporalDefensa;
    transcripcionPorLamina: Record<number, string>;
    expositoresNombres: string[];
    historialPreguntas: {
      profesorNombre: string;
      pregunta: string;
      respuesta: string;
      nota: number;
    }[];
  }
): Promise<InformeFinalDefensaIa> {
  const promedio =
    params.historialPreguntas.length > 0
      ? params.historialPreguntas.reduce((a, b) => a + b.nota, 0) /
        params.historialPreguntas.length
      : 0;

  const fallback = construirInformeFallbackLocal({
    resumenTemporal: params.resumenTemporal,
    expositoresNombres: params.expositoresNombres,
    cantidadPreguntas: params.historialPreguntas.length,
    promedioNotas: promedio
  });

  const detalleLaminas = params.resumenTemporal.laminas
    .map((l) => {
      const textoPdf = truncarTexto(
        params.laminas.find((x) => x.numero === l.numero)?.texto ?? "",
        95
      );
      const dicho = truncarTexto(params.transcripcionPorLamina[l.numero] ?? "", 110);
      return `#${l.numero} (${l.titulo}): real=${l.realSeg}s, rec=${l.recomendadoSeg}s, pdf="${textoPdf}", expuesto="${dicho || "sin dictado"}"`;
    })
    .join("\n");

  const detallePreguntas = params.historialPreguntas
    .slice(0, 6)
    .map(
      (h, i) =>
        `P${i + 1} (${h.profesorNombre}, nota ${h.nota.toFixed(1)}): "${truncarTexto(h.pregunta, 100)}" -> R: "${truncarTexto(h.respuesta, 110)}"`
    )
    .join("\n");

  try {
    const raw = await llamarFireworksChat(
      cfg,
      [
        {
          role: "system",
          content: `Eres el mentor académico de una defensa de título de Ingeniería en Informática (INACAP, Chile).
Analiza el contenido expuesto, las diapositivas, los tiempos reales por lámina (objetivo exacto: 300 segundos = 5 minutos) y las respuestas a la comisión.
REGLAS:
- Recomendaciones ESPECÍFICAS Y NO GENÉRICAS: identifica qué eliminar, resumir o profundizar según el texto de cada lámina y lo dicho.
- La propuesta de redistribución debe cubrir TODAS las ${params.resumenTemporal.laminas.length} láminas sumando exactamente 300 segundos.
Responde SOLO JSON válido:
{
  "evaluacionGeneral": "2-3 oraciones claras",
  "evaluacionExpositores": [{"nombre":"...","nivel":"Sólido|Adecuado|Por reforzar","observacion":"..."}],
  "analisisRespuestas": "2-3 oraciones",
  "recomendacionesPorLamina": [{"numero":4,"titulo":"...","ajusteSeg":-15,"accion":"Reducir 15 segundos","detalle":"consejo concreto no genérico"}],
  "propuestaDistribucion300s": [{"numero":1,"segundosSugeridos":10,"enfoque":"..."}],
  "conclusionGeneral": "2 oraciones",
  "mejorasProximoEnsayo": ["punto 1","punto 2","punto 3"]
}`
        },
        {
          role: "user",
          content: `Expositores: ${params.expositoresNombres.join(", ") || "Expositor"}
Tiempo total real: ${params.resumenTemporal.tiempoTotalSeg}s (Objetivo: 300s, Exceso: +${params.resumenTemporal.excesoSeg}s)
Láminas y tiempos:
${truncarTexto(detalleLaminas, 2600)}
Preguntas y respuestas:
${truncarTexto(detallePreguntas || "Sin preguntas registradas", 900)}`
        }
      ],
      750,
      0.35
    );

    const parsed = parsearJsonSeguro<Partial<InformeFinalDefensaIa>>(raw, {});

    // Normalizar SIEMPRE la propuesta de la IA para que sume exactamente 300s en todas las láminas
    const mapaIa = new Map<number, { seg: number; enfoque: string }>();
    if (Array.isArray(parsed.propuestaDistribucion300s)) {
      for (const item of parsed.propuestaDistribucion300s) {
        if (item && typeof item.numero === "number") {
          mapaIa.set(item.numero, {
            seg: Number(item.segundosSugeridos) || 0,
            enfoque: typeof item.enfoque === "string" ? item.enfoque : ""
          });
        }
      }
    }

    const tiemposBrutos = params.resumenTemporal.laminas.map(
      (l) => mapaIa.get(l.numero)?.seg || l.recomendadoSeg
    );
    const tiemposExactos300 = normalizarPropuestaA300Segundos(
      tiemposBrutos,
      OBJETIVO_DEFENSA_SEGUNDOS
    );

    const propuestaNormalizada: PropuestaLamina300[] = params.resumenTemporal.laminas.map(
      (l, idx) => ({
        numero: l.numero,
        titulo: l.titulo,
        segundosSugeridos: tiemposExactos300[idx] ?? l.recomendadoSeg,
        enfoque:
          mapaIa.get(l.numero)?.enfoque ||
          fallback.propuestaDistribucion300s[idx]?.enfoque ||
          "Explicación clara y concisa."
      })
    );

    return {
      evaluacionGeneral: parsed.evaluacionGeneral?.trim() || fallback.evaluacionGeneral,
      evaluacionExpositores:
        Array.isArray(parsed.evaluacionExpositores) && parsed.evaluacionExpositores.length > 0
          ? parsed.evaluacionExpositores
          : fallback.evaluacionExpositores,
      analisisRespuestas: parsed.analisisRespuestas?.trim() || fallback.analisisRespuestas,
      recomendacionesPorLamina:
        Array.isArray(parsed.recomendacionesPorLamina) &&
        parsed.recomendacionesPorLamina.length > 0
          ? parsed.recomendacionesPorLamina.slice(0, 5)
          : fallback.recomendacionesPorLamina,
      propuestaDistribucion300s: propuestaNormalizada,
      conclusionGeneral: parsed.conclusionGeneral?.trim() || fallback.conclusionGeneral,
      mejorasProximoEnsayo:
        Array.isArray(parsed.mejorasProximoEnsayo) && parsed.mejorasProximoEnsayo.length > 0
          ? parsed.mejorasProximoEnsayo.slice(0, 4)
          : fallback.mejorasProximoEnsayo,
      generadoConIa: true
    };
  } catch {
    return fallback;
  }
}
