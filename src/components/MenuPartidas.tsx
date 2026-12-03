import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  Clock,
  Cpu,
  FileUp,
  FolderOpen,
  Globe,
  GraduationCap,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  X
} from "lucide-react";
import imgCreadorSebastian from "../img/creador-sebastian.jpg";
import logoTheCommittee from "../img/logo-the-committee.png";
import imgTarjetaPvp from "../img/tarjetasmodos/Defensa PVP_ Expositores contra Comisión.png";
import imgTarjetaPrincipal from "../img/tarjetasmodos/modoprincipal.png";
import imgTarjetaSandbox from "../img/tarjetasmodos/sandbox.png";
import type { ConfigAvatar } from "../lib/avatarConfig";
import type { BoletaGuardada } from "../lib/boletasStorage";
import type { ConfigControles } from "../lib/controlesConfig";
import {
  MODELOS_FIREWORKS,
  type ModeloFireworksId
} from "../lib/fireworksCliente";
import {
  cargarPdfDesdeArchivo,
  crearPresentacionDemo,
  type PresentacionCargada
} from "../lib/pdfLector";
import type { ProyectoGuardado } from "../lib/proyectosStorage";
import { listarSalas } from "../lib/salasCliente";
import type { ModoJuegoSala, ResumenSalaLista, VisibilidadSala } from "../lib/salasTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { BuscadorPartidasPublicas } from "./BuscadorPartidasPublicas";
import { PanelAvatar } from "./PanelAvatar";
import { PanelBoletas } from "./PanelBoletas";
import { PanelControles } from "./PanelControles";
import { PanelProyectos } from "./PanelProyectos";

export type SeccionMenuJuego =
  | "ninguna"
  | "crear"
  | "unirse"
  | "proyectos"
  | "boletas"
  | "perfil"
  | "controles";

interface Props {
  nombreJugador: string;
  codigoUsuarioSocial?: string | null;
  onCambiarNombre: () => void;
  presentacion: PresentacionCargada | null;
  proyectos: ProyectoGuardado[];
  proyectoActivoId: string | null;
  onGuardarNuevoProyecto: (p: PresentacionCargada, titulo?: string) => Promise<void>;
  onSeleccionarProyecto: (p: ProyectoGuardado) => Promise<void>;
  onRenombrarProyecto: (id: string, nuevoTitulo: string) => Promise<void>;
  onEliminarProyecto: (id: string) => Promise<void>;
  boletas: BoletaGuardada[];
  onVerBoleta: (b: BoletaGuardada) => void;
  onEliminarBoleta: (id: string) => void;
  modelo: ModeloFireworksId;
  onCambiarModelo: (m: ModeloFireworksId) => void;
  apiKeyOpcional: string;
  onCambiarApiKey: (k: string) => void;
  topeUsd: number;
  onCambiarTopeUsd: (v: number) => void;
  monitorAutomatico: boolean;
  onCambiarMonitorAutomatico: (v: boolean) => void;
  controles: ConfigControles;
  onCambiarControles: (c: ConfigControles) => void;
  avatar: ConfigAvatar;
  onCambiarAvatar: (a: ConfigAvatar) => void;
  onCambioSeccionCamara: (enAvatar: boolean) => void;
  onCrearPartida: (
    nombreSala: string,
    modoJuego: ModoJuegoSala,
    visibilidad: VisibilidadSala
  ) => Promise<void>;
  onUnirsePartida: (salaId: string) => Promise<void>;
}

/**
 * Menú Principal de Videojuego 3D:
 * Lista de comandos AAA flotando a la izquierda sobre el escenario 3D vivo,
 * con panel táctico desplegable sin cajas de página web.
 */
