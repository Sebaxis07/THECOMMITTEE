import { useMemo, useState } from "react";
import {
  ArrowLeft,
  FileText,
  Globe,
  GraduationCap,
  Loader2,
  LogIn,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Swords,
  Users,
  Zap
} from "lucide-react";
import {
  filtrarSalasPublicas,
  type ModoJuegoSala,
  type ResumenSalaLista
} from "../lib/salasTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

interface Props {
  salas: ResumenSalaLista[];
  cargando: boolean;
  accionando: boolean;
  error: string | null;
  onRefrescar: () => Promise<void>;
  onUnirse: (salaId: string) => Promise<void>;
  onCrearSalaPublica: () => void;
  onVolver: () => void;
}

/**
 * Módulo táctico a pantalla completa para explorar, filtrar y unirse a partidas PÚBLICAS en vivo.
 */
export function BuscadorPartidasPublicas({
  salas,
  cargando,
  accionando,
  error,
  onRefrescar,
  onUnirse,
  onCrearSalaPublica,
  onVolver
}: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroModo, setFiltroModo] = useState<ModoJuegoSala | "todos">("todos");
  const [soloEnLobby, setSoloEnLobby] = useState(true);
  const [ocultarLlenas, setOcultarLlenas] = useState(true);

  const salasPublicasTotales = useMemo(
    () => salas.filter((s) => s.visibilidad === "publica"),
    [salas]
  );

  const salasFiltradas = useMemo(
    () =>
      filtrarSalasPublicas(salasPublicasTotales, {
        texto: busqueda,
        modo: filtroModo,
        soloEnLobby,
        ocultarLlenas
      }),
    [salasPublicasTotales, busqueda, filtroModo, soloEnLobby, ocultarLlenas]
  );

  const salaPartidaRapida = useMemo(
    () =>
      salasFiltradas.find(
        (s) => s.estado === "lobby" && s.cantidadJugadores < s.maxJugadores
      ) ??
      salasPublicasTotales.find(
        (s) => s.estado === "lobby" && s.cantidadJugadores < s.maxJugadores
      ) ??
      null,
    [salasFiltradas, salasPublicasTotales]
  );

  const totalJugadoresPublicos = useMemo(
    () => salasPublicasTotales.reduce((acc, s) => acc + s.cantidadJugadores, 0),
    [salasPublicasTotales]
  );

  return (
    <div className="pointer-events-auto relative z-10 flex flex-1 flex-col items-center overflow-y-auto px-6 py-4 md:px-12">
      <div className="flex w-full max-w-6xl flex-col gap-5">
        {/* CABECERA */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="game-cut-sm flex h-14 w-14 items-center justify-center border-2 border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.28)]">
              <Globe className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                EXPLORADOR EN VIVO · {salasPublicasTotales.length} PÚBLICAS · {totalJugadoresPublicos} JUG.
              </div>
              <h2 className="font-game text-4xl font-extrabold uppercase leading-none text-white md:text-5xl">
                BUSCAR PARTIDAS PÚBLICAS
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={accionando || !salaPartidaRapida}
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                if (!salaPartidaRapida) return;
                reproducirClickMenu();
                void onUnirse(salaPartidaRapida.id);
              }}
              title={
                salaPartidaRapida
                  ? `Unirse rápido a ${salaPartidaRapida.nombreSala}`
                  : "No hay salas públicas en lobby con cupo"
              }
              className="game-cut-sm inline-flex items-center gap-2 bg-amber-500 px-4 py-2 font-game text-lg font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_24px_rgba(245,158,11,0.3)] transition hover:bg-amber-400 disabled:opacity-35"
            >
              <Zap className="h-4 w-4 fill-current" /> PARTIDA RÁPIDA
            </button>

            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                void onRefrescar();
              }}
              className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] font-bold uppercase text-stone-200 transition hover:border-emerald-400 hover:text-emerald-300"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${cargando ? "animate-spin text-emerald-400" : ""}`} />
              REFRESCAR
            </button>

            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onVolver();
              }}
              className="hud-glass game-cut-sm inline-flex items-center gap-2 px-4 py-2 font-mono text-[11px] font-bold uppercase text-stone-300 transition hover:border-amber-400/60 hover:text-amber-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> VOLVER AL MENÚ
            </button>
          </div>
        </div>

        {error && (
          <div className="border-l-4 border-red-500 bg-red-950/85 px-4 py-2.5 text-xs font-medium text-red-200 backdrop-blur-md">
            {error}
          </div>
        )}

        {/* BARRA DE BÚSQUEDA Y FILTROS */}
        <div className="game-cut flex flex-col gap-3 border border-white/10 bg-[#0A0910]/90 p-4 shadow-[0_18px_60px_rgba(0,0,0,0.65)] backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          {/* Input buscador */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre de sala, anfitrión, PDF o #CÓDIGO..."
              className="w-full border border-white/15 bg-black/70 py-2.5 pl-10 pr-4 font-mono text-xs text-white placeholder-stone-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          {/* Filtros por modo */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "todos", label: "TODOS" },
                { id: "practica", label: "DEFENSA" },
                { id: "pitch", label: "PITCH" },
                { id: "sandbox", label: "SANDBOX" },
                { id: "personalizada", label: "PERSONALIZADA" }
              ] as const
            ).map((opt) => {
              const activo = filtroModo === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    reproducirClickMenu();
                    setFiltroModo(opt.id);
                  }}
                  className={`game-cut-sm px-3 py-2 font-mono text-[10px] font-extrabold uppercase tracking-wider transition ${
                    activo
                      ? "bg-emerald-500 text-stone-950"
                      : "border border-white/15 bg-black/55 text-stone-300 hover:border-emerald-400/60 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}

            <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" />

            <button
              type="button"
              onClick={() => {
                reproducirClickMenu();
                setSoloEnLobby((v) => !v);
              }}
              className={`game-cut-sm border px-3 py-2 font-mono text-[10px] font-bold uppercase transition ${
                soloEnLobby
                  ? "border-amber-400/70 bg-amber-500/20 text-amber-200"
                  : "border-white/15 bg-black/55 text-stone-400 hover:text-white"
              }`}
            >
              {soloEnLobby ? "✓ SOLO EN LOBBY" : "TODAS LAS FASES"}
            </button>

            <button
              type="button"
              onClick={() => {
                reproducirClickMenu();
                setOcultarLlenas((v) => !v);
              }}
              className={`game-cut-sm border px-3 py-2 font-mono text-[10px] font-bold uppercase transition ${
                ocultarLlenas
                  ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-200"
                  : "border-white/15 bg-black/55 text-stone-400 hover:text-white"
              }`}
            >
              {ocultarLlenas ? "✓ CON CUPO" : "INCLUIR LLENAS"}
            </button>
          </div>
        </div>

        {/* LISTADO DE PARTIDAS PÚBLICAS */}
        {salasFiltradas.length === 0 ? (
          <div className="game-cut flex flex-col items-center justify-center gap-4 border border-dashed border-stone-700 bg-[#0A0910]/85 px-6 py-14 text-center backdrop-blur-md">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5 text-stone-400">
              <Globe className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-game text-3xl font-extrabold uppercase text-white">
                {salasPublicasTotales.length === 0
                  ? "NO HAY PARTIDAS PÚBLICAS ABIERTAS"
                  : "NINGUNA PARTIDA COINCIDE CON TUS FILTROS"}
              </h3>
              <p className="max-w-md font-mono text-[11px] text-stone-400">
                {salasPublicasTotales.length === 0
                  ? "Las salas privadas solo son accesibles por invitación. Crea una sala pública para que otros jugadores puedan encontrarte aquí."
                  : "Prueba limpiando el buscador o desactivando el filtro de Solo en Lobby."}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {salasPublicasTotales.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    reproducirClickMenu();
                    setBusqueda("");
                    setFiltroModo("todos");
                    setSoloEnLobby(false);
                    setOcultarLlenas(false);
                  }}
                  className="hud-glass game-cut-sm px-4 py-2 font-mono text-[11px] font-bold uppercase text-stone-200 hover:border-amber-400 hover:text-amber-300"
                >
                  LIMPIAR FILTROS
                </button>
              )}
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onCrearSalaPublica();
                }}
                className="game-cut-sm inline-flex items-center gap-2 bg-amber-500 px-5 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] hover:bg-amber-400"
              >
                <Plus className="h-4 w-4" /> CREAR SALA PÚBLICA
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {salasFiltradas.map((s) => {
              const llena = s.cantidadJugadores >= s.maxJugadores;
              const pctCupo = Math.min(100, Math.round((s.cantidadJugadores / s.maxJugadores) * 100));
              const esSandbox = s.modoJuego === "sandbox";
              const esPvp = s.modoJuego === "pvp";
              const esPers = s.modoJuego === "personalizada";

              return (
                <div
                  key={s.id}
                  className={`game-cut group flex flex-col justify-between gap-4 border bg-[#0A0910]/92 p-5 shadow-[0_18px_60px_rgba(0,0,0,0.65)] backdrop-blur-md transition hover:-translate-y-0.5 ${
                    esSandbox
                      ? "border-pink-500/35 hover:border-pink-400"
                      : esPvp
                        ? "border-red-500/35 hover:border-red-400"
                        : esPers
                          ? "border-cyan-500/40 hover:border-cyan-400"
                          : "border-white/15 hover:border-emerald-400"
                  }`}
                >
                  <div className="space-y-3">
                    {/* Badges superiores */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                            esSandbox
                              ? "bg-pink-500/20 text-pink-300"
                              : esPvp
                                ? "bg-red-500/25 text-red-300"
                                : esPers
                                  ? "bg-cyan-500/20 text-cyan-300"
                                  : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {esSandbox ? (
                            <Sparkles className="h-3 w-3" />
                          ) : esPvp ? (
                            <Swords className="h-3 w-3" />
                          ) : (
                            <GraduationCap className="h-3 w-3" />
                          )}
                          {esSandbox
                            ? "SANDBOX"
                            : esPvp
                              ? "DEFENSA PVP"
                              : esPers
                                ? "PERSONALIZADA"
                                : s.modoJuego === "pitch"
                                  ? "MODO PITCH"
                                  : "DEFENSA DE TÍTULO"}
                        </span>

                        <span className="inline-flex items-center gap-1 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                          <Globe className="h-3 w-3" /> PÚBLICA
                        </span>

                        <span
                          className={`px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                            s.estado === "lobby"
                              ? "bg-cyan-500/15 text-cyan-300"
                              : "bg-orange-500/20 text-orange-300"
                          }`}
                        >
                          {s.estado === "lobby" ? "● EN LOBBY" : "▶ EN CURSO"}
                        </span>
                      </div>

                      <span className="font-mono text-xs font-extrabold text-amber-400">
                        #{s.id}
                      </span>
                    </div>

                    {/* Título y metadata */}
                    <div>
                      <h3 className="font-game truncate text-3xl font-extrabold uppercase leading-tight text-white">
                        {s.nombreSala}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-stone-400">
                        <span>
                          ANFITRIÓN: <strong className="text-stone-200">{s.anfitrionNombre}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1 truncate">
                          <FileText className="h-3 w-3 text-amber-400" />
                          <span className="max-w-[200px] truncate">{s.nombrePdf}</span> ({s.totalLaminas} lám.)
                        </span>
                      </div>
                    </div>

                    {/* Barra de cupo */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                        <span className="inline-flex items-center gap-1 text-stone-400">
                          <Users className="h-3 w-3 text-emerald-400" /> CAPACIDAD DE SALA
                        </span>
                        <span className={llena ? "font-bold text-rose-400" : "font-bold text-emerald-300"}>
                          {s.cantidadJugadores}/{s.maxJugadores} JUGADORES
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden bg-white/10">
                        <div
                          className={`h-full transition-all ${
                            llena ? "bg-rose-500" : "bg-emerald-400"
                          }`}
                          style={{ width: `${pctCupo}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Botón unirse */}
                  <button
                    type="button"
                    disabled={accionando || llena}
                    onMouseEnter={reproducirHoverMenu}
                    onClick={() => {
                      reproducirClickMenu();
                      void onUnirse(s.id);
                    }}
                    className={`game-cut-sm flex w-full items-center justify-center gap-2 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-40 ${
                      llena
                        ? "border border-white/10 bg-white/5 text-stone-400"
                        : "bg-emerald-500 text-stone-950 shadow-[0_0_24px_rgba(16,185,129,0.28)] hover:bg-emerald-400"
                    }`}
                  >
                    {accionando ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogIn className="h-4 w-4" />
                    )}
                    {llena
                      ? "SALA LLENA"
                      : s.estado === "en_curso"
                        ? "UNIRSE EN CURSO"
                        : "UNIRSE A SALA"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
