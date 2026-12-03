import {
  Award,
  BarChart3,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Coins,
  Download,
  Lightbulb,
  Loader2,
  MessageSquare,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Target,
  Users
} from "lucide-react";
import { calcularRangoBoleta } from "../lib/boletasStorage";
import type { ProfesorComision } from "../lib/contextoProyecto";
import type {
  InformeFinalDefensaIa,
  ResultadoEvaluacion,
  UsoPresupuesto
} from "../lib/fireworksCliente";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import {
  formatearMMSS,
  type ResumenTemporalDefensa
} from "../lib/tiemposDefensa";
import type { AlertaEnVivo } from "./HudDefensa";

export interface RegistroPreguntaRespuesta {
  profesor: ProfesorComision;
  pregunta: string;
  referencia: string;
  respuesta: string;
  evaluacion: ResultadoEvaluacion;
}

interface Props {
  historial: RegistroPreguntaRespuesta[];
  alertas: AlertaEnVivo[];
  uso: UsoPresupuesto;
  resumenTemporal: ResumenTemporalDefensa;
  informeIa: InformeFinalDefensaIa;
  cargandoInformeIa: boolean;
  yaGuardada?: boolean;
  onGuardarBoleta?: () => void;
  onDescargarBoleta?: () => void;
  etiquetaCerrar?: string;
  onReiniciar: () => void;
}

