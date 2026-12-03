import {
  ClipboardCheck,
  Clock,
  Eye,
  Hand,
  Headphones,
  Laptop,
  LogOut,
  MicOff,
  Presentation,
  ShieldCheck
} from "lucide-react";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { formatearMMSS } from "../lib/tiemposDefensa";

interface Props {
  puestoJuez: number; // 0 | 1 | 2
  segundosTranscurridos: number;
  duracionObjetivoSeg: number;
  laminaActual: number;
  totalLaminas: number;
  notebookAbierto: boolean;
  vozEquipoConectada: boolean;
  vozEquipoMute: boolean;
  onToggleVoz: () => void;
  onToggleNotebook: () => void;
  onSolicitarTurnoPregunta: () => void;
  onAbrirPanelEvaluacion: () => void;
  onSalir: () => void;
}

/**
 * HUD exclusivo para integrantes de la Comisión Evaluadora (rol Jurado).
 * Muestra su número de juez, tiempo restante, lámina actual, perspectiva de cámara
 * y barra de controles tácticos [V], [E], [Q], [TAB].
 */
export function HudJurado({
  puestoJuez,
  segundosTranscurridos,
  duracionObjetivoSeg,
  laminaActual,
  totalLaminas,
  notebookAbierto,
  vozEquipoConectada,
  vozEquipoMute,
  onToggleVoz,
  onToggleNotebook,
  onSolicitarTurnoPregunta,
  onAbrirPanelEvaluacion,
  onSalir
}: Props) {
  const numJuez = String(Math.min(3, Math.max(1, puestoJuez + 1))).padStart(2, "0");
  const restanteSeg = Math.max(0, duracionObjetivoSeg - segundosTranscurridos);
  const excedido = segundosTranscurridos > duracionObjetivoSeg;
  const excesoSeg = Math.max(0, segundosTranscurridos - duracionObjetivoSeg);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-5">
      {/* ==================== BARRA SUPERIOR DEL JURADO ==================== */}
      <div className="flex items-start justify-between gap-4">
        {/* SUP-IZQ: COMISIÓN EVALUADORA · JUEZ 0X / 03 */}
        <div className="hud-glass game-cut-sm pointer-events-auto border-l-4 border-amber-400 px-4 py-2.5 shadow-2xl">
          <div className="flex items-center gap-1.5 font-mono text-[9px] font-extrabold uppercase tracking-[0.22em] text-amber-400">
            <ShieldCheck className="h-3.5 w-3.5" /> COMISIÓN EVALUADORA
          </div>
          <div className="mt-0.5 flex items-baseline gap-2">
            <span className="font-game text-3xl font-extrabold uppercase leading-none text-white">
              Juez {numJuez} / 03
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                notebookAbierto
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-cyan-500/20 text-cyan-300"
              }`}
            >
              {notebookAbierto ? (
                <>
                  <Laptop className="h-2.5 w-2.5" /> VISTA NOTEBOOK
                </>
              ) : (
                <>
                  <Eye className="h-2.5 w-2.5" /> PRIMERA PERSONA
                </>
              )}
            </span>
          </div>
        </div>

        {/* CENTRO-SUP: TIEMPO RESTANTE + LÁMINA ACTUAL */}
        <div className="hud-glass game-cut pointer-events-auto flex items-center divide-x divide-white/10 shadow-2xl">
          <div className="px-5 py-2 text-center">
            <div className="flex items-center justify-center gap-1 font-mono text-[9px] font-bold uppercase tracking-widest text-stone-400">
              <Clock className="h-3 w-3 text-amber-400" />
              {excedido ? "TIEMPO EXCEDIDO" : "TIEMPO RESTANTE"}
            </div>
            <div
              className={`font-game num-tabular text-3xl font-extrabold leading-none ${
                excedido
                  ? "text-rose-400"
                  : restanteSeg <= 60
                    ? "text-amber-300"
                    : "text-white"
              }`}
            >
              {excedido ? `+${formatearMMSS(excesoSeg)}` : formatearMMSS(restanteSeg)}
            </div>
          </div>

          <div className="px-5 py-2 text-center">
            <div className="flex items-center justify-center gap-1 font-mono text-[9px] font-bold uppercase tracking-widest text-stone-400">
              <Presentation className="h-3 w-3 text-cyan-400" /> LÁMINA ACTUAL
            </div>
            <div className="font-game num-tabular text-3xl font-extrabold leading-none text-white">
              {String(laminaActual).padStart(2, "0")}{" "}
              <span className="text-stone-500">/ {String(totalLaminas).padStart(2, "0")}</span>
            </div>
          </div>
        </div>

        {/* SUP-DER: SALIR */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onSalir();
            }}
            title="Salir de la defensa"
            className="game-cut-sm inline-flex items-center gap-1.5 border border-red-500/35 bg-red-950/75 px-3 py-2 font-mono text-[10px] font-bold uppercase text-red-200 hover:bg-red-900/85"
          >
            <LogOut className="h-3.5 w-3.5" /> SALIR
          </button>
        </div>
      </div>

      {/* ==================== BARRA INFERIOR IZQUIERDA: CONTROLES DEL EVALUADOR ==================== */}
      <div className="pointer-events-auto flex flex-wrap items-end justify-between gap-3">
        <div className="hud-glass game-cut-sm flex flex-wrap items-center gap-2 border-l-4 border-amber-400 p-2.5 shadow-2xl">
          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onToggleVoz();
            }}
            className={`game-cut-sm inline-flex items-center gap-2 px-3 py-2 font-mono text-[10px] font-bold uppercase transition ${
              !vozEquipoConectada
                ? "border border-white/15 bg-black/55 text-stone-200 hover:border-emerald-400"
                : vozEquipoMute
                  ? "bg-rose-950/85 text-rose-200"
                  : "bg-emerald-500 text-stone-950"
            }`}
          >
            {vozEquipoConectada && vozEquipoMute ? (
              <MicOff className="h-3.5 w-3.5" />
            ) : (
              <Headphones className="h-3.5 w-3.5" />
            )}
            <span>Micrófono del evaluador</span>
            <span className="hud-keycap">V</span>
          </button>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onToggleNotebook();
            }}
            className={`game-cut-sm inline-flex items-center gap-2 px-3 py-2 font-mono text-[10px] font-bold uppercase transition ${
              notebookAbierto
                ? "bg-amber-500 text-stone-950"
                : "border border-amber-400/45 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25"
            }`}
          >
            <Laptop className="h-3.5 w-3.5" />
            <span>{notebookAbierto ? "Cerrar notebook privado" : "Abrir notebook privado"}</span>
            <span className="hud-keycap">E</span>
          </button>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onSolicitarTurnoPregunta();
            }}
            className="game-cut-sm inline-flex items-center gap-2 border border-cyan-400/45 bg-cyan-500/15 px-3 py-2 font-mono text-[10px] font-bold uppercase text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Hand className="h-3.5 w-3.5" />
            <span>Solicitar turno de pregunta</span>
            <span className="hud-keycap">Q</span>
          </button>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onAbrirPanelEvaluacion();
            }}
            className="game-cut-sm inline-flex items-center gap-2 border border-white/15 bg-black/55 px-3 py-2 font-mono text-[10px] font-bold uppercase text-stone-200 transition hover:border-amber-400 hover:text-amber-300"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-amber-400" />
            <span>Panel de evaluación</span>
            <span className="hud-keycap">TAB</span>
          </button>
        </div>
      </div>
    </div>
  );
}
