import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LogOut,
  Mic,
  MicOff,
  Play,
  Sparkles,
  Users,
  Zap
} from "lucide-react";
import {
  INFO_SUBMODOS_PITCH,
  type EventoDinamicoPitch,
  type MetricasPublicoPitch
} from "../lib/pitchLogica";
import type { SubmodoPitch } from "../lib/salasTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { formatearMMSS } from "../lib/tiemposDefensa";

interface Props {
  submodo: SubmodoPitch;
  enBackstage: boolean;
  segundosTranscurridos: number;
  duracionObjetivoSeg: number;
  segundosEnLamina: number;
  laminaActual: number;
  totalLaminas: number;
  totalEspectadores: number;
  metricas: MetricasPublicoPitch;
  eventoActivo: EventoDinamicoPitch | null;
  microfonoActivo: boolean;
  onToggleMicrofono: () => void;
  onCambiarLamina: (delta: number) => void;
  onSalirAlEscenario: () => void;
  onTerminarPitch: () => void;
  onSalir: () => void;
}

/**
 * HUD exclusivo de THE COMMITTEE // PITCH:
 * Indicadores de Tiempo restante, Tiempo en lámina, Espectadores,
 * Atención / Comprensión / Interés del público y alertas de Eventos Dinámicos.
 */
