import { useState } from "react";
import {
  Ban,
  Bell,
  Check,
  Copy,
  Lock,
  LogIn,
  Send,
  ShieldOff,
  UserMinus,
  UserPlus,
  Users,
  X
} from "lucide-react";
import type { EstadoSocialCliente } from "../lib/socialTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

interface Props {
  abierto: boolean;
  onToggleAbierto: () => void;
  estadoSocial: EstadoSocialCliente | null;
  miSalaActualId: string | null;
  miSalaActualNombre: string | null;
  onEnviarSolicitud: (codigoId: string) => Promise<void>;
  onResponderSolicitud: (
    solicitudId: string,
    accion: "aceptar" | "rechazar" | "bloquear"
  ) => Promise<void>;
  onEliminarAmigo: (amigoId: string) => Promise<void>;
  onBloquearUsuario: (objetivoId: string) => Promise<void>;
  onDesbloquearUsuario: (objetivoId: string) => Promise<void>;
  onUnirseASalaAmigo: (salaId: string) => Promise<void>;
  onSolicitarUnirseSala: (amigoId: string, salaId: string, salaNombre: string) => Promise<void>;
  onInvitarASala: (amigoId: string, salaId: string, salaNombre: string) => Promise<void>;
  onResponderNotificacionSala: (invitacionId: string, aceptar: boolean) => Promise<void>;
}

/**
 * Panel lateral derecho de Amistades estilo Valorant:
 * Botón flotante a la derecha con badge de pendientes + Drawer con Amigos, Solicitudes y Bloqueados.
 */
