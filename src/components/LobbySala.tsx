import { useEffect, useState } from "react";
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Crosshair,
  Globe,
  Headphones,
  Lock,
  LogOut,
  MicOff,
  PhoneOff,
  Play,
  SlidersHorizontal,
  Smile,
  UserPlus,
  Users,
  X
} from "lucide-react";
import {
  puedeIniciarSala,
  resolverReglasSala,
  type RolPvp,
  type SalaDefensa,
  type VisibilidadSala
} from "../lib/salasTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { MiniAvatar2D } from "./PanelAvatar";

interface Props {
  sala: SalaDefensa;
  miJugadorId: string;
  pointerLockActivo?: boolean;
  promptInteraccion?: { tecla: string; accion: string } | null;
  onToggleListo: (listo: boolean) => Promise<void>;
  onAsignarLaser: (jugadorId: string) => Promise<void>;
  onAsignarRol?: (jugadorId: string, rol: RolPvp) => Promise<void>;
  onCambiarVisibilidad: (visibilidad: VisibilidadSala) => Promise<void>;
  onAgregarNpc: () => Promise<void>;
  onQuitarNpc: (npcId: string) => Promise<void>;
  onIniciar: () => Promise<void>;
  onSalir: () => Promise<void>;
  onAbrirControles: () => void;
  onAbrirAvatar: () => void;
  onAbrirAmigos?: () => void;
  vozEquipoConectada: boolean;
  vozEquipoMute: boolean;
  vozEquipoPeers: number;
  onToggleVozEquipo: () => void;
  onDesconectarVozEquipo: () => void;
  error: string | null;
}

/**
 * HUD Discreto del Lobby Interactivo 3D:
 * Mantiene ~90% del Hall Universitario despejado para caminar, sentarse, ensayar en el TV,
 * sacar bebidas, encestar y conversar mientras todos marcan "Estoy listo".
 */
