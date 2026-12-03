import type { ProfesorId } from "./contextoProyecto";

export type EstadoReaccionDocente = "le_gusta" | "dudas" | "no_gusta" | "no_entiende";

export type MapaReaccionesDocentes = Partial<Record<ProfesorId, EstadoReaccionDocente>>;

export interface MetaReaccionDocente {
  emoji: string;
  etiqueta: string;
  colorHex: string;
  fondoHex: string;
}

export const META_REACCIONES_DOCENTE: Record<EstadoReaccionDocente, MetaReaccionDocente> = {
  le_gusta: {
    emoji: "👍",
    etiqueta: "LE GUSTA",
    colorHex: "#10B981",
    fondoHex: "rgba(6, 36, 26, 0.94)"
  },
  dudas: {
    emoji: "🤔",
    etiqueta: "DUDAS",
    colorHex: "#F59E0B",
    fondoHex: "rgba(38, 25, 6, 0.94)"
  },
  no_gusta: {
    emoji: "👎",
    etiqueta: "NO CONVENCE",
    colorHex: "#F97316",
    fondoHex: "rgba(42, 16, 8, 0.94)"
  },
  no_entiende: {
    emoji: "❓",
    etiqueta: "NO ENTIENDE",
    colorHex: "#EF4444",
    fondoHex: "rgba(45, 9, 14, 0.95)"
  }
};

export function obtenerMetaReaccion(estado: EstadoReaccionDocente): MetaReaccionDocente {
  return META_REACCIONES_DOCENTE[estado];
}

export interface EtiquetaComprension {
  texto: string;
  colorTexto: string;
  colorBarra: string;
  critico: boolean;
}

export function obtenerEtiquetaComprension(porcentaje: number): EtiquetaComprension {
  const p = Math.max(0, Math.min(100, Math.round(porcentaje)));
  if (p >= 78) {
    return {
      texto: "CONVENCIENDO",
      colorTexto: "text-emerald-300",
      colorBarra: "bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.7)]",
      critico: false
    };
  }
  if (p >= 55) {
    return {
      texto: "ENTENDIENDO BIEN",
      colorTexto: "text-cyan-300",
      colorBarra: "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.55)]",
      critico: false
    };
  }
  if (p >= 35) {
    return {
      texto: "CON DUDAS",
      colorTexto: "text-amber-300",
      colorBarra: "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.6)]",
      critico: false
    };
  }
  return {
    texto: "NO ENTIENDEN",
    colorTexto: "text-rose-400",
    colorBarra: "bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]",
    critico: true
  };
}

const STOPWORDS = new Set([
  "para", "como", "pero", "este", "esta", "esto", "unos", "unas", "sobre", "entre",
  "donde", "cuando", "porque", "desde", "hasta", "todo", "toda", "todos", "todas",
  "tiene", "tienen", "puede", "pueden", "hacer", "cada", "solo", "aqui", "aqui",
  "aqui", "entonces", "bueno", "ahora", "vamos", "parte", "aqui", "tambien"
]);

const MULETILLAS_DUDA = [
  /\b(ehh+|emm+|mmm+)\b/gi,
  /\bno\s+s[eé]\b/gi,
  /\bno\s+recuerdo\b/gi,
  /\bcreo\s+que\b/gi,
  /\bm[aá]s\s+o\s+menos\b/gi,
  /\bo\s+sea\b/gi,
  /\bno\s+estoy\s+segur[oa]\b/gi,
  /\bno\s+me\s+acuerdo\b/gi,
  /\bcosa\s+as[ií]\b/gi
];

function extraerPalabrasClave(texto: string): Set<string> {
  const limpio = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");
  const palabras = limpio.split(/\s+/).filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  return new Set(palabras);
}

/**
 * Evaluador local instantáneo (0 tokens) que actualiza la comprensión de la comisión
 * y sugiere reacciones de los docentes mientras el expositor habla o escribe.
 */
export function estimarComprensionLocal(
  textoLamina: string,
  textoDicho: string,
  comprensionAnterior = 68
): { comprension: number; reacciones: MapaReaccionesDocentes } {
  const dicho = textoDicho.trim();
  const palabrasDicho = dicho.split(/\s+/).filter(Boolean);
  if (palabrasDicho.length < 4) {
    return { comprension: comprensionAnterior, reacciones: {} };
  }

  const clavesLamina = extraerPalabrasClave(textoLamina);
  const clavesDicho = extraerPalabrasClave(dicho);

  let coincidencias = 0;
  for (const palabra of clavesDicho) {
    if (clavesLamina.has(palabra)) coincidencias += 1;
  }

  let muletillas = 0;
  for (const rx of MULETILLAS_DUDA) {
    const matches = dicho.match(rx);
    if (matches) muletillas += matches.length;
  }

  // Cobertura respecto a la lámina (si la lámina tiene texto)
  const hayTextoLamina = clavesLamina.size >= 3;
  const ratioCobertura = hayTextoLamina
    ? Math.min(1, coincidencias / Math.min(8, clavesLamina.size))
    : 0.55;

  // Base según claridad + alineación con la lámina - penalización por dudas/muletillas
  const bonusExt = Math.min(16, Math.floor(palabrasDicho.length / 4));
  const puntajeBruto =
    38 + Math.round(ratioCobertura * 48) + bonusExt - muletillas * 14;

  // Suavizado ligero para evitar saltos bruscos manteniendo respuesta ágil
  const objetivo = Math.max(12, Math.min(98, puntajeBruto));
  const comprension = Math.round(comprensionAnterior * 0.25 + objetivo * 0.75);

  const reacciones: MapaReaccionesDocentes = {};
  if (comprension >= 78) {
    reacciones.presidente = "le_gusta";
    reacciones.jose = "le_gusta";
  } else if (comprension >= 58) {
    reacciones.jose = "le_gusta";
  } else if (comprension >= 38) {
    reacciones.presidente = "dudas";
    if (muletillas >= 2) {
      reacciones.invitado = "no_entiende";
    } else {
      reacciones.jose = "dudas";
    }
  } else {
    reacciones.presidente = "no_gusta";
    reacciones.jose = "no_entiende";
    reacciones.invitado = "no_entiende";
  }

  return { comprension, reacciones };
}
