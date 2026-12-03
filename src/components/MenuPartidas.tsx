import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  Camera,
  Clock,
  Cpu,
  FileUp,
  FolderOpen,
  Globe,
  GraduationCap,
  Hand,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  Target,
  X
} from "lucide-react";
import imgCreadorSebastian from "../img/creador-sebastian.jpg";
import logoTheCommittee from "../img/logo-the-committee.png";
import imgTarjetaPvp from "../img/tarjetasmodos/Defensa PVP_ Expositores contra Comisión.png";
import imgTarjetaPrincipal from "../img/tarjetasmodos/modoprincipal.png";
import imgTarjetaPitch from "../img/tarjetasmodos/pitch.png";
import imgTarjetaSandbox from "../img/tarjetasmodos/sandbox.png";
import {
  AVATAR_DEFECTO,
  generarAvatarAleatorio,
  type ConfigAvatar
} from "../lib/avatarConfig";
import type { EnfoqueCamaraAvatar } from "../scene/EscenaMenu3D";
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
import {
  calcularNivelDesdeXp,
  contarMisionesReclamables,
  type EstadoMisionesJugador
} from "../lib/misionesSistema";
import { listarSalas } from "../lib/salasCliente";
import {
  CONFIG_PERSONALIZADA_DEFECTO,
  CONFIG_PITCH_DEFECTO,
  type ConfigPersonalizadaSala,
  type ConfigPitchSala,
  type DensidadPublicoPitch,
  type ModoJuegoSala,
  type ModoRolesPersonalizada,
  type ResumenSalaLista,
  type SubmodoPitch,
  type VisibilidadSala
} from "../lib/salasTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { BuscadorPartidasPublicas } from "./BuscadorPartidasPublicas";
import { CarruselNoticias } from "./CarruselNoticias";
import { PanelAvatar } from "./PanelAvatar";
import { PanelBoletas } from "./PanelBoletas";
import { PanelControles } from "./PanelControles";
import { PanelMisiones } from "./PanelMisiones";
import { PanelProyectos } from "./PanelProyectos";

