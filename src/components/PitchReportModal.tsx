import {
  Award,
  BarChart3,
  Clock,
  Download,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import type { PitchReport } from "../lib/pitchLogica";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { formatearMMSS } from "../lib/tiemposDefensa";

interface Props {
  nombreSala: string;
  report: PitchReport;
  onReiniciar: () => void;
}

function descargarPitchReportTxt(nombreSala: string, report: PitchReport): void {
  const lineas = [
    "============================================================",
    "THE COMMITTEE · PITCH REPORT",
    "============================================================",
    `Proyecto / Sala: ${nombreSala}`,
    `Rango Final:     ${report.rangoLetra} (${report.rangoEtiqueta})`,
    `Puntuación:      ${report.puntuacionGlobal}/100`,
    `Duración:        ${formatearMMSS(report.duracionSeg)} (Objetivo ${formatearMMSS(report.objetivoSeg)})`,
    `Interés público: ${report.interesSimulado}%`,
    "",
    "DESGLOSE DE EVALUACIÓN",
    "------------------------------------------------------------",
    `  - Claridad de la propuesta: ${report.dimensiones.claridad}/100`,
    `  - Capacidad de persuasión:  ${report.dimensiones.persuasion}/100`,
    `  - Viabilidad del proyecto:  ${report.dimensiones.viabilidad}/100`,
    `  - Estructura narrativa:     ${report.dimensiones.estructura}/100`,
    `  - Respuesta a preguntas:    ${report.dimensiones.respuestas}/100`,
    `  - Gestión del tiempo:       ${report.dimensiones.gestionTiempo}/100`,
    "",
    "RETROALIMENTACIÓN DE LA IA",
    "------------------------------------------------------------",
    report.retroalimentacionIa,
    "",
    "MOMENTOS CLAVE DE ATENCIÓN",
    ...report.momentosClave.map((m) => `  * ${m}`),
    "",
    "RECOMENDACIONES",
    ...report.recomendaciones.map((r) => `  * ${r}`)
  ];
  const blob = new Blob([lineas.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `pitch-report-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Boleta exclusiva del Modo Pitch: THE COMMITTEE · PITCH REPORT.
 */
export function PitchReportModal({ nombreSala, report, onReiniciar }: Props) {
  const colorRango =
    report.rangoLetra === "S"
      ? "border-amber-400 bg-amber-500/20 text-amber-300"
      : report.rangoLetra === "A"
        ? "border-emerald-400 bg-emerald-500/20 text-emerald-300"
        : report.rangoLetra === "B"
          ? "border-cyan-400 bg-cyan-500/20 text-cyan-300"
          : "border-rose-500 bg-rose-500/20 text-rose-300";

  // Construcción de puntos para gráfico SVG (0..100% atención a lo largo del tiempo)
  const maxSeg = Math.max(60, report.objetivoSeg, ...report.curvaAtencion.map((p) => p.segundo));
  const svgW = 640;
  const svgH = 150;
  const padX = 28;
  const padY = 16;
  const puntosSvg = report.curvaAtencion
    .map((p) => {
      const x = padX + (p.segundo / maxSeg) * (svgW - padX * 2);
      const y = svgH - padY - (p.atencion / 100) * (svgH - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const dimensionesLista = [
    { label: "Claridad de la propuesta", val: report.dimensiones.claridad, bar: "bg-amber-400" },
    { label: "Capacidad de persuasión", val: report.dimensiones.persuasion, bar: "bg-emerald-400" },
    { label: "Viabilidad del proyecto", val: report.dimensiones.viabilidad, bar: "bg-cyan-400" },
    { label: "Estructura narrativa", val: report.dimensiones.estructura, bar: "bg-purple-400" },
    { label: "Respuesta a preguntas", val: report.dimensiones.respuestas, bar: "bg-blue-400" },
    { label: "Gestión del tiempo", val: report.dimensiones.gestionTiempo, bar: "bg-amber-300" }
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md md:p-6">
      <div className="game-cut flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden border border-amber-400/45 bg-[#09080F] shadow-[0_30px_120px_rgba(0,0,0,0.95)]">
        {/* CABECERA PITCH REPORT */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-amber-500/20 via-[#12101B] to-transparent px-6 py-4">
          <div className="flex items-center gap-4">
            <div
              className={`game-cut-sm flex h-16 w-16 flex-col items-center justify-center border-2 ${colorRango}`}
            >
              <span className="font-mono text-[8px] font-bold uppercase text-stone-300">RANGO</span>
              <span className="font-game text-4xl font-extrabold leading-none">
                {report.rangoLetra}
              </span>
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.22em] text-amber-400">
                <Award className="h-3.5 w-3.5" /> THE COMMITTEE · PITCH REPORT
              </div>
              <h2 className="font-game text-3xl font-extrabold uppercase leading-tight text-white">
                RESULTADO DE LA PRESENTACIÓN
              </h2>
              <div className="font-mono text-[11px] font-bold uppercase text-amber-300">
                {report.rangoEtiqueta}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="game-cut-sm num-tabular border border-amber-500/45 bg-black/75 px-4 py-1.5 text-center">
              <div className="font-mono text-[8px] font-bold uppercase text-amber-400">PUNTUACIÓN</div>
              <div className="font-game text-3xl font-extrabold leading-none text-white">
                {report.puntuacionGlobal}
                <span className="text-lg text-stone-400">/100</span>
              </div>
            </div>
            <div className="game-cut-sm num-tabular border border-cyan-500/40 bg-black/75 px-4 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 font-mono text-[8px] font-bold uppercase text-cyan-300">
                <Clock className="h-2.5 w-2.5" /> DURACIÓN
              </div>
              <div className="font-game text-3xl font-extrabold leading-none text-white">
                {formatearMMSS(report.duracionSeg)}
              </div>
            </div>
            <div className="game-cut-sm num-tabular border border-emerald-500/40 bg-black/75 px-4 py-1.5 text-center">
              <div className="font-mono text-[8px] font-bold uppercase text-emerald-300">
                INTERÉS SIMULADO
              </div>
              <div className="font-game text-3xl font-extrabold leading-none text-emerald-300">
                {report.interesSimulado}%
              </div>
            </div>
          </div>
        </div>

        {/* CUERPO SCROLLABLE */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* 6 DIMENSIONES /100 */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <BarChart3 className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                DESGLOSE DE RENDIMIENTO (6 DIMENSIONES)
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dimensionesLista.map((d) => (
                <div key={d.label} className="hud-glass game-cut-sm space-y-2 p-3.5">
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase">
                    <span className="text-stone-300">{d.label}</span>
                    <span className="num-tabular text-white">{d.val}/100</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden bg-white/10">
                    <div className={`h-full ${d.bar}`} style={{ width: `${d.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* GRÁFICO DE EVOLUCIÓN DE LA ATENCIÓN */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                EVOLUCIÓN DE LA ATENCIÓN DEL PÚBLICO
              </h3>
            </div>
            <div className="hud-glass game-cut-sm p-4">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="h-40 w-full">
                {[0, 25, 50, 75, 100].map((pct) => {
                  const y = svgH - padY - (pct / 100) * (svgH - padY * 2);
                  return (
                    <g key={pct}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={svgW - padX}
                        y2={y}
                        stroke="rgba(255,255,255,0.09)"
                        strokeDasharray="4 4"
                      />
                      <text x={2} y={y + 3} fill="#78716C" fontSize="9" fontFamily="monospace">
                        {pct}%
                      </text>
                    </g>
                  );
                })}
                <polyline
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  points={puntosSvg}
                />
              </svg>
              {report.momentosClave.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-white/10 pt-2 font-mono text-[10px] text-stone-300">
                  {report.momentosClave.map((m, idx) => (
                    <li key={idx}>▸ {m}</li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* RETROALIMENTACIÓN IA + RECOMENDACIONES */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                RETROALIMENTACIÓN DE LA IA Y PLAN DE MEJORA
              </h3>
            </div>
            <div className="hud-glass game-cut-sm space-y-3 border-l-4 border-amber-400 p-4 text-xs">
              <p className="leading-relaxed text-stone-200">{report.retroalimentacionIa}</p>
              <ul className="space-y-1 border-t border-white/10 pt-2.5 font-mono text-[11px] text-amber-200">
                {report.recomendaciones.map((r, i) => (
                  <li key={i} className="inline-flex items-center gap-1.5">
                    <Target className="h-3 w-3 shrink-0 text-amber-400" /> {r}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* PIE DE ACCIONES */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0D0B14] px-6 py-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-stone-500">
            THE COMMITTEE · MODO PITCH · CONQUISTA EL ESCENARIO
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                descargarPitchReportTxt(nombreSala, report);
              }}
              className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-[11px] font-bold uppercase text-stone-200 hover:border-emerald-400 hover:text-emerald-300"
            >
              <Download className="h-4 w-4" /> EXPORTAR .TXT
            </button>
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onReiniciar();
              }}
              className="game-cut inline-flex items-center gap-2 bg-amber-500 px-6 py-2.5 font-game text-lg font-extrabold uppercase tracking-wider text-stone-950 hover:bg-amber-400"
            >
              <RotateCcw className="h-4 w-4" /> VOLVER AL MENÚ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