export function ResumenDefensaModal({
  historial,
  alertas,
  uso,
  resumenTemporal,
  informeIa,
  cargandoInformeIa,
  yaGuardada = false,
  onGuardarBoleta,
  onDescargarBoleta,
  etiquetaCerrar = "VOLVER AL MENÚ",
  onReiniciar
}: Props) {
  const promedio =
    historial.length > 0
      ? historial.reduce((acc, h) => acc + h.evaluacion.nota, 0) / historial.length
      : 0;
  const rango = calcularRangoBoleta(promedio, historial.length > 0);
  const maxSegGrafico = Math.max(
    1,
    ...resumenTemporal.laminas.map((l) => Math.max(l.realSeg, l.recomendadoSeg))
  );
  const sumaPropuesta300 = informeIa.propuestaDistribucion300s.reduce(
    (acc, item) => acc + item.segundosSugeridos,
    0
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md md:p-6">
      <div className="game-cut flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden border border-amber-500/35 bg-[#09080F] shadow-[0_30px_120px_rgba(0,0,0,0.95)]">
        {/* ==================== CABECERA POST-DEFENSA ==================== */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-[#12101B] to-transparent px-6 py-4">
          <div className="flex items-center gap-4">
            <div
              className={`game-cut-sm flex h-16 w-16 flex-col items-center justify-center border-2 ${rango.colorBorde} ${rango.glow}`}
            >
              <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-stone-400">
                RANGO
              </span>
              <span className={`font-game text-4xl font-extrabold leading-none ${rango.colorTexto}`}>
                {rango.letra}
              </span>
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400">
                <Award className="h-3.5 w-3.5" /> INACAP · INFORME FINAL DE DEFENSA
              </div>
              <h2 className="font-game text-3xl font-extrabold uppercase leading-tight text-white">
                RESULTADOS Y ANÁLISIS TEMPORAL
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`font-mono text-[11px] font-bold uppercase ${rango.colorTexto}`}>
                  {rango.etiqueta}
                </span>
                {cargandoInformeIa ? (
                  <span className="inline-flex items-center gap-1 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-300">
                    <Loader2 className="h-3 w-3 animate-spin" /> GENERANDO ANÁLISIS IA…
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300">
                    <Sparkles className="h-3 w-3" />{" "}
                    {informeIa.generadoConIa ? "ANÁLISIS IA COMPLETO" : "ANÁLISIS LOCAL"}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="num-tabular text-right font-mono text-[10px] text-stone-400">
              <div className="inline-flex items-center gap-1 font-bold text-emerald-400">
                <Coins className="h-3.5 w-3.5" /> ${uso.costoEstimadoUsd.toFixed(4)} USD
              </div>
              <div>{uso.totalTokens.toLocaleString("es-CL")} TOKENS</div>
            </div>
            {historial.length > 0 && (
              <div className="game-cut-sm num-tabular border border-amber-500/40 bg-black/75 px-4 py-1.5 text-center">
                <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                  NOTA FINAL
                </div>
                <div className="font-game text-4xl font-extrabold leading-none text-white">
                  {promedio.toFixed(1)}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ==================== CUERPO SCROLLABLE: 8 SECCIONES EN ORDEN ==================== */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* 1. EVALUACIÓN GENERAL DE LA DEFENSA */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <span className="font-mono text-xs font-extrabold text-amber-400">01</span>
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                EVALUACIÓN GENERAL DE LA DEFENSA
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="hud-glass game-cut-sm border-l-4 border-white/30 px-4 py-3">
                <div className="font-mono text-[9px] font-bold uppercase text-stone-400">
                  TIEMPO TOTAL
                </div>
                <div className="font-game num-tabular text-3xl font-extrabold text-white">
                  {formatearMMSS(resumenTemporal.tiempoTotalSeg)}
                </div>
              </div>
              <div className="hud-glass game-cut-sm border-l-4 border-cyan-400 px-4 py-3">
                <div className="font-mono text-[9px] font-bold uppercase text-cyan-300">
                  OBJETIVO OFICIAL
                </div>
                <div className="font-game num-tabular text-3xl font-extrabold text-cyan-200">
                  {formatearMMSS(resumenTemporal.objetivoSeg)}
                </div>
              </div>
              <div
                className={`hud-glass game-cut-sm border-l-4 px-4 py-3 ${
                  resumenTemporal.excesoSeg > 0 ? "border-rose-500" : "border-emerald-400"
                }`}
              >
                <div
                  className={`font-mono text-[9px] font-bold uppercase ${
                    resumenTemporal.excesoSeg > 0 ? "text-rose-400" : "text-emerald-300"
                  }`}
                >
                  {resumenTemporal.excesoSeg > 0 ? "EXCESO REGISTRADO" : "DENTRO DEL LÍMITE"}
                </div>
                <div
                  className={`font-game num-tabular text-3xl font-extrabold ${
                    resumenTemporal.excesoSeg > 0 ? "text-rose-400" : "text-emerald-300"
                  }`}
                >
                  {resumenTemporal.excesoSeg > 0
                    ? `+${resumenTemporal.excesoSeg} s`
                    : `-${resumenTemporal.tiempoRestanteSeg} s`}
                </div>
              </div>
            </div>

            <div className="hud-glass game-cut-sm p-4 text-xs leading-relaxed text-stone-200">
              {informeIa.evaluacionGeneral}
            </div>

            {alertas.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-amber-400">
                  <ShieldAlert className="h-3.5 w-3.5" /> OBSERVACIONES EN VIVO ({alertas.length})
                </div>
                {alertas.map((a) => (
                  <div
                    key={a.id}
                    className="game-cut-sm border-l-4 border-amber-500 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-100"
                  >
                    <strong className="font-mono text-[10px] uppercase text-amber-300">
                      Lámina #{a.laminaNumero} ·{" "}
                    </strong>
                    {a.observacion}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 2. EVALUACIÓN INDIVIDUAL DE LOS EXPOSITORES */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <span className="font-mono text-xs font-extrabold text-amber-400">02</span>
              <Users className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                EVALUACIÓN INDIVIDUAL DE LOS EXPOSITORES
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {informeIa.evaluacionExpositores.map((exp, idx) => (
                <div
                  key={idx}
                  className="hud-glass game-cut-sm border-l-4 border-amber-400/70 p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-game text-lg font-extrabold uppercase text-white">
                      {exp.nombre}
                    </span>
                    <span className="bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-300">
                      {exp.nivel}
                    </span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-stone-300">{exp.observacion}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. RESUMEN DE LAS PREGUNTAS DE LA COMISIÓN */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <span className="font-mono text-xs font-extrabold text-amber-400">03</span>
              <MessageSquare className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                RESUMEN DE LAS PREGUNTAS DE LA COMISIÓN ({historial.length})
              </h3>
            </div>

            {historial.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {historial.map((item, idx) => (
                  <div
                    key={idx}
                    className="hud-glass game-cut-sm space-y-1.5 p-4 text-xs"
                    style={{ borderLeftWidth: 4, borderLeftColor: item.profesor.colorHex }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-game text-base font-extrabold uppercase"
                        style={{ color: item.profesor.colorHex }}
                      >
                        #{idx + 1} · {item.profesor.nombre}
                      </span>
                      <span className="bg-white/10 px-2 py-0.5 font-mono text-[9px] uppercase text-stone-300">
                        {item.referencia}
                      </span>
                    </div>
                    <p className="font-semibold text-white">“{item.pregunta}”</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hud-glass game-cut-sm p-4 font-mono text-xs text-stone-400">
                NO SE REALIZARON PREGUNTAS DE LA COMISIÓN EN ESTE ENSAYO.
              </div>
            )}
          </section>

          {/* 4. ANÁLISIS DE LAS RESPUESTAS ENTREGADAS */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <span className="font-mono text-xs font-extrabold text-amber-400">04</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                ANÁLISIS DE LAS RESPUESTAS ENTREGADAS
              </h3>
            </div>

            <div className="hud-glass game-cut-sm p-4 text-xs leading-relaxed text-stone-200">
              {informeIa.analisisRespuestas}
            </div>

            {historial.length > 0 && (
              <div className="space-y-2.5">
                {historial.map((item, idx) => (
                  <div
                    key={idx}
                    className="hud-glass game-cut-sm space-y-1.5 p-4 text-xs"
                    style={{ borderLeftWidth: 4, borderLeftColor: item.profesor.colorHex }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-stone-400">
                        RESPUESTA #{idx + 1} · {item.profesor.nombre}
                      </span>
                      <span className="game-cut-sm num-tabular bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-extrabold text-emerald-300">
                        NOTA {item.evaluacion.nota.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-stone-300">“{item.respuesta}”</p>
                    <div className="grid gap-1.5 pt-1 text-[11px] sm:grid-cols-2">
                      <p className="text-emerald-300">✓ {item.evaluacion.fortalezas}</p>
                      <p className="text-amber-300">→ {item.evaluacion.mejoras}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5. ANÁLISIS DE TIEMPOS POR DIAPOSITIVA (REAL VS RECOMENDADO) */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-amber-400">05</span>
                <BarChart3 className="h-4 w-4 text-cyan-400" />
                <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                  ANÁLISIS DE TIEMPOS POR DIAPOSITIVA
                </h3>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <span className="h-2 w-2 bg-amber-400" /> Real
                </span>
                <span className="inline-flex items-center gap-1.5 text-cyan-300">
                  <span className="h-2 w-2 bg-cyan-400/70" /> Recomendado
                </span>
              </div>
            </div>

            <div className="hud-glass game-cut-sm space-y-3 p-4">
              {resumenTemporal.laminas.map((lam) => {
                const anchoReal = Math.min(100, Math.round((lam.realSeg / maxSegGrafico) * 100));
                const anchoRec = Math.min(
                  100,
                  Math.round((lam.recomendadoSeg / maxSegGrafico) * 100)
                );
                const deltaTexto =
                  lam.deltaSeg > 0
                    ? `+${lam.deltaSeg} s`
                    : lam.deltaSeg < 0
                      ? `${lam.deltaSeg} s`
                      : "0 s";
                const deltaColor =
                  lam.deltaSeg > 5
                    ? "text-rose-400"
                    : lam.deltaSeg < -5
                      ? "text-amber-300"
                      : "text-emerald-300";

                return (
                  <div key={lam.numero} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="truncate font-bold text-stone-200">
                        {String(lam.numero).padStart(2, "0")} · {lam.titulo}
                      </span>
                      <div className="num-tabular flex shrink-0 items-center gap-3">
                        <span className="text-amber-300">{lam.realSeg} s</span>
                        <span className="text-stone-500">/</span>
                        <span className="text-cyan-300">{lam.recomendadoSeg} s</span>
                        <span className={`w-12 text-right font-extrabold ${deltaColor}`}>
                          {deltaTexto}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full overflow-hidden bg-white/10">
                        <div
                          className={`h-full transition-all ${
                            lam.deltaSeg > 5 ? "bg-rose-500" : "bg-amber-400"
                          }`}
                          style={{ width: `${Math.max(lam.realSeg > 0 ? 3 : 0, anchoReal)}%` }}
                        />
                      </div>
                      <div className="h-1 w-full overflow-hidden bg-white/5">
                        <div
                          className="h-full bg-cyan-400/70"
                          style={{ width: `${Math.max(3, anchoRec)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6. CONSEJOS PERSONALIZADOS PARA MEJORAR LA EXPOSICIÓN */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <span className="font-mono text-xs font-extrabold text-amber-400">06</span>
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                CONSEJOS PERSONALIZADOS PARA MEJORAR LA EXPOSICIÓN
              </h3>
            </div>

            {informeIa.recomendacionesPorLamina.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {informeIa.recomendacionesPorLamina.map((rec, idx) => (
                  <div
                    key={idx}
                    className={`hud-glass game-cut-sm border-l-4 p-4 text-xs ${
                      rec.ajusteSeg < 0 ? "border-rose-500" : "border-cyan-400"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-game text-lg font-extrabold uppercase text-white">
                        Lámina {String(rec.numero).padStart(2, "0")} — {rec.titulo}
                      </span>
                      <span
                        className={`shrink-0 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                          rec.ajusteSeg < 0
                            ? "bg-rose-500/20 text-rose-300"
                            : "bg-cyan-500/20 text-cyan-300"
                        }`}
                      >
                        {rec.accion}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-stone-300">{rec.detalle}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="hud-glass game-cut-sm p-4 text-xs text-emerald-300">
                Excelente equilibrio de tiempos: no se detectaron desvíos críticos por lámina.
              </div>
            )}
          </section>

          {/* 7. PROPUESTA OPTIMIZADA DE DISTRIBUCIÓN DE LOS CINCO MINUTOS (EXACTAMENTE 300 s) */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-extrabold text-amber-400">07</span>
                <Clock className="h-4 w-4 text-emerald-400" />
                <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                  PROPUESTA OPTIMIZADA DE DISTRIBUCIÓN (5 MINUTOS)
                </h3>
              </div>
              <span className="game-cut-sm num-tabular bg-emerald-500/20 px-3 py-0.5 font-mono text-[11px] font-extrabold text-emerald-300">
                TOTAL EXACTAMENTE {sumaPropuesta300} s ({formatearMMSS(sumaPropuesta300)})
              </span>
            </div>

            <div className="hud-glass game-cut-sm overflow-hidden">
              <div className="divide-y divide-white/5">
                {informeIa.propuestaDistribucion300s.map((item) => (
                  <div
                    key={item.numero}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-[11px] font-bold text-amber-300">
                        {String(item.numero).padStart(2, "0")} · {item.titulo}
                      </span>
                      <p className="text-[11px] text-stone-400">{item.enfoque}</p>
                    </div>
                    <span className="num-tabular shrink-0 bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-extrabold text-cyan-200">
                      {item.segundosSugeridos} s
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 8. CONCLUSIÓN GENERAL Y ASPECTOS A MEJORAR ANTES DEL SIGUIENTE ENSAYO */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
              <span className="font-mono text-xs font-extrabold text-amber-400">08</span>
              <Target className="h-4 w-4 text-amber-400" />
              <h3 className="font-game text-xl font-extrabold uppercase tracking-wider text-white">
                CONCLUSIÓN Y PLAN PARA EL SIGUIENTE ENSAYO
              </h3>
            </div>

            <div className="hud-glass game-cut-sm space-y-3 border-l-4 border-amber-400 p-4 text-xs">
              <p className="leading-relaxed text-stone-200">{informeIa.conclusionGeneral}</p>
              <ul className="space-y-1.5 border-t border-white/10 pt-2.5 font-mono text-[11px] text-amber-200">
                {informeIa.mejorasProximoEnsayo.map((m, idx) => (
                  <li key={idx}>▸ {m}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* ==================== PIE DE ACCIONES ==================== */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0D0B14] px-6 py-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-stone-500">
            THE COMMITTEE · INACAP · SIMULADOR DE DEFENSA DE TÍTULO
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {onGuardarBoleta && (
              <button
                type="button"
                disabled={yaGuardada}
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onGuardarBoleta();
                }}
                className={`game-cut-sm inline-flex items-center gap-2 px-4 py-2.5 font-mono text-[11px] font-extrabold uppercase transition ${
                  yaGuardada
                    ? "border border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                    : "hud-glass text-amber-300 hover:border-amber-400 hover:bg-amber-500/20"
                }`}
              >
                {yaGuardada ? (
                  <>
                    <BookmarkCheck className="h-4 w-4" /> GUARDADA EN MIS BOLETAS
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> GUARDAR BOLETA
                  </>
                )}
              </button>
            )}

            {onDescargarBoleta && (
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onDescargarBoleta();
                }}
                className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-[11px] font-bold uppercase text-stone-200 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                <Download className="h-4 w-4" /> EXPORTAR .TXT
              </button>
            )}

            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onReiniciar();
              }}
              className="game-cut inline-flex items-center gap-2 bg-amber-500 px-6 py-2.5 font-game text-lg font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_30px_rgba(245,158,11,0.3)] transition hover:bg-amber-400"
            >
              <RotateCcw className="h-4 w-4" /> {etiquetaCerrar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