export type SeccionMenuJuego =
  | "ninguna"
  | "crear"
  | "unirse"
  | "misiones"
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
  estadoMisiones: EstadoMisionesJugador;
  onReclamarMision: (misionId: string) => void;
  onReclamarTodasMisiones: () => void;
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
  enfoqueAvatar?: EnfoqueCamaraAvatar;
  onCambiarEnfoqueAvatar?: (e: EnfoqueCamaraAvatar) => void;
  onProbarSaludoAvatar?: () => void;
  onCrearPartida: (
    nombreSala: string,
    modoJuego: ModoJuegoSala,
    visibilidad: VisibilidadSala,
    configPersonalizada?: ConfigPersonalizadaSala,
    configPitch?: ConfigPitchSala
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
  estadoMisiones,
  onReclamarMision,
  onReclamarTodasMisiones,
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
  enfoqueAvatar = "cuerpo",
  onCambiarEnfoqueAvatar,
  onProbarSaludoAvatar,
  onCrearPartida,
  onUnirsePartida
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [seccion, setSeccion] = useState<SeccionMenuJuego>("ninguna");
  const [pasoCrear, setPasoCrear] = useState<"modos" | "configurar">("modos");
  const [nombreSala, setNombreSala] = useState("Defensa Pensión Señora Miriam");
  const [modoJuego, setModoJuego] = useState<ModoJuegoSala>("practica");
  const [visibilidadSala, setVisibilidadSala] = useState<VisibilidadSala>("publica");
  const [configPersonalizada, setConfigPersonalizada] = useState<ConfigPersonalizadaSala>({
    ...CONFIG_PERSONALIZADA_DEFECTO
  });
  const [configPitch, setConfigPitch] = useState<ConfigPitchSala>({
    ...CONFIG_PITCH_DEFECTO
  });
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
        visibilidadSala,
        modoJuego === "personalizada" ? configPersonalizada : undefined,
        modoJuego === "pitch" ? configPitch : undefined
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
          {(() => {
            const niv = calcularNivelDesdeXp(estadoMisiones.xpTotal);
            return (
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => seleccionarSeccion("misiones")}
                title={`${niv.titulo} · ${niv.xpEnNivel}/${niv.xpSiguienteNivel} XP`}
                className="game-cut-sm hidden items-center gap-2 border border-amber-400/40 bg-black/65 px-3 py-1.5 backdrop-blur-sm transition hover:border-amber-400 sm:flex"
              >
                <span className="font-mono text-[10px] font-extrabold uppercase text-amber-400">
                  NV.{niv.nivel}
                </span>
                <span className="font-mono text-[10px] font-bold uppercase text-stone-200">
                  {niv.titulo}
                </span>
              </button>
            );
          })()}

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

      {/* ZONA CENTRAL: SELECTOR FULL-SCREEN DE 4 MODOS O MENÚ PRINCIPAL + DRAWER */}
      {seccion === "crear" && pasoCrear === "modos" ? (
        <div className="pointer-events-auto relative z-10 flex flex-1 flex-col items-center overflow-y-auto px-5 py-2 md:px-8">
          <div className="my-auto w-full max-w-7xl space-y-2.5">
            {/* Cabecera del selector de modos */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.26em] text-amber-400">
                  SELECCIÓN DE MODO · THE COMMITTEE
                </div>
                <h2 className="font-game text-3xl font-extrabold uppercase leading-none text-white md:text-4xl">
                  ELIGE CÓMO JUGAR
                </h2>
              </div>

              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => seleccionarSeccion("ninguna")}
                className="hud-glass game-cut-sm inline-flex items-center gap-2 px-4 py-1.5 font-mono text-[11px] font-bold uppercase text-stone-300 transition hover:border-amber-400/60 hover:text-amber-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> VOLVER AL MENÚ
              </button>
            </div>

            {/* 4 TARJETAS VERTICALES ALTAS: ARTE PROTAGONISTA ARRIBA + TEXTO COMPACTO ABAJO */}
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* 1: SANDBOX (ACTIVADA) */}
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => elegirModoYConfigurar("sandbox")}
                className="game-cut group relative flex h-[52vh] min-h-[400px] max-h-[540px] flex-col justify-between overflow-hidden border border-pink-500/45 bg-[#09070E] text-left shadow-[0_24px_70px_rgba(0,0,0,0.75)] transition duration-300 hover:-translate-y-1.5 hover:border-pink-400 hover:shadow-[0_0_60px_rgba(236,72,153,0.4)]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaSandbox}
                  alt="Modo Sandbox"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#08050E] via-[#08050E]/92 via-55% to-transparent" />

                {/* Pill discreta arriba a la izquierda */}
                <div className="relative z-10 p-3.5">
                  <span className="game-cut-sm border border-pink-400/50 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-pink-300 backdrop-blur-sm">
                    ● DISPONIBLE
                  </span>
                </div>

                {/* Contenido compacto bien abajo para dejar lucir toda la ilustración */}
                <div className="relative z-10 mt-auto space-y-2.5 px-4 pb-4 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-pink-400">
                      MODO LIBRE · [B] OBJETOS · [G] EMOTES
                    </div>
                    <h3 className="font-game mt-0.5 text-3xl font-extrabold uppercase leading-none text-white drop-shadow xl:text-4xl">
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

              {/* 2: DEFENSA DE TÍTULO (DESTACADA Y ACTIVADA) */}
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => elegirModoYConfigurar("practica")}
                className="game-cut group relative flex h-[52vh] min-h-[400px] max-h-[540px] flex-col justify-between overflow-hidden border-2 border-amber-400 bg-[#09080D] text-left shadow-[0_0_80px_rgba(245,158,11,0.3)] transition duration-300 lg:-translate-y-1 lg:scale-[1.015] hover:-translate-y-2 hover:shadow-[0_0_100px_rgba(245,158,11,0.45)]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaPrincipal}
                  alt="Modo Principal Defensa de Título"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#09070B] via-[#09070B]/92 via-55% to-transparent" />

                <div className="relative z-10 p-3.5">
                  <span className="game-cut-sm bg-amber-500 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-stone-950 shadow">
                    ★ MODO PRINCIPAL
                  </span>
                </div>

                <div className="relative z-10 mt-auto space-y-2.5 px-4 pb-4 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-amber-400">
                      FORMAL · 3 JUECES IA · BOLETA S–D
                    </div>
                    <h3 className="font-game mt-0.5 text-3xl font-extrabold uppercase leading-none text-white drop-shadow xl:text-4xl">
                      DEFENSA DE TÍTULO
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-stone-100/95">
                      Ensayo realista frente a la comisión evaluadora IA con láser, preguntas y
                      boleta final.
                    </p>
                  </div>

                  <div className="game-cut-sm flex w-full items-center justify-center gap-2 bg-amber-500 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_30px_rgba(245,158,11,0.4)] transition group-hover:bg-amber-400">
                    <Play className="h-4 w-4 fill-current" /> JUGAR DEFENSA
                  </div>
                </div>
              </button>

              {/* 3: MODO PITCH (DESHABILITADA · PRÓXIMAMENTE) */}
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="game-cut relative flex h-[52vh] min-h-[400px] max-h-[540px] cursor-not-allowed flex-col justify-between overflow-hidden border border-yellow-500/35 bg-[#09080C] text-left opacity-85 grayscale-[22%]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaPitch}
                  alt="Modo Pitch Próximamente"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-[#08070B] via-[#08070B]/94 via-58% to-transparent" />

                <div className="relative z-10 p-3.5">
                  <span className="game-cut-sm inline-flex items-center gap-1.5 border border-yellow-400/50 bg-black/85 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-yellow-300 backdrop-blur-sm">
                    <Lock className="h-3 w-3" /> PRONTO
                  </span>
                </div>

                <div className="relative z-10 mt-auto space-y-2.5 px-4 pb-4 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-yellow-400">
                      5 MIN · GRAN AUDITORIO · 5 ESPECIALISTAS IA
                    </div>
                    <h3 className="font-game mt-0.5 text-3xl font-extrabold uppercase leading-none text-stone-200 drop-shadow xl:text-4xl">
                      MODO PITCH
                    </h3>
                    <p className="mt-1 text-[11px] leading-snug text-stone-300">
                      Presenta, convence e impacta ante público reactivo, eventos en vivo y Pitch
                      Report.
                    </p>
                  </div>

                  <div className="game-cut-sm flex w-full items-center justify-center gap-2 border border-white/15 bg-black/70 py-2.5 font-game text-xl font-extrabold uppercase tracking-wider text-stone-300 backdrop-blur-sm">
                    <Lock className="h-4 w-4" /> PRONTO
                  </div>
                </div>
              </button>

              {/* 4: DEFENSA PVP (DESHABILITADA · PRÓXIMAMENTE) */}
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="game-cut relative flex h-[52vh] min-h-[400px] max-h-[540px] cursor-not-allowed flex-col justify-between overflow-hidden border border-red-500/30 bg-[#08070B] text-left opacity-85 grayscale-[22%]"
              >
                {/* Textura de fondo completa */}
                <img
                  src={imgTarjetaPvp}
                  alt="Defensa PvP Próximamente"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                />
                {/* Scrim corto solo en el tercio inferior */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-[#08060A] via-[#08060A]/92 via-55% to-transparent" />

                <div className="relative z-10 p-3.5">
                  <span className="game-cut-sm inline-flex items-center gap-1.5 border border-red-500/50 bg-red-950/85 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-widest text-red-200 backdrop-blur-sm">
                    <Lock className="h-3 w-3" /> PRÓXIMAMENTE
                  </span>
                </div>

                <div className="relative z-10 mt-auto space-y-2.5 px-4 pb-4 pt-8">
                  <div>
                    <div className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-red-400">
                      HASTA 8 JUG. · EXPOSITORES VS COMISIÓN
                    </div>
                    <h3 className="font-game mt-0.5 text-3xl font-extrabold uppercase leading-none text-stone-200 drop-shadow xl:text-4xl">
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

            {/* BARRA INFERIOR: PARTIDA PERSONALIZADA (PRÓXIMAMENTE) */}
            <button
              type="button"
              disabled
              aria-disabled="true"
              className="game-cut flex w-full cursor-not-allowed items-center justify-between gap-3 border border-white/15 bg-gradient-to-r from-[#09121B]/80 via-[#0B0E17]/85 to-[#100D14]/85 px-5 py-2.5 text-left opacity-70 grayscale-[35%] shadow-[0_14px_45px_rgba(0,0,0,0.55)] backdrop-blur-md"
            >
              <div className="flex items-center gap-3.5">
                <div className="game-cut-sm flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 bg-white/5 text-stone-400">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-game text-2xl font-extrabold uppercase leading-none tracking-wider text-stone-300">
                      PARTIDA PERSONALIZADA
                    </span>
                    <span className="inline-flex items-center gap-1 border border-red-500/45 bg-red-950/80 px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase text-red-200">
                      <Lock className="h-2.5 w-2.5" /> PRÓXIMAMENTE
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-stone-400">
                    Combina Defensa de Título con Sandbox, Easter Egg, cupo y roles manuales de
                    Expositor o Jurado.
                  </p>
                </div>
              </div>

              <div className="game-cut-sm inline-flex shrink-0 items-center gap-1.5 border border-white/15 bg-black/60 px-4 py-2 font-game text-base font-extrabold uppercase tracking-wider text-stone-400">
                <Lock className="h-3.5 w-3.5" /> PRÓXIMAMENTE
              </div>
            </button>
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
                      : modoJuego === "personalizada"
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.3)]"
                        : "border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.3)]"
                  }`}
                >
                  {modoJuego === "sandbox" ? (
                    <Sparkles className="h-7 w-7" />
                  ) : modoJuego === "personalizada" ? (
                    <SlidersHorizontal className="h-7 w-7" />
                  ) : (
                    <GraduationCap className="h-7 w-7" />
                  )}
                </div>
                <div>
                  <div
                    className={`font-mono text-[10px] font-bold uppercase tracking-[0.24em] ${
                      modoJuego === "sandbox"
                        ? "text-pink-400"
                        : modoJuego === "personalizada"
                          ? "text-cyan-400"
                          : "text-amber-400"
                    }`}
                  >
                    BRIEFING DE PARTIDA · CONFIGURAR SALA
                  </div>
                  <h2 className="font-game text-4xl font-extrabold uppercase leading-none text-white md:text-5xl">
                    {modoJuego === "sandbox"
                      ? "MODO SANDBOX"
                      : modoJuego === "personalizada"
                        ? "PARTIDA PERSONALIZADA"
                        : modoJuego === "pitch"
                          ? "MODO PITCH · ESCENARIO"
                          : "DEFENSA DE TÍTULO"}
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

                  {/* PANEL DE CONFIGURACIÓN DEL MODO PITCH */}
                  {modoJuego === "pitch" && (
                    <div className="space-y-3 border border-amber-400/40 bg-amber-500/10 p-3.5">
                      <div className="flex items-center justify-between border-b border-amber-400/20 pb-2">
                        <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-300">
                          CONFIGURACIÓN · THE COMMITTEE PITCH
                        </span>
                        <span className="font-mono text-[9px] uppercase text-stone-300">
                          AUDITORIO DE CONFERENCIAS
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="font-mono text-[9px] font-bold uppercase text-stone-300">
                          MODALIDAD DEL PITCH
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                          {(
                            [
                              { id: "startup", label: "Startup Pitch" },
                              { id: "tech", label: "Tech Pitch" },
                              { id: "public_speaking", label: "Public Speaking" },
                              { id: "pitch_battle", label: "Pitch Battle" }
                            ] as { id: SubmodoPitch; label: string }[]
                          ).map((sm) => (
                            <button
                              key={sm.id}
                              type="button"
                              onClick={() => {
                                reproducirClickMenu();
                                setConfigPitch((prev) => ({ ...prev, submodo: sm.id }));
                              }}
                              className={`border px-2 py-1.5 font-mono text-[10px] font-extrabold uppercase transition ${
                                configPitch.submodo === sm.id
                                  ? "border-amber-400 bg-amber-500 text-stone-950"
                                  : "border-white/15 bg-black/55 text-stone-300 hover:border-amber-400/60"
                              }`}
                            >
                              {sm.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div className="space-y-1">
                          <div className="font-mono text-[9px] font-bold uppercase text-stone-300">
                            DENSIDAD DEL PÚBLICO (FPS)
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {(
                              [
                                { id: "baja", label: "80" },
                                { id: "media", label: "112" },
                                { id: "alta", label: "144" }
                              ] as { id: DensidadPublicoPitch; label: string }[]
                            ).map((den) => (
                              <button
                                key={den.id}
                                type="button"
                                onClick={() => {
                                  reproducirClickMenu();
                                  setConfigPitch((prev) => ({ ...prev, densidadPublico: den.id }));
                                }}
                                className={`py-1.5 font-mono text-[10px] font-extrabold uppercase transition ${
                                  configPitch.densidadPublico === den.id
                                    ? "bg-amber-400 text-stone-950"
                                    : "border border-white/15 bg-black/55 text-stone-300"
                                }`}
                              >
                                {den.label} ESP.
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="font-mono text-[9px] font-bold uppercase text-stone-300">
                            EVENTOS DINÁMICOS EN VIVO
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              reproducirClickMenu();
                              setConfigPitch((prev) => ({
                                ...prev,
                                eventosDinamicos: !prev.eventosDinamicos
                              }));
                            }}
                            className={`flex w-full items-center justify-between border px-3 py-1.5 font-mono text-[10px] font-extrabold uppercase transition ${
                              configPitch.eventosDinamicos
                                ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                                : "border-white/15 bg-black/55 text-stone-400"
                            }`}
                          >
                            <span>Fallo proyector / Pregunta pública</span>
                            <span>{configPitch.eventosDinamicos ? "ON" : "OFF"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PANEL DE REGLAS PERSONALIZADAS (solo en modo Personalizada) */}
                  {modoJuego === "personalizada" && (
                    <div className="space-y-3 border border-cyan-500/35 bg-cyan-950/20 p-3.5">
                      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-cyan-300">
                          <SlidersHorizontal className="h-3.5 w-3.5" /> REGLAS PERSONALIZADAS
                        </span>
                        <span className="font-mono text-[9px] uppercase text-stone-400">
                          BASE: DEFENSA DE TÍTULO
                        </span>
                      </div>

                      {/* Cupo y Tiempo objetivo */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-1">
                          <div className="font-mono text-[9px] font-bold uppercase text-stone-400">
                            CUPO MÁXIMO ({configPersonalizada.maxJugadores} JUG.)
                          </div>
                          <div className="grid grid-cols-8 gap-1">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => {
                                  reproducirClickMenu();
                                  setConfigPersonalizada((prev) => ({ ...prev, maxJugadores: n }));
                                }}
                                className={`py-1 font-mono text-[11px] font-extrabold transition ${
                                  configPersonalizada.maxJugadores === n
                                    ? "bg-cyan-400 text-stone-950"
                                    : "border border-white/10 bg-black/60 text-stone-300 hover:border-cyan-400/60"
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="font-mono text-[9px] font-bold uppercase text-stone-400">
                            TIEMPO OBJETIVO
                          </div>
                          <div className="grid grid-cols-4 gap-1">
                            {[
                              { seg: 180, label: "03:00" },
                              { seg: 300, label: "05:00" },
                              { seg: 420, label: "07:00" },
                              { seg: 600, label: "10:00" }
                            ].map((opt) => (
                              <button
                                key={opt.seg}
                                type="button"
                                onClick={() => {
                                  reproducirClickMenu();
                                  setConfigPersonalizada((prev) => ({
                                    ...prev,
                                    duracionObjetivoSeg: opt.seg
                                  }));
                                }}
                                className={`py-1 font-mono text-[10px] font-extrabold transition ${
                                  configPersonalizada.duracionObjetivoSeg === opt.seg
                                    ? "bg-cyan-400 text-stone-950"
                                    : "border border-white/10 bg-black/60 text-stone-300 hover:border-cyan-400/60"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Toggles de funciones */}
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            {
                              key: "permitirObjetosSandbox",
                              label: "Objetos Sandbox [B]",
                              desc: "Tomate, zapato, café, golpe"
                            },
                            {
                              key: "permitirEmotes",
                              label: "Emotes 3D [G]",
                              desc: "Rueda de gestos en vivo"
                            },
                            {
                              key: "permitirEasterEgg",
                              label: "Easter Egg (???)",
                              desc: "Esquina secreta y PIN 6767"
                            },
                            {
                              key: "habilitarRondaPreguntas",
                              label: "Ronda Preguntas IA",
                              desc: "Evaluación al terminar"
                            }
                          ] as const
                        ).map((item) => {
                          const activo = configPersonalizada[item.key];
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => {
                                reproducirClickMenu();
                                setConfigPersonalizada((prev) => ({
                                  ...prev,
                                  [item.key]: !prev[item.key]
                                }));
                              }}
                              className={`flex items-center justify-between gap-2 border px-2.5 py-2 text-left transition ${
                                activo
                                  ? "border-cyan-400/70 bg-cyan-500/15 text-white"
                                  : "border-white/10 bg-black/50 text-stone-400 hover:border-white/25"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="truncate font-mono text-[10px] font-bold uppercase">
                                  {item.label}
                                </div>
                                <div className="truncate font-mono text-[8px] text-stone-400">
                                  {item.desc}
                                </div>
                              </div>
                              <span
                                className={`shrink-0 px-1.5 py-0.5 font-mono text-[9px] font-extrabold ${
                                  activo
                                    ? "bg-emerald-500 text-stone-950"
                                    : "bg-white/10 text-stone-400"
                                }`}
                              >
                                {activo ? "ON" : "OFF"}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Roles Expositor / Jurado */}
                      <div className="space-y-1">
                        <div className="font-mono text-[9px] font-bold uppercase text-stone-400">
                          ROLES (EXPOSITOR / JURADO)
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              {
                                id: "todos_expositores",
                                label: "TODOS EXPOSITORES",
                                sub: "Vs. 3 profesores IA"
                              },
                              {
                                id: "manual",
                                label: "MANUAL EN LOBBY",
                                sub: "Tú eliges quién evalúa"
                              },
                              {
                                id: "aleatorio",
                                label: "SORTEO ALEATORIO",
                                sub: "Roles al azar al iniciar"
                              }
                            ] as { id: ModoRolesPersonalizada; label: string; sub: string }[]
                          ).map((r) => {
                            const activo = configPersonalizada.modoRoles === r.id;
                            return (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => {
                                  reproducirClickMenu();
                                  setConfigPersonalizada((prev) => ({ ...prev, modoRoles: r.id }));
                                }}
                                className={`border px-2 py-1.5 text-left transition ${
                                  activo
                                    ? "border-amber-400 bg-amber-500/20 text-white"
                                    : "border-white/10 bg-black/50 text-stone-400 hover:border-white/25"
                                }`}
                              >
                                <div className="font-mono text-[9px] font-extrabold uppercase">
                                  {r.label}
                                </div>
                                <div className="font-mono text-[8px] text-stone-400">{r.sub}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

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
      ) : seccion === "perfil" ? (
        /* ==================== ESTUDIO FULL-SCREEN DE AVATAR 3D ==================== */
        <div className="pointer-events-none relative z-10 flex flex-1 items-stretch justify-between gap-6 overflow-hidden px-6 py-2 md:px-10">
          {/* Columna izquierda: Panel del Estudio de Avatar */}
          <div className="pointer-events-auto game-cut flex max-h-[78vh] w-full max-w-[540px] flex-col overflow-hidden border border-amber-400/35 bg-[#090810]/92 shadow-[0_28px_90px_rgba(0,0,0,0.85)] backdrop-blur-md">
            {/* Cabecera del Estudio */}
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-black/40 to-transparent px-5 py-3.5">
              <div>
                <div className="font-mono text-[9px] font-extrabold uppercase tracking-[0.24em] text-amber-400">
                  THE COMMITTEE // ESTUDIO DE AVATAR 3D
                </div>
                <h2 className="font-game text-3xl font-extrabold uppercase leading-none text-white">
                  PERSONALIZAR AVATAR
                </h2>
              </div>

              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => seleccionarSeccion("ninguna")}
                className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase text-stone-200 transition hover:border-amber-400 hover:text-amber-300"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> VOLVER
              </button>
            </div>

            {/* Contenido scrollable del editor */}
            <div className="flex-1 overflow-y-auto p-4">
              <PanelAvatar
                avatar={avatar}
                onCambiarAvatar={onCambiarAvatar}
                ocultarPreview3D
                onSugerirEnfoque={onCambiarEnfoqueAvatar}
              />
            </div>

            {/* Barra de acciones rápidas al pie del panel */}
            <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-black/65 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    onCambiarAvatar(generarAvatarAleatorio());
                  }}
                  className="game-cut-sm inline-flex items-center gap-1.5 border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 font-mono text-[10px] font-extrabold uppercase text-amber-200 transition hover:bg-amber-500/30"
                >
                  <Shuffle className="h-3.5 w-3.5" /> ALEATORIO
                </button>
                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    onCambiarAvatar({ ...AVATAR_DEFECTO });
                  }}
                  className="game-cut-sm inline-flex items-center gap-1.5 border border-white/15 bg-black/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-stone-300 transition hover:border-white/35 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> RESTABLECER
                </button>
              </div>
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => seleccionarSeccion("ninguna")}
                className="game-cut-sm bg-amber-500 px-4 py-1.5 font-game text-lg font-extrabold uppercase tracking-wider text-stone-950 transition hover:bg-amber-400"
              >
                LISTO
              </button>
            </div>
          </div>

          {/* Mitad derecha despejada para el Avatar 3D + Controles flotantes de cámara y saludo */}
          <div className="pointer-events-none hidden flex-1 flex-col items-end justify-between py-2 md:flex">
            <div className="pointer-events-auto game-cut-sm flex items-center gap-2 border border-amber-400/35 bg-black/70 px-3.5 py-2 backdrop-blur-md">
              <Camera className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono text-[9px] font-extrabold uppercase tracking-[0.2em] text-stone-400">
                CÁMARA
              </span>
              {(
                [
                  { id: "cuerpo", label: "CUERPO" },
                  { id: "rostro", label: "ROSTRO" },
                  { id: "espalda", label: "ESPALDA" }
                ] as const
              ).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    onCambiarEnfoqueAvatar?.(cam.id);
                  }}
                  className={`px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase transition ${
                    enfoqueAvatar === cam.id
                      ? "bg-amber-500 text-stone-950"
                      : "bg-white/5 text-stone-300 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            <div className="pointer-events-auto flex items-center gap-2.5">
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onProbarSaludoAvatar?.();
                }}
                className="hud-glass game-cut-sm inline-flex items-center gap-1.5 border border-amber-400/45 px-3.5 py-2 font-mono text-[10px] font-extrabold uppercase text-amber-200 transition hover:border-amber-300 hover:bg-amber-500/20"
              >
                <Hand className="h-3.5 w-3.5" /> PROBAR SALUDO
              </button>
              <div className="game-cut-sm border border-white/10 bg-black/65 px-3 py-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-stone-300 backdrop-blur-md">
                ↔ ARRASTRA EL FONDO 3D PARA GIRAR 360°
              </div>
            </div>
          </div>
        </div>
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
                id: "misiones",
                num: "03",
                label: `MISIONES${contarMisionesReclamables(estadoMisiones) > 0 ? ` (${contarMisionesReclamables(estadoMisiones)})` : ""}`,
                icono: Target
              },
              {
                id: "proyectos",
                num: "04",
                label: `MIS PRESENTACIONES${proyectos.length > 0 ? ` (${proyectos.length})` : ""}`,
                icono: FolderOpen
              },
              {
                id: "boletas",
                num: "05",
                label: `MIS BOLETAS${boletas.length > 0 ? ` (${boletas.length})` : ""}`,
                icono: Award
              },
              { id: "perfil", num: "06", label: "PERSONALIZAR AVATAR", icono: Smile },
              { id: "controles", num: "07", label: "CONTROLES", icono: SlidersHorizontal }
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

            {seccion === "misiones" && (
              <PanelMisiones
                estado={estadoMisiones}
                onReclamarMision={onReclamarMision}
                onReclamarTodas={onReclamarTodasMisiones}
              />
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

      {/* CARRUSEL DE NOTICIAS ARRIBA A LA DERECHA (solo en el Menú Principal) */}
      {seccion === "ninguna" && <CarruselNoticias />}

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
