import {
  llamarFireworksChat,
  truncarTexto,
  type ConfigLlamadaFireworks
} from "./fireworksCliente";
import type { LaminaPdf } from "./pdfLector";

export type PerfilNpc = "lider_tecnico" | "intermedio" | "callado";

export interface IntervencionNpc {
  texto: string;
  segundosSimulados: number;
  incoherenciaOpcional?: string;
}

const ORDEN_PERFILES: PerfilNpc[] = [
  "lider_tecnico",
  "intermedio",
  "callado",
  "intermedio",
  "callado"
];

/**
 * Asigna un perfil determinista a cada expositor NPC según su orden,
 * garantizando participación desigual para el análisis del Notebook del Juez.
 */
export function asignarPerfilNpc(indiceExpositor: number): PerfilNpc {
  return ORDEN_PERFILES[Math.max(0, indiceExpositor) % ORDEN_PERFILES.length];
}

/**
 * Genera una intervención realista de exposición a partir del texto real de la lámina
 * sin gastar tokens de LLM durante la exposición automática.
 */
export function generarIntervencionNpc(
  lamina: LaminaPdf,
  perfil: PerfilNpc
): IntervencionNpc {
  const extracto = truncarTexto(
    lamina.texto || `Contenido principal de la diapositiva ${lamina.numero}`,
    170
  );

  if (perfil === "lider_tecnico") {
    return {
      texto: `En la lámina ${lamina.numero} detallamos el punto clave del proyecto: ${extracto}. Esta decisión se tomó priorizando continuidad operativa, trazabilidad de datos y simplicidad para las usuarias en terreno.`,
      segundosSimulados: 24
    };
  }

  if (perfil === "intermedio") {
    const introducirContradiccion = lamina.numero % 2 === 0;
    if (introducirContradiccion) {
      return {
        texto: `Complementando la lámina ${lamina.numero}, sobre ${truncarTexto(extracto, 95)}, el sistema funciona cien por ciento sin internet pero igual consulta un servidor externo en tiempo real para validar cada registro al instante.`,
        segundosSimulados: 14,
        incoherenciaOpcional: `Lámina ${lamina.numero}: afirmó operación 100% sin internet y a la vez validación obligatoria contra un servidor externo en tiempo real.`
      };
    }
    return {
      texto: `Respecto a la lámina ${lamina.numero}, ${truncarTexto(extracto, 115)}. Creemos que cumple con lo esperado, aunque algunos parámetros todavía están por afinarse en las pruebas.`,
      segundosSimulados: 13
    };
  }

  // Perfil callado (~12-15% de participación -> "Evidencia insuficiente")
  return {
    texto: `Eh... sí, básicamente en esta lámina ${lamina.numero} se muestra eso mismo que explicó el equipo.`,
    segundosSimulados: 4
  };
}

/**
 * Cuando el jugador humano (como Juez) interroga a un NPC expositor,
 * el NPC contesta usando Fireworks AI acorde a su perfil (con fallback seguro).
 */
export async function responderComoNpcExpositor(
  cfg: ConfigLlamadaFireworks,
  params: {
    npcNombre: string;
    perfil: PerfilNpc;
    laminaResumen: string;
    preguntaJuez: string;
    historialPrevio?: string[];
  }
): Promise<string> {
  const instruccionPerfil =
    params.perfil === "lider_tecnico"
      ? "Eres el líder técnico del equipo: dominas la arquitectura, respondes con claridad, datos concretos y seguridad en 2 a 3 oraciones."
      : params.perfil === "intermedio"
        ? "Tienes dominio intermedio: respondes de forma razonable en 2 a 3 oraciones, pero dejas algún detalle técnico sin cerrar o ligeramente ambiguo."
        : "Eres el integrante que menos participó y estás nervioso: respondes de forma breve, dubitativa o superficial en 1 a 2 oraciones, admitiendo que esa parte la vio principalmente otro compañero.";

  const system = [
    `Actúas como ${params.npcNombre}, estudiante chileno de Ingeniería en Informática defendiendo su proyecto de título frente a la comisión evaluadora.`,
    instruccionPerfil,
    "Responde SOLO el diálogo hablado directo al profesor, sin prefijos, sin comillas y sin markdown. Máximo 60 palabras."
  ].join(" ");

  const user = [
    `Resumen de láminas vistas: ${truncarTexto(params.laminaResumen, 450)}`,
    params.historialPrevio?.length
      ? `Intercambio previo: ${truncarTexto(params.historialPrevio.slice(-4).join(" | "), 300)}`
      : "",
    `Pregunta del juez: ${params.preguntaJuez}`
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const resp = await llamarFireworksChat(
      cfg,
      [
        { role: "system", content: system },
        { role: "user", content: user }
      ],
      160,
      params.perfil === "lider_tecnico" ? 0.35 : 0.65
    );
    const limpia = resp.replace(/^["“]|["”]$/g, "").trim();
    if (limpia) return limpia;
  } catch {
    // Fallback offline/sin API key para que la prueba solo nunca se bloquee
  }

  if (params.perfil === "lider_tecnico") {
    return "Excelente pregunta, profesor. Justamente lo resolvimos separando la cola local offline de la sincronización diferida, manteniendo idempotencia por registro para evitar duplicados cuando vuelve la señal.";
  }
  if (params.perfil === "intermedio") {
    return "Buena observación, profesor. En general eso queda cubierto por el flujo principal que diseñamos, aunque todavía debemos validar ese caso borde en las pruebas finales.";
  }
  return "Eh... la verdad profesor, esa parte técnica la implementó más mi compañero, así que no tengo el detalle exacto en este momento.";
}
