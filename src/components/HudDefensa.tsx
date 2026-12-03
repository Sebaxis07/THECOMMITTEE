import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Camera,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crosshair,
  Flag,
  Headphones,
  Keyboard,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import profeSebaImg from "../img/profeseba.jpeg";
import {
  META_REACCIONES_DOCENTE,
  obtenerEtiquetaComprension,
  type MapaReaccionesDocentes
} from "../lib/comprensionComision";
import {
  COMISION_EVALUADORA,
  type ProfesorComision
} from "../lib/contextoProyecto";
import { formatearTecla, type ConfigControles } from "../lib/controlesConfig";
import type {
  ResultadoEvaluacion,
  ResultadoRevisionVivo,
  UsoPresupuesto
} from "../lib/fireworksCliente";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import {
  DIALOGO_PROTOCOLO_MARCELO,
  formatearMMSS,
  OBJETIVO_DEFENSA_SEGUNDOS
} from "../lib/tiemposDefensa";
import type { EtapaIntro3D, FaseSecreto3D, ModoCamara3D } from "../scene/Auditorio3D";
import type { JugadorSala, ModoJuegoSala, TipoObjetoSandbox } from "../lib/salasTipos";
import { OPCIONES_RUEDA_SANDBOX } from "./RuedaObjetosSandbox";

export interface AlertaEnVivo extends ResultadoRevisionVivo {
  id: string;
  laminaNumero: number;
}

interface Props {
  fase: "exposicion" | "preguntas";
  etapaIntro: EtapaIntro3D;
  modoJuego: ModoJuegoSala;
  objetoEquipado: TipoObjetoSandbox;
  faseSecreto: FaseSecreto3D;
  cercaSecreto: boolean;
  cercaDePuerta: boolean;
  progresoTocarPuerta: number;
  dialogoMarcelo: string;
  onSaltarIntro: () => void;
  onIniciarPrimeraDiapo: () => void;
  segundosTranscurridos: number;
  segundosLaminaActual: number;
  laminaActualNum: number;
  totalLaminas: number;
  tituloLaminaActual: string;
  modoCamara: ModoCamara3D;
  onCambiarCamara: (m: ModoCamara3D) => void;
  pointerLockActivo: boolean;
  laserActivo: boolean;
  tieneLaser: boolean;
  esLider: boolean;
  nombrePortadorLaser: string;
  jugadoresSala: JugadorSala[];
  onCederLaser: (jugadorId: string) => void;
  silenciado: boolean;
  controles: ConfigControles;
  onAbrirControles: () => void;
  vozEquipoConectada: boolean;
  vozEquipoMute: boolean;
  vozEquipoPeers: number;
  onToggleVozEquipo: () => void;
  onToggleSilenciado: () => void;
  uso: UsoPresupuesto;
  topeUsd: number;
  microfonoActivo: boolean;
  onToggleMicrofono: () => void;
  transcripcionLamina: string;
  transcripcionParcial: string;
  onCambiarTranscripcionManual: (txt: string) => void;
  alertas: AlertaEnVivo[];
  comprensionComision: number;
  reaccionesDocentes: MapaReaccionesDocentes;
  revisandoExplicacion: boolean;
  onRevisarAhora: () => void;
  onLaminaAnterior: () => void;
  onLaminaSiguiente: () => void;
  onPasarAPreguntas: () => void;
  // Estado de ronda de preguntas
  profesorActual: ProfesorComision | null;
  preguntaActual: { pregunta: string; referencia: string; sinDudas?: boolean } | null;
  cantidadLaminasVistas: number;
  cargandoPregunta: boolean;
  respuestaUsuario: string;
  onCambiarRespuestaUsuario: (txt: string) => void;
  evaluandoRespuesta: boolean;
  ultimaEvaluacion: ResultadoEvaluacion | null;
  numeroPregunta: number;
  onEnviarRespuesta: () => void;
  onSiguientePregunta: () => void;
  onVolverAExposicion: () => void;
  onFinalizarDefensa: () => void;
  errorApi: string | null;
}

const ORDEN_CAMARAS: { id: ModoCamara3D; corto: string; nombre: string }[] = [
  { id: "primera_persona", corto: "1ª P", nombre: "1ª Persona" },
  { id: "expositor", corto: "AUD", nombre: "Auditorio" },
  { id: "pantalla", corto: "PDF", nombre: "Pantalla PDF" },
  { id: "comision", corto: "COM", nombre: "Comisión" }
];

