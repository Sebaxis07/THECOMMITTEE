import type { RegistroPreguntaRespuesta } from "../components/ResumenDefensaModal";
import type { ProfesorComision } from "./contextoProyecto";
import type { DensidadPublicoPitch, SubmodoPitch } from "./salasTipos";
import type { ResumenTemporalDefensa } from "./tiemposDefensa";

export type EspecialistaPitchId =
  | "inversionista"
  | "tecnico"
  | "comercial"
  | "comunicacion"
  | "publico";

export interface EspecialistaPitch extends ProfesorComision {
  especialistaId: EspecialistaPitchId;
  criterio: string;
}

export const ESPECIALISTAS_PITCH: EspecialistaPitch[] = [
  {
    id: "presidente",
    especialistaId: "inversionista",
    nombre: "Valeria Montes",
    cargo: "Inversionista · Venture Capital",
    foco: "Rentabilidad, inversión y modelo de negocio",
    criterio: "Retorno, monetización, métricas y escalabilidad financiera",
    estiloPregunta: "Directa y orientada a números, márgenes y retorno de inversión.",
    colorHex: "#F59E0B",
    pitchVoz: 1.04,
    rateVoz: 1.02
  },
  {
    id: "jose",
    especialistaId: "tecnico",
    nombre: "Ing. Rodrigo Salazar",
    cargo: "Especialista Técnico · CTO",
    foco: "Viabilidad, arquitectura y funcionamiento real",
    criterio: "Factibilidad técnica, seguridad, latencia e infraestructura",
    estiloPregunta: "Exigente en arquitectura, límites técnicos y mantenimiento.",
    colorHex: "#38BDF8",
    pitchVoz: 0.94,
    rateVoz: 1.0
  },
  {
    id: "invitado",
    especialistaId: "comercial",
    nombre: "Camila Herrera",
    cargo: "Experta Comercial · Growth",
    foco: "Mercado, clientes, adquisición y competencia",
    criterio: "Diferenciación real, tamaño de mercado y estrategia de ventas",
    estiloPregunta: "Enfocada en cliente objetivo, propuesta de valor y competidores.",
    colorHex: "#10B981",
    pitchVoz: 1.08,
    rateVoz: 1.05
  },
  {
    id: "presidente",
    especialistaId: "comunicacion",
    nombre: "Martín Ríos",
    cargo: "Especialista en Comunicación",
    foco: "Claridad, persuasión, storytelling y estructura",
    criterio: "Gancho inicial, narrativa clara, energía y cierre memorable",
    estiloPregunta: "Evalúa claridad del mensaje, ritmo y capacidad de convencer.",
    colorHex: "#A855F7",
    pitchVoz: 1.0,
    rateVoz: 1.03
  },
  {
    id: "invitado",
    especialistaId: "publico",
    nombre: "Sofía Delgado",
    cargo: "Representante del Público",
    foco: "Utilidad real, experiencia y adopción cotidiana",
    criterio: "Facilidad de uso, problema real resuelto y beneficio tangible",
    estiloPregunta: "Práctica y empática: pregunta cómo mejora la vida real del usuario.",
    colorHex: "#F43F5E",
    pitchVoz: 1.12,
    rateVoz: 1.02
  }
];

export const DIALOGO_PRESENTADOR_PITCH =
  "Damas y caballeros, bienvenidos a una nueva sesión de THE COMMITTEE. Nuestro siguiente equipo dispone de cinco minutos para presentar su propuesta y demostrar por qué su idea merece nuestra atención. Recibámoslos con un fuerte aplauso.";

export const INFO_SUBMODOS_PITCH: Record<
  SubmodoPitch,
  { nombre: string; descripcion: string; acento: string }
> = {
  startup: {
    nombre: "Startup Pitch",
    descripcion: "Presenta un emprendimiento y convence a potenciales inversionistas.",
    acento: "text-amber-300"
  },
  tech: {
    nombre: "Tech Pitch",
    descripcion: "Presenta una app, software o producto tecnológico ante especialistas.",
    acento: "text-cyan-300"
  },
  public_speaking: {
    nombre: "Public Speaking",
    descripcion: "Entrena tu comunicación oral, ritmo y dominio escénico ante la audiencia.",
    acento: "text-purple-300"
  },
  pitch_battle: {
    nombre: "Pitch Battle",
    descripcion: "Compite por la puntuación más alta frente al público y los 5 especialistas.",
    acento: "text-rose-300"
  }
};