export function PanelAmigos({
  abierto,
  onToggleAbierto,
  estadoSocial,
  miSalaActualId,
  miSalaActualNombre,
  onEnviarSolicitud,
  onResponderSolicitud,
  onEliminarAmigo,
  onBloquearUsuario,
  onDesbloquearUsuario,
  onUnirseASalaAmigo,
  onSolicitarUnirseSala,
  onInvitarASala,
  onResponderNotificacionSala
}: Props) {
  const [tab, setTab] = useState<"amigos" | "solicitudes" | "bloqueados">("amigos");
  const [codigoInput, setCodigoInput] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [feedback, setFeedback] = useState<{ tipo: "ok" | "err"; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const totalPendientes =
    (estadoSocial?.solicitudesRecibidas.length ?? 0) +
    (estadoSocial?.notificacionesSala.length ?? 0);

  const copiarMiId = () => {
    if (!estadoSocial?.yo.codigoId) return;
    reproducirClickMenu();
    void navigator.clipboard?.writeText(estadoSocial.yo.codigoId).catch(() => {});
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1800);
  };

  async function handleAgregar(e: React.FormEvent) {
    e.preventDefault();
    if (!codigoInput.trim()) return;
    reproducirClickMenu();
    setOcupado(true);
    setFeedback(null);
    try {
      await onEnviarSolicitud(codigoInput.trim());
      setCodigoInput("");
      setFeedback({ tipo: "ok", texto: "Solicitud enviada correctamente." });
    } catch (err) {
      setFeedback({ tipo: "err", texto: err instanceof Error ? err.message : String(err) });
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      {/* BOTÓN FLOTANTE A LA DERECHA (ÍCONO DE AMIGOS) */}
      {!abierto && (
        <button
          type="button"
          onMouseEnter={reproducirHoverMenu}
          onClick={() => {
            reproducirClickMenu();
            onToggleAbierto();
          }}
          title="Abrir lista de amigos"
          className="hud-glass game-cut-sm pointer-events-auto fixed right-5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1.5 border border-amber-500/40 px-3 py-4 text-amber-300 shadow-[0_12px_40px_rgba(0,0,0,0.75)] transition hover:border-amber-400 hover:bg-amber-500/20"
        >
          <div className="relative">
            <Users className="h-5 w-5" />
            {totalPendientes > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 font-mono text-[9px] font-extrabold text-white shadow">
                {totalPendientes}
              </span>
            )}
          </div>
          <span className="font-mono text-[9px] font-bold uppercase tracking-widest">AMIGOS</span>
          <span className="font-mono text-[9px] text-emerald-400">
            {estadoSocial?.amigos.filter((a) => a.enLinea).length ?? 0} ON
          </span>
        </button>
      )}

      {/* DRAWER LATERAL DERECHO DE AMISTADES */}
      {abierto && (
        <aside className="pointer-events-auto fixed bottom-4 right-4 top-20 z-40 flex w-[360px] max-w-[92vw] flex-col overflow-hidden border border-amber-500/35 bg-[#0A0910]/96 shadow-[0_24px_90px_rgba(0,0,0,0.92)] backdrop-blur-md">
          {/* Cabecera + Mi ID */}
          <div className="border-b border-white/10 bg-gradient-to-r from-amber-500/15 to-transparent px-4 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-amber-400" />
                <span className="font-game text-2xl font-extrabold uppercase leading-none text-white">
                  SOCIAL · AMIGOS
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  reproducirClickMenu();
                  onToggleAbierto();
                }}
                className="p-1 text-stone-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {estadoSocial?.yo && (
              <button
                type="button"
                onClick={copiarMiId}
                className="mt-2 flex w-full items-center justify-between border border-white/10 bg-black/60 px-3 py-1.5 text-left hover:border-amber-400"
              >
                <div>
                  <div className="font-mono text-[8px] uppercase text-stone-400">TU ID DE AMIGO</div>
                  <div className="font-mono text-xs font-extrabold text-amber-300">
                    {estadoSocial.yo.codigoId}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase text-stone-300">
                  {copiado ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> COPIADO
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> COPIAR
                    </>
                  )}
                </span>
              </button>
            )}
          </div>

          {/* Agregar amigo por Alias#1234 */}
          <form onSubmit={handleAgregar} className="border-b border-white/10 p-3">
            <div className="flex gap-1.5">
              <input
                type="text"
                value={codigoInput}
                onChange={(e) => setCodigoInput(e.target.value)}
                placeholder="Agregar por Alias#1234..."
                className="flex-1 border border-white/15 bg-black/70 px-2.5 py-1.5 font-mono text-xs text-white placeholder-stone-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={ocupado || !codigoInput.trim()}
                className="game-cut-sm inline-flex items-center gap-1 bg-amber-500 px-3 py-1.5 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-amber-400 disabled:opacity-40"
              >
                <UserPlus className="h-3.5 w-3.5" />
              </button>
            </div>
            {feedback && (
              <div
                className={`mt-1.5 font-mono text-[10px] ${
                  feedback.tipo === "ok" ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {feedback.texto}
              </div>
            )}
          </form>

          {/* Pestañas */}
          <div className="grid grid-cols-3 border-b border-white/10 font-mono text-[10px] font-bold uppercase">
            <button
              type="button"
              onClick={() => setTab("amigos")}
              className={`py-2.5 transition ${
                tab === "amigos"
                  ? "border-b-2 border-amber-400 bg-amber-500/10 text-amber-300"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              AMIGOS ({estadoSocial?.amigos.length ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setTab("solicitudes")}
              className={`relative py-2.5 transition ${
                tab === "solicitudes"
                  ? "border-b-2 border-amber-400 bg-amber-500/10 text-amber-300"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              SOLIC. ({totalPendientes})
              {totalPendientes > 0 && (
                <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setTab("bloqueados")}
              className={`py-2.5 transition ${
                tab === "bloqueados"
                  ? "border-b-2 border-amber-400 bg-amber-500/10 text-amber-300"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              BLOQ. ({estadoSocial?.bloqueados.length ?? 0})
            </button>
          </div>

          {/* Contenido scrollable */}
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-xs">
            {/* TAB 1: AMIGOS */}
            {tab === "amigos" && (
              <>
                {!estadoSocial || estadoSocial.amigos.length === 0 ? (
                  <div className="border border-dashed border-stone-800 bg-black/35 p-6 text-center font-mono text-[11px] text-stone-500">
                    AÚN NO TIENES AMIGOS AGREGADOS.
                    <br />
                    COMPARTE TU ID O AGREGA CON ALIAS#1234.
                  </div>
                ) : (
                  estadoSocial.amigos.map((am) => (
                    <div
                      key={am.id}
                      className="space-y-2 border border-white/10 bg-black/55 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-bold text-white">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                am.salaActualId
                                  ? "bg-amber-400 shadow-[0_0_8px_#f59e0b]"
                                  : am.enLinea
                                    ? "bg-emerald-400 shadow-[0_0_8px_#10b981]"
                                    : "bg-stone-600"
                              }`}
                            />
                            <span className="truncate">{am.codigoId}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9px] uppercase text-stone-400">
                            <span>
                              {am.salaActualId
                                ? `EN SALA #${am.salaActualId} · ${am.salaActualNombre ?? ""}`
                                : am.enLinea
                                  ? "EN LÍNEA · EN MENÚ"
                                  : "DESCONECTADO"}
                            </span>
                            {am.salaActualId && am.salaActualVisibilidad === "privada" && (
                              <span className="inline-flex items-center gap-0.5 bg-amber-500/20 px-1.5 py-0.5 text-[8px] font-bold text-amber-300">
                                <Lock className="h-2.5 w-2.5" /> PRIVADA
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            title="Eliminar amigo"
                            onClick={() => void onEliminarAmigo(am.id)}
                            className="bg-white/5 p-1 text-stone-400 hover:bg-red-500/20 hover:text-red-300"
                          >
                            <UserMinus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Bloquear usuario"
                            onClick={() => void onBloquearUsuario(am.id)}
                            className="bg-white/5 p-1 text-stone-400 hover:bg-rose-500/25 hover:text-rose-300"
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Acciones de sala con el amigo */}
                      <div className="flex flex-wrap gap-1.5">
                        {am.salaActualId && am.salaActualId !== miSalaActualId && (
                          <>
                            {am.salaActualVisibilidad !== "privada" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await onUnirseASalaAmigo(am.salaActualId!);
                                  } catch (err) {
                                    setFeedback({
                                      tipo: "err",
                                      texto: err instanceof Error ? err.message : String(err)
                                    });
                                  }
                                }}
                                className="inline-flex flex-1 items-center justify-center gap-1 bg-emerald-500 px-2 py-1 font-mono text-[9px] font-extrabold uppercase text-stone-950 hover:bg-emerald-400"
                              >
                                <LogIn className="h-3 w-3" /> UNIRSE
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                await onSolicitarUnirseSala(
                                  am.id,
                                  am.salaActualId!,
                                  am.salaActualNombre || "Sala de Defensa"
                                );
                                setFeedback({
                                  tipo: "ok",
                                  texto: `Solicitud de unión enviada a ${am.alias}.`
                                });
                              }}
                              className="inline-flex flex-1 items-center justify-center gap-1 border border-amber-400/50 bg-amber-500/15 px-2 py-1 font-mono text-[9px] font-bold uppercase text-amber-200 hover:bg-amber-500/25"
                            >
                              <Send className="h-3 w-3" /> SOLICITAR UNIRSE
                            </button>
                          </>
                        )}

                        {miSalaActualId && am.salaActualId !== miSalaActualId && (
                          <button
                            type="button"
                            onClick={async () => {
                              await onInvitarASala(
                                am.id,
                                miSalaActualId,
                                miSalaActualNombre || "Sala de Defensa"
                              );
                              setFeedback({
                                tipo: "ok",
                                texto: `Invitación enviada a ${am.alias}.`
                              });
                            }}
                            className="inline-flex flex-1 items-center justify-center gap-1 bg-cyan-500/20 px-2 py-1 font-mono text-[9px] font-bold uppercase text-cyan-200 hover:bg-cyan-500/35"
                          >
                            <Bell className="h-3 w-3" /> INVITAR A MI SALA
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* TAB 2: SOLICITUDES DE AMISTAD E INVITACIONES DE SALA */}
            {tab === "solicitudes" && (
              <>
                {/* Notificaciones de sala (invitaciones o solicitudes de unión) */}
                {estadoSocial?.notificacionesSala.map((n) => (
                  <div
                    key={n.id}
                    className="space-y-2 border-l-4 border-cyan-400 bg-cyan-950/35 p-3"
                  >
                    <div className="font-mono text-[9px] font-extrabold uppercase text-cyan-300">
                      {n.tipo === "invitacion_sala"
                        ? "INVITACIÓN A SALA"
                        : "SOLICITUD PARA UNIRSE A TU SALA"}
                    </div>
                    <div className="text-xs font-bold text-white">
                      {n.deCodigoId} · Sala #{n.salaId}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => void onResponderNotificacionSala(n.id, true)}
                        className="flex-1 bg-emerald-500 py-1 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-emerald-400"
                      >
                        {n.tipo === "invitacion_sala" ? "UNIRSE" : "ACEPTAR"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void onResponderNotificacionSala(n.id, false)}
                        className="border border-white/15 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase text-stone-300 hover:text-white"
                      >
                        RECHAZAR
                      </button>
                    </div>
                  </div>
                ))}

                {/* Solicitudes de amistad recibidas */}
                {estadoSocial?.solicitudesRecibidas.map((s) => (
                  <div
                    key={s.id}
                    className="space-y-2 border-l-4 border-amber-400 bg-amber-500/10 p-3"
                  >
                    <div className="font-mono text-[9px] font-extrabold uppercase text-amber-300">
                      SOLICITUD DE AMISTAD
                    </div>
                    <div className="text-xs font-bold text-white">{s.deCodigoId}</div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => void onResponderSolicitud(s.id, "aceptar")}
                        className="flex-1 bg-emerald-500 py-1 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-emerald-400"
                      >
                        ACEPTAR
                      </button>
                      <button
                        type="button"
                        onClick={() => void onResponderSolicitud(s.id, "rechazar")}
                        className="border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase text-stone-300 hover:text-white"
                      >
                        RECHAZAR
                      </button>
                      <button
                        type="button"
                        title="Bloquear"
                        onClick={() => void onResponderSolicitud(s.id, "bloquear")}
                        className="bg-rose-950/80 px-2 py-1 text-rose-300 hover:bg-rose-900"
                      >
                        <Ban className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {/* Solicitudes enviadas pendientes */}
                {estadoSocial && estadoSocial.solicitudesEnviadas.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <div className="font-mono text-[9px] uppercase text-stone-500">
                      ENVIADAS PENDIENTES ({estadoSocial.solicitudesEnviadas.length})
                    </div>
                    {estadoSocial.solicitudesEnviadas.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between border border-white/10 bg-black/40 px-3 py-1.5 font-mono text-[10px] text-stone-400"
                      >
                        <span>{s.paraCodigoId}</span>
                        <span className="text-amber-300/80">PENDIENTE</span>
                      </div>
                    ))}
                  </div>
                )}

                {totalPendientes === 0 && (estadoSocial?.solicitudesEnviadas.length ?? 0) === 0 && (
                  <div className="border border-dashed border-stone-800 bg-black/35 p-6 text-center font-mono text-[11px] text-stone-500">
                    NO TIENES SOLICITUDES PENDIENTES.
                  </div>
                )}
              </>
            )}

            {/* TAB 3: BLOQUEADOS */}
            {tab === "bloqueados" && (
              <>
                {!estadoSocial || estadoSocial.bloqueados.length === 0 ? (
                  <div className="border border-dashed border-stone-800 bg-black/35 p-6 text-center font-mono text-[11px] text-stone-500">
                    NO TIENES USUARIOS BLOQUEADOS.
                  </div>
                ) : (
                  estadoSocial.bloqueados.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between border border-rose-500/25 bg-rose-950/20 px-3 py-2"
                    >
                      <span className="font-mono text-xs text-stone-300">{b.codigoId}</span>
                      <button
                        type="button"
                        onClick={() => void onDesbloquearUsuario(b.id)}
                        className="inline-flex items-center gap-1 bg-white/10 px-2.5 py-1 font-mono text-[9px] font-bold uppercase text-stone-200 hover:bg-emerald-500 hover:text-stone-950"
                      >
                        <ShieldOff className="h-3 w-3" /> DESBLOQUEAR
                      </button>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