export function MenuPartidas({
  nombreJugador,
  codigoUsuarioSocial,
  onCambiarNombre,
  presentacion,
  proyectos,
  proyectoActivoId,
  onGuardarNuevoProyecto,
  onSeleccionarProyecto,
  onRenombrarProyecto,
  onEliminarProyecto,
  boletas,
  onVerBoleta,
  onEliminarBoleta,
  modelo,
  onCambiarModelo,
  apiKeyOpcional,
  onCambiarApiKey,
  topeUsd,
  onCambiarTopeUsd,
  monitorAutomatico,
  onCambiarMonitorAutomatico,
  controles,
  onCambiarControles,
  avatar,
  onCambiarAvatar,
  onCambioSeccionCamara,
  onCrearPartida,
  onUnirsePartida
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [seccion, setSeccion] = useState<SeccionMenuJuego>("ninguna");
  const [pasoCrear, setPasoCrear] = useState<"modos" | "configurar">("modos");
  const [nombreSala, setNombreSala] = useState("Defensa Pensión Señora Miriam");
  const [modoJuego, setModoJuego] = useState<ModoJuegoSala>("practica");
  const [visibilidadSala, setVisibilidadSala] = useState<VisibilidadSala>("publica");
  const [cargandoPdf, setCargandoPdf] = useState(false);
  const [progresoPdf, setProgresoPdf] = useState("");
  const [errorPdf, setErrorPdf] = useState<string | null>(null);

  const [salas, setSalas] = useState<ResumenSalaLista[]>([]);
  const [cargandoSalas, setCargandoSalas] = useState(false);
  const [accionando, setAccionando] = useState(false);
  const [errorSala, setErrorSala] = useState<string | null>(null);
  const [mostrarAvanzadoIa, setMostrarAvanzadoIa] = useState(false);
  const [enPantallaCompleta, setEnPantallaCompleta] = useState(
    Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    onCambioSeccionCamara(seccion === "perfil");
  }, [seccion, onCambioSeccionCamara]);

  useEffect(() => {
    const onFs = () => setEnPantallaCompleta(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const refrescarSalas = useCallback(async () => {
    setCargandoSalas(true);
    try {
      const lista = await listarSalas();
      setSalas(lista);
    } catch {
      // noop
    } finally {
      setCargandoSalas(false);
    }
  }, []);

  useEffect(() => {
    void refrescarSalas();
    const id = window.setInterval(() => void refrescarSalas(), 3000);
    return () => window.clearInterval(id);
  }, [refrescarSalas]);

  async function togglePantallaCompleta() {
    reproducirClickMenu();
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // noop
    }
  }

  async function procesarArchivo(file: File | undefined) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorPdf("Selecciona un archivo .pdf de tu presentación.");
      return;
    }
    setErrorPdf(null);
    setCargandoPdf(true);
    setProgresoPdf("Leyendo PDF...");
    try {
      const cargada = await cargarPdfDesdeArchivo(file, (a, t) =>
        setProgresoPdf(`Lámina ${a} / ${t}...`)
      );
      await onGuardarNuevoProyecto(cargada);
    } catch (err) {
      setErrorPdf(err instanceof Error ? err.message : String(err));
    } finally {
      setCargandoPdf(false);
      setProgresoPdf("");
    }
  }

  async function handleCrear(e: React.FormEvent) {
    e.preventDefault();
    reproducirClickMenu();
    if (!presentacion) {
      setErrorSala("Primero carga tu PDF o usa el modo demo para iniciar la sala.");
      return;
    }
    setErrorSala(null);
    setAccionando(true);
    try {
      await onCrearPartida(
        nombreSala.trim() || "Defensa Pensión Señora Miriam",
        modoJuego,
        visibilidadSala
      );
    } catch (err) {
      setErrorSala(err instanceof Error ? err.message : String(err));
    } finally {
      setAccionando(false);
    }
  }

  async function handleUnirse(salaId: string) {
    reproducirClickMenu();
    setErrorSala(null);
    setAccionando(true);
    try {
      await onUnirsePartida(salaId);
    } catch (err) {
      setErrorSala(err instanceof Error ? err.message : String(err));
    } finally {
      setAccionando(false);
    }
  }

  const seleccionarSeccion = (s: SeccionMenuJuego) => {
    reproducirClickMenu();
    if (s === "crear") setPasoCrear("modos");
    setSeccion((prev) => (prev === s ? "ninguna" : s));
  };

  const elegirModoYConfigurar = (modo: ModoJuegoSala) => {
    reproducirClickMenu();
    setModoJuego(modo);
    setPasoCrear("configurar");
  };

  return (
    <div className="pointer-events-none relative z-10 flex h-full w-full flex-col justify-between">
      {/* Viñeta oscura izquierda sobre el 3D */}
      <div className="game-vignette-left pointer-events-none fixed inset-0 z-0" />

      {/* HUD SUPERIOR */}
      <div className="pointer-events-auto relative z-10 flex items-center justify-between px-7 py-4 md:px-12">
        <div className="flex flex-col items-start">
          <img
            src={logoTheCommittee}
            alt="THE COMMITTEE"
            className="h-20 w-auto select-none object-contain drop-shadow-[0_6px_22px_rgba(245,158,11,0.22)]"
            style={{
              maskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
              WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)"
            }}
          />
          <h1 className="sr-only">THE COMMITTEE</h1>
          <div className="mt-1 flex items-center gap-2 pl-1 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-amber-400/90">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
            MENÚ PRINCIPAL · TIHI84
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="game-cut-sm flex items-center gap-2.5 border border-white/10 bg-black/60 px-3.5 py-1.5 backdrop-blur-sm">
            <span className="font-mono text-[10px] uppercase text-stone-400">CUENTA</span>
            <span className="font-mono text-xs font-bold uppercase text-white">
              {codigoUsuarioSocial || nombreJugador}
            </span>
            <button
              type="button"
              onClick={() => {
                reproducirClickMenu();
                onCambiarNombre();
              }}
              className="font-mono text-[10px] font-bold uppercase text-amber-400 hover:text-amber-300"
            >
              [SALIR]
            </button>
          </div>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={togglePantallaCompleta}
            title="Pantalla Completa"
            className="game-cut-sm border border-white/10 bg-black/60 p-2 text-stone-300 backdrop-blur-sm hover:bg-amber-500/20 hover:text-amber-300"
          >
            {enPantallaCompleta ? (
              <Minimize2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <Maximize2 className="h-4 w-4 text-amber-400" />
            )}
          </button>
        </div>
      </div>

      {/* ZONA CENTRAL: SELECTOR FULL-SCREEN DE 3 MODOS O MENÚ PRINCIPAL + DRAWER */}
      {seccion === "crear" && pasoCrear === "modos" ? (
        <div className="pointer-events-auto relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-2 md:px-10">
          <div className="w-full max-w-6xl space-y-3">
            {/* Cabecera del selector de modos */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-amber-400">
                  SELECCIÓN DE MODO · THE COMMITTEE
                </div>
                <h2 className="font-game text-4xl font-extrabold uppercase leading-none text-white md:text-5xl">
                  ELIGE CÓMO JUGAR
                </h2>
              </div>

              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => seleccionarSeccion("ninguna")}
                className="hud-glass game-cut-sm inline-flex items-center gap-2 px-4 py-2 font-mono text-[11px] font-bold uppercase text-stone-300 transition hover:border-amber-400/60 hover:text-amber-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> VOLVER AL MENÚ
              </button>
            </div>

            {/* 3 TARJETAS VERTICALES ALTAS: ARTE PROTAGONISTA ARRIBA + TEXTO COMPACTO ABAJO */}
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {/* IZQUIERDA: SANDBOX (ACTIVADA) */}
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => elegirModoYConfigurar("sandbox")}
                className="game-cut group relative flex h-[70vh] min-h-[600px] max-h-[760px] flex-col justify-between overflow-hidden border border-pink-500/45 bg-[#09070E] text-left shadow-[0_24px_70px_rgba(0,0,0,0.75)] transition duration-300 hover:-translate-y-2 hover:border-pink-400 hover:shadow-[0_0_60px_rgba(236,72,153,0.4)]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaSandbox}
                  alt="Modo Sandbox"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#08050E] via-[#08050E]/92 via-55% to-transparent" />

                {/* Pill discreta arriba a la izquierda */}
                <div className="relative z-10 p-4">
                  <span className="game-cut-sm border border-pink-400/50 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-pink-300 backdrop-blur-sm">
                    ● DISPONIBLE
                  </span>
                </div>

                {/* Contenido compacto bien abajo para dejar lucir toda la ilustración */}
                <div className="relative z-10 mt-auto space-y-2.5 px-5 pb-5 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-pink-400">
                      MODO LIBRE Y CAOS · [B] OBJETOS · [G] EMOTES · ???
                    </div>
                    <h3 className="font-game mt-0.5 text-4xl font-extrabold uppercase leading-none text-white drop-shadow">
                      SANDBOX
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-stone-200/95">
                      Lanza objetos con física 3D, usa emotes con amigos y descubre el secreto de
                      la sala.
                    </p>
                  </div>

                  <div className="game-cut-sm flex w-full items-center justify-center gap-2 bg-pink-500 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_24px_rgba(236,72,153,0.35)] transition group-hover:bg-pink-400">
                    <Play className="h-4 w-4 fill-current" /> JUGAR SANDBOX
                  </div>
                </div>
              </button>

              {/* CENTRO: DEFENSA DE TÍTULO (DESTACADA Y ACTIVADA) */}
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => elegirModoYConfigurar("practica")}
                className="game-cut group relative flex h-[70vh] min-h-[600px] max-h-[760px] flex-col justify-between overflow-hidden border-2 border-amber-400 bg-[#09080D] text-left shadow-[0_0_80px_rgba(245,158,11,0.3)] transition duration-300 md:-translate-y-1.5 md:scale-[1.02] hover:-translate-y-3 hover:shadow-[0_0_100px_rgba(245,158,11,0.45)]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaPrincipal}
                  alt="Modo Principal Defensa de Título"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#09070B] via-[#09070B]/92 via-55% to-transparent" />

                <div className="relative z-10 p-4">
                  <span className="game-cut-sm bg-amber-500 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-stone-950 shadow">
                    ★ MODO PRINCIPAL
                  </span>
                </div>

                <div className="relative z-10 mt-auto space-y-2.5 px-5 pb-5 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-amber-400">
                      SIMULACIÓN FORMAL · 3 JUECES IA · BOLETA S–D
                    </div>
                    <h3 className="font-game mt-0.5 text-4xl font-extrabold uppercase leading-none text-white drop-shadow">
                      DEFENSA DE TÍTULO
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-stone-100/95">
                      Ensayo realista frente a la comisión evaluadora IA con láser, preguntas y
                      boleta final.
                    </p>
                  </div>

                  <div className="game-cut-sm flex w-full items-center justify-center gap-2 bg-amber-500 py-3 font-game text-2xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_30px_rgba(245,158,11,0.4)] transition group-hover:bg-amber-400">
                    <Play className="h-5 w-5 fill-current" /> JUGAR DEFENSA
                  </div>
                </div>
              </button>

              {/* DERECHA: DEFENSA PVP (DESHABILITADA · PRÓXIMAMENTE) */}
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="game-cut relative flex h-[70vh] min-h-[600px] max-h-[760px] cursor-not-allowed flex-col justify-between overflow-hidden border border-red-500/30 bg-[#08070B] text-left opacity-85 grayscale-[22%]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaPvp}
                  alt="Defensa PvP Próximamente"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#08060A] via-[#08060A]/92 via-55% to-transparent" />

                <div className="relative z-10 p-4">
                  <span className="game-cut-sm inline-flex items-center gap-1.5 border border-red-500/50 bg-red-950/85 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-red-200 backdrop-blur-sm">
                    <Lock className="h-3 w-3" /> PRÓXIMAMENTE
                  </span>
                </div>

                <div className="relative z-10 mt-auto space-y-2.5 px-5 pb-5 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-red-400">
                      HASTA 8 JUG. · EXPOSITORES VS COMISIÓN
                    </div>
                    <h3 className="font-game mt-0.5 text-4xl font-extrabold uppercase leading-none text-stone-200 drop-shadow">
                      DEFENSA PVP
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-stone-300">
                      Sorteo aleatorio de roles, Notebook IA para jueces e interrogación individual.
                    </p>
                  </div>

                  <div className="game-cut-sm flex w-full items-center justify-center gap-2 border border-white/15 bg-black/70 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider text-stone-300 backdrop-blur-sm">
                    <Lock className="h-4 w-4" /> PRÓXIMAMENTE
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      ) : seccion === "crear" && pasoCrear === "configurar" ? (
        /* ==================== PANTALLA DE BRIEFING / CONFIGURAR SALA (2 COLUMNAS) ==================== */
        <div className="pointer-events-auto relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto px-6 py-4 md:px-12">
          <form onSubmit={handleCrear} className="w-full max-w-5xl space-y-5">
            {/* Cabecera del Briefing */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className={`game-cut-sm flex h-14 w-14 items-center justify-center border-2 ${
                    modoJuego === "sandbox"
                      ? "border-pink-400 bg-pink-500/20 text-pink-300 shadow-[0_0_30px_rgba(236,72,153,0.3)]"
                      : "border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.3)]"
                  }`}
                >
                  {modoJuego === "sandbox" ? (
                    <Sparkles className="h-7 w-7" />
                  ) : (
                    <GraduationCap className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <div
                    className={`font-mono text-[10px] font-bold uppercase tracking-[0.24em] ${
                      modoJuego === "sandbox" ? "text-pink-400" : "text-amber-400"
                    }`}
                  >
                    BRIEFING DE PARTIDA · CONFIGURAR SALA
                  </div>
                  <h2 className="font-game text-4xl font-extrabold uppercase leading-none text-white md:text-5xl">
                    {modoJuego === "sandbox" ? "MODO SANDBOX" : "DEFENSA DE TÍTULO"}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    setPasoCrear("modos");
                  }}
                  className="hud-glass game-cut-sm inline-flex items-center gap-2 px-4 py-2 font-mono text-[11px] font-bold uppercase text-stone-300 transition hover:border-amber-400/60 hover:text-amber-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> CAMBIAR MODO
                </button>
                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => seleccionarSeccion("ninguna")}
                  className="hud-glass game-cut-sm p-2 text-stone-400 hover:border-white/30 hover:text-white"
                  title="Cerrar"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {errorSala && (
              <div className="border-l-4 border-red-500 bg-red-950/80 px-4 py-2.5 text-xs font-medium text-red-200 backdrop-blur-md">
                {errorSala}
              </div>
            )}

            {/* GRILLA 2 COLUMNAS: PREVIEW VISUAL IZQUIERDA + CONTROLES DERECHA */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* COLUMNA IZQUIERDA: PREVIEW GRANDE DE PORTADA + FICHA DEL MODO */}
              <div className="game-cut flex flex-col justify-between gap-4 border border-white/10 bg-[#0A0910]/92 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-md lg:col-span-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                      VISTA PREVIA · DIAPOSITIVA 01
                    </span>
                    {presentacion && (
                      <span className="bg-emerald-500/20 px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase text-emerald-300">
                        ● {presentacion.laminas.length} LÁMINAS
                      </span>
                    )}
                  </div>

                  {/* Preview 16:9 grande */}
                  <div className="relative aspect-video w-full overflow-hidden border border-white/15 bg-black/80">
                    {presentacion?.laminas[0]?.imagenDataUrl ? (
                      <img
                        src={presentacion.laminas[0].imagenDataUrl}
                        alt={presentacion.nombreArchivo}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                        <FileUp className="h-8 w-8 text-stone-500" />
                        <span className="font-mono text-[10px] uppercase text-stone-400">
                          Sin presentación seleccionada
                        </span>
                      </div>
                    )}
                    {presentacion && (
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 py-2">
                        <div className="truncate font-mono text-[10px] font-bold text-white">
                          {presentacion.nombreArchivo}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Ficha rápida de reglas del modo */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {modoJuego === "sandbox" ? (
                      <>
                        <div className="border border-pink-500/25 bg-pink-500/10 p-2 text-center">
                          <div className="font-game text-lg font-extrabold leading-none text-pink-200">
                            RUEDA [B]
                          </div>
                          <div className="mt-0.5 font-mono text-[8px] uppercase text-pink-300/80">
                            Físicas 3D
                          </div>
                        </div>
                        <div className="border border-pink-500/25 bg-pink-500/10 p-2 text-center">
                          <div className="font-game text-lg font-extrabold leading-none text-pink-200">
                            EMOTES [G]
                          </div>
                          <div className="mt-0.5 font-mono text-[8px] uppercase text-pink-300/80">
                            1ª y 3ª Pers.
                          </div>
                        </div>
                        <div className="border border-pink-500/25 bg-pink-500/10 p-2 text-center">
                          <div className="font-game text-lg font-extrabold leading-none text-pink-200">
                            ???
                          </div>
                          <div className="mt-0.5 font-mono text-[8px] uppercase text-pink-300/80">
                            Secreto Sala
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="border border-amber-500/25 bg-amber-500/10 p-2 text-center">
                          <div className="font-game text-lg font-extrabold leading-none text-amber-200">
                            05:00
                          </div>
                          <div className="mt-0.5 font-mono text-[8px] uppercase text-amber-300/80">
                            Cronómetro
                          </div>
                        </div>
                        <div className="border border-amber-500/25 bg-amber-500/10 p-2 text-center">
                          <div className="font-game text-lg font-extrabold leading-none text-amber-200">
                            3 JUECES
                          </div>
                          <div className="mt-0.5 font-mono text-[8px] uppercase text-amber-300/80">
                            IA Progresiva
                          </div>
                        </div>
                        <div className="border border-amber-500/25 bg-amber-500/10 p-2 text-center">
                          <div className="font-game text-lg font-extrabold leading-none text-amber-200">
                            INFORME
                          </div>
                          <div className="mt-0.5 font-mono text-[8px] uppercase text-amber-300/80">
                            Exacto 300s
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Botón discreto para subir un PDF nuevo */}
                <div>
                  <input
                    ref={inputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => void procesarArchivo(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    disabled={cargandoPdf}
                    onMouseEnter={reproducirHoverMenu}
                    onClick={() => {
                      reproducirClickMenu();
                      inputRef.current?.click();
                    }}
                    className="hud-glass game-cut-sm flex w-full items-center justify-center gap-2 py-2.5 font-mono text-[11px] font-bold uppercase text-stone-200 transition hover:border-amber-400 hover:text-amber-300 disabled:opacity-50"
                  >
                    {cargandoPdf ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                        {progresoPdf}
                      </>
                    ) : (
                      <>
                        <FileUp className="h-4 w-4 text-amber-400" />
                        + SUBIR NUEVO PDF A MI BIBLIOTECA
                      </>
                    )}
                  </button>
                  {errorPdf && <p className="mt-1.5 text-xs text-red-400">{errorPdf}</p>}
                </div>
              </div>

              {/* COLUMNA DERECHA: NOMBRE + BIBLIOTECA RÁPIDA + IA + BOTÓN CTA */}
              <div className="game-cut flex flex-col justify-between gap-4 border border-white/10 bg-[#0A0910]/92 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-md lg:col-span-7">
                <div className="space-y-4">
                  {/* Nombre de la sala */}
                  <div>
                    <label className="mb-1.5 flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                      <span>NOMBRE DE LA SALA</span>
                      <span className="inline-flex items-center gap-1 text-stone-500">
                        <Clock className="h-3 w-3" /> MULTIJUGADOR HASTA 8
                      </span>
                    </label>
                    <input
                      type="text"
                      required
                      value={nombreSala}
                      onChange={(e) => setNombreSala(e.target.value)}
                      placeholder="Ej: Defensa Pensión Señora Miriam"
                      className="w-full border border-white/15 border-b-2 border-b-amber-500/70 bg-black/65 px-4 py-3 font-game text-2xl font-bold uppercase tracking-wide text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  {/* Privacidad de la sala: Pública vs Privada (Solo invitación) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                      <span>PRIVACIDAD DE LA SALA</span>
                      <span className="text-stone-500">
                        {visibilidadSala === "publica" ? "VISIBLE PARA TODOS" : "SOLO POR INVITACIÓN"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onMouseEnter={reproducirHoverMenu}
                        onClick={() => {
                          reproducirClickMenu();
                          setVisibilidadSala("publica");
                        }}
                        className={`game-cut-sm flex items-start gap-3 border p-3 text-left transition ${
                          visibilidadSala === "publica"
                            ? "border-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                            : "border-white/10 bg-black/55 hover:border-white/30"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border ${
                            visibilidadSala === "publica"
                              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-300"
                              : "border-white/10 bg-white/5 text-stone-400"
                          }`}
                        >
                          <Globe className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-game text-xl font-extrabold uppercase leading-none text-white">
                            PÚBLICA
                          </div>
                          <p className="mt-1 font-mono text-[9px] leading-snug text-stone-400">
                            Aparece en el Buscador de Partidas y cualquiera puede unirse.
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onMouseEnter={reproducirHoverMenu}
                        onClick={() => {
                          reproducirClickMenu();
                          setVisibilidadSala("privada");
                        }}
                        className={`game-cut-sm flex items-start gap-3 border p-3 text-left transition ${
                          visibilidadSala === "privada"
                            ? "border-amber-400 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                            : "border-white/10 bg-black/55 hover:border-white/30"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center border ${
                            visibilidadSala === "privada"
                              ? "border-amber-400/60 bg-amber-500/20 text-amber-300"
                              : "border-white/10 bg-white/5 text-stone-400"
                          }`}
                        >
                          <Lock className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-game text-xl font-extrabold uppercase leading-none text-white">
                            PRIVADA
                          </div>
                          <p className="mt-1 font-mono text-[9px] leading-snug text-stone-400">
                            Oculta del buscador. Solo pueden entrar amigos invitados.
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Biblioteca rápida en 1 clic */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                        MIS PRESENTACIONES GUARDADAS
                      </span>
                      <button
                        type="button"
                        onClick={() => seleccionarSeccion("proyectos")}
                        className="font-mono text-[10px] font-bold uppercase text-amber-400 hover:text-amber-300"
                      >
                        GESTIONAR ({proyectos.length}) →
                      </button>
                    </div>

                    {proyectos.length > 0 ? (
                      <div className="grid max-h-40 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                        {proyectos.map((p) => {
                          const seleccionado = p.id === proyectoActivoId;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onMouseEnter={reproducirHoverMenu}
                              onClick={() => {
                                reproducirClickMenu();
                                void onSeleccionarProyecto(p);
                              }}
                              className={`game-cut-sm flex items-center gap-2.5 border p-2 text-left transition ${
                                seleccionado
                                  ? "border-amber-400 bg-amber-500/15 shadow-[0_0_18px_rgba(245,158,11,0.18)]"
                                  : "border-white/10 bg-black/55 hover:border-white/30"
                              }`}
                            >
                              {p.miniaturaDataUrl ? (
                                <img
                                  src={p.miniaturaDataUrl}
                                  alt={p.titulo}
                                  className="h-10 w-16 shrink-0 border border-white/10 object-cover"
                                />
                              ) : (
                                <div className="flex h-10 w-16 shrink-0 items-center justify-center bg-stone-900 font-mono text-[9px] text-stone-500">
                                  PDF
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1 truncate text-xs font-bold text-white">
                                  {seleccionado && (
                                    <Star className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" />
                                  )}
                                  <span className="truncate">{p.titulo}</span>
                                </div>
                                <div className="font-mono text-[9px] text-stone-400">
                                  {p.totalLaminas} láminas · Guardado
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-3 border border-dashed border-stone-700 bg-black/40 px-4 py-3">
                        <span className="font-mono text-[10px] text-stone-400">
                          Aún no tienes presentaciones guardadas en tu biblioteca.
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void onGuardarNuevoProyecto(
                              crearPresentacionDemo(),
                              "Demo Pensión Señora Miriam"
                            )
                          }
                          className="shrink-0 bg-white/10 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-amber-300 hover:bg-amber-500 hover:text-stone-950"
                        >
                          + USAR DEMO
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Motor IA (acordeón limpio con resumen del modelo activo) */}
                  <div className="border border-white/10 bg-black/45">
                    <button
                      type="button"
                      onClick={() => setMostrarAvanzadoIa((v) => !v)}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-white/5"
                    >
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wider text-stone-300">
                        <Cpu className="h-3.5 w-3.5 text-amber-400" />
                        MOTOR IA · {MODELOS_FIREWORKS[modelo]?.nombre.split("(")[0].trim()}
                      </span>
                      <span className="font-mono text-[10px] text-emerald-300">
                        TOPE ${topeUsd.toFixed(2)} {mostrarAvanzadoIa ? "▾" : "▸"}
                      </span>
                    </button>

                    {mostrarAvanzadoIa && (
                      <div className="space-y-2.5 border-t border-white/10 p-3.5">
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            value={modelo}
                            onChange={(e) => onCambiarModelo(e.target.value as ModeloFireworksId)}
                            className="col-span-2 border border-stone-700 bg-black px-2.5 py-1.5 text-xs text-white"
                          >
                            {Object.values(MODELOS_FIREWORKS).map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.nombre}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min={0.01}
                            max={3}
                            step={0.01}
                            value={topeUsd}
                            onChange={(e) =>
                              onCambiarTopeUsd(Math.max(0.01, Number(e.target.value) || 0.15))
                            }
                            title="Tope USD"
                            className="num-tabular border border-stone-700 bg-black px-2.5 py-1.5 font-mono text-xs font-bold text-emerald-300"
                          />
                        </div>
                        <input
                          type="password"
                          value={apiKeyOpcional}
                          onChange={(e) => onCambiarApiKey(e.target.value)}
                          placeholder="API Key opcional (usa .env por defecto)"
                          className="w-full border border-stone-700 bg-black px-2.5 py-1.5 font-mono text-[11px] text-white"
                        />
                        <label className="flex cursor-pointer items-center gap-2 text-[11px] text-stone-300">
                          <input
                            type="checkbox"
                            checked={monitorAutomatico}
                            onChange={(e) => onCambiarMonitorAutomatico(e.target.checked)}
                            className="accent-amber-500"
                          />
                          Monitor automático de la comisión al cambiar lámina
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* BOTÓN CTA PRINCIPAL */}
                <button
                  type="submit"
                  disabled={accionando || !presentacion}
                  onMouseEnter={reproducirHoverMenu}
                  className={`game-cut flex w-full items-center justify-center gap-2.5 py-3.5 font-game text-2xl font-extrabold uppercase tracking-wider text-stone-950 transition disabled:opacity-35 ${
                    modoJuego === "sandbox"
                      ? "bg-pink-500 shadow-[0_0_35px_rgba(236,72,153,0.38)] hover:bg-pink-400"
                      : "bg-amber-500 shadow-[0_0_35px_rgba(245,158,11,0.4)] hover:bg-amber-400"
                  }`}
                >
                  {accionando ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Play className="h-5 w-5 fill-current" />
                  )}
                  CREAR SALA Y ENTRAR AL LOBBY
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : seccion === "unirse" ? (
        <BuscadorPartidasPublicas
          salas={salas}
          cargando={cargandoSalas}
          accionando={accionando}
          error={errorSala}
          onRefrescar={refrescarSalas}
          onUnirse={handleUnirse}
          onCrearSalaPublica={() => {
            setVisibilidadSala("publica");
            setPasoCrear("modos");
            setSeccion("crear");
          }}
          onVolver={() => seleccionarSeccion("ninguna")}
        />
      ) : (
      <div className="relative z-10 flex flex-1 items-center gap-8 overflow-hidden px-7 md:px-12">
        {/* Lista vertical estilo videojuego AAA */}
        <nav className="pointer-events-auto flex w-72 shrink-0 flex-col gap-2.5">
          {(
            [
              { id: "crear", num: "01", label: "PLAY", icono: Play },
              {
                id: "unirse",
                num: "02",
                label: `BUSCAR PARTIDAS${salas.length > 0 ? ` (${salas.length})` : ""}`,
                icono: Globe
              },
              {
                id: "proyectos",
                num: "03",
                label: `MIS PRESENTACIONES${proyectos.length > 0 ? ` (${proyectos.length})` : ""}`,
                icono: FolderOpen
              },
              {
                id: "boletas",
                num: "04",
                label: `MIS BOLETAS${boletas.length > 0 ? ` (${boletas.length})` : ""}`,
                icono: Award
              },
              { id: "perfil", num: "05", label: "PERSONALIZAR AVATAR", icono: Smile },
              { id: "controles", num: "06", label: "CONTROLES", icono: SlidersHorizontal }
            ] as const
          ).map((item) => {
            const activo = seccion === item.id;
            const Icono = item.icono;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => seleccionarSeccion(item.id)}
                className={`game-cut group flex items-center justify-between border-l-4 px-5 py-3.5 text-left transition-all duration-150 ${
                  activo
                    ? "translate-x-2 border-amber-400 bg-amber-500 text-stone-950 shadow-[0_0_30px_rgba(245,158,11,0.35)]"
                    : "border-white/15 bg-black/55 text-stone-100 backdrop-blur-sm hover:translate-x-1.5 hover:border-red-500 hover:bg-black/80 hover:text-amber-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      activo ? "text-stone-900" : "text-stone-500 group-hover:text-red-400"
                    }`}
                  >
                    {item.num}
                  </span>
                  <span className="font-game text-2xl font-extrabold uppercase tracking-wider">
                    {item.label}
                  </span>
                </div>
                <Icono className="h-4 w-4 shrink-0 opacity-80" />
              </button>
            );
          })}
        </nav>

        {/* DRAWER TÁCTICO ANGULADO (solo aparece al elegir una opción) */}
        {seccion !== "ninguna" && (
          <div className="pointer-events-auto game-cut relative max-h-[78vh] w-full max-w-xl overflow-y-auto border border-white/10 bg-[#0A0910]/88 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.75)] backdrop-blur-md">
            <button
              type="button"
              onClick={() => seleccionarSeccion("ninguna")}
              className="absolute right-4 top-4 p-1.5 text-stone-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {errorSala && (
              <div className="mb-4 border-l-4 border-red-500 bg-red-950/70 px-3.5 py-2 text-xs font-medium text-red-200">
                {errorSala}
              </div>
            )}

            {seccion === "proyectos" && (
              <PanelProyectos
                proyectos={proyectos}
                proyectoActivoId={proyectoActivoId}
                onGuardarNuevoProyecto={onGuardarNuevoProyecto}
                onSeleccionarProyecto={onSeleccionarProyecto}
                onRenombrarProyecto={onRenombrarProyecto}
                onEliminarProyecto={onEliminarProyecto}
              />
            )}

            {seccion === "boletas" && (
              <PanelBoletas
                boletas={boletas}
                onVerBoleta={onVerBoleta}
                onEliminarBoleta={onEliminarBoleta}
              />
            )}

            {seccion === "perfil" && (
              <div className="space-y-3">
                <div className="border-b border-white/10 pb-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
                    ZOOM 3D EN VIVO · ARRASTRA TU PERSONAJE A LA DERECHA
                  </div>
                  <h2 className="font-game text-3xl font-extrabold uppercase text-white">
                    PERSONALIZAR AVATAR
                  </h2>
                </div>
                <PanelAvatar
                  avatar={avatar}
                  onCambiarAvatar={onCambiarAvatar}
                  ocultarPreview3D
                />
              </div>
            )}

            {seccion === "controles" && (
              <div className="space-y-3">
                <div className="border-b border-white/10 pb-2.5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
                    TECLADO Y MOUSE
                  </div>
                  <h2 className="font-game text-3xl font-extrabold uppercase text-white">
                    CONTROLES
                  </h2>
                </div>
                <PanelControles
                  controles={controles}
                  onCambiarControles={onCambiarControles}
                  compacto
                />
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* PIE HUD INFERIOR */}
      <div className="pointer-events-none relative z-10 flex items-end justify-between gap-4 px-7 pb-4 md:px-12">
        {/* Crédito del creador */}
        <div className="hud-glass game-cut-sm pointer-events-auto flex items-center gap-3 border border-white/10 border-l-2 border-l-amber-400 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
          <img
            src={imgCreadorSebastian}
            alt="Sebastián Vásquez"
            className="h-11 w-11 shrink-0 rounded-sm border border-amber-400/60 bg-black object-cover object-top shadow-[0_0_12px_rgba(245,158,11,0.25)]"
          />
          <div className="leading-tight">
            <div className="font-mono text-[8px] font-bold uppercase tracking-[0.22em] text-amber-400">
              CREADO POR
            </div>
            <div className="font-game text-lg font-extrabold uppercase tracking-wide text-white">
              Sebastián Vásquez
            </div>
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-stone-300">
              Ingeniero Informático
            </div>
          </div>
        </div>

        <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500 sm:inline">
          ARRASTRA EN EL ESCENARIO 3D PARA GIRAR TU AVATAR
        </span>
      </div>
    </div>
  );
}