export function cantidadEspectadoresPorDensidad(densidad: DensidadPublicoPitch): number {
  if (densidad === "baja") return 80;
  if (densidad === "alta") return 144;
  return 112;
}

export type EstadoAnimoPublico = "entusiasmado" | "curioso" | "esceptico" | "distraido";

export interface MetricasPublicoPitch {
  atencion: number; // 0..100
  comprension: number; // 0..100
  interes: number; // 0..100
  estadoAnimo: EstadoAnimoPublico;
  mensajeEstado: string;
}

export const METRICAS_PITCH_INICIALES: MetricasPublicoPitch = {
  atencion: 74,
  comprension: 70,
  interes: 72,
  estadoAnimo: "curioso",
  mensajeEstado: "El público está atento esperando tu propuesta."
};

export interface PuntoCurvaAtencion {
  segundo: number;
  atencion: number;
  interes: number;
}

export type TipoEventoDinamicoPitch =
  | "fallo_proyector"
  | "pregunta_inesperada"
  | "publico_distraido"
  | "inversionista_esceptico"
  | "problema_microfono";

export interface EventoDinamicoPitch {
  tipo: TipoEventoDinamicoPitch;
  titulo: string;
  descripcion: string;
  duracionSeg: number;
  preguntaSugerida?: string;
}

export const EVENTOS_DINAMICOS_PITCH: EventoDinamicoPitch[] = [
  {
    tipo: "fallo_proyector",
    titulo: "FALLO DEL PROYECTOR",
    descripcion: "La pantalla principal perdió señal. Continúa explicando sin apoyo visual.",
    duracionSeg: 16
  },
  {
    tipo: "pregunta_inesperada",
    titulo: "PREGUNTA INESPERADA DEL PÚBLICO",
    descripcion: "Un espectador levantó la mano: “¿Qué diferencia realmente esto de lo que ya existe?”",
    duracionSeg: 18,
    preguntaSugerida: "¿Qué diferencia realmente esto de lo que ya existe en el mercado?"
  },
  {
    tipo: "publico_distraido",
    titulo: "PÚBLICO DISTRAÍDO",
    descripcion: "Varios asistentes miran sus teléfonos. Sube tu energía y conecta con un ejemplo concreto.",
    duracionSeg: 15
  },
  {
    tipo: "inversionista_esceptico",
    titulo: "INVERSIONISTA ESCÉPTICO",
    descripcion: "Valeria Montes frunce el ceño: exige cifras claras de viabilidad y retorno.",
    duracionSeg: 16
  },
  {
    tipo: "problema_microfono",
    titulo: "INTERFERENCIA DE MICRÓFONO",
    descripcion: "Pequeño acople de audio en el escenario. Mantén la calma y proyecta tu voz.",
    duracionSeg: 12
  }
];