export function LobbySala({
  sala,
  miJugadorId,
  pointerLockActivo = false,
  promptInteraccion = null,
  onToggleListo,
  onAsignarLaser,
  onAsignarRol,
  onCambiarVisibilidad,
  onAgregarNpc,
  onQuitarNpc,
  onIniciar,
  onSalir,
  onAbrirControles,
  onAbrirAvatar,
  onAbrirAmigos,
  vozEquipoConectada,
  vozEquipoMute,
  vozEquipoPeers,
  onToggleVozEquipo,
  onDesconectarVozEquipo,
  error
}: Props) {
  const [copiado, setCopiado] = useState(false);
  const yo = sala.jugadores.find((j) => j.id === miJugadorId);
  const esLider = sala.anfitrionId === miJugadorId;
  const checkInicio = puedeIniciarSala(sala);
  const reglas = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
  const totalListos = sala.jugadores.filter((j) => j.listo).length;
  const totalJurados = sala.jugadores.filter((j) => j.rolPvp === "juez").length;
  const codigoVisible = `DF-${sala.id}`;

  // Atajos de teclado en Lobby: [R] Estoy Listo · [Enter] Iniciar Defensa (líder)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) {
        return;
      }

      if (e.code === "KeyR") {
        e.preventDefault();
        reproducirClickMenu();
        void onToggleListo(!yo?.listo);
        return;
      }

      if ((e.code === "Enter" || e.code === "NumpadEnter") && esLider && checkInicio.ok) {
        e.preventDefault();
        reproducirClickMenu();
        void onIniciar();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [yo?.listo, esLider, checkInicio.ok, onToggleListo, onIniciar]);

  const copiarCodigo = () => {
    reproducirClickMenu();
    void navigator.clipboard?.writeText(sala.id).catch(() => {});
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1800);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-5">
      {/* ==================== BORDE SUPERIOR (ESQUINA IZQ + ESQUINA DER) ==================== */}
      <div className="flex items-start justify-between gap-4">
        {/* SUP-IZQ: ESTADO DE SALA + CÓDIGO DE SALA */}
        <div className="pointer-events-auto space-y-2">
          <div className="hud-glass game-cut-sm border-l-4 border-amber-400 px-3.5 py-2.5 shadow-xl">
            <div className="flex items-center gap-2 font-mono text-[9px] font-extrabold uppercase tracking-[0.2em] text-amber-400">
              <span>SIMULADOR DE DEFENSA</span>
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                CONECTADO
              </span>
            </div>
            <div className="font-game text-2xl font-extrabold uppercase leading-none text-white">
              SALA DE ESPERA
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-stone-400">
              {sala.nombreSala} · {sala.totalLaminas} LÁMINAS
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase ${
                  sala.visibilidad === "privada"
                    ? "border border-amber-400/50 bg-amber-500/20 text-amber-200"
                    : "border border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {sala.visibilidad === "privada" ? (
                  <>
                    <Lock className="h-2.5 w-2.5" /> PRIVADA · SOLO INVITACIÓN
                  </>
                ) : (
                  <>
                    <Globe className="h-2.5 w-2.5" /> SALA PÚBLICA
                  </>
                )}
              </span>

              {esLider && (
                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    void onCambiarVisibilidad(
                      sala.visibilidad === "privada" ? "publica" : "privada"
                    );
                  }}
                  className="border border-white/15 bg-black/55 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-stone-200 transition hover:border-amber-400 hover:text-amber-300"
                >
                  {sala.visibilidad === "privada" ? "HACER PÚBLICA" : "HACER PRIVADA"}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copiarCodigo}
              title="Clic para copiar el código de sala"
              className="hud-glass game-cut-sm flex items-center gap-3 px-3.5 py-2 text-left transition hover:border-amber-400"
            >
              <div>
                <div className="font-mono text-[8px] font-bold uppercase tracking-widest text-stone-400">
                  CÓDIGO DE SALA
                </div>
                <div className="font-game text-2xl font-extrabold leading-none tracking-wider text-amber-300">
                  {codigoVisible}
                </div>
              </div>
              <span className="bg-white/10 p-1.5 text-stone-200">
                {copiado ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </span>
            </button>

            {onAbrirAmigos && (
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onAbrirAmigos();
                }}
                title="Abrir Panel de Amigos para invitar a esta sala"
                className="hud-glass game-cut-sm inline-flex items-center gap-1.5 border border-cyan-400/45 px-3 py-2.5 font-mono text-[10px] font-extrabold uppercase text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/20"
              >
                <UserPlus className="h-3.5 w-3.5" /> INVITAR AMIGOS
              </button>
            )}
          </div>
        </div>

        {/* CENTRO-SUP: HINT DE MOVIMIENTO SOLO SI CURSOR LIBRE */}
        {!pointerLockActivo && (
          <div className="hud-animate-in hidden bg-black/70 px-3.5 py-1 font-mono text-[10px] uppercase tracking-wider text-stone-300 backdrop-blur-sm lg:block">
            CLIC EN EL 3D PARA CAMINAR · <span className="text-amber-300">WASD</span> MOVER ·{" "}
            <span className="text-amber-300">E</span> INTERACTUAR ·{" "}
            <span className="text-amber-300">R</span> LISTO ·{" "}
            {esLider && (
              <>
                <span className="text-amber-300">ENTER</span> INICIAR ·{" "}
              </>
            )}
            <span className="text-amber-300">G</span> EMOTES ·{" "}
            <span className="text-amber-300">ESC</span> PAUSA
          </div>
        )}

        {/* SUP-DER: INTEGRANTES COMPACTOS + COMMS / UTILIDADES */}
        <div className="pointer-events-auto flex w-72 flex-col items-end gap-2">
          {/* Barra rápida de utilidades */}
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onToggleVozEquipo();
              }}
              className={`game-cut-sm inline-flex items-center gap-1 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                !vozEquipoConectada
                  ? "hud-glass text-emerald-200 hover:border-emerald-400"
                  : vozEquipoMute
                    ? "bg-rose-950/80 text-rose-200"
                    : "bg-emerald-500 text-stone-950"
              }`}
            >
              {vozEquipoConectada && vozEquipoMute ? (
                <MicOff className="h-3 w-3" />
              ) : (
                <Headphones className={`h-3 w-3 ${vozEquipoConectada ? "animate-pulse" : ""}`} />
              )}
              {!vozEquipoConectada ? "VOZ [V]" : vozEquipoMute ? "MUTE" : `VOZ (${vozEquipoPeers})`}
            </button>

            {vozEquipoConectada && (
              <button
                type="button"
                onClick={() => {
                  reproducirClickMenu();
                  onDesconectarVozEquipo();
                }}
                title="Salir del chat de voz"
                className="hud-glass game-cut-sm p-1.5 text-stone-400 hover:text-red-400"
              >
                <PhoneOff className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                reproducirClickMenu();
                onAbrirAvatar();
              }}
              title="Personalizar Avatar"
              className="hud-glass game-cut-sm p-1.5 text-amber-400 hover:border-amber-400"
            >
              <Smile className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                reproducirClickMenu();
                onAbrirControles();
              }}
              title="Controles"
              className="hud-glass game-cut-sm p-1.5 text-stone-300 hover:border-amber-400"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                reproducirClickMenu();
                void onSalir();
              }}
              title="Salir de la sala"
              className="game-cut-sm border border-red-500/30 bg-red-950/70 p-1.5 text-red-300 hover:bg-red-900/80"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Lista compacta de integrantes */}
          <div className="hud-glass game-cut-sm w-full p-2.5 shadow-xl">
            <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-300">
                <Users className="h-3 w-3 text-amber-400" /> INTEGRANTES
              </span>
              <span className="font-mono text-[10px] font-bold text-amber-300">
                {sala.jugadores.length}/{reglas.maxJugadores} conectados
              </span>
            </div>
            {reglas.modoRoles === "manual" && (
              <div className="mb-2 flex items-center justify-between bg-cyan-500/10 px-2 py-1 font-mono text-[9px] text-cyan-200">
                <span>ROLES MANUALES</span>
                <span>JURADOS: {totalJurados}/3</span>
              </div>
            )}

            <div className="max-h-48 space-y-1.5 overflow-y-auto">
              {sala.jugadores.map((j) => {
                const llevaLaser = sala.portadorLaserId === j.id;
                const esYo = j.id === miJugadorId;
                return (
                  <div
                    key={j.id}
                    className={`flex items-center justify-between gap-2 border-l-2 bg-black/45 px-2 py-1.5 ${
                      j.listo ? "border-emerald-400" : "border-amber-500/50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <MiniAvatar2D avatar={j.avatar} size={26} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 truncate text-[11px] font-bold text-white">
                          <span className="truncate">{j.nombre}</span>
                          {esYo && <span className="font-mono text-[8px] text-amber-400">[TÚ]</span>}
                          {j.esAnfitrion && <Crown className="h-3 w-3 shrink-0 text-amber-400" />}
                          {j.esNpc && <Bot className="h-3 w-3 shrink-0 text-cyan-300" />}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9px]">
                          <span className="text-stone-400">
                            {j.esAnfitrion ? "Anfitrión" : "Integrante"}
                          </span>
                          {reglas.modoRoles === "manual" && (
                            <span
                              className={`px-1 py-0.2 font-bold uppercase ${
                                j.rolPvp === "juez"
                                  ? "bg-rose-500/25 text-rose-300"
                                  : "bg-cyan-500/20 text-cyan-300"
                              }`}
                            >
                              {j.rolPvp === "juez" ? "JURADO" : "EXPOSITOR"}
                            </span>
                          )}
                          <span className={j.listo ? "font-bold text-emerald-400" : "text-amber-300/80"}>
                            · {j.listo ? "Listo" : "Preparándose"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {esLider && reglas.modoRoles === "manual" && onAsignarRol && (
                        <button
                          type="button"
                          title={
                            j.rolPvp === "juez"
                              ? "Cambiar a Expositor"
                              : "Asignar como Jurado (Comisión)"
                          }
                          onClick={() => {
                            reproducirClickMenu();
                            void onAsignarRol(j.id, j.rolPvp === "juez" ? "expositor" : "juez");
                          }}
                          className={`px-1.5 py-0.5 font-mono text-[8px] font-extrabold uppercase transition ${
                            j.rolPvp === "juez"
                              ? "bg-rose-500/30 text-rose-200 hover:bg-rose-500/50"
                              : "bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/40"
                          }`}
                        >
                          {j.rolPvp === "juez" ? "→ EXP" : "→ JUR"}
                        </button>
                      )}
                      {esLider && (
                        <button
                          type="button"
                          title={llevaLaser ? "Porta el láser" : "Asignar láser"}
                          onClick={() => {
                            reproducirClickMenu();
                            void onAsignarLaser(j.id);
                          }}
                          className={`p-1 transition ${
                            llevaLaser
                              ? "bg-red-600 text-white"
                              : "bg-white/5 text-stone-400 hover:text-red-300"
                          }`}
                        >
                          <Crosshair className="h-3 w-3" />
                        </button>
                      )}
                      {esLider && j.esNpc && (
                        <button
                          type="button"
                          title="Quitar NPC"
                          onClick={() => {
                            reproducirClickMenu();
                            void onQuitarNpc(j.id);
                          }}
                          className="p-1 text-stone-400 hover:text-red-300"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {esLider && sala.jugadores.length < reglas.maxJugadores && (
              <button
                type="button"
                onClick={() => {
                  reproducirClickMenu();
                  void onAgregarNpc();
                }}
                className="mt-2 flex w-full items-center justify-center gap-1.5 border border-cyan-500/35 bg-cyan-500/10 py-1 font-mono text-[10px] font-bold uppercase text-cyan-200 hover:bg-cyan-500/20"
              >
                <UserPlus className="h-3 w-3" /> + AGREGAR NPC
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ==================== CENTRO: RETÍCULA + PROMPT CONTEXTUAL [E] ==================== */}
      <div className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="h-1.5 w-1.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
      </div>

      {promptInteraccion && (
        <div className="pointer-events-none fixed left-1/2 top-[58%] z-30 -translate-x-1/2">
          <div className="hud-glass hud-animate-in game-cut-sm flex items-center gap-2.5 border-l-4 border-amber-400 px-4 py-2 shadow-2xl">
            <span className="hud-keycap">{promptInteraccion.tecla}</span>
            <span className="font-game text-lg font-extrabold uppercase tracking-wider text-white">
              {promptInteraccion.accion}
            </span>
          </div>
        </div>
      )}

      {/* ==================== BORDE INFERIOR: PREPARACIÓN + INICIAR DEFENSA ==================== */}
      <div className="pointer-events-auto mx-auto flex flex-col items-center gap-2">
        {error && (
          <div className="border-l-4 border-red-500 bg-red-950/90 px-4 py-1.5 font-mono text-[11px] text-red-200">
            {error}
          </div>
        )}

        <div className="hud-glass game-cut flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 shadow-2xl">
          <div className="px-2 text-center sm:text-left">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-300">
              {totalListos}/{sala.jugadores.length} JUGADORES PREPARADOS
            </div>
            <div className="font-mono text-[9px] text-stone-400">
              {checkInicio.ok
                ? "Todos listos para ingresar a la sala"
                : "Esperando a que todos estén preparados"}
            </div>
          </div>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              void onToggleListo(!yo?.listo);
            }}
            className={`game-cut-sm inline-flex items-center gap-2 px-5 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider transition ${
              yo?.listo
                ? "border border-emerald-400/60 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                : "bg-emerald-500 text-stone-950 shadow-[0_0_24px_rgba(16,185,129,0.35)] hover:bg-emerald-400"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {yo?.listo ? "ESTOY LISTO ✓" : "ESTOY LISTO"}
            <span className="hud-keycap">R</span>
          </button>

          {esLider && (
            <button
              type="button"
              disabled={!checkInicio.ok}
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                void onIniciar();
              }}
              className="game-cut-sm inline-flex items-center gap-2 bg-amber-500 px-6 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_28px_rgba(245,158,11,0.38)] transition hover:bg-amber-400 disabled:opacity-35"
            >
              <Play className="h-4 w-4 fill-current" /> INICIAR DEFENSA
              <span className="hud-keycap">ENTER</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
