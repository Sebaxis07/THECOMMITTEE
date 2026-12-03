import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Flame,
  Gift,
  Sparkles,
  Target,
  Trophy
} from "lucide-react";
import {
  calcularNivelDesdeXp,
  calcularTiempoRestanteReinicio,
  type EstadoMisionesJugador,
  type MisionActiva,
  type TipoMision
} from "../lib/misionesSistema";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

interface Props {
  estado: EstadoMisionesJugador;
  onReclamarMision: (misionId: string) => void;
  onReclamarTodas: () => void;
}

export function PanelMisiones({ estado, onReclamarMision, onReclamarTodas }: Props) {
  const [tab, setTab] = useState<TipoMision>("diaria");
  const [ahora, setAhora] = useState(() => new Date());

  // Actualizar cuenta regresiva cada segundo
  useEffect(() => {
    const id = window.setInterval(() => setAhora(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const infoNivel = calcularNivelDesdeXp(estado.xpTotal);
  const listaActiva: MisionActiva[] = tab === "diaria" ? estado.diarias : estado.semanales;
  const diariasCompletadas = estado.diarias.filter((m) => m.progreso >= m.meta).length;
  const semanalesCompletadas = estado.semanales.filter((m) => m.progreso >= m.meta).length;
  const xpReclamableTotal = [...estado.diarias, ...estado.semanales]
    .filter((m) => m.progreso >= m.meta && !m.reclamada)
    .reduce((acc, m) => acc + m.recompensaXp, 0);

  const tiempoReinicio = calcularTiempoRestanteReinicio(tab, ahora);

  return (
    <div className="space-y-4">
      {/* Cabecera */}
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
            PROGRESIÓN Y DESAFÍOS · THE COMMITTEE
          </div>
          <h2 className="font-game text-3xl font-extrabold uppercase text-white">
            MISIONES DIARIAS Y SEMANALES
          </h2>
        </div>

        {xpReclamableTotal > 0 && (
          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onReclamarTodas();
            }}
            className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-3.5 py-2 font-mono text-[10px] font-extrabold uppercase text-stone-950 shadow-[0_0_24px_rgba(245,158,11,0.38)] transition hover:bg-amber-400"
          >
            <Gift className="h-3.5 w-3.5" /> RECLAMAR TODAS (+{xpReclamableTotal} XP)
          </button>
        )}
      </div>

      {/* Tarjeta de Nivel, Título Académico y Racha Diaria */}
      <div className="game-cut-sm border border-amber-400/35 bg-gradient-to-r from-amber-500/15 via-black/70 to-black/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="game-cut-sm flex h-12 w-12 flex-col items-center justify-center border-2 border-amber-400 bg-amber-500/20 shadow-[0_0_24px_rgba(245,158,11,0.28)]">
              <span className="font-mono text-[7px] font-bold uppercase text-amber-300">NIVEL</span>
              <span className="font-game text-2xl font-extrabold leading-none text-white">
                {infoNivel.nivel}
              </span>
            </div>
            <div>
              <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-300">
                RANGO DE EXPOSITOR
              </div>
              <div className="font-game text-2xl font-extrabold uppercase leading-none text-white">
                {infoNivel.titulo}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-stone-400">
                {infoNivel.xpTotal.toLocaleString("es-CL")} XP totales
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 border border-orange-500/35 bg-orange-950/40 px-3 py-1.5">
            <Flame className="h-4 w-4 text-orange-400" />
            <div>
              <div className="font-mono text-[8px] font-bold uppercase text-orange-300">RACHA</div>
              <div className="font-game text-lg font-extrabold leading-none text-white">
                {estado.rachaDias} {estado.rachaDias === 1 ? "DÍA" : "DÍAS"}
              </div>
            </div>
          </div>
        </div>

        {/* Barra de progreso de XP */}
        <div className="mt-3 space-y-1">
          <div className="flex items-center justify-between font-mono text-[9px] uppercase text-stone-300">
            <span>PROGRESO AL NIVEL {infoNivel.nivel + 1}</span>
            <span className="font-bold text-amber-300">
              {infoNivel.xpEnNivel} / {infoNivel.xpSiguienteNivel} XP ({infoNivel.porcentaje}%)
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-500"
              style={{ width: `${infoNivel.porcentaje}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pestañas Diarias / Semanales + Temporizador de reinicio */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              setTab("diaria");
            }}
            className={`game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10px] font-extrabold uppercase transition ${
              tab === "diaria"
                ? "bg-amber-500 text-stone-950"
                : "border border-white/15 bg-black/55 text-stone-300 hover:border-amber-400/60"
            }`}
          >
            <Target className="h-3.5 w-3.5" />
            DIARIAS ({diariasCompletadas}/{estado.diarias.length})
          </button>

          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              setTab("semanal");
            }}
            className={`game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10px] font-extrabold uppercase transition ${
              tab === "semanal"
                ? "bg-cyan-400 text-stone-950"
                : "border border-white/15 bg-black/55 text-stone-300 hover:border-cyan-400/60"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            SEMANALES ({semanalesCompletadas}/{estado.semanales.length})
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-stone-400">
          <Clock className="h-3.5 w-3.5 text-amber-400" />
          <span>REINICIA EN {tiempoReinicio}</span>
        </div>
      </div>

      {/* Listado de misiones activas */}
      <div className="space-y-2.5">
        {listaActiva.map((m) => {
          const completada = m.progreso >= m.meta;
          const reclamable = completada && !m.reclamada;
          const pct = Math.min(100, Math.round((m.progreso / Math.max(1, m.meta)) * 100));

          return (
            <div
              key={m.id}
              className={`game-cut-sm space-y-2.5 border p-3.5 transition ${
                reclamable
                  ? "border-amber-400 bg-amber-500/12 shadow-[0_0_24px_rgba(245,158,11,0.18)]"
                  : m.reclamada
                    ? "border-emerald-500/30 bg-emerald-950/20 opacity-80"
                    : "border-white/10 bg-black/60"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-game text-xl font-extrabold uppercase leading-none text-white">
                      {m.titulo}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase ${
                        tab === "diaria"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-cyan-500/20 text-cyan-300"
                      }`}
                    >
                      <Sparkles className="h-2.5 w-2.5" /> +{m.recompensaXp} XP
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-stone-300">{m.descripcion}</p>
                </div>

                {reclamable ? (
                  <button
                    type="button"
                    onMouseEnter={reproducirHoverMenu}
                    onClick={() => {
                      reproducirClickMenu();
                      onReclamarMision(m.id);
                    }}
                    className="game-cut-sm shrink-0 bg-amber-500 px-3.5 py-1.5 font-mono text-[10px] font-extrabold uppercase text-stone-950 shadow-[0_0_18px_rgba(245,158,11,0.35)] hover:bg-amber-400"
                  >
                    RECLAMAR +{m.recompensaXp}
                  </button>
                ) : m.reclamada ? (
                  <span className="inline-flex shrink-0 items-center gap-1 bg-emerald-500/20 px-2.5 py-1 font-mono text-[9px] font-extrabold uppercase text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> RECLAMADA
                  </span>
                ) : (
                  <span className="num-tabular shrink-0 font-mono text-xs font-extrabold text-stone-300">
                    {m.progreso}/{m.meta}
                  </span>
                )}
              </div>

              {/* Barra de progreso */}
              <div className="h-1.5 w-full overflow-hidden bg-white/10">
                <div
                  className={`h-full transition-all duration-300 ${
                    m.reclamada
                      ? "bg-emerald-400"
                      : reclamable
                        ? "bg-amber-400"
                        : tab === "diaria"
                          ? "bg-amber-500/80"
                          : "bg-cyan-400/85"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