function formatearCronometro(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function HudDefensa({
  fase,
  etapaIntro,
  modoJuego,
  objetoEquipado,
  faseSecreto,
  cercaSecreto,
  cercaDePuerta,
  progresoTocarPuerta,
  dialogoMarcelo,
  onSaltarIntro,
  onIniciarPrimeraDiapo,
  segundosTranscurridos,
  segundosLaminaActual,
  laminaActualNum,
  totalLaminas,
  tituloLaminaActual,
  modoCamara,
  onCambiarCamara,
  pointerLockActivo,
  laserActivo,
  tieneLaser,
  esLider,
  nombrePortadorLaser,
  jugadoresSala,
  onCederLaser,
  silenciado,
  controles,
  onAbrirControles,
  vozEquipoConectada,
  vozEquipoMute,
  vozEquipoPeers,
  onToggleVozEquipo,
  onToggleSilenciado,
  uso,
  topeUsd,
  microfonoActivo,
  onToggleMicrofono,
  transcripcionLamina,
  transcripcionParcial,
  onCambiarTranscripcionManual,
  alertas,
  comprensionComision,
  reaccionesDocentes,
  revisandoExplicacion,
  onRevisarAhora,
  onLaminaAnterior,
  onLaminaSiguiente,
  onPasarAPreguntas,
  profesorActual,
  preguntaActual,
  cantidadLaminasVistas,
  cargandoPregunta,
  respuestaUsuario,
  onCambiarRespuestaUsuario,
  evaluandoRespuesta,
  ultimaEvaluacion,
  numeroPregunta,
  onEnviarRespuesta,
  onSiguientePregunta,
  onVolverAExposicion,
  onFinalizarDefensa,
  errorApi
}: Props) {
  const [editorTextoAbierto, setEditorTextoAbierto] = useState(false);

  const tMov = `${formatearTecla(controles.teclas.avanzar)}${formatearTecla(controles.teclas.izquierda)}${formatearTecla(controles.teclas.retroceder)}${formatearTecla(controles.teclas.derecha)}`;
  const tPuerta = formatearTecla(controles.teclas.interactuarPuerta);
  const tLaser = formatearTecla(controles.teclas.laser);
  const tAnt = formatearTecla(controles.teclas.laminaAnterior);
  const tSig = formatearTecla(controles.teclas.laminaSiguiente);
  const tMic = formatearTecla(controles.teclas.muteMicrofono);
  const tProf = formatearTecla(controles.teclas.muteProfesores);
  const tRueda = formatearTecla(controles.teclas.ruedaObjetos);
  const tEmotes = formatearTecla(controles.teclas.ruedaEmotes);
  const infoObjeto = OPCIONES_RUEDA_SANDBOX.find((o) => o.id === objetoEquipado);

  // Atajo [T] para desplegar/ocultar el editor de transcripción manual durante la exposición
  useEffect(() => {
    if (fase !== "exposicion" || etapaIntro !== "exposicion") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
      if (e.code === "KeyT" && !e.repeat) {
        e.preventDefault();
        if (document.pointerLockElement) document.exitPointerLock();
        setEditorTextoAbierto((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fase, etapaIntro]);

  // Atajo [Enter] en Ronda de Preguntas: enviar respuesta (escrita o por voz) o pasar a la siguiente pregunta
  useEffect(() => {
    if (fase !== "preguntas") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.shiftKey) return;
      if (e.code !== "Enter" && e.code !== "NumpadEnter") return;

      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "SELECT") return;

      if (ultimaEvaluacion) {
        if (tag === "TEXTAREA") return;
        e.preventDefault();
        reproducirClickMenu();
        onSiguientePregunta();
        return;
      }

      const hayRespuesta = Boolean(respuestaUsuario.trim() || transcripcionParcial.trim());
      if (!evaluandoRespuesta && !cargandoPregunta && hayRespuesta) {
        e.preventDefault();
        reproducirClickMenu();
        onEnviarRespuesta();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    fase,
    ultimaEvaluacion,
    evaluandoRespuesta,
    cargandoPregunta,
    respuestaUsuario,
    transcripcionParcial,
    onEnviarRespuesta,
    onSiguientePregunta
  ]);

  const camActualIdx = Math.max(
    0,
    ORDEN_CAMARAS.findIndex((c) => c.id === modoCamara)
  );
  const camActual = ORDEN_CAMARAS[camActualIdx];
  const ciclarCamara = () => {
    reproducirClickMenu();
    const sig = ORDEN_CAMARAS[(camActualIdx + 1) % ORDEN_CAMARAS.length];
    onCambiarCamara(sig.id);
  };

  // Título y acento del Tracker de Objetivo (Esquina Superior Izquierda)
  const objetivo =
    etapaIntro === "pasillo"
      ? {
          etiqueta: "OBJETIVO // PASILLO",
          titulo: "INGRESAR AL AUDITORIO",
          detalle: `Acércate a la puerta y mantén [${tPuerta}]`,
          borde: "border-amber-400",
          acento: "text-amber-400"
        }
      : etapaIntro === "tocando_puerta" ||
          etapaIntro === "bienvenida_marcelo" ||
          etapaIntro === "marcelo_caminando"
        ? {
            etiqueta: "CINEMÁTICA // ACCESO",
            titulo: "INGRESO A SALA",
            detalle: "La comisión te recibe en el auditorio",
            borde: "border-amber-400",
            acento: "text-amber-300"
          }
        : etapaIntro === "esperando_diapo"
          ? {
              etiqueta: "PREPARACIÓN // ESCENARIO",
              titulo: "UBÍCATE FRENTE AL TV",
              detalle: "Acércate frente a la pantalla para iniciar automáticamente",
              borde: "border-cyan-400",
              acento: "text-cyan-300"
            }
          : etapaIntro === "protocolo_marcelo" || etapaIntro === "activando_cronometro"
            ? {
                etiqueta: "PROTOCOLO // COMISIÓN",
                titulo:
                  etapaIntro === "activando_cronometro"
                    ? "ACTIVANDO CRONÓMETRO"
                    : "INSTRUCCIONES INICIALES",
                detalle: "Prof. Marcelo Leiva · 05:00 minutos",
                borde: "border-amber-400",
                acento: "text-amber-300"
              }
            : fase === "exposicion"
              ? {
                  etiqueta: `PROYECTO DE TÍTULO · LÁMINA ${laminaActualNum} DE ${totalLaminas}`,
                  titulo: tituloLaminaActual || `Lámina ${laminaActualNum}`,
                  detalle: `Lámina ${String(laminaActualNum).padStart(2, "0")} de ${String(totalLaminas).padStart(2, "0")}`,
                  borde: modoJuego === "pvp" ? "border-red-500" : "border-amber-400",
                  acento: modoJuego === "pvp" ? "text-red-400" : "text-amber-400"
                }
              : {
                  etiqueta: `FASE 02 // PREGUNTA #${String(numeroPregunta).padStart(2, "0")}`,
                  titulo: "INTERROGATORIO",
                  detalle: profesorActual?.nombre ?? "Comisión Evaluadora",
                  borde: "border-rose-500",
                  acento: "text-rose-400"
                };

  const tiempoRestanteSeg = Math.max(0, OBJETIVO_DEFENSA_SEGUNDOS - segundosTranscurridos);
  const excesoSeg = Math.max(0, segundosTranscurridos - OBJETIVO_DEFENSA_SEGUNDOS);
  const alertaUltimoMinuto = excesoSeg === 0 && tiempoRestanteSeg <= 60 && etapaIntro === "exposicion";

  const textoVozActual = transcripcionParcial
    ? `${transcripcionLamina} ${transcripcionParcial}`.trim()
    : transcripcionLamina;
  const esObjetoArrojadizo = modoJuego === "sandbox" && objetoEquipado !== "laser";

  // Radio del anillo radial SVG de puerta
  const radioAnillo = 24;
  const circunferencia = 2 * Math.PI * radioAnillo;
  const offsetAnillo = circunferencia * (1 - Math.min(1, Math.max(0, progresoTocarPuerta)));

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Viñeta superior sutil para legibilidad sin barra web opaca */}
      <div className="hud-vignette-top pointer-events-none fixed inset-0 z-0" />

      {/* ==================== BORDE SUPERIOR (3 ESQUINAS INDEPENDIENTES) ==================== */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-4 pt-3.5 md:px-6">
        {/* ESQUINA SUP-IZQ: TRACKER DE OBJETIVO + BARRA DE COMPRENSIÓN DE LA COMISIÓN */}
        <div className="pointer-events-auto w-[270px] max-w-[46vw] space-y-2">
          <div
            className={`hud-glass game-cut-sm border-l-4 ${objetivo.borde} px-3.5 py-2 shadow-xl`}
          >
            <div className={`font-mono text-[9px] font-bold uppercase tracking-[0.2em] ${objetivo.acento}`}>
              {objetivo.etiqueta}
            </div>
            <div className="font-game text-xl font-extrabold uppercase leading-tight text-white">
              {objetivo.titulo}
            </div>
            <div className="font-mono text-[10px] text-stone-300">{objetivo.detalle}</div>

            {etapaIntro === "exposicion" && totalLaminas > 0 && (
              <div className="mt-2 flex items-center gap-1">
                {Array.from({ length: Math.min(totalLaminas, 16) }, (_, idx) => {
                  const activa = idx + 1 === laminaActualNum;
                  const vista = idx + 1 < laminaActualNum;
                  return (
                    <span
                      key={idx}
                      className={`h-1 flex-1 transition-all ${
                        activa
                          ? "bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)]"
                          : vista
                            ? "bg-amber-500/45"
                            : "bg-white/15"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* BARRA DE COMPRENSIÓN DE LA COMISIÓN (visible en exposición y preguntas) */}
          {(etapaIntro === "exposicion" || fase === "preguntas") && (() => {
            const pct = Math.max(0, Math.min(100, Math.round(comprensionComision)));
            const metaComp = obtenerEtiquetaComprension(pct);
            const bloquesLlenos = Math.round(pct / 10);
            return (
              <div
                className={`hud-glass hud-animate-in game-cut-sm border-l-4 px-3.5 py-2 shadow-xl ${
                  metaComp.critico ? "border-rose-500" : "border-white/20"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-stone-400">
                    COMPRENSIÓN COMISIÓN
                  </span>
                  <span className={`font-game num-tabular text-lg font-extrabold leading-none ${metaComp.colorTexto}`}>
                    {pct}%
                  </span>
                </div>

                {/* Barra segmentada de 10 bloques */}
                <div className="mt-1.5 flex items-center gap-1">
                  {Array.from({ length: 10 }, (_, idx) => (
                    <span
                      key={idx}
                      className={`h-2 flex-1 transition-all duration-300 ${
                        idx < bloquesLlenos
                          ? `${metaComp.colorBarra} ${metaComp.critico ? "animate-pulse" : ""}`
                          : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1">
                  <span className={`font-mono text-[9px] font-extrabold uppercase tracking-wider ${metaComp.colorTexto}`}>
                    {metaComp.texto}
                  </span>
                  <div className="flex items-center gap-1">
                    {COMISION_EVALUADORA.map((prof) => {
                      const est = reaccionesDocentes[prof.id];
                      const metaR = est ? META_REACCIONES_DOCENTE[est] : null;
                      const corto =
                        prof.id === "jose"
                          ? "José"
                          : prof.id === "invitado"
                            ? "?"
                            : "Marcelo";
                      return (
                        <span
                          key={prof.id}
                          title={`${prof.nombre}: ${metaR ? metaR.etiqueta : "Escuchando"}`}
                          className="inline-flex items-center gap-0.5 bg-black/55 px-1.5 py-0.5 font-mono text-[9px] text-stone-300"
                        >
                          <span>{corto}</span>
                          <span>{metaR ? metaR.emoji : "😐"}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* CENTRO SUPERIOR: DOBLE CRONÓMETRO PROFESIONAL (05:00 ↓ + LÁMINA 00:00 ↑) */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5">
          <div className="hud-glass game-cut-sm overflow-hidden shadow-2xl">
            {/* Banda superior institucional mínima */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-black/55 px-3.5 py-1">
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-extrabold uppercase tracking-[0.18em]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    excesoSeg > 0
                      ? "animate-pulse bg-rose-500"
                      : etapaIntro === "exposicion"
                        ? "animate-pulse bg-emerald-400"
                        : "bg-amber-400"
                  }`}
                />
                <span className="text-stone-200">
                  {etapaIntro === "exposicion"
                    ? "DEFENSA EN CURSO"
                    : fase === "preguntas"
                      ? "COMISIÓN EVALUADORA"
                      : "INACAP · SIMULADOR"}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase">
                <span
                  className={
                    modoJuego === "sandbox"
                      ? "text-pink-400"
                      : modoJuego === "pvp"
                        ? "text-red-400"
                        : modoJuego === "personalizada"
                          ? "text-cyan-300"
                          : "text-amber-400"
                  }
                >
                  INACAP ·{" "}
                  {modoJuego === "sandbox"
                    ? "SANDBOX"
                    : modoJuego === "pvp"
                      ? "PVP"
                      : modoJuego === "personalizada"
                        ? "PERSONALIZADA"
                        : "DEFENSA"}
                </span>
                <span
                  title={`${uso.totalTokens.toLocaleString("es-CL")} tokens · tope $${topeUsd.toFixed(2)} USD`}
                  className="num-tabular inline-flex items-center gap-0.5 text-emerald-300"
                >
                  <Coins className="h-2.5 w-2.5 text-emerald-400" />${uso.costoEstimadoUsd.toFixed(3)}
                </span>
              </div>
            </div>

            {/* Bloque Dual de Cronómetros */}
            <div className="flex items-center divide-x divide-white/10">
              {/* Cronómetro Global Regresivo 05:00 */}
              <div className="px-4 py-1.5 text-center">
                <div
                  className={`font-mono text-[8px] font-bold uppercase tracking-[0.16em] ${
                    excesoSeg > 0
                      ? "text-rose-400"
                      : alertaUltimoMinuto
                        ? "text-amber-300"
                        : "text-stone-400"
                  }`}
                >
                  {excesoSeg > 0 ? "EXCESO DE TIEMPO" : "TIEMPO RESTANTE"}
                </div>
                <div
                  className={`font-game num-tabular text-3xl font-extrabold leading-none ${
                    excesoSeg > 0
                      ? "animate-pulse text-rose-400"
                      : alertaUltimoMinuto
                        ? "text-amber-300"
                        : "text-white"
                  }`}
                >
                  {excesoSeg > 0 ? `+${formatearMMSS(excesoSeg)}` : formatearMMSS(tiempoRestanteSeg)}
                </div>
                <div className="font-mono text-[8px] text-stone-500">
                  {excesoSeg > 0 ? "Superó 05:00 min" : "De 05:00 minutos"}
                </div>
              </div>

              {/* Cronómetro por Lámina Ascendente 00:00 ↑ */}
              <div className="px-4 py-1.5 text-center">
                <div className="font-mono text-[8px] font-bold uppercase tracking-[0.16em] text-cyan-300/90">
                  EN ESTA LÁMINA
                </div>
                <div className="font-game num-tabular text-3xl font-extrabold leading-none text-cyan-200">
                  {formatearCronometro(segundosLaminaActual)}
                </div>
                <div className="font-mono text-[8px] text-cyan-400/80">
                  Tiempo transcurrido ↑
                </div>
              </div>
            </div>
          </div>

          {/* Micro-hint de controles SOLO cuando el cursor está libre (desaparece en Pointer Lock) */}
          {modoCamara === "primera_persona" && !pointerLockActivo && (
            <div className="hud-animate-in bg-black/65 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-stone-300 backdrop-blur-sm">
              CLIC EN EL 3D PARA MIRAR · <span className="text-amber-300">{tMov}</span> CAMINAR ·{" "}
              <span className="text-amber-300">ESC</span> PAUSA
            </div>
          )}
        </div>

        {/* ESQUINA SUP-DER: RACK COMPACTO DE COMMS & UTILIDADES */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {/* Voz Equipo WebRTC */}
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onToggleVozEquipo();
              }}
              title="Chat de voz con compañeros (tecla V)"
              className={`game-cut-sm inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                !vozEquipoConectada
                  ? "hud-glass text-stone-300 hover:border-emerald-400/50 hover:text-emerald-200"
                  : vozEquipoMute
                    ? "border border-amber-500/40 bg-amber-950/75 text-amber-200"
                    : "bg-emerald-500 text-stone-950 shadow-[0_0_18px_rgba(16,185,129,0.35)]"
              }`}
            >
              <Headphones
                className={`h-3.5 w-3.5 ${vozEquipoConectada && !vozEquipoMute ? "animate-pulse" : ""}`}
              />
              <span className="hidden sm:inline">
                {!vozEquipoConectada
                  ? "VOZ"
                  : vozEquipoMute
                    ? "MUTE"
                    : `VOZ (${vozEquipoPeers})`}
              </span>
              <span className="hud-keycap">V</span>
            </button>

            {/* Micrófono Dictado IA */}
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onToggleMicrofono();
              }}
              title={`Micrófono dictado IA (tecla ${tMic})`}
              className={`game-cut-sm inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                microfonoActivo
                  ? "bg-emerald-500 text-stone-950 shadow-[0_0_18px_rgba(16,185,129,0.4)]"
                  : "border border-rose-500/40 bg-rose-950/75 text-rose-200 hover:bg-rose-900/80"
              }`}
            >
              {microfonoActivo ? (
                <Mic className="h-3.5 w-3.5 animate-pulse" />
              ) : (
                <MicOff className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{microfonoActivo ? "MIC ON" : "MUTE"}</span>
              <span className="hud-keycap">{tMic}</span>
            </button>

            {/* Audio TTS Profesores */}
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onToggleSilenciado();
              }}
              title={silenciado ? `Activar voz profesores (${tProf})` : `Silenciar profesores (${tProf})`}
              className="hud-glass game-cut-sm inline-flex items-center gap-1 px-2 py-1.5 font-mono text-[10px] text-stone-300 hover:border-amber-400/50"
            >
              {silenciado ? (
                <VolumeX className="h-3.5 w-3.5 text-rose-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span className="hud-keycap">{tProf}</span>
            </button>

            {/* Ciclar Cámara 3D */}
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={ciclarCamara}
              title={`Cámara actual: ${camActual.nombre} (clic para cambiar)`}
              className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase text-amber-200 hover:border-amber-400/60"
            >
              <Camera className="h-3.5 w-3.5 text-amber-400" />
              <span>{camActual.corto}</span>
            </button>

            {/* Ajustes Controles */}
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onAbrirControles();
              }}
              title="Ajustes de controles"
              className="hud-glass game-cut-sm p-1.5 text-stone-300 hover:border-amber-400/60 hover:text-amber-300"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* FEED TÁCTICO DE ALERTAS DE LA COMISIÓN (KILL-FEED) */}
          {alertas.length > 0 && (
            <div className="mt-1 max-h-52 w-72 space-y-1.5 overflow-y-auto">
              {alertas.slice(0, 3).map((a) => {
                const prof = COMISION_EVALUADORA.find((p) => p.id === a.profesorId);
                return (
                  <div
                    key={a.id}
                    className="hud-glass hud-animate-in game-cut-sm border-l-4 px-3 py-2 text-[11px] shadow-xl"
                    style={{ borderLeftColor: prof?.colorHex ?? "#f59e0b" }}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-amber-300">
                      <ShieldAlert className="h-3 w-3 shrink-0" />
                      <span>
                        {prof?.nombre ?? "Comisión"} · #{a.laminaNumero}
                      </span>
                    </div>
                    <p className="mt-0.5 leading-snug text-stone-200">{a.observacion}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ==================== CENTRO: RETÍCULA FPS + ANILLOS RADIALES ==================== */}
      {modoCamara === "primera_persona" && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex h-8 w-8 items-center justify-center">
            {/* 4 trazos tácticos de retícula */}
            <span
              className={`absolute top-0 h-2 w-[1.5px] transition-all duration-100 ${
                laserActivo
                  ? "translate-y-1 bg-red-400 shadow-[0_0_6px_#ef4444]"
                  : esObjetoArrojadizo
                    ? "bg-pink-400/85"
                    : "bg-white/60"
              }`}
            />
            <span
              className={`absolute bottom-0 h-2 w-[1.5px] transition-all duration-100 ${
                laserActivo
                  ? "-translate-y-1 bg-red-400 shadow-[0_0_6px_#ef4444]"
                  : esObjetoArrojadizo
                    ? "bg-pink-400/85"
                    : "bg-white/60"
              }`}
            />
            <span
              className={`absolute left-0 h-[1.5px] w-2 transition-all duration-100 ${
                laserActivo
                  ? "translate-x-1 bg-red-400 shadow-[0_0_6px_#ef4444]"
                  : esObjetoArrojadizo
                    ? "bg-pink-400/85"
                    : "bg-white/60"
              }`}
            />
            <span
              className={`absolute right-0 h-[1.5px] w-2 transition-all duration-100 ${
                laserActivo
                  ? "-translate-x-1 bg-red-400 shadow-[0_0_6px_#ef4444]"
                  : esObjetoArrojadizo
                    ? "bg-pink-400/85"
                    : "bg-white/60"
              }`}
            />
            {/* Punto central */}
            <span
              className={`h-1 w-1 rounded-full transition-all ${
                laserActivo
                  ? "scale-150 bg-red-500 shadow-[0_0_10px_#ef4444]"
                  : esObjetoArrojadizo
                    ? "bg-pink-400"
                    : "bg-white/90"
              }`}
            />
          </div>
        </div>
      )}

      {/* ANILLO RADIAL INTERACTIVO DE PUERTA ([E] MANTENER) */}
      {etapaIntro === "pasillo" && cercaDePuerta && (
        <div className="pointer-events-none fixed left-1/2 top-[59%] z-30 -translate-x-1/2">
          <div className="hud-animate-in flex items-center gap-3">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="-rotate-90 h-14 w-14" viewBox="0 0 56 56">
                <circle
                  cx="28"
                  cy="28"
                  r={radioAnillo}
                  fill="rgba(8,7,11,0.78)"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={radioAnillo}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circunferencia}
                  strokeDashoffset={offsetAnillo}
                />
              </svg>
              <span className="absolute font-game text-xl font-extrabold text-amber-300">
                {tPuerta}
              </span>
            </div>
            <div className="hud-glass game-cut-sm border-l-2 border-amber-400 px-3 py-1.5">
              <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                MANTENER
              </div>
              <div className="font-game text-lg font-extrabold uppercase leading-none text-white">
                TOCAR PUERTA
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROMPT INTERACTIVO ESQUINA SECRETA "???" */}
      {cercaSecreto && faseSecreto === "oculto" && (
        <div className="pointer-events-none fixed left-1/2 top-[59%] z-30 -translate-x-1/2">
          <div className="hud-animate-in flex items-center gap-2.5 border-l-4 border-pink-500 bg-[#100A16]/90 px-4 py-2 shadow-[0_0_35px_rgba(236,72,153,0.35)] backdrop-blur-md">
            <span className="hud-keycap border-pink-400/60 text-pink-300">{tPuerta}</span>
            <span className="font-game text-xl font-extrabold tracking-[0.25em] text-pink-200">
              ???
            </span>
          </div>
        </div>
      )}

      {/* SUBTÍTULO CINEMATOGRÁFICO DE PROFE SEBA */}
      {(faseSecreto === "entrada_puerta" || faseSecreto === "caminando") && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 pb-10 pt-16 game-vignette-bottom">
          <div className="mx-auto flex max-w-2xl items-center justify-center gap-4 px-6">
            <img
              src={profeSebaImg}
              alt="Profe Seba"
              className="h-14 w-14 shrink-0 border-2 border-pink-500 object-cover shadow-[0_0_24px_rgba(236,72,153,0.5)]"
            />
            <div>
              <div className="font-game text-sm font-extrabold uppercase tracking-[0.2em] text-pink-400">
                PROFE SEBA · CUARTO INTEGRANTE
              </div>
              <p className="text-lg font-semibold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                “Permiso… llegó el cuarto miembro de la comisión. Prepárense.”
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BORDE INFERIOR ==================== */}
      <div className="relative z-10 px-4 pb-4 md:px-6">
        {/* Error API flotante compacto */}
        {errorApi && (
          <div className="pointer-events-auto mx-auto mb-2 flex max-w-2xl items-center gap-2 border-l-4 border-rose-500 bg-rose-950/90 px-4 py-2 font-mono text-[11px] text-rose-200 backdrop-blur-md">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorApi}</span>
          </div>
        )}

        {/* ESTADO: PASILLO */}
        {etapaIntro === "pasillo" ? (
          <div className="pointer-events-auto flex items-end justify-between gap-3">
            <div className="hud-glass game-cut-sm border-l-2 border-amber-400 px-3.5 py-2 font-mono text-[11px] text-stone-300">
              USA <span className="hud-keycap mx-0.5">{tMov}</span> HASTA LA PUERTA Y MANTÉN{" "}
              <span className="hud-keycap mx-0.5">{tPuerta}</span>
            </div>
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onSaltarIntro();
              }}
              className="hud-glass game-cut-sm px-3.5 py-2 font-mono text-[10px] font-bold uppercase text-stone-400 hover:border-amber-400/50 hover:text-amber-200"
            >
              SALTAR PASILLO →
            </button>
          </div>
        ) : etapaIntro === "tocando_puerta" ? (
          <div className="pb-4 text-center">
            <span className="font-game text-xl font-extrabold uppercase tracking-[0.25em] text-amber-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              TOCANDO LA PUERTA…
            </span>
          </div>
        ) : etapaIntro === "bienvenida_marcelo" || etapaIntro === "marcelo_caminando" ? (
          /* SUBTÍTULOS CINEMATOGRÁFICOS ESTILO VIDEOJUEGO */
          <div className="mx-auto max-w-3xl pb-3 text-center">
            <div className="font-game text-sm font-extrabold uppercase tracking-[0.22em] text-amber-400 drop-shadow">
              PROF. MARCELO LEIVA · JEFE DE CARRERA
            </div>
            <p className="mt-1 text-lg font-medium text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              “{dialogoMarcelo}”
            </p>
            {etapaIntro === "marcelo_caminando" && (
              <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-stone-300">
                PASA ADELANTE HACIA EL ESCENARIO…
              </div>
            )}
          </div>
        ) : etapaIntro === "esperando_diapo" ? (
          <div className="pointer-events-auto flex flex-wrap items-end justify-between gap-3">
            <div className="hud-glass game-cut-sm border-l-4 border-cyan-400 px-4 py-2.5 text-xs text-stone-200">
              <div className="font-mono text-[9px] font-bold uppercase tracking-widest text-cyan-400">
                SALA LISTA · INICIO AUTOMÁTICO
              </div>
              <span>
                Camina y ubícate <strong className="text-white">frente al televisor</strong> para
                que el Prof. Marcelo Leiva inicie el protocolo de 5 minutos automáticamente.
              </span>
            </div>
            {tieneLaser && (
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onIniciarPrimeraDiapo();
                }}
                className="game-cut inline-flex items-center gap-2 bg-amber-500 px-5 py-2.5 font-game text-lg font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_25px_rgba(245,158,11,0.3)] hover:bg-amber-400"
              >
                <Crosshair className="h-4 w-4" /> INICIAR AHORA
              </button>
            )}
          </div>
        ) : etapaIntro === "protocolo_marcelo" ? (
          <div className="mx-auto max-w-3xl pb-3 text-center">
            <div className="font-game text-sm font-extrabold uppercase tracking-[0.22em] text-amber-400 drop-shadow">
              PROF. MARCELO LEIVA · PROTOCOLO DE DEFENSA
            </div>
            <p className="mt-1 text-lg font-medium text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
              “{DIALOGO_PROTOCOLO_MARCELO}”
            </p>
          </div>
        ) : etapaIntro === "activando_cronometro" ? (
          <div className="pb-4 text-center">
            <div className="hud-glass game-cut-sm inline-flex items-center gap-2.5 border-l-4 border-emerald-400 px-5 py-2.5">
              <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400" />
              <span className="font-game text-xl font-extrabold uppercase tracking-widest text-emerald-300">
                ACTIVANDO CRONÓMETRO · 05:00
              </span>
            </div>
          </div>
        ) : fase === "exposicion" ? (
          /* ==================== FASE 1: EXPOSICIÓN (ESQUINA INF-IZQ + HOTBAR INF-DER) ==================== */
          <div className="flex flex-wrap items-end justify-between gap-3">
            {/* INF-IZQ: STRIP DE VOZ / SUBTÍTULO EN VIVO + EDITOR PLEGABLE [T] */}
            <div className="pointer-events-auto w-full max-w-md space-y-1.5">
              {editorTextoAbierto && (
                <div className="hud-glass hud-animate-in game-cut-sm p-2.5 shadow-2xl">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-400">
                      TRANSCRIPCIÓN MANUAL · LÁMINA #{laminaActualNum}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditorTextoAbierto(false)}
                      className="text-stone-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    autoFocus
                    value={textoVozActual}
                    onChange={(e) => onCambiarTranscripcionManual(e.target.value)}
                    placeholder="Escribe lo que estás explicando en esta lámina..."
                    className="w-full border border-white/10 bg-black/75 px-2.5 py-1.5 text-xs text-stone-100 placeholder-stone-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              )}

              <div className="hud-glass game-cut-sm flex items-center justify-between gap-2.5 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-wider">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        microfonoActivo ? "animate-pulse bg-emerald-400" : "bg-stone-500"
                      }`}
                    />
                    <span className={microfonoActivo ? "text-emerald-300" : "text-stone-400"}>
                      {microfonoActivo ? "ESCUCHANDO EXPOSICIÓN" : "DICTADO EN PAUSA"}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-stone-200">
                    {textoVozActual || `Presiona [${tMic}] para hablar o [T] para escribir…`}
                  </p>
                </div>

                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    setEditorTextoAbierto((v) => !v);
                  }}
                  title="Abrir/cerrar cuadro de texto manual (tecla T)"
                  className={`inline-flex shrink-0 items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold uppercase transition ${
                    editorTextoAbierto
                      ? "bg-amber-500 text-stone-950"
                      : "bg-white/10 text-stone-200 hover:bg-amber-500/25 hover:text-amber-200"
                  }`}
                >
                  <Keyboard className="h-3 w-3" />
                  <span className="hud-keycap">T</span>
                </button>
              </div>
            </div>

            {/* INF-DER: HOTBAR / LOADOUT TÁCTICO FPS */}
            <div className="pointer-events-auto flex flex-col items-end gap-1.5">
              {/* Fila superior: Acciones tácticas */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    onRevisarAhora();
                  }}
                  disabled={revisandoExplicacion || !textoVozActual.trim()}
                  className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-amber-300 hover:border-amber-400/60 hover:bg-amber-500/15 disabled:opacity-35"
                >
                  {revisandoExplicacion ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  )}
                  REVISAR IA
                </button>

                <button
                  type="button"
                  onMouseEnter={reproducirHoverMenu}
                  onClick={() => {
                    reproducirClickMenu();
                    onPasarAPreguntas();
                  }}
                  className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-4 py-1.5 font-game text-base font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_24px_rgba(245,158,11,0.35)] hover:bg-amber-400"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> PREGUNTAS →
                </button>
              </div>

              {/* Fila inferior: Loadout (Láser / Sandbox) + Selector de Láminas */}
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {/* Slot de Equipamiento */}
                {modoJuego === "sandbox" ? (
                  <>
                    <div className="hud-glass game-cut-sm flex items-center gap-2 border-b-2 border-pink-500 px-3 py-1.5">
                      <span className="text-base leading-none">{infoObjeto?.emoji ?? "🔴"}</span>
                      <div>
                        <div className="font-mono text-[8px] uppercase text-pink-300">EQUIPADO</div>
                        <div className="font-game text-sm font-extrabold uppercase leading-none text-white">
                          {infoObjeto?.nombre ?? "LÁSER"}
                        </div>
                      </div>
                      <span className="hud-keycap">{tRueda}</span>
                    </div>
                    <div className="hud-glass game-cut-sm flex items-center gap-1.5 px-2.5 py-2 font-mono text-[10px] font-bold text-pink-200">
                      <span>👍</span>
                      <span className="hud-keycap">{tEmotes}</span>
                    </div>
                  </>
                ) : (
                  <div
                    className={`hud-glass game-cut-sm flex items-center gap-2 border-b-2 px-3 py-1.5 ${
                      laserActivo ? "border-red-500" : "border-amber-500/50"
                    }`}
                  >
                    <Crosshair
                      className={`h-4 w-4 ${laserActivo ? "text-red-400" : "text-amber-400"}`}
                    />
                    <div>
                      <div className="font-mono text-[8px] uppercase text-stone-400">
                        {tieneLaser ? "LÁSER EQUIPADO" : "PORTADOR LÁSER"}
                      </div>
                      <div className="font-game text-sm font-extrabold uppercase leading-none text-white">
                        {tieneLaser ? `ACTIVO [${tLaser}]` : nombrePortadorLaser}
                      </div>
                    </div>
                    {esLider && jugadoresSala.length > 1 && (
                      <select
                        value={jugadoresSala.find((j) => j.nombre === nombrePortadorLaser)?.id ?? ""}
                        onChange={(e) => e.target.value && onCederLaser(e.target.value)}
                        title="Ceder láser a otro expositor"
                        className="ml-1 border border-white/15 bg-black/80 px-1.5 py-0.5 font-mono text-[9px] text-amber-200 focus:outline-none"
                      >
                        {jugadoresSala.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.nombre}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {/* Control de Láminas [Q] 03/12 [E] */}
                <div className="hud-glass game-cut-sm flex items-center gap-1 px-1.5 py-1">
                  <button
                    type="button"
                    onClick={onLaminaAnterior}
                    disabled={!tieneLaser || laminaActualNum <= 1}
                    title={`Lámina anterior (${tAnt})`}
                    className="inline-flex items-center gap-0.5 px-1.5 py-1 text-stone-200 hover:bg-white/10 disabled:opacity-30"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span className="hud-keycap">{tAnt}</span>
                  </button>
                  <span className="font-game num-tabular px-2 text-lg font-extrabold text-white">
                    {String(laminaActualNum).padStart(2, "0")}
                    <span className="text-stone-500">/{String(totalLaminas).padStart(2, "0")}</span>
                  </span>
                  <button
                    type="button"
                    onClick={onLaminaSiguiente}
                    disabled={!tieneLaser || laminaActualNum >= totalLaminas}
                    title={`Siguiente lámina (${tSig})`}
                    className="inline-flex items-center gap-0.5 px-1.5 py-1 text-stone-200 hover:bg-white/10 disabled:opacity-30"
                  >
                    <span className="hud-keycap">{tSig}</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== FASE 2: INTERROGATORIO (ESTILO PERSONA / ACE ATTORNEY) ==================== */
          <div className="pointer-events-auto mx-auto w-full max-w-3xl">
            <div
              className="hud-glass game-cut space-y-3 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
              style={{
                borderLeftWidth: 4,
                borderLeftColor: profesorActual?.colorHex ?? "#f59e0b"
              }}
            >
              {/* Pregunta del profesor */}
              {cargandoPregunta ? (
                <div className="flex items-center gap-2 py-2 font-mono text-xs text-amber-300">
                  <Loader2 className="h-4 w-4 animate-spin" /> LA COMISIÓN ESTÁ FORMULANDO SU PREGUNTA…
                </div>
              ) : (
                profesorActual &&
                preguntaActual && (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {profesorActual.id === "profeseba" && (
                          <img
                            src={profeSebaImg}
                            alt="Profe Seba"
                            className="h-8 w-8 border border-pink-500 object-cover"
                          />
                        )}
                        <div>
                          <div
                            className="font-game text-lg font-extrabold uppercase leading-none"
                            style={{ color: profesorActual.colorHex }}
                          >
                            {profesorActual.nombre}
                          </div>
                          <div className="font-mono text-[9px] uppercase tracking-wider text-stone-400">
                            {profesorActual.cargo}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase">
                        <span className="bg-white/10 px-2 py-0.5 text-stone-300">
                          {cantidadLaminasVistas}{" "}
                          {cantidadLaminasVistas === 1 ? "LÁMINA VISTA" : "LÁMINAS VISTAS"}
                        </span>
                        <span className="bg-amber-500/20 px-2 py-0.5 text-amber-300">
                          {preguntaActual.sinDudas ? "SIN DUDAS" : preguntaActual.referencia}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-[15px] font-medium leading-snug text-white">
                      “{preguntaActual.pregunta}”
                    </p>
                  </div>
                )
              )}

              {/* Sin dudas / Evaluación con Sello de Nota / Respuesta */}
              {preguntaActual?.sinDudas ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                  <span className="font-mono text-[11px] text-emerald-300">
                    ✓ ESTE EVALUADOR NO TIENE DUDAS CON LO EXPUESTO.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onVolverAExposicion}
                      className="hud-glass game-cut-sm px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-amber-400"
                    >
                      SEGUIR EXPONIENDO
                    </button>
                    <button
                      type="button"
                      onClick={onSiguientePregunta}
                      className="game-cut-sm inline-flex items-center gap-1 bg-amber-500 px-4 py-1.5 font-game text-base font-extrabold uppercase text-stone-950 hover:bg-amber-400"
                    >
                      SIGUIENTE JUEZ <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : ultimaEvaluacion ? (
                <div className="space-y-3 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-500/10 p-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-semibold text-emerald-200">
                        “{ultimaEvaluacion.replicaBreve}”
                      </div>
                      <p className="text-[11px] text-stone-200">
                        <strong className="text-emerald-400">✓ FORTALEZAS:</strong>{" "}
                        {ultimaEvaluacion.fortalezas}
                      </p>
                      <p className="text-[11px] text-stone-300">
                        <strong className="text-amber-300">→ MEJORAR:</strong>{" "}
                        {ultimaEvaluacion.mejoras}
                      </p>
                    </div>
                    <div className="game-cut-sm num-tabular border border-emerald-400/50 bg-black/75 px-4 py-1.5 text-center">
                      <div className="font-mono text-[9px] uppercase text-emerald-400">NOTA</div>
                      <div className="font-game text-4xl font-extrabold leading-none text-white">
                        {ultimaEvaluacion.nota.toFixed(1)}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={onFinalizarDefensa}
                      className="hud-glass game-cut-sm inline-flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-amber-400"
                    >
                      <Flag className="h-3.5 w-3.5" /> VER BOLETA FINAL
                    </button>
                    <button
                      type="button"
                      onClick={onSiguientePregunta}
                      className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-5 py-2 font-game text-lg font-extrabold uppercase text-stone-950 hover:bg-amber-400"
                    >
                      SIGUIENTE PREGUNTA <ChevronRight className="h-4 w-4" />
                      <span className="hud-keycap">ENTER</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 border-t border-white/10 pt-2.5">
                  <textarea
                    rows={2}
                    value={
                      transcripcionParcial
                        ? `${respuestaUsuario} ${transcripcionParcial}`.trim()
                        : respuestaUsuario
                    }
                    onChange={(e) => onCambiarRespuestaUsuario(e.target.value)}
                    placeholder="Responde por micrófono o escribe tu defensa técnica aquí... (Enter para enviar, Shift+Enter salto de línea)"
                    className="w-full border border-white/15 bg-black/70 px-3 py-2 text-xs text-white placeholder-stone-500 focus:border-amber-400 focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onToggleMicrofono}
                      className={`game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[10px] font-bold uppercase ${
                        microfonoActivo
                          ? "bg-emerald-500 text-stone-950"
                          : "hud-glass text-stone-200 hover:border-amber-400/60"
                      }`}
                    >
                      {microfonoActivo ? (
                        <Mic className="h-3.5 w-3.5 animate-pulse" />
                      ) : (
                        <MicOff className="h-3.5 w-3.5 text-rose-400" />
                      )}
                      {microfonoActivo ? "ESCUCHANDO" : "RESPONDER POR VOZ"}
                      <span className="hud-keycap">{tMic}</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={onFinalizarDefensa}
                        className="hud-glass game-cut-sm px-3 py-2 font-mono text-[10px] font-bold uppercase text-stone-400 hover:text-white"
                      >
                        TERMINAR
                      </button>
                      <button
                        type="button"
                        onClick={onEnviarRespuesta}
                        disabled={
                          evaluandoRespuesta ||
                          cargandoPregunta ||
                          (!respuestaUsuario.trim() && !transcripcionParcial.trim())
                        }
                        className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-5 py-2 font-game text-lg font-extrabold uppercase text-stone-950 hover:bg-amber-400 disabled:opacity-35"
                      >
                        {evaluandoRespuesta ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        ENVIAR RESPUESTA
                        <span className="hud-keycap">ENTER</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
