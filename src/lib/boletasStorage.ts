import type { AlertaEnVivo } from "../components/HudDefensa";
import type { RegistroPreguntaRespuesta } from "../components/ResumenDefensaModal";
import type { InformeFinalDefensaIa, UsoPresupuesto } from "./fireworksCliente";
import type { ModoJuegoSala } from "./salasTipos";
import { formatearMMSS, type ResumenTemporalDefensa } from "./tiemposDefensa";

export interface RangoBoletaVisual {
  letra: string;
  etiqueta: string;
  colorTexto: string;
  colorBorde: string;
  glow: string;
}

export interface BoletaGuardada {
  id: string;
  creadaEn: string;
  nombreSala: string;
  nombrePdf: string;
  nombreExpositor: string;
  modoJuego: ModoJuegoSala;
  promedioNota: number;
  rangoLetra: string;
  rangoEtiqueta: string;
  historial: RegistroPreguntaRespuesta[];
  alertas: AlertaEnVivo[];
  uso: UsoPresupuesto;
  resumenTemporal: ResumenTemporalDefensa;
  informeIa: InformeFinalDefensaIa;
}

export type EntradaNuevaBoleta = Omit<
  BoletaGuardada,
  "id" | "creadaEn" | "promedioNota" | "rangoLetra" | "rangoEtiqueta"
>;

const STORAGE_KEY = "defensa3d_boletas_v1";
const MAX_BOLETAS = 50;

export function calcularRangoBoleta(
  promedio: number,
  hayHistorial: boolean
): RangoBoletaVisual {
  if (!hayHistorial) {
    return {
      letra: "—",
      etiqueta: "ENSAYO DE EXPOSICIÓN",
      colorTexto: "text-amber-300",
      colorBorde: "border-amber-500/50 bg-amber-500/10",
      glow: "shadow-[0_0_50px_rgba(245,158,11,0.2)]"
    };
  }
  if (promedio >= 6.5) {
    return {
      letra: "S",
      etiqueta: "APROBADO CON DISTINCIÓN MÁXIMA",
      colorTexto: "text-amber-300",
      colorBorde: "border-amber-400 bg-amber-500/15",
      glow: "shadow-[0_0_70px_rgba(245,158,11,0.38)]"
    };
  }
  if (promedio >= 5.5) {
    return {
      letra: "A",
      etiqueta: "APROBADO CON DISTINCIÓN",
      colorTexto: "text-emerald-300",
      colorBorde: "border-emerald-400 bg-emerald-500/15",
      glow: "shadow-[0_0_60px_rgba(16,185,129,0.3)]"
    };
  }
  if (promedio >= 4.5) {
    return {
      letra: "B",
      etiqueta: "APROBADO",
      colorTexto: "text-cyan-300",
      colorBorde: "border-cyan-400 bg-cyan-500/15",
      glow: "shadow-[0_0_50px_rgba(6,182,212,0.25)]"
    };
  }
  if (promedio >= 4.0) {
    return {
      letra: "C",
      etiqueta: "APROBADO AL LÍMITE",
      colorTexto: "text-amber-200",
      colorBorde: "border-amber-500/60 bg-amber-500/10",
      glow: "shadow-[0_0_40px_rgba(245,158,11,0.2)]"
    };
  }
  return {
    letra: "D",
    etiqueta: "REQUIERE REFUERZO",
    colorTexto: "text-rose-400",
    colorBorde: "border-rose-500 bg-rose-500/15",
    glow: "shadow-[0_0_55px_rgba(244,63,94,0.3)]"
  };
}

function leerRaw(): BoletaGuardada[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BoletaGuardada[]) : [];
  } catch {
    return [];
  }
}

function escribirRaw(lista: BoletaGuardada[]): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lista.slice(0, MAX_BOLETAS)));
  } catch {
    // noop si se excede cuota de almacenamiento
  }
}

export function listarBoletasGuardadas(): BoletaGuardada[] {
  return leerRaw().sort((a, b) => b.creadaEn.localeCompare(a.creadaEn));
}