export function elegirEventoDinamicoPitch(
  yaOcurridos: TipoEventoDinamicoPitch[],
  randomFn: () => number = Math.random
): EventoDinamicoPitch | null {
  const disponibles = EVENTOS_DINAMICOS_PITCH.filter((e) => !yaOcurridos.includes(e.tipo));
  if (disponibles.length === 0) return null;
  const idx = Math.floor(randomFn() * disponibles.length);
  return disponibles[Math.min(disponibles.length - 1, Math.max(0, idx))];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

/**
 * Actualiza suavemente las 3 métricas estimadas del público (Atención, Comprensión, Interés)
 * según actividad oral, cambios de lámina y eventos dinámicos activos.
 */
export function actualizarMetricasPublicoPitch(
  prev: MetricasPublicoPitch,
  params: {
    palabrasRecientes: number;
    segundosEnLaminaActual: number;
    eventoActivo?: TipoEventoDinamicoPitch | null;
    esCambioLamina?: boolean;
  }
): MetricasPublicoPitch {
  const { palabrasRecientes, segundosEnLaminaActual, eventoActivo, esCambioLamina } = params;

  let deltaAtencion = 0;
  let deltaComprension = 0;
  let deltaInteres = 0;

  if (palabrasRecientes >= 12) {
    deltaAtencion += 5;
    deltaComprension += 4;
    deltaInteres += 4;
  } else if (palabrasRecientes >= 4) {
    deltaAtencion += 2;
    deltaComprension += 2;
    deltaInteres += 2;
  } else {
    // Silencio prolongado baja suavemente la atención
    deltaAtencion -= 3;
    deltaInteres -= 2;
  }

  // Estancarse demasiado tiempo en una sola lámina (>50s) genera distracción
  if (segundosEnLaminaActual > 50) {
    deltaAtencion -= 4;
    deltaInteres -= 2;
  }
  if (esCambioLamina) {
    deltaAtencion += 4;
    deltaComprension += 2;
  }

  if (eventoActivo === "publico_distraido") {
    deltaAtencion -= 6;
  } else if (eventoActivo === "inversionista_esceptico") {
    deltaInteres -= 4;
    deltaComprension -= 2;
  }

  const atencion = clamp(prev.atencion + deltaAtencion, 22, 99);
  const comprension = clamp(prev.comprension + deltaComprension, 25, 99);
  const interes = clamp(prev.interes + deltaInteres, 20, 99);

  let estadoAnimo: EstadoAnimoPublico = "curioso";
  let mensajeEstado = "El público sigue con curiosidad tu presentación.";

  if (atencion >= 78 && interes >= 78) {
    estadoAnimo = "entusiasmado";
    mensajeEstado = "El público está entusiasmado y muestra alto interés en tu propuesta.";
  } else if (atencion < 52) {
    estadoAnimo = "distraido";
    mensajeEstado = "Algunos espectadores están perdiendo interés. Cambia el ritmo o da un ejemplo.";
  } else if (comprension < 58 || eventoActivo === "inversionista_esceptico") {
    estadoAnimo = "esceptico";
    mensajeEstado = "Parte de la audiencia se muestra escéptica. Respalda tus afirmaciones con datos.";
  } else {
    estadoAnimo = "curioso";
    mensajeEstado = "El público está atento y preparando preguntas sobre tu proyecto.";
  }

  return { atencion, comprension, interes, estadoAnimo, mensajeEstado };
}

export interface PitchReport {
  rangoLetra: "S" | "A" | "B" | "C" | "D";
  rangoEtiqueta: string;
  puntuacionGlobal: number; // 0..100
  duracionSeg: number;
  objetivoSeg: number;
  interesSimulado: number; // 0..100
  dimensiones: {
    claridad: number;
    persuasion: number;
    viabilidad: number;
    estructura: number;
    respuestas: number;
    gestionTiempo: number;
  };
  curvaAtencion: PuntoCurvaAtencion[];
  retroalimentacionIa: string;
  momentosClave: string[];
  recomendaciones: string[];
}

export function calcularPitchReport(params: {
  metricasFinales: MetricasPublicoPitch;
  curvaAtencion: PuntoCurvaAtencion[];
  resumenTemporal: ResumenTemporalDefensa;
  historialPreguntas: RegistroPreguntaRespuesta[];
  eventosSuperados: number;
  retroalimentacionOpcional?: string;
}): PitchReport {
  const {
    metricasFinales,
    curvaAtencion,
    resumenTemporal,
    historialPreguntas,
    eventosSuperados,
    retroalimentacionOpcional
  } = params;

  const promedioAtencion =
    curvaAtencion.length > 0
      ? curvaAtencion.reduce((acc, p) => acc + p.atencion, 0) / curvaAtencion.length
      : metricasFinales.atencion;

  const promedioNotas =
    historialPreguntas.length > 0
      ? historialPreguntas.reduce((acc, h) => acc + h.evaluacion.nota, 0) /
        historialPreguntas.length
      : 5.4;

  const claridad = clamp(metricasFinales.comprension * 0.75 + promedioAtencion * 0.25, 35, 99);
  const persuasion = clamp(
    metricasFinales.interes * 0.7 + promedioAtencion * 0.3 + eventosSuperados * 2,
    35,
    99
  );
  const viabilidad = clamp(((promedioNotas - 1) / 6) * 85 + 14, 35, 98);
  const laminasConTiempo = resumenTemporal.laminas.filter((l) => l.realSeg > 0).length;
  const cobertura = resumenTemporal.laminas.length > 0 ? laminasConTiempo / resumenTemporal.laminas.length : 1;
  const estructura = clamp(55 + cobertura * 40, 40, 98);
  const respuestas = clamp(((promedioNotas - 1) / 6) * 100, 35, 99);
  const penalizacionExceso = resumenTemporal.excesoSeg * 0.7;
  const penalizacionCorto =
    resumenTemporal.tiempoTotalSeg < resumenTemporal.objetivoSeg * 0.45 ? 18 : 0;
  const gestionTiempo = clamp(100 - penalizacionExceso - penalizacionCorto, 30, 100);

  const puntuacionGlobal = clamp(
    claridad * 0.18 +
      persuasion * 0.2 +
      viabilidad * 0.16 +
      estructura * 0.16 +
      respuestas * 0.15 +
      gestionTiempo * 0.15,
    20,
    100
  );

  const rangoLetra: PitchReport["rangoLetra"] =
    puntuacionGlobal >= 90
      ? "S"
      : puntuacionGlobal >= 80
        ? "A"
        : puntuacionGlobal >= 68
          ? "B"
          : puntuacionGlobal >= 55
            ? "C"
            : "D";

  const rangoEtiqueta =
    rangoLetra === "S"
      ? "PITCH MEMORABLE · OVACIÓN DE PIE"
      : rangoLetra === "A"
        ? "PROPUESTA CONVINCENTE · ALTO INTERÉS"
        : rangoLetra === "B"
          ? "BUENA PRESENTACIÓN · CON POTENCIAL"
          : rangoLetra === "C"
            ? "ACEPTABLE · REFUERZA EL IMPACTO"
            : "REQUIERE REESTRUCTURAR EL PITCH";

  const puntoMax =
    curvaAtencion.length > 0
      ? curvaAtencion.reduce((a, b) => (b.atencion > a.atencion ? b : a))
      : null;
  const puntoMin =
    curvaAtencion.length > 0
      ? curvaAtencion.reduce((a, b) => (b.atencion < a.atencion ? b : a))
      : null;

  const momentosClave: string[] = [];
  if (puntoMax) {
    momentosClave.push(
      `Pico de atención (${puntoMax.atencion}%) alcanzado cerca del segundo ${puntoMax.segundo}s.`
    );
  }
  if (puntoMin && (!puntoMax || puntoMin.segundo !== puntoMax.segundo)) {
    momentosClave.push(
      `Menor atención (${puntoMin.atencion}%) registrada en el segundo ${puntoMin.segundo}s.`
    );
  }
  if (eventosSuperados > 0) {
    momentosClave.push(
      `Superaste ${eventosSuperados} evento(s) dinámico(s) en vivo sin detener el pitch.`
    );
  }

  const retroalimentacionIa =
    retroalimentacionOpcional ||
    (puntuacionGlobal >= 80
      ? "Tu propuesta logró captar y sostener la atención del auditorio con una narrativa clara. Para llevarla al nivel máximo, refuerza tus cifras de viabilidad y cierra con un llamado a la acción contundente."
      : "La idea tiene valor, pero parte de la audiencia perdió atención en los tramos extensos. Reduce tecnicismos innecesarios, destaca el beneficio real para el usuario y mantén un ritmo ágil entre láminas.");

  const recomendaciones = [
    "Abre los primeros 30 segundos con el problema real y un gancho memorable.",
    "Respalda las promesas de valor con 1 o 2 métricas concretas para convencer a inversionistas.",
    "Cierra antes de los 05:00 dejando 20 segundos para una frase final contundente."
  ];

  return {
    rangoLetra,
    rangoEtiqueta,
    puntuacionGlobal,
    duracionSeg: resumenTemporal.tiempoTotalSeg,
    objetivoSeg: resumenTemporal.objetivoSeg,
    interesSimulado: metricasFinales.interes,
    dimensiones: {
      claridad,
      persuasion,
      viabilidad,
      estructura,
      respuestas,
      gestionTiempo
    },
    curvaAtencion:
      curvaAtencion.length > 0
        ? curvaAtencion
        : [
            { segundo: 0, atencion: 70, interes: 68 },
            {
              segundo: Math.max(30, resumenTemporal.tiempoTotalSeg),
              atencion: metricasFinales.atencion,
              interes: metricasFinales.interes
            }
          ],
    retroalimentacionIa,
    momentosClave,
    recomendaciones
  };
}