export function HudPitch({
  submodo,
  enBackstage,
  segundosTranscurridos,
  duracionObjetivoSeg,
  segundosEnLamina,
  laminaActual,
  totalLaminas,
  totalEspectadores,
  metricas,
  eventoActivo,
  microfonoActivo,
  onToggleMicrofono,
  onCambiarLamina,
  onSalirAlEscenario,
  onTerminarPitch,
  onSalir
}: Props) {
  const restanteSeg = Math.max(0, duracionObjetivoSeg - segundosTranscurridos);
  const excedido = segundosTranscurridos > duracionObjetivoSeg;
  const excesoSeg = Math.max(0, segundosTranscurridos - duracionObjetivoSeg);
  const infoSub = INFO_SUBMODOS_PITCH[submodo];

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-5">
      {/* ==================== CABECERA SUPERIOR ==================== */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* SUP-IZQ: THE COMMITTEE // PITCH · EN DIRECTO */}
        <div className="hud-glass game-cut-sm pointer-events-auto border-l-4 border-amber-400 px-4 py-2.5 shadow-2xl">
          <div className="flex items-center gap-2 font-mono text-[9px] font-extrabold uppercase tracking-[0.22em]">
            <span className="text-amber-400">THE COMMITTEE // PITCH</span>
            <span className="inline-flex items-center gap-1 bg-red-500/20 px-1.5 py-0.5 text-red-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" /> EN DIRECTO
            </span>
          </div>
          <div className={`font-game text-2xl font-extrabold uppercase leading-none ${infoSub.acento}`}>
            {infoSub.nombre}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-stone-400">
            LÁMINA {String(laminaActual).padStart(2, "0")} / {String(totalLaminas).padStart(2, "0")}
          </div>
        </div>

        {/* CENTRO-SUP: TIEMPO RESTANTE · TIEMPO EN LÁMINA · ESPECTADORES */}
        <div className="hud-glass game-cut pointer-events-auto flex items-center divide-x divide-white/10 shadow-2xl">
          <div className="px-4 py-2 text-center">
            <div className="flex items-center justify-center gap-1 font-mono text-[8px] font-bold uppercase text-stone-400">
              <Clock className="h-3 w-3 text-amber-400" />
              {excedido ? "EXCEDIDO" : "TIEMPO RESTANTE"}
            </div>
            <div
              className={`font-game num-tabular text-3xl font-extrabold leading-none ${
                excedido ? "text-rose-400" : restanteSeg <= 60 ? "text-amber-300" : "text-white"
              }`}
            >
              {excedido ? `+${formatearMMSS(excesoSeg)}` : formatearMMSS(restanteSeg)}
            </div>
          </div>

          <div className="px-4 py-2 text-center">
            <div className="font-mono text-[8px] font-bold uppercase text-stone-400">
              TIEMPO EN LÁMINA
            </div>
            <div className="font-game num-tabular text-3xl font-extrabold leading-none text-cyan-300">
              {formatearMMSS(segundosEnLamina)}
            </div>
          </div>

          <div className="px-4 py-2 text-center">
            <div className="flex items-center justify-center gap-1 font-mono text-[8px] font-bold uppercase text-stone-400">
              <Users className="h-3 w-3 text-amber-400" /> ESPECTADORES
            </div>
            <div className="font-game num-tabular text-3xl font-extrabold leading-none text-amber-300">
              {totalEspectadores}
            </div>
          </div>
        </div>

        {/* SUP-DER: PANEL DE MÉTRICAS DEL PÚBLICO EN TIEMPO REAL */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              onSalir();
            }}
            className="game-cut-sm inline-flex items-center gap-1.5 border border-red-500/35 bg-red-950/75 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-red-200 hover:bg-red-900/85"
          >
            <LogOut className="h-3.5 w-3.5" /> SALIR
          </button>

          <div className="hud-glass game-cut-sm w-64 space-y-2.5 border border-amber-400/30 p-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="inline-flex items-center gap-1 font-mono text-[9px] font-extrabold uppercase tracking-wider text-amber-400">
                <Sparkles className="h-3 w-3" /> TERMÓMETRO DEL PÚBLICO
              </span>
              <span className="font-mono text-[8px] uppercase text-stone-400">ESTIMACIÓN IA</span>
            </div>

            {(
              [
                { label: "Atención del público", valor: metricas.atencion, color: "bg-amber-400" },
                {
                  label: "Comprensión de la propuesta",
                  valor: metricas.comprension,
                  color: "bg-cyan-400"
                },
                { label: "Interés en el proyecto", valor: metricas.interes, color: "bg-emerald-400" }
              ] as const
            ).map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex items-center justify-between font-mono text-[9px] uppercase">
                  <span className="text-stone-300">{bar.label}</span>
                  <span className="num-tabular font-extrabold text-white">{bar.valor}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden bg-white/10">
                  <div
                    className={`h-full transition-all duration-500 ${bar.color}`}
                    style={{ width: `${bar.valor}%` }}
                  />
                </div>
              </div>
            ))}

            <p className="border-t border-white/10 pt-2 text-[10px] leading-snug text-stone-200">
              {metricas.mensajeEstado}
            </p>
          </div>
        </div>
      </div>

      {/* ==================== ALERTAS CENTRALES (BACKSTAGE O EVENTO DINÁMICO) ==================== */}
      <div className="pointer-events-auto mx-auto flex max-w-xl flex-col items-center gap-2">
        {enBackstage && (
          <div className="hud-glass game-cut border-l-4 border-amber-400 px-5 py-3.5 text-center shadow-2xl">
            <div className="font-mono text-[10px] font-extrabold uppercase tracking-[0.22em] text-amber-400">
              CAMARINES · PROTOCOLO DE INICIO
            </div>
            <p className="mt-1 text-xs text-stone-200">
              El presentador te ha anunciado y el público está aplaudiendo. Sal al escenario para
              iniciar tu Pitch de 5 minutos.
            </p>
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onSalirAlEscenario();
              }}
              className="game-cut-sm mt-3 inline-flex items-center gap-2 bg-amber-500 px-5 py-2 font-game text-xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_25px_rgba(245,158,11,0.38)] hover:bg-amber-400"
            >
              <Play className="h-4 w-4 fill-current" /> SALIR AL ESCENARIO
            </button>
          </div>
        )}

        {eventoActivo && (
          <div className="hud-animate-in game-cut-sm flex items-start gap-3 border border-rose-500/60 bg-rose-950/90 px-4 py-2.5 text-left shadow-[0_0_40px_rgba(244,63,94,0.35)] backdrop-blur-md">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center bg-rose-500/25 text-rose-300">
              {eventoActivo.tipo === "fallo_proyector" ? (
                <Zap className="h-4 w-4" />
              ) : (
                <AlertTriangle className="h-4 w-4" />
              )}
            </div>
            <div>
              <div className="font-mono text-[10px] font-extrabold uppercase tracking-widest text-rose-300">
                ⚡ EVENTO DINÁMICO · {eventoActivo.titulo}
              </div>
              <p className="mt-0.5 text-xs text-rose-100">{eventoActivo.descripcion}</p>
            </div>
          </div>
        )}
      </div>

      {/* ==================== BARRA INFERIOR DE CONTROLES DEL PITCH ==================== */}
      <div className="pointer-events-auto mx-auto flex flex-wrap items-center justify-center gap-2">
        <div className="hud-glass game-cut flex flex-wrap items-center gap-2 px-3.5 py-2 shadow-2xl">
          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              onToggleMicrofono();
            }}
            className={`game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10px] font-extrabold uppercase transition ${
              microfonoActivo
                ? "bg-emerald-500 text-stone-950"
                : "border border-white/15 bg-black/55 text-stone-200 hover:border-amber-400"
            }`}
          >
            {microfonoActivo ? (
              <Mic className="h-3.5 w-3.5 animate-pulse" />
            ) : (
              <MicOff className="h-3.5 w-3.5 text-rose-400" />
            )}
            {microfonoActivo ? "MICRÓFONO ON" : "ACTIVAR VOZ"}
            <span className="hud-keycap">M</span>
          </button>

          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              onCambiarLamina(-1);
            }}
            className="hud-glass game-cut-sm inline-flex items-center gap-1 px-3 py-2 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-amber-400"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Q
          </button>

          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              onCambiarLamina(1);
            }}
            className="hud-glass game-cut-sm inline-flex items-center gap-1 px-3 py-2 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-amber-400"
          >
            E <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onTerminarPitch();
            }}
            className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-4 py-2 font-game text-lg font-extrabold uppercase tracking-wider text-stone-950 hover:bg-amber-400"
          >
            <Flag className="h-4 w-4" /> FINALIZAR PITCH Y VER REPORT
          </button>
        </div>
      </div>
    </div>
  );
}