export function guardarBoleta(
  entrada: EntradaNuevaBoleta
): { boleta: BoletaGuardada; lista: BoletaGuardada[] } {
  const hayHistorial = entrada.historial.length > 0;
  const promedioNota = hayHistorial
    ? Number(
        (
          entrada.historial.reduce((acc, h) => acc + h.evaluacion.nota, 0) /
          entrada.historial.length
        ).toFixed(2)
      )
    : 0;
  const rango = calcularRangoBoleta(promedioNota, hayHistorial);

  const boleta: BoletaGuardada = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `bol-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    creadaEn: new Date().toISOString(),
    ...entrada,
    promedioNota,
    rangoLetra: rango.letra,
    rangoEtiqueta: rango.etiqueta
  };

  const lista = [boleta, ...listarBoletasGuardadas()].slice(0, MAX_BOLETAS);
  escribirRaw(lista);
  return { boleta, lista };
}

export function actualizarBoletaGuardada(
  id: string,
  cambios: Partial<Pick<BoletaGuardada, "informeIa" | "uso">>
): BoletaGuardada[] {
  const lista = listarBoletasGuardadas().map((b) =>
    b.id === id ? { ...b, ...cambios } : b
  );
  escribirRaw(lista);
  return lista;
}

export function eliminarBoletaGuardada(id: string): BoletaGuardada[] {
  const lista = listarBoletasGuardadas().filter((b) => b.id !== id);
  escribirRaw(lista);
  return lista;
}

export function exportarBoletaComoTexto(boleta: BoletaGuardada): string {
  const fecha = new Date(boleta.creadaEn).toLocaleString("es-CL");
  const lineas: string[] = [
    "============================================================",
    "THE COMMITTEE · INACAP · BOLETA FINAL DE DEFENSA DE TÍTULO",
    "============================================================",
    `Fecha:        ${fecha}`,
    `Sala:         ${boleta.nombreSala}`,
    `Presentación: ${boleta.nombrePdf}`,
    `Expositor:    ${boleta.nombreExpositor}`,
    `Modo:         ${boleta.modoJuego.toUpperCase()}`,
    `Rango:        ${boleta.rangoLetra} (${boleta.rangoEtiqueta})`,
    `Nota Final:   ${boleta.historial.length > 0 ? boleta.promedioNota.toFixed(1) : "Sin ronda de preguntas"}`,
    `Tiempo Total: ${formatearMMSS(boleta.resumenTemporal.tiempoTotalSeg)} (Objetivo ${formatearMMSS(boleta.resumenTemporal.objetivoSeg)})`,
    "",
    "1. EVALUACIÓN GENERAL",
    "------------------------------------------------------------",
    boleta.informeIa.evaluacionGeneral,
    "",
    "2. DESGLOSE DE TIEMPO POR LÁMINA",
    "------------------------------------------------------------",
    ...boleta.resumenTemporal.laminas.map(
      (l) =>
        `  - Lámina ${String(l.numero).padStart(2, "0")} (${l.titulo}): ${l.realSeg}s / rec. ${l.recomendadoSeg}s (${l.deltaSeg >= 0 ? `+${l.deltaSeg}` : l.deltaSeg}s)`
    ),
    ""
  ];

  if (boleta.historial.length > 0) {
    lineas.push("3. RONDA DE PREGUNTAS Y NOTAS");
    lineas.push("------------------------------------------------------------");
    boleta.historial.forEach((h, i) => {
      lineas.push(`  [${i + 1}] ${h.profesor.nombre} — Nota: ${h.evaluacion.nota.toFixed(1)}`);
      lineas.push(`      Pregunta:   ${h.pregunta}`);
      lineas.push(`      Respuesta:  ${h.respuesta}`);
      lineas.push(`      Fortalezas: ${h.evaluacion.fortalezas}`);
      lineas.push(`      Mejoras:    ${h.evaluacion.mejoras}`);
      lineas.push("");
    });
  }

  lineas.push("4. CONCLUSIÓN Y MEJORAS PARA EL PRÓXIMO ENSAYO");
  lineas.push("------------------------------------------------------------");
  lineas.push(boleta.informeIa.conclusionGeneral);
  boleta.informeIa.mejorasProximoEnsayo.forEach((m) => {
    lineas.push(`  * ${m}`);
  });
  lineas.push("");
  return lineas.join("\n");
}

export function descargarBoletaArchivo(boleta: BoletaGuardada): void {
  if (typeof window === "undefined") return;
  const contenido = exportarBoletaComoTexto(boleta);
  const blob = new Blob([contenido], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = boleta.nombreSala
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  a.href = url;
  a.download = `boleta-${slug || "defensa"}-${boleta.creadaEn.slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
