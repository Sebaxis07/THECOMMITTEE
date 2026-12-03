import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { HudDefensa, type AlertaEnVivo } from "./components/HudDefensa";
import { HudJurado } from "./components/HudJurado";
import { HudPitch } from "./components/HudPitch";
import { LobbySala } from "./components/LobbySala";
import { MenuPartidas } from "./components/MenuPartidas";
import { MenuPausaModal } from "./components/MenuPausaModal";
import { PitchReportModal } from "./components/PitchReportModal";
import {
  NotebookJuezPvp,
  PanelInterrogacionExpositorPvp,
  type TabNotebookJuez
} from "./components/NotebookJuezPvp";
import { PanelAmigos } from "./components/PanelAmigos";
import { PanelAvatar } from "./components/PanelAvatar";
import { PanelControles } from "./components/PanelControles";
import { PantallaBienvenida } from "./components/PantallaBienvenida";
import {
  ResumenDefensaModal,
  type RegistroPreguntaRespuesta
} from "./components/ResumenDefensaModal";
import {
  OPCIONES_EMOTES_SANDBOX,
  RuedaEmotesSandbox
} from "./components/RuedaEmotesSandbox";
import {
  OPCIONES_RUEDA_SANDBOX,
  RuedaObjetosSandbox
} from "./components/RuedaObjetosSandbox";
import {
  HistoriaImagenesInomitible,
  ModalPinSecreto,
  PIN_SECRETO_CORRECTO
} from "./components/SecretoProfeSebaOverlay";
import {
  cargarAvatar,
  guardarAvatar,
  type ConfigAvatar
} from "./lib/avatarConfig";
import {
  actualizarBoletaGuardada,
  descargarBoletaArchivo,
  eliminarBoletaGuardada,
  guardarBoleta,
  listarBoletasGuardadas,
  type BoletaGuardada
} from "./lib/boletasStorage";
import {
  cargarEstadoMisiones,
  reclamarMision,
  reclamarTodasLasMisiones,
  registrarEventoMision,
  type EstadoMisionesJugador,
  type MisionActiva,
  type TipoEventoMision
} from "./lib/misionesSistema";
import {
  estimarComprensionLocal,
  type EstadoReaccionDocente,
  type MapaReaccionesDocentes
} from "./lib/comprensionComision";
import {
  COMISION_EVALUADORA,
  generarDialogoMarceloLeiva,
  PROFE_SEBA,
  type ProfesorId
} from "./lib/contextoProyecto";
import {
  cargarControles,
  formatearTecla,
  guardarControles,
  type ConfigControles
} from "./lib/controlesConfig";
import {
  bloquearUsuarioSocial,
  cerrarSesionSocial,
  desbloquearUsuarioSocial,
  eliminarAmigoSocial,
  enviarAccionSalaSocial,
  enviarSolicitudAmistad,
  obtenerEstadoSocial,
  reportarPresenciaSocial,
  responderNotificacionSalaSocial,
  responderSolicitudAmistad,
  validarSesionSocial
} from "./lib/socialCliente";
import type { EstadoSocialCliente, UsuarioSocialPublico } from "./lib/socialTipos";
import {
  reproducirBipCronometro,
  reproducirCanastaBasquet,
  reproducirClickPresentador,
  reproducirGolpeProfesor,
  reproducirGolpesPuerta,
  reproducirLanzamiento,
  reproducirNotificacionSala,
  reproducirSonidoBebida
} from "./lib/sonidosEfectos";
import {
  cargarHistorialPreguntasPdf,
  registrarPreguntaPdf,
  seleccionarObjetivoPregunta
} from "./lib/diversidadPreguntas";
import {
  analizarCopilotoJuezPvp,
  construirInformeFallbackLocal,
  evaluarRespuestaComision,
  generarInformeFinalDefensa,
  generarPreguntaComision,
  revisarExplicacionEnVivo,
  sugerirRepreguntaFocalizadaPvp,
  type InformeFinalDefensaIa,
  type ModeloFireworksId,
  type ResultadoCopilotoJuezPvp,
  type ResultadoEvaluacion,
  type ResultadoPregunta,
  type ResultadoRepreguntaPvp,
  type UsoPresupuesto
} from "./lib/fireworksCliente";
import {
  acumularTiempoLamina,
  calcularResumenTemporal,
  DIALOGO_PROTOCOLO_MARCELO,
  inferirTituloLamina
} from "./lib/tiemposDefensa";
import {
  actualizarMetricasPublicoPitch,
  calcularPitchReport,
  cantidadEspectadoresPorDensidad,
  DIALOGO_PRESENTADOR_PITCH,
  elegirEventoDinamicoPitch,
  ESPECIALISTAS_PITCH,
  type EventoDinamicoPitch,
  type MetricasPublicoPitch,
  type PuntoCurvaAtencion,
  type TipoEventoDinamicoPitch
} from "./lib/pitchLogica";
import {
  calcularMetricasParticipacion,
  elegirExpositorParaBotIA
} from "./lib/pvpLogica";
import {
  crearPresentacionDemo,
  intentarCargarPdfPublico,
  type PresentacionCargada
} from "./lib/pdfLector";
import {
  eliminarProyecto,
  guardarProyectoPdf,
  listarProyectosGuardados,
  marcarProyectoPredeterminado,
  proyectoAPresentacion,
  renombrarProyecto,
  type ProyectoGuardado
} from "./lib/proyectosStorage";
import {
  activarSecretoSala,
  actualizarAvatarSala,
  agregarNpcSala,
  asignarLaserSala,
  asignarRolJugadorSala,
  cambiarEtapaSala,
  cambiarListoSala,
  cambiarVisibilidadSala,
  cerrarTurnoInterrogacionPvp,
  crearSala,
  enviarEventoSandbox,
  enviarMensajeInterrogacionPvp,
  iniciarInterrogacionPvp,
  iniciarSalaDefensa,
  obtenerLaminasSala,
  quitarNpcSala,
  reportarParticipacionPvp,
  salirDeSala,
  sincronizarEstadoSala,
  subirLaminasSala,
  suscribirEventosSala,
  terminarExposicionPvp,
  unirseASala
} from "./lib/salasCliente";
import {
  asignarPerfilNpc,
  generarIntervencionNpc,
  responderComoNpcExpositor
} from "./lib/npcSimulador";
import {
  resolverReglasSala,
  type EventoSandboxRed,
  type SalaDefensa,
  type TipoEmoteSandbox,
  type TipoObjetoSandbox
} from "./lib/salasTipos";
import { ControladorVozEquipo } from "./lib/vozEquipoWebRtc";
import { ControladorMicrofono, detenerVoz, hablarComoProfesor } from "./lib/vozNavegador";
import {
  Auditorio3D,
  type EtapaIntro3D,
  type FaseSecreto3D,
  type ModoCamara3D
} from "./scene/Auditorio3D";
import { AuditorioPitch3D } from "./scene/AuditorioPitch3D";
import {
  EscenaMenu3D,
  type EnfoqueCamaraAvatar,
  type ModoCamaraMenu3D
} from "./scene/EscenaMenu3D";

const USO_INICIAL: UsoPresupuesto = {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
  costoEstimadoUsd: 0,
  llamadas: 0
};

type FaseApp =
  | "bienvenida"
  | "menu_partidas"
  | "lobby"
  | "exposicion"
  | "preguntas"
  | "resumen";

function obtenerOGenerarJugadorId(): string {
  const existente = sessionStorage.getItem("defensa3d_jugador_id");
  if (existente) return existente;
  const nuevo = crypto.randomUUID();
  sessionStorage.setItem("defensa3d_jugador_id", nuevo);
  return nuevo;
}

export default function App() {
  const [jugadorId] = useState<string>(() => obtenerOGenerarJugadorId());
  const [nombreJugador, setNombreJugador] = useState<string>(
    () => localStorage.getItem("defensa3d_nombre_jugador") ?? ""
  );
  const [usuarioSocial, setUsuarioSocial] = useState<UsuarioSocialPublico | null>(null);
  const [estadoSocial, setEstadoSocial] = useState<EstadoSocialCliente | null>(null);
  const [panelAmigosAbierto, setPanelAmigosAbierto] = useState(false);

  const [fase, setFase] = useState<FaseApp>("bienvenida");
  const [sala, setSala] = useState<SalaDefensa | null>(null);
  const [errorLobby, setErrorLobby] = useState<string | null>(null);

  const [presentacion, setPresentacion] = useState<PresentacionCargada | null>(null);
  const [proyectosGuardados, setProyectosGuardados] = useState<ProyectoGuardado[]>([]);
  const [proyectoActivoId, setProyectoActivoId] = useState<string | null>(null);
  const [laminaIdx, setLaminaIdx] = useState(0);
  const [laminasVistas, setLaminasVistas] = useState<number[]>([0]);

  // Configuración Fireworks y ahorro
  const [modelo, setModelo] = useState<ModeloFireworksId>(
    "accounts/fireworks/models/deepseek-v4p1-flash"
  );
  const [apiKeyOpcional, setApiKeyOpcional] = useState("");
  const [topeUsd, setTopeUsd] = useState(0.15);
  const [monitorAutomatico, setMonitorAutomatico] = useState(true);
  const [uso, setUso] = useState<UsoPresupuesto>(USO_INICIAL);

  // Controles personalizables + modal global + menú de pausa [ESC]
  const [controles, setControles] = useState<ConfigControles>(() => cargarControles());
  const [modalControlesAbierto, setModalControlesAbierto] = useState(false);
  const [menuPausaAbierto, setMenuPausaAbierto] = useState(false);
  const prevPointerLockRef = useRef(false);

  // Avatar personalizable + modal desde Lobby + cámara zoom en menú
  const [avatar, setAvatar] = useState<ConfigAvatar>(() => cargarAvatar());
  const [modalAvatarAbierto, setModalAvatarAbierto] = useState(false);
  const [enEditorAvatarMenu, setEnEditorAvatarMenu] = useState(false);
  const [enfoqueAvatarMenu, setEnfoqueAvatarMenu] = useState<EnfoqueCamaraAvatar>("cuerpo");
  const [saludoAvatarTrigger, setSaludoAvatarTrigger] = useState(0);

  const handleCambiarControles = useCallback((nuevo: ConfigControles) => {
    setControles(guardarControles(nuevo));
  }, []);

  const handleCambiarAvatar = useCallback(
    (nuevo: ConfigAvatar) => {
      const guardado = guardarAvatar(nuevo);
      setAvatar(guardado);
      if (salaIdRef.current) {
        void actualizarAvatarSala(salaIdRef.current, jugadorId, guardado).catch(() => {});
      }
    },
    [jugadorId]
  );

  const abrirModalControles = useCallback(() => {
    if (document.pointerLockElement) document.exitPointerLock();
    setModalControlesAbierto(true);
  }, []);

  // Escena 3D y audio
  const [etapaIntro, setEtapaIntro] = useState<EtapaIntro3D>("pasillo");
  const [faseSecreto, setFaseSecreto] = useState<FaseSecreto3D>("oculto");
  const [cercaSecreto, setCercaSecreto] = useState(false);
  const [modalPinAbierto, setModalPinAbierto] = useState(false);
  const [ruedaAbierta, setRuedaAbierta] = useState(false);
  const [objetoEquipado, setObjetoEquipado] = useState<TipoObjetoSandbox>("laser");
  const [ruedaEmotesAbierta, setRuedaEmotesAbierta] = useState(false);
  const [emoteSeleccionado, setEmoteSeleccionado] = useState<TipoEmoteSandbox | null>("pulgar");
  const [emoteLocalDisparado, setEmoteLocalDisparado] = useState<{
    emote: TipoEmoteSandbox;
    _seq: number;
  } | null>(null);
  const emoteSeqRef = useRef(0);
  const [eventoSandboxRemoto, setEventoSandboxRemoto] = useState<
    (EventoSandboxRed & { _seq: number }) | null
  >(null);
  const [reaccionGolpeToast, setReaccionGolpeToast] = useState<string | null>(null);
  const sandboxSeqRef = useRef(0);

  // Estado UI específico de Defensa PvP / Jurado (Notebook del Juez + revelación de rol)
  const [notebookAbierto, setNotebookAbierto] = useState(false);
  const [notebookTab, setNotebookTab] = useState<TabNotebookJuez>("ia");
  const [revelacionRolPvp, setRevelacionRolPvp] = useState<{
    rol: "expositor" | "juez";
    puesto?: number;
  } | null>(null);
  const [copilotoPvp, setCopilotoPvp] = useState<ResultadoCopilotoJuezPvp | null>(null);
  const [cargandoCopilotoPvp, setCargandoCopilotoPvp] = useState(false);
  const [repreguntaPvp, setRepreguntaPvp] = useState<ResultadoRepreguntaPvp | null>(null);
  const [cargandoRepreguntaPvp, setCargandoRepreguntaPvp] = useState(false);
  const [npcExpositorHablando, setNpcExpositorHablando] = useState<string | null>(null);
  const caminataNpcDisparadaRef = useRef(false);
  const ultimoMsgRespondidoNpcRef = useRef<string | null>(null);
  const turnoNpcJuezKeyRef = useRef<string | null>(null);
  const cierreTurnoNpcJuezRef = useRef<string | null>(null);

  const [cercaDePuerta, setCercaDePuerta] = useState(false);
  const [progresoTocarPuerta, setProgresoTocarPuerta] = useState(0);
  const [promptInteraccionLobby, setPromptInteraccionLobby] = useState<{
    tecla: string;
    accion: string;
  } | null>(null);
  const [laminaEnsayoLobbyIdx, setLaminaEnsayoLobbyIdx] = useState(0);
  const [dialogoMarcelo, setDialogoMarcelo] = useState("");
  const [modoCamara, setModoCamara] = useState<ModoCamara3D>("primera_persona");
  const [pointerLockActivo, setPointerLockActivo] = useState(false);
  const [laserActivo, setLaserActivo] = useState(false);
  const [silenciado, setSilenciado] = useState(false);
  const [profesorActivoId, setProfesorActivoId] = useState<ProfesorId | null>(null);
  const [profesorHablando, setProfesorHablando] = useState(false);
  const [alertaProfesorId, setAlertaProfesorId] = useState<ProfesorId | null>(null);

  // Micrófono dictado IA y transcripción
  const micRef = useRef<ControladorMicrofono | null>(null);
  const [microfonoActivo, setMicrofonoActivo] = useState(false);

  // Chat de voz en vivo entre compañeros (WebRTC)
  const vozEquipoRef = useRef<ControladorVozEquipo | null>(null);
  const [vozEquipoConectada, setVozEquipoConectada] = useState(false);
  const [vozEquipoMute, setVozEquipoMute] = useState(false);
  const [vozEquipoPeers, setVozEquipoPeers] = useState(0);
  const [errorVozEquipo, setErrorVozEquipo] = useState<string | null>(null);
  const [transcripcionLamina, setTranscripcionLamina] = useState("");
  const [transcripcionParcial, setTranscripcionParcial] = useState("");
  const [transcripcionGlobal, setTranscripcionGlobal] = useState<string[]>([]);
  const [alertas, setAlertas] = useState<AlertaEnVivo[]>([]);
  const [comprensionComision, setComprensionComision] = useState(68);
  const [reaccionesDocentes, setReaccionesDocentes] = useState<MapaReaccionesDocentes>({});
  const [revisandoExplicacion, setRevisandoExplicacion] = useState(false);

  // Ronda de preguntas
  const [turnoProfesorIdx, setTurnoProfesorIdx] = useState(0);
  const [preguntaActual, setPreguntaActual] = useState<ResultadoPregunta | null>(null);
  const [cargandoPregunta, setCargandoPregunta] = useState(false);
  const [respuestaUsuario, setRespuestaUsuario] = useState("");
  const [evaluandoRespuesta, setEvaluandoRespuesta] = useState(false);
  const [ultimaEvaluacion, setUltimaEvaluacion] = useState<ResultadoEvaluacion | null>(null);
  const [historialPreguntas, setHistorialPreguntas] = useState<RegistroPreguntaRespuesta[]>([]);
  const laminasYaPreguntadasRef = useRef<number[]>([]);
  const angulosUsadosRef = useRef<string[]>([]);

  // Cronómetros (global 05:00 + por lámina acumulativo) e informe final IA
  const [segundos, setSegundos] = useState(0);
  const [segundosLaminaActual, setSegundosLaminaActual] = useState(0);
  const [tiemposPorLamina, setTiemposPorLamina] = useState<Record<number, number>>({});
  const [transcripcionPorLamina, setTranscripcionPorLamina] = useState<Record<number, string>>({});
  const [informeFinalIa, setInformeFinalIa] = useState<InformeFinalDefensaIa | null>(null);
  const [cargandoInformeIa, setCargandoInformeIa] = useState(false);
  const [boletasGuardadas, setBoletasGuardadas] = useState<BoletaGuardada[]>(() =>
    listarBoletasGuardadas()
  );
  const [boletaAbiertaId, setBoletaAbiertaId] = useState<string | null>(null);
  const [boletaSesionId, setBoletaSesionId] = useState<string | null>(null);
  const [estadoMisiones, setEstadoMisiones] = useState<EstadoMisionesJugador>(() =>
    cargarEstadoMisiones(localStorage.getItem("defensa3d_nombre_jugador"))
  );
  const [toastMision, setToastMision] = useState<MisionActiva | null>(null);
  const toastMisionTimerRef = useRef<number | null>(null);

  // Estado específico de THE COMMITTEE — MODO PITCH
  const [pitchEnBackstage, setPitchEnBackstage] = useState(true);
  const [pitchAplaudiendo, setPitchAplaudiendo] = useState(false);
  const [metricasPitch, setMetricasPitch] = useState<MetricasPublicoPitch>({
    atencion: 78,
    comprension: 74,
    interes: 76,
    estadoAnimo: "curioso",
    mensajeEstado: "El público espera el inicio de tu Pitch."
  });
  const [curvaAtencionPitch, setCurvaAtencionPitch] = useState<PuntoCurvaAtencion[]>([
    { segundo: 0, atencion: 78, interes: 76 }
  ]);
  const [eventoPitchActivo, setEventoPitchActivo] = useState<EventoDinamicoPitch | null>(null);
  const [eventosPitchOcurridos, setEventosPitchOcurridos] = useState<TipoEventoDinamicoPitch[]>([]);
  const pitchAnuncioDisparadoRef = useRef(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);

  const usuarioMisionesKey = usuarioSocial?.codigoId || nombreJugador || "INVITADO";
  useEffect(() => {
    setEstadoMisiones(cargarEstadoMisiones(usuarioMisionesKey));
  }, [usuarioMisionesKey]);

  const registrarProgresoMision = useCallback(
    (evento: TipoEventoMision, cantidad = 1) => {
      setEstadoMisiones((prev) => {
        const { estadoActualizado, recienCompletadas } = registrarEventoMision(
          prev,
          evento,
          cantidad
        );
        if (recienCompletadas.length > 0) {
          setToastMision(recienCompletadas[0]);
          reproducirNotificacionSala(false);
          if (toastMisionTimerRef.current) window.clearTimeout(toastMisionTimerRef.current);
          toastMisionTimerRef.current = window.setTimeout(() => setToastMision(null), 4200);
        }
        return estadoActualizado;
      });
    },
    []
  );

  const faseRef = useRef(fase);
  faseRef.current = fase;
  const etapaIntroRef = useRef(etapaIntro);
  etapaIntroRef.current = etapaIntro;
  const parcialRef = useRef(transcripcionParcial);
  parcialRef.current = transcripcionParcial;
  const salaIdRef = useRef<string | null>(null);
  salaIdRef.current = sala?.id ?? null;
  const cinematicaPuertaDisparadaRef = useRef(false);
  const protocoloMarceloDisparadoRef = useRef(false);
  const secretoDisparadoRef = useRef(false);
  const laminasDescargadasSalaRef = useRef<string | null>(null);

  const iniciarSecuenciaSecretaLocal = useCallback(() => {
    if (secretoDisparadoRef.current) return;
    secretoDisparadoRef.current = true;
    if (document.pointerLockElement) document.exitPointerLock();
    setModalPinAbierto(false);
    setCercaSecreto(false);
    detenerVoz();
    setFaseSecreto("historia");
  }, []);

  const handleTerminarHistoriaSecreta = useCallback(() => {
    setFaseSecreto("entrada_puerta");
    setProfesorActivoId("profeseba");
    setProfesorHablando(true);
    reproducirGolpesPuerta(silenciado);

    const fraseEntrada =
      "Permiso... llegó el cuarto miembro de la comisión. Prepárense.";
    let avanzo = false;
    const iniciarCaminata = () => {
      if (avanzo) return;
      avanzo = true;
      setProfesorHablando(false);
      setFaseSecreto("caminando");
      window.setTimeout(() => {
        setProfesorActivoId(null);
        setFaseSecreto("activo");
      }, 2700);
    };

    window.setTimeout(() => {
      hablarComoProfesor(fraseEntrada, PROFE_SEBA, silenciado, () => {
        window.setTimeout(iniciarCaminata, 400);
      });
      window.setTimeout(iniciarCaminata, 4200);
    }, 550);
  }, [silenciado]);

  const ejecutarCinematicaPuertaLocal = useCallback(
    (cantidadJugadores: number) => {
      if (cinematicaPuertaDisparadaRef.current) return;
      cinematicaPuertaDisparadaRef.current = true;
      setEtapaIntro("tocando_puerta");
      setCercaDePuerta(false);
      setProgresoTocarPuerta(0);
      reproducirGolpesPuerta(silenciado);

      const texto = generarDialogoMarceloLeiva(cantidadJugadores);
      setDialogoMarcelo(texto);

      const profMarcelo =
        COMISION_EVALUADORA.find((p) => p.id === "presidente") ?? COMISION_EVALUADORA[2];

      window.setTimeout(() => {
        setEtapaIntro("bienvenida_marcelo");
        setProfesorActivoId("presidente");
        setProfesorHablando(true);

        let avanzo = false;
        const avanzarACaminata = () => {
          if (avanzo) return;
          avanzo = true;
          setProfesorHablando(false);
          setEtapaIntro("marcelo_caminando");
          window.setTimeout(() => {
            setProfesorActivoId(null);
            setEtapaIntro((prev) => (prev === "exposicion" ? prev : "esperando_diapo"));
          }, 2800);
        };

        hablarComoProfesor(texto, profMarcelo, silenciado, () => {
          window.setTimeout(avanzarACaminata, 450);
        });
        window.setTimeout(avanzarACaminata, 6500);
      }, 1150);
    },
    [silenciado]
  );

  const ejecutarProtocoloMarceloLocal = useCallback(
    (propagarASala = true) => {
      if (protocoloMarceloDisparadoRef.current) return;
      protocoloMarceloDisparadoRef.current = true;
      detenerVoz();
      setEtapaIntro("protocolo_marcelo");
      setProfesorActivoId("presidente");
      setProfesorHablando(true);
      if (propagarASala && salaIdRef.current) {
        void cambiarEtapaSala(salaIdRef.current, "protocolo_marcelo").catch(() => {});
      }

      const profMarcelo =
        COMISION_EVALUADORA.find((p) => p.id === "presidente") ?? COMISION_EVALUADORA[2];

      let pasoCronometro = false;
      const activarCronometroYComenzar = () => {
        if (pasoCronometro) return;
        pasoCronometro = true;
        setProfesorHablando(false);
        setEtapaIntro("activando_cronometro");
        reproducirBipCronometro(silenciado);
        if (propagarASala && salaIdRef.current) {
          void cambiarEtapaSala(salaIdRef.current, "activando_cronometro").catch(() => {});
        }
        window.setTimeout(() => {
          setProfesorActivoId(null);
          setLaminaIdx(0);
          setLaminasVistas([0]);
          setSegundos(0);
          setSegundosLaminaActual(0);
          setTiemposPorLamina({});
          setTranscripcionPorLamina({});
          setEtapaIntro("exposicion");
          if (propagarASala && salaIdRef.current) {
            void cambiarEtapaSala(salaIdRef.current, "exposicion", 0).catch(() => {});
          }
        }, 1450);
      };

      hablarComoProfesor(DIALOGO_PROTOCOLO_MARCELO, profMarcelo, silenciado, () => {
        window.setTimeout(activarCronometroYComenzar, 350);
      });
      // Respaldo de seguridad si el navegador no dispara onend de TTS
      window.setTimeout(activarCronometroYComenzar, 10800);
    },
    [silenciado]
  );

  // Restaurar sesión social guardada al abrir la app
  useEffect(() => {
    let activo = true;
    void validarSesionSocial().then((u) => {
      if (!activo || !u) return;
      setUsuarioSocial(u);
      setNombreJugador(u.alias);
      localStorage.setItem("defensa3d_nombre_jugador", u.alias);
      setFase((prev) => (prev === "bienvenida" ? "menu_partidas" : prev));
    });
    return () => {
      activo = false;
    };
  }, []);

  // Sincronización periódica de estado social (amigos en línea, solicitudes e invitaciones)
  useEffect(() => {
    if (!usuarioSocial) {
      setEstadoSocial(null);
      return;
    }
    let vivo = true;
    const refrescar = async () => {
      await reportarPresenciaSocial(sala?.id ?? null, sala?.nombreSala ?? null);
      try {
        const est = await obtenerEstadoSocial();
        if (vivo) setEstadoSocial(est);
      } catch {
        // noop
      }
    };
    void refrescar();
    const id = window.setInterval(() => void refrescar(), 4000);
    return () => {
      vivo = false;
      window.clearInterval(id);
    };
  }, [usuarioSocial, sala?.id, sala?.nombreSala]);

  // Autocarga de proyectos guardados en IndexedDB (o fallback a public/presentacion.pdf)
  useEffect(() => {
    let vivo = true;
    void listarProyectosGuardados().then((lista) => {
      if (!vivo) return;
      setProyectosGuardados(lista);
      if (lista.length > 0) {
        const activo = lista.find((p) => p.esPredeterminado) ?? lista[0];
        setProyectoActivoId(activo.id);
        setPresentacion(proyectoAPresentacion(activo));
        return;
      }
      void intentarCargarPdfPublico().then((cargada) => {
        if (vivo && cargada) setPresentacion(cargada);
      });
    });
    return () => {
      vivo = false;
    };
  }, []);

  const handleGuardarNuevoProyecto = useCallback(
    async (pres: PresentacionCargada, titulo?: string) => {
      const { proyecto, lista } = await guardarProyectoPdf(pres, titulo);
      setProyectosGuardados(lista);
      setProyectoActivoId(proyecto.id);
      setPresentacion(proyectoAPresentacion(proyecto));
    },
    []
  );

  const handleSeleccionarProyecto = useCallback(async (proyecto: ProyectoGuardado) => {
    const lista = await marcarProyectoPredeterminado(proyecto.id);
    if (lista.length > 0) setProyectosGuardados(lista);
    setProyectoActivoId(proyecto.id);
    setPresentacion(proyectoAPresentacion(proyecto));
  }, []);

  const handleRenombrarProyecto = useCallback(async (id: string, nuevoTitulo: string) => {
    const lista = await renombrarProyecto(id, nuevoTitulo);
    setProyectosGuardados(lista);
  }, []);

  const handleEliminarProyecto = useCallback(
    async (id: string) => {
      const lista = await eliminarProyecto(id);
      setProyectosGuardados(lista);
      if (proyectoActivoId === id) {
        const sig = lista[0] ?? null;
        setProyectoActivoId(sig?.id ?? null);
        setPresentacion(sig ? proyectoAPresentacion(sig) : null);
      }
    },
    [proyectoActivoId]
  );

  // Suscripción SSE en tiempo real a la sala activa
  useEffect(() => {
    if (!sala?.id) return;
    const unsub = suscribirEventosSala(
      sala.id,
      (salaActualizada) => {
        setSala(salaActualizada);

        // Descargar las diapositivas reales subidas por el anfitrión si aún no las tenemos
        if (
          salaActualizada.tieneLaminasServidor &&
          salaActualizada.anfitrionId !== jugadorId &&
          laminasDescargadasSalaRef.current !== salaActualizada.id
        ) {
          laminasDescargadasSalaRef.current = salaActualizada.id;
          void obtenerLaminasSala(salaActualizada.id)
            .then((res) => {
              if (res.laminas.length > 0) {
                setPresentacion({
                  nombreArchivo: res.nombrePdf,
                  laminas: res.laminas
                });
              }
            })
            .catch(() => {
              laminasDescargadasSalaRef.current = null;
            });
        }

        // Si otro jugador (con láser) cambió de lámina, sincronizar
        if (salaActualizada.portadorLaserId !== jugadorId) {
          setLaminaIdx(salaActualizada.laminaIdx);
        }

        // Si la sala pasó a "en_curso" desde el lobby interactivo, transición continua sin cambiar de mapa
        if (salaActualizada.estado === "en_curso" && faseRef.current === "lobby") {
          cinematicaPuertaDisparadaRef.current = false;
          protocoloMarceloDisparadoRef.current = false;
          setPromptInteraccionLobby(null);
          setSegundos(0);
          setModoCamara("primera_persona");
          reproducirNotificacionSala(silenciado);
          if (salaActualizada.modoJuego === "pvp") {
            const yoEnSala = salaActualizada.jugadores.find((j) => j.id === jugadorId);
            const rol = yoEnSala?.rolPvp ?? "expositor";
            setRevelacionRolPvp({ rol, puesto: yoEnSala?.puestoComision });
            window.setTimeout(() => setRevelacionRolPvp(null), 3600);
          }
          setFase("exposicion");
          window.setTimeout(() => {
            ejecutarCinematicaPuertaLocal(salaActualizada.jugadores.length);
          }, 550);
        }

        // Si alguien en la sala desbloqueó el secreto PIN 6767 en modo Sandbox, disparar para todos
        if (
          salaActualizada.modoJuego === "sandbox" &&
          salaActualizada.profeSebaDesbloqueado &&
          !secretoDisparadoRef.current
        ) {
          iniciarSecuenciaSecretaLocal();
        }

        // Sincronizar cinemática de puerta e inicio de Diapositiva 1 para todos
        if (faseRef.current === "exposicion" || faseRef.current === "preguntas") {
          if (
            salaActualizada.etapaIntro === "tocando_puerta" &&
            etapaIntroRef.current === "pasillo"
          ) {
            ejecutarCinematicaPuertaLocal(salaActualizada.jugadores.length);
          } else if (
            salaActualizada.etapaIntro === "esperando_diapo" &&
            etapaIntroRef.current === "pasillo"
          ) {
            detenerVoz();
            setProfesorActivoId(null);
            setProfesorHablando(false);
            setEtapaIntro("esperando_diapo");
          } else if (
            salaActualizada.etapaIntro === "protocolo_marcelo" &&
            etapaIntroRef.current === "esperando_diapo"
          ) {
            ejecutarProtocoloMarceloLocal(false);
          } else if (
            salaActualizada.etapaIntro === "exposicion" &&
            etapaIntroRef.current !== "exposicion"
          ) {
            detenerVoz();
            setProfesorActivoId(null);
            setProfesorHablando(false);
            setLaminaIdx(salaActualizada.laminaIdx);
            setLaminasVistas([salaActualizada.laminaIdx]);
            setSegundos(0);
            setSegundosLaminaActual(0);
            setTiemposPorLamina({});
            setEtapaIntro("exposicion");
          }
        }
      },
      () => {
        vozEquipoRef.current?.desconectar();
        vozEquipoRef.current = null;
        setVozEquipoConectada(false);
        setVozEquipoPeers(0);
        setSala(null);
        setFase("menu_partidas");
      },
      (senal) => {
        void vozEquipoRef.current?.procesarSenal(senal);
      },
      (evSandbox) => {
        if (evSandbox.de === jugadorId) return;
        sandboxSeqRef.current += 1;
        setEventoSandboxRemoto({ ...evSandbox, _seq: sandboxSeqRef.current });
        if (evSandbox.subtipo === "golpe_profesor") {
          reproducirGolpeProfesor(silenciado, evSandbox.objeto === "tomate");
          const prof = [...COMISION_EVALUADORA, PROFE_SEBA].find(
            (p) => p.id === evSandbox.profesorId
          );
          if (prof) {
            setReaccionGolpeToast(
              `${evSandbox.autorNombre} le dio a ${prof.nombre} — “¡Oiga, más respeto con la comisión!”`
            );
            window.setTimeout(() => setReaccionGolpeToast(null), 3200);
          }
        }
      }
    );
    return () => unsub();
  }, [sala?.id, jugadorId, silenciado, ejecutarCinematicaPuertaLocal, iniciarSecuenciaSecretaLocal]);

  // Al cerrar la pestaña, salir limpiamente de la sala
  useEffect(() => {
    const onUnload = () => {
      if (salaIdRef.current) {
        navigator.sendBeacon?.(
          `/api/salas/${salaIdRef.current}/salir`,
          new Blob([JSON.stringify({ jugadorId })], { type: "application/json" })
        );
      }
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [jugadorId]);

  // Cronómetro global (05:00 ↓ + exceso) y cronómetro acumulativo por lámina (00:00 ↑)
  const laminaActualNumRef = useRef(1);
  laminaActualNumRef.current = laminaIdx + 1;
  useEffect(() => {
    if (fase !== "exposicion" || etapaIntro !== "exposicion") return;
    const id = window.setInterval(() => {
      setSegundos((s) => s + 1);
      setSegundosLaminaActual((sl) => sl + 1);
      setTiemposPorLamina((prev) => acumularTiempoLamina(prev, laminaActualNumRef.current, 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [fase, etapaIntro]);

  useEffect(() => {
    return () => {
      micRef.current?.detener();
      vozEquipoRef.current?.desconectar();
      detenerVoz();
    };
  }, []);

  const handleToggleVozEquipo = useCallback(async () => {
    if (!sala?.id) return;
    setErrorVozEquipo(null);

    if (!vozEquipoConectada) {
      try {
        const ctrl = new ControladorVozEquipo(sala.id, jugadorId, setVozEquipoPeers);
        vozEquipoRef.current = ctrl;
        await ctrl.conectar();
        setVozEquipoConectada(true);
        setVozEquipoMute(false);
      } catch (err) {
        vozEquipoRef.current?.desconectar();
        vozEquipoRef.current = null;
        setVozEquipoConectada(false);
        setErrorVozEquipo(
          err instanceof Error ? err.message : "No se pudo activar el chat de voz."
        );
      }
      return;
    }

    // Si ya está conectado, alterna mute/unmute al instante
    const nuevoMute = !vozEquipoMute;
    vozEquipoRef.current?.setSilenciado(nuevoMute);
    setVozEquipoMute(nuevoMute);
  }, [sala?.id, jugadorId, vozEquipoConectada, vozEquipoMute]);

  const handleDesconectarVozEquipo = useCallback(() => {
    vozEquipoRef.current?.desconectar();
    vozEquipoRef.current = null;
    setVozEquipoConectada(false);
    setVozEquipoMute(false);
    setVozEquipoPeers(0);
  }, []);

  const modoJuego = sala?.modoJuego ?? "practica";
  const reglasSala = useMemo(
    () => resolverReglasSala(modoJuego, sala?.configPersonalizada),
    [modoJuego, sala?.configPersonalizada]
  );
  const tieneComisionHumana = modoJuego === "pvp" || Boolean(sala?.estadoPvp);
  const miJugadorSala = useMemo(
    () => sala?.jugadores.find((j) => j.id === jugadorId) ?? null,
    [sala?.jugadores, jugadorId]
  );
  const miRolPvp = tieneComisionHumana ? (miJugadorSala?.rolPvp ?? "expositor") : "expositor";
  const miPuestoJuezPvp = miJugadorSala?.puestoComision;
  const puestosOcupadosHumanos = useMemo(
    () =>
      (sala?.estadoPvp?.asientosComision ?? [])
        .filter((a) => a.tipo === "humano")
        .map((a) => a.puesto),
    [sala?.estadoPvp?.asientosComision]
  );
  const expositoresPvp = useMemo(
    () => (sala?.jugadores ?? []).filter((j) => j.rolPvp === "expositor"),
    [sala?.jugadores]
  );
  const analisisParticipacionPvp = useMemo(
    () => calcularMetricasParticipacion(expositoresPvp, sala?.estadoPvp?.participacion ?? {}),
    [expositoresPvp, sala?.estadoPvp?.participacion]
  );

  // Aislamiento de voz WebRTC anti-soplo durante interrogación individual en PvP
  useEffect(() => {
    const ctrl = vozEquipoRef.current;
    if (!ctrl || !vozEquipoConectada) return;
    const inter = modoJuego === "pvp" ? sala?.estadoPvp?.interrogacionActiva : null;
    if (!inter) {
      ctrl.aplicarPoliticaAislamiento({ puedeHablar: true, idsEscuchables: null });
      return;
    }
    const soyJuezInterrogador = Boolean(inter.juezJugadorId && inter.juezJugadorId === jugadorId);
    const soyExpositorInterrogado = inter.expositorId === jugadorId;
    if (soyJuezInterrogador) {
      ctrl.aplicarPoliticaAislamiento({ puedeHablar: true, idsEscuchables: null });
    } else if (soyExpositorInterrogado) {
      ctrl.aplicarPoliticaAislamiento({
        puedeHablar: true,
        idsEscuchables: new Set(inter.juezJugadorId ? [inter.juezJugadorId] : [])
      });
    } else {
      // Otros expositores y otros jueces escuchan pero no pueden intervenir ni soplar
      ctrl.aplicarPoliticaAislamiento({ puedeHablar: false, idsEscuchables: null });
    }
  }, [modoJuego, sala?.estadoPvp?.interrogacionActiva, jugadorId, vozEquipoConectada]);

  // Seguimiento de participación oral individual de expositores en Modo PvP
  useEffect(() => {
    if (
      modoJuego !== "pvp" ||
      miRolPvp !== "expositor" ||
      !sala?.id ||
      sala.estadoPvp?.fasePvp !== "exposicion" ||
      etapaIntro !== "exposicion"
    ) {
      return;
    }
    const hablandoAhora = microfonoActivo || (vozEquipoConectada && !vozEquipoMute);
    if (!hablandoAhora) return;
    const id = window.setInterval(() => {
      void reportarParticipacionPvp(sala.id, {
        jugadorId,
        deltaSegundos: 3,
        laminaNumero: laminaIdx + 1
      });
    }, 3000);
    return () => window.clearInterval(id);
  }, [
    modoJuego,
    miRolPvp,
    sala?.id,
    sala?.estadoPvp?.fasePvp,
    etapaIntro,
    microfonoActivo,
    vozEquipoConectada,
    vozEquipoMute,
    jugadorId,
    laminaIdx
  ]);

  // Al salir de Pointer Lock con [ESC] en sala de espera o partida, abrir automáticamente el Menú de Pausa
  // (el navegador libera el cursor solo y se evita tener que pulsar ESC dos veces)
  useEffect(() => {
    const estabaBloqueado = prevPointerLockRef.current;
    prevPointerLockRef.current = pointerLockActivo;
    if (
      estabaBloqueado &&
      !pointerLockActivo &&
      (fase === "lobby" || fase === "exposicion" || fase === "preguntas") &&
      !modalControlesAbierto &&
      !modalAvatarAbierto &&
      !modalPinAbierto &&
      !notebookAbierto &&
      !ruedaAbierta &&
      !ruedaEmotesAbierta &&
      faseSecreto !== "historia"
    ) {
      setMenuPausaAbierto(true);
    }
  }, [
    pointerLockActivo,
    fase,
    modalControlesAbierto,
    modalAvatarAbierto,
    modalPinAbierto,
    notebookAbierto,
    ruedaAbierta,
    ruedaEmotesAbierta,
    faseSecreto
  ]);

  // Menú de Pausa in-game con tecla [ESC] en todos los modos (incluyendo Sala de Espera)
  useEffect(() => {
    if (fase !== "lobby" && fase !== "exposicion" && fase !== "preguntas") {
      setMenuPausaAbierto(false);
      return;
    }
    const onKeyEsc = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.repeat) return;
      if (modalControlesAbierto) {
        setModalControlesAbierto(false);
        return;
      }
      if (modalAvatarAbierto) {
        setModalAvatarAbierto(false);
        return;
      }
      if (modalPinAbierto) {
        setModalPinAbierto(false);
        return;
      }
      if (notebookAbierto) {
        setNotebookAbierto(false);
        return;
      }
      if (ruedaAbierta) {
        setRuedaAbierta(false);
        return;
      }
      if (ruedaEmotesAbierta) {
        setRuedaEmotesAbierta(false);
        return;
      }
      e.preventDefault();
      setMenuPausaAbierto((prev) => {
        const next = !prev;
        if (next && document.pointerLockElement) {
          document.exitPointerLock();
        }
        return next;
      });
    };
    window.addEventListener("keydown", onKeyEsc);
    return () => window.removeEventListener("keydown", onKeyEsc);
  }, [
    fase,
    modalControlesAbierto,
    modalAvatarAbierto,
    modalPinAbierto,
    notebookAbierto,
    ruedaAbierta,
    ruedaEmotesAbierta
  ]);

  // Atajos exclusivos del Jurado: [E] Notebook privado · [Q] Solicitar turno pregunta · [TAB] Panel evaluación
  useEffect(() => {
    if (!tieneComisionHumana || miRolPvp !== "juez" || (fase !== "exposicion" && fase !== "preguntas")) {
      return;
    }
    const onKeyJuez = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const el = e.target as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        if (e.code === "Escape") {
          setNotebookAbierto(false);
        }
        return;
      }

      if (e.code === "KeyE") {
        e.preventDefault();
        if (!notebookAbierto && document.pointerLockElement) document.exitPointerLock();
        setNotebookAbierto((v) => !v);
      } else if (e.code === "KeyQ") {
        e.preventDefault();
        if (document.pointerLockElement) document.exitPointerLock();
        setNotebookTab("evaluar");
        setNotebookAbierto(true);
      } else if (e.code === "Tab") {
        e.preventDefault();
        if (!notebookAbierto && document.pointerLockElement) document.exitPointerLock();
        setNotebookTab("evaluar");
        setNotebookAbierto((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyJuez);
    return () => window.removeEventListener("keydown", onKeyJuez);
  }, [tieneComisionHumana, miRolPvp, fase, notebookAbierto]);

  const dispararEmote = useCallback(
    (emote: TipoEmoteSandbox) => {
      if (!reglasSala.permiteEmotes && fase !== "lobby") return;
      emoteSeqRef.current += 1;
      setEmoteLocalDisparado({ emote, _seq: emoteSeqRef.current });
      setRuedaEmotesAbierta(false);
      registrarProgresoMision("usar_emote");
      if (sala?.id) {
        void enviarEventoSandbox(sala.id, {
          de: jugadorId,
          autorNombre: nombreJugador || "Expositor",
          subtipo: "emote",
          objeto: "laser",
          emote
        });
      }
    },
    [reglasSala.permiteEmotes, fase, sala?.id, jugadorId, nombreJugador]
  );

  // Ruedas radiales: B (objetos Sandbox) y G (emotes 3D o Lobby interactivo)
  useEffect(() => {
    const permiteEmotesAhora = reglasSala.permiteEmotes || fase === "lobby";
    const permiteObjetosAhora = reglasSala.permiteObjetosSandbox;
    if (!permiteEmotesAhora && !permiteObjetosAhora) {
      setRuedaAbierta(false);
      setRuedaEmotesAbierta(false);
      setObjetoEquipado("laser");
      return;
    }
    if (fase !== "lobby" && fase !== "exposicion" && fase !== "preguntas") return;
    if (modalControlesAbierto || modalPinAbierto || faseSecreto === "historia") return;

    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (permiteObjetosAhora && e.code === controles.teclas.ruedaObjetos && !e.repeat) {
        e.preventDefault();
        if (document.pointerLockElement) document.exitPointerLock();
        setRuedaEmotesAbierta(false);
        setRuedaAbierta(true);
      } else if (permiteEmotesAhora && e.code === controles.teclas.ruedaEmotes && !e.repeat) {
        e.preventDefault();
        if (document.pointerLockElement) document.exitPointerLock();
        setRuedaAbierta(false);
        setRuedaEmotesAbierta(true);
      } else if (ruedaAbierta && /^[1-6]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const op = OPCIONES_RUEDA_SANDBOX[idx];
        if (op) setObjetoEquipado(op.id);
      } else if (ruedaEmotesAbierta && /^[1-6]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const op = OPCIONES_EMOTES_SANDBOX[idx];
        if (op) setEmoteSeleccionado(op.id);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === controles.teclas.ruedaObjetos) {
        setRuedaAbierta(false);
      } else if (e.code === controles.teclas.ruedaEmotes) {
        setRuedaEmotesAbierta(false);
        if (emoteSeleccionado) {
          dispararEmote(emoteSeleccionado);
        }
      }
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [
    reglasSala.permiteEmotes,
    reglasSala.permiteObjetosSandbox,
    fase,
    modalControlesAbierto,
    modalPinAbierto,
    faseSecreto,
    controles.teclas.ruedaObjetos,
    controles.teclas.ruedaEmotes,
    ruedaAbierta,
    ruedaEmotesAbierta,
    emoteSeleccionado,
    dispararEmote
  ]);

  const tieneLaser = !sala || sala.portadorLaserId === jugadorId;
  const nombrePortadorLaser = useMemo(() => {
    if (!sala) return nombreJugador || "Tú";
    return (
      sala.jugadores.find((j) => j.id === sala.portadorLaserId)?.nombre ??
      nombreJugador ??
      "Sin asignar"
    );
  }, [sala, nombreJugador]);

  const companeros = useMemo(
    () => (sala ? sala.jugadores.filter((j) => j.id !== jugadorId) : []),
    [sala, jugadorId]
  );

  const presentacionEfectiva = presentacion ?? crearPresentacionDemo();
  const laminaActual =
    presentacionEfectiva.laminas[
      Math.min(laminaIdx, presentacionEfectiva.laminas.length - 1)
    ] ?? null;

  // Registra únicamente las diapositivas efectivamente mostradas al público
  useEffect(() => {
    if (etapaIntro !== "exposicion") return;
    setLaminasVistas((prev) => (prev.includes(laminaIdx) ? prev : [...prev, laminaIdx]));
  }, [laminaIdx, etapaIntro]);

  const resumenSoloLaminasVistas = useMemo(() => {
    const ordenadas = [...laminasVistas].sort((a, b) => a - b);
    return ordenadas
      .map((idx) => presentacionEfectiva.laminas[idx])
      .filter((l): l is NonNullable<typeof l> => Boolean(l))
      .map((l) => `#${l.numero}: ${l.texto.slice(0, 120)}`)
      .join(" | ");
  }, [laminasVistas, presentacionEfectiva]);

  const configFireworks = useMemo(
    () => ({
      modelo,
      apiKeyOpcional,
      usoActual: uso,
      topeUsdSesion: topeUsd,
      onActualizarUso: setUso
    }),
    [modelo, apiKeyOpcional, uso, topeUsd]
  );

  const consolidarParcialYDetenerMic = useCallback(() => {
    micRef.current?.detener();
    setMicrofonoActivo(false);
    const pendiente = parcialRef.current.trim();
    parcialRef.current = "";
    setTranscripcionParcial("");
    if (pendiente) {
      if (faseRef.current === "exposicion") {
        setTranscripcionLamina((prev) => `${prev} ${pendiente}`.trim());
      } else if (faseRef.current === "preguntas") {
        setRespuestaUsuario((prev) => `${prev} ${pendiente}`.trim());
      }
    }
    return pendiente;
  }, []);

  const toggleMicrofono = useCallback(() => {
    if (microfonoActivo) {
      consolidarParcialYDetenerMic();
      return;
    }

    detenerVoz();
    setProfesorHablando(false);

    if (!micRef.current) micRef.current = new ControladorMicrofono();
    setErrorApi(null);
    micRef.current.iniciar({
      onFinal: (txt) => {
        if (faseRef.current === "exposicion") {
          setTranscripcionLamina((prev) => `${prev} ${txt}`.trim());
        } else if (faseRef.current === "preguntas") {
          setRespuestaUsuario((prev) => `${prev} ${txt}`.trim());
        }
      },
      onParcial: (txt) => {
        parcialRef.current = txt;
        setTranscripcionParcial(txt);
      },
      onError: setErrorApi,
      onEstado: setMicrofonoActivo
    });
  }, [microfonoActivo, consolidarParcialYDetenerMic]);

  // Evaluador local instantáneo de comprensión y viñetas 3D mientras expones (0 tokens)
  useEffect(() => {
    if (fase !== "exposicion" || etapaIntro !== "exposicion" || !laminaActual) return;
    const texto = `${transcripcionLamina} ${transcripcionParcial}`.trim();
    if (texto.length < 18) return;
    const timer = window.setTimeout(() => {
      setComprensionComision((prev) => {
        const { comprension, reacciones } = estimarComprensionLocal(
          laminaActual.texto,
          texto,
          prev
        );
        if (Object.keys(reacciones).length > 0) {
          setReaccionesDocentes((prevR) => ({ ...prevR, ...reacciones }));
        }
        return comprension;
      });
    }, 850);
    return () => window.clearTimeout(timer);
  }, [fase, etapaIntro, laminaActual, transcripcionLamina, transcripcionParcial]);

  const revisarExplicacionActual = useCallback(
    async (textoExplicado: string, laminaRef = laminaActual) => {
      if (!laminaRef || textoExplicado.trim().length < 20) return;
      setRevisandoExplicacion(true);
      setErrorApi(null);
      try {
        const res = await revisarExplicacionEnVivo(configFireworks, {
          lamina: laminaRef,
          transcripcion: textoExplicado
        });
        if (typeof res.comprension === "number" && Number.isFinite(res.comprension)) {
          setComprensionComision(Math.max(0, Math.min(100, Math.round(res.comprension))));
        }
        const reaccionIa: EstadoReaccionDocente =
          res.reaccionDocente ??
          (!res.ok
            ? res.severidad === "critica"
              ? "no_entiende"
              : res.severidad === "importante"
                ? "no_gusta"
                : "dudas"
            : "le_gusta");
        setReaccionesDocentes((prev) => ({ ...prev, [res.profesorId]: reaccionIa }));
        if (!res.ok && res.observacion) {
          const nueva: AlertaEnVivo = {
            ...res,
            id: `${Date.now()}`,
            laminaNumero: laminaRef.numero
          };
          setAlertas((prev) => [nueva, ...prev]);
          setAlertaProfesorId(res.profesorId);
          setTimeout(() => setAlertaProfesorId(null), 7000);
        }
      } catch (err) {
        setErrorApi(err instanceof Error ? err.message : String(err));
      } finally {
        setRevisandoExplicacion(false);
      }
    },
    [configFireworks, laminaActual]
  );

  const cambiarLamina = useCallback(
    (nuevoIdx: number) => {
      if (!tieneLaser) return;
      if (nuevoIdx < 0 || nuevoIdx >= presentacionEfectiva.laminas.length) return;

      const textoActual = `${transcripcionLamina} ${parcialRef.current}`.trim();
      if (textoActual && faseRef.current === "exposicion") {
        const numAnt = laminaIdx + 1;
        setTranscripcionGlobal((prev) => [...prev, `[Lámina ${numAnt}]: ${textoActual}`]);
        setTranscripcionPorLamina((prev) => ({
          ...prev,
          [numAnt]: prev[numAnt] ? `${prev[numAnt]} ${textoActual}` : textoActual
        }));
        if (monitorAutomatico && textoActual.length >= 25) {
          void revisarExplicacionActual(textoActual, presentacionEfectiva.laminas[laminaIdx]);
        }
      }

      setTranscripcionLamina("");
      parcialRef.current = "";
      setTranscripcionParcial("");
      setSegundosLaminaActual(0);
      setLaminaIdx(nuevoIdx);

      if (sala?.id) {
        void sincronizarEstadoSala(sala.id, { jugadorId, laminaIdx: nuevoIdx });
      }
    },
    [
      tieneLaser,
      presentacionEfectiva,
      transcripcionLamina,
      laminaIdx,
      monitorAutomatico,
      revisarExplicacionActual,
      sala?.id,
      jugadorId
    ]
  );

  const cambiarLaminaDelta = useCallback(
    (delta: -1 | 1) => {
      cambiarLamina(laminaIdx + delta);
    },
    [cambiarLamina, laminaIdx]
  );

  useEffect(() => {
    if (fase !== "exposicion" && fase !== "preguntas") return;
    if (modalControlesAbierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      if (e.key === "ArrowRight") cambiarLaminaDelta(1);
      if (e.key === "ArrowLeft") cambiarLaminaDelta(-1);
      if (e.code === controles.teclas.muteMicrofono) {
        e.preventDefault();
        toggleMicrofono();
      }
      if (e.code === controles.teclas.muteProfesores) {
        e.preventDefault();
        setSilenciado((s) => {
          if (!s) detenerVoz();
          return !s;
        });
      }
      if (e.code === "KeyV" && salaIdRef.current) {
        e.preventDefault();
        void handleToggleVozEquipo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    fase,
    modalControlesAbierto,
    controles.teclas,
    cambiarLaminaDelta,
    toggleMicrofono,
    handleToggleVozEquipo
  ]);

  const comisionActiva = useMemo(
    () => (faseSecreto === "activo" ? [...COMISION_EVALUADORA, PROFE_SEBA] : COMISION_EVALUADORA),
    [faseSecreto]
  );

  const pedirSiguientePregunta = useCallback(
    async (profIdx: number) => {
      if (!laminaActual) return;
      const profesor = comisionActiva[profIdx % comisionActiva.length];
      setProfesorActivoId(profesor.id);
      if (document.pointerLockElement) document.exitPointerLock();
      setCargandoPregunta(true);
      setUltimaEvaluacion(null);
      setRespuestaUsuario("");
      parcialRef.current = "";
      setTranscripcionParcial("");
      setErrorApi(null);

      try {
        const { laminaObjetivo, angulo, alertaRelacionada } = seleccionarObjetivoPregunta({
          profesorId: profesor.id,
          laminasTodas: presentacionEfectiva.laminas,
          indicesVistos: laminasVistas,
          laminaFallback: laminaActual,
          laminasYaPreguntadas: laminasYaPreguntadasRef.current,
          angulosUsados: angulosUsadosRef.current,
          alertasEnVivo: alertas,
          tiemposPorLamina
        });

        const textoObjetivo =
          transcripcionPorLamina[laminaObjetivo.numero] ||
          (laminaObjetivo.numero === laminaActual.numero ? transcripcionLamina : "");
        const previasPdf = cargarHistorialPreguntasPdf(presentacionEfectiva.nombreArchivo);

        const res = await generarPreguntaComision(configFireworks, {
          profesor,
          laminaActual: laminaObjetivo,
          laminasVistasResumen: resumenSoloLaminasVistas,
          transcripcionEscuchada: [
            textoObjetivo ? `[Lámina ${laminaObjetivo.numero}]: ${textoObjetivo}` : "",
            ...transcripcionGlobal.slice(-3)
          ]
            .filter(Boolean)
            .join(" "),
          preguntasPrevias: historialPreguntas.map((h) => h.pregunta),
          preguntasProhibidasExtra: previasPdf,
          anguloForzado: `${angulo.etiqueta}: ${angulo.instruccion}`,
          alertaRelacionada
        });

        laminasYaPreguntadasRef.current = [
          ...laminasYaPreguntadasRef.current,
          laminaObjetivo.numero
        ];
        angulosUsadosRef.current = [...angulosUsadosRef.current, angulo.id];
        if (!res.sinDudas && res.pregunta) {
          registrarPreguntaPdf(presentacionEfectiva.nombreArchivo, res.pregunta);
        }

        setPreguntaActual(res);
        setProfesorHablando(true);
        hablarComoProfesor(res.pregunta, profesor, silenciado, () => {
          setProfesorHablando(false);
        });
      } catch (err) {
        setErrorApi(err instanceof Error ? err.message : String(err));
      } finally {
        setCargandoPregunta(false);
      }
    },
    [
      laminaActual,
      presentacionEfectiva,
      laminasVistas,
      alertas,
      tiemposPorLamina,
      transcripcionPorLamina,
      comisionActiva,
      configFireworks,
      resumenSoloLaminasVistas,
      transcripcionGlobal,
      transcripcionLamina,
      historialPreguntas,
      silenciado
    ]
  );

  async function handlePasarAPreguntas() {
    const pendiente = consolidarParcialYDetenerMic();
    const textoFinal = `${transcripcionLamina} ${pendiente}`.trim();
    if (textoFinal) {
      const numAct = laminaIdx + 1;
      setTranscripcionGlobal((prev) => [...prev, `[Lámina ${numAct}]: ${textoFinal}`]);
      setTranscripcionPorLamina((prev) => ({
        ...prev,
        [numAct]: prev[numAct] ? `${prev[numAct]} ${textoFinal}` : textoFinal
      }));
      if (modoJuego === "pvp" && sala?.id) {
        void reportarParticipacionPvp(sala.id, {
          jugadorId,
          texto: textoFinal,
          laminaNumero: laminaIdx + 1
        });
      }
    }
    if (modoJuego === "pvp" && sala?.id) {
      const act = await terminarExposicionPvp(sala.id);
      setSala(act);
      return;
    }
    setFase("preguntas");
    setTurnoProfesorIdx(0);
    await pedirSiguientePregunta(0);
  }

  async function handleEnviarRespuesta() {
    if (!laminaActual || !preguntaActual) return;
    const pendiente = consolidarParcialYDetenerMic();
    const textoResp = `${respuestaUsuario} ${pendiente}`.trim();
    if (!textoResp) return;

    setRespuestaUsuario(textoResp);
    const profesor = comisionActiva[turnoProfesorIdx % comisionActiva.length];
    setEvaluandoRespuesta(true);
    setErrorApi(null);

    try {
      const ev = await evaluarRespuestaComision(configFireworks, {
        profesor,
        pregunta: preguntaActual.pregunta,
        laminaActual,
        respuestaUsuario: textoResp
      });
      setUltimaEvaluacion(ev);
      const nuevaReaccion: EstadoReaccionDocente =
        ev.nota >= 5.5
          ? "le_gusta"
          : ev.nota >= 4.0
            ? "dudas"
            : ev.nota >= 2.8
              ? "no_gusta"
              : "no_entiende";
      setReaccionesDocentes((prev) => ({ ...prev, [profesor.id]: nuevaReaccion }));
      setComprensionComision((prev) => {
        const obj = Math.round(((ev.nota - 1) / 6) * 100);
        return Math.max(10, Math.min(100, Math.round(prev * 0.4 + obj * 0.6)));
      });
      setHistorialPreguntas((prev) => [
        ...prev,
        {
          profesor,
          pregunta: preguntaActual.pregunta,
          referencia: preguntaActual.referencia,
          respuesta: textoResp,
          evaluacion: ev
        }
      ]);
      registrarProgresoMision("responder_pregunta");
      if (ev.nota >= 5.5) {
        registrarProgresoMision("obtener_nota_alta");
      }
      setProfesorHablando(true);
      hablarComoProfesor(ev.replicaBreve, profesor, silenciado, () => {
        setProfesorHablando(false);
      });
    } catch (err) {
      setErrorApi(err instanceof Error ? err.message : String(err));
    } finally {
      setEvaluandoRespuesta(false);
    }
  }

  const handleCompletarTocarPuerta = useCallback(() => {
    const cantidad = sala?.jugadores.length ?? 1;
    ejecutarCinematicaPuertaLocal(cantidad);
    if (sala?.id) {
      void cambiarEtapaSala(sala.id, "tocando_puerta").catch(() => {});
    }
  }, [sala?.id, sala?.jugadores.length, ejecutarCinematicaPuertaLocal]);

  const handleIniciarPrimeraDiapo = useCallback(() => {
    if (!tieneLaser) return;
    reproducirClickPresentador(silenciado);
    setLaminaIdx(0);
    setLaminasVistas([0]);
    setSegundos(0);
    setEtapaIntro("exposicion");
    if (sala?.id) {
      void cambiarEtapaSala(sala.id, "exposicion", 0).catch(() => {});
    }
  }, [tieneLaser, silenciado, sala?.id]);

  // --- ORQUESTADOR AUTÓNOMO DE NPCS EN DEFENSA PVP (corre solo en el Anfitrión/Líder) ---
  const npcsExpositoresPvp = useMemo(
    () => expositoresPvp.filter((j) => j.esNpc),
    [expositoresPvp]
  );
  const todosExpositoresSonNpc =
    modoJuego === "pvp" &&
    expositoresPvp.length > 0 &&
    expositoresPvp.every((j) => j.esNpc);
  const portadorLaserEsNpc = Boolean(
    sala && sala.jugadores.find((j) => j.id === sala.portadorLaserId)?.esNpc
  );
  const asientoTurnoActualPvp = sala?.estadoPvp
    ? sala.estadoPvp.asientosComision[
        sala.estadoPvp.turnoComisionIdx % sala.estadoPvp.asientosComision.length
      ]
    : null;
  const turnoActualEsJuezNpc = Boolean(
    asientoTurnoActualPvp?.tipo === "humano" &&
      asientoTurnoActualPvp.jugadorId &&
      sala?.jugadores.find((j) => j.id === asientoTurnoActualPvp.jugadorId)?.esNpc
  );

  // 1. Auto-puerta cuando todos los expositores son NPCs (ej. tú saliste sorteado como Juez)
  useEffect(() => {
    if (
      !sala?.id ||
      sala.anfitrionId !== jugadorId ||
      fase !== "exposicion" ||
      !todosExpositoresSonNpc ||
      etapaIntro !== "pasillo"
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      handleCompletarTocarPuerta();
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [
    sala?.id,
    sala?.anfitrionId,
    jugadorId,
    fase,
    todosExpositoresSonNpc,
    etapaIntro,
    handleCompletarTocarPuerta
  ]);

  // 2. Caminata 3D de NPCs expositores desde el pasillo hacia el escenario + inicio automático de Diapo 1
  useEffect(() => {
    if (
      !sala?.id ||
      sala.anfitrionId !== jugadorId ||
      fase !== "exposicion" ||
      npcsExpositoresPvp.length === 0
    ) {
      return;
    }
    if (etapaIntro !== "marcelo_caminando" && etapaIntro !== "esperando_diapo") return;
    if (caminataNpcDisparadaRef.current) return;
    caminataNpcDisparadaRef.current = true;

    const salaIdActual = sala.id;
    const listaNpcs = [...npcsExpositoresPvp];
    const pasos = 14;
    let paso = 0;

    const intervalId = window.setInterval(() => {
      paso += 1;
      const t = Math.min(1, paso / pasos);
      listaNpcs.forEach((npc, idx) => {
        const destinoX = -1.2 + idx * 1.15;
        const destinoZ = -1.7 + (idx % 2) * 0.35;
        // Primera mitad cruza el marco de la puerta (x=0, z=5.4); segunda mitad se acomoda en el escenario
        let x: number;
        let z: number;
        if (t < 0.45) {
          const u = t / 0.45;
          x = (npc.x ?? 0) * (1 - u);
          z = 11.4 * (1 - u) + 5.2 * u;
        } else {
          const u = (t - 0.45) / 0.55;
          x = destinoX * u;
          z = 5.2 * (1 - u) + destinoZ * u;
        }
        void sincronizarEstadoSala(salaIdActual, {
          jugadorId: npc.id,
          x,
          z,
          yaw: 0
        });
      });

      if (paso >= pasos) {
        window.clearInterval(intervalId);
      }
    }, 220);

    return () => window.clearInterval(intervalId);
  }, [sala?.id, sala?.anfitrionId, jugadorId, fase, etapaIntro, npcsExpositoresPvp]);

  // Iniciar Diapositiva 1 automáticamente cuando el portador del láser es un NPC
  useEffect(() => {
    if (
      !sala?.id ||
      sala.anfitrionId !== jugadorId ||
      fase !== "exposicion" ||
      etapaIntro !== "esperando_diapo" ||
      (!todosExpositoresSonNpc && !portadorLaserEsNpc)
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      void cambiarEtapaSala(sala.id, "exposicion", 0).catch(() => {});
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [
    sala?.id,
    sala?.anfitrionId,
    jugadorId,
    fase,
    etapaIntro,
    todosExpositoresSonNpc,
    portadorLaserEsNpc
  ]);

  // 3. Exposición simulada con participación desigual de NPCs (alimenta el Notebook del Juez)
  useEffect(() => {
    if (
      !sala?.id ||
      sala.anfitrionId !== jugadorId ||
      fase !== "exposicion" ||
      modoJuego !== "pvp" ||
      etapaIntro !== "exposicion" ||
      sala.estadoPvp?.fasePvp !== "exposicion" ||
      (!todosExpositoresSonNpc && !portadorLaserEsNpc) ||
      npcsExpositoresPvp.length === 0
    ) {
      return;
    }

    let cancelado = false;
    const salaIdActual = sala.id;
    const portadorId = sala.portadorLaserId ?? npcsExpositoresPvp[0].id;
    const totalPasos = Math.min(5, presentacionEfectiva.laminas.length);
    const listaNpcs = [...npcsExpositoresPvp];

    const ejecutarCicloExposicion = async () => {
      for (let i = 0; i < totalPasos; i++) {
        if (cancelado) return;
        const lamina = presentacionEfectiva.laminas[i];
        if (!lamina) break;

        // Cambiar lámina visible en la pantalla 3D
        await sincronizarEstadoSala(salaIdActual, {
          jugadorId: portadorId,
          laminaIdx: i
        });
        if (cancelado) return;

        // Seleccionar qué NPCs hablan en esta lámina (desigual según perfil)
        const hablantes = listaNpcs.filter((_, idx) => {
          const perfil = asignarPerfilNpc(idx);
          if (perfil === "lider_tecnico") return true;
          if (perfil === "intermedio") return i % 2 === 1 || i === 0;
          return i === Math.min(2, totalPasos - 1); // el callado habla solo una vez brevemente
        });

        for (const npc of hablantes) {
          if (cancelado) return;
          const idxGlobal = listaNpcs.findIndex((n) => n.id === npc.id);
          const perfil = asignarPerfilNpc(idxGlobal);
          const interv = generarIntervencionNpc(lamina, perfil);

          setNpcExpositorHablando(npc.nombre);
          await reportarParticipacionPvp(salaIdActual, {
            jugadorId: npc.id,
            deltaSegundos: interv.segundosSimulados,
            texto: interv.texto,
            laminaNumero: lamina.numero,
            incoherencia: interv.incoherenciaOpcional
          });

          await new Promise((r) => window.setTimeout(r, 2400));
        }

        if (cancelado) return;
        setNpcExpositorHablando(null);
        await new Promise((r) => window.setTimeout(r, 1500));
      }

      if (!cancelado) {
        setNpcExpositorHablando(null);
        const act = await terminarExposicionPvp(salaIdActual).catch(() => null);
        if (act && !cancelado) setSala(act);
      }
    };

    void ejecutarCicloExposicion();

    return () => {
      cancelado = true;
      setNpcExpositorHablando(null);
    };
  }, [
    sala?.id,
    sala?.anfitrionId,
    sala?.portadorLaserId,
    sala?.estadoPvp?.fasePvp,
    jugadorId,
    fase,
    modoJuego,
    etapaIntro,
    todosExpositoresSonNpc,
    portadorLaserEsNpc,
    npcsExpositoresPvp,
    presentacionEfectiva.laminas
  ]);

  // 4. Respuesta automática con Fireworks AI cuando un Juez pregunta a un NPC expositor
  useEffect(() => {
    if (
      !sala?.id ||
      sala.anfitrionId !== jugadorId ||
      modoJuego !== "pvp" ||
      sala.estadoPvp?.fasePvp !== "interrogacion" ||
      !sala.estadoPvp.interrogacionActiva
    ) {
      return;
    }
    const inter = sala.estadoPvp.interrogacionActiva;
    const expNpc = sala.jugadores.find((j) => j.id === inter.expositorId && j.esNpc);
    if (!expNpc) return;

    const ultimoMsg = inter.mensajes[inter.mensajes.length - 1];
    if (!ultimoMsg || ultimoMsg.rol !== "juez") return;
    if (ultimoMsgRespondidoNpcRef.current === ultimoMsg.id) return;
    ultimoMsgRespondidoNpcRef.current = ultimoMsg.id;

    const idxExp = npcsExpositoresPvp.findIndex((n) => n.id === expNpc.id);
    const perfil = asignarPerfilNpc(idxExp >= 0 ? idxExp : 0);
    const salaIdActual = sala.id;

    const timer = window.setTimeout(() => {
      void responderComoNpcExpositor(configFireworks, {
        npcNombre: expNpc.nombre,
        perfil,
        laminaResumen: resumenSoloLaminasVistas || laminaActual?.texto || "Proyecto de título",
        preguntaJuez: ultimoMsg.texto,
        historialPrevio: inter.mensajes.map((m) => `${m.autorNombre}: ${m.texto}`)
      }).then((respuesta) => {
        void enviarMensajeInterrogacionPvp(
          salaIdActual,
          expNpc.nombre,
          "expositor",
          respuesta
        ).then((act) => {
          setSala(act);
          hablarComoProfesor(respuesta, COMISION_EVALUADORA[0], silenciado);
        });
      });
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [
    sala?.id,
    sala?.anfitrionId,
    sala?.jugadores,
    sala?.estadoPvp?.fasePvp,
    sala?.estadoPvp?.interrogacionActiva,
    jugadorId,
    modoJuego,
    npcsExpositoresPvp,
    configFireworks,
    resumenSoloLaminasVistas,
    laminaActual?.texto,
    silenciado
  ]);

  // 5. Turno automático cuando un NPC sale sorteado como Juez en Defensa PvP
  useEffect(() => {
    if (
      !sala?.id ||
      sala.anfitrionId !== jugadorId ||
      modoJuego !== "pvp" ||
      !sala.estadoPvp
    ) {
      return;
    }
    const estadoPvp = sala.estadoPvp;
    const salaIdActual = sala.id;

    // 5a. Seleccionar expositor y lanzar pregunta si es turno de un Juez NPC
    if (estadoPvp.fasePvp === "seleccion_expositor" && turnoActualEsJuezNpc) {
      const clave = `${estadoPvp.turnoComisionIdx}-${estadoPvp.historialNotas.length}`;
      if (turnoNpcJuezKeyRef.current === clave) return;
      turnoNpcJuezKeyRef.current = clave;

      const elegido = elegirExpositorParaBotIA(analisisParticipacionPvp.metricas);
      if (!elegido || !laminaActual) return;

      const timer = window.setTimeout(() => {
        const profRef =
          COMISION_EVALUADORA[estadoPvp.turnoComisionIdx % COMISION_EVALUADORA.length];
        void generarPreguntaComision(configFireworks, {
          profesor: profRef,
          laminaActual,
          laminasVistasResumen: resumenSoloLaminasVistas,
          transcripcionEscuchada:
            estadoPvp.participacion[elegido.jugadorId]?.fragmentos.join(" ") ?? "",
          preguntasPrevias: []
        })
          .then((preg) => preg.pregunta)
          .catch(
            () =>
              `Según lo expuesto en la lámina ${laminaActual.numero}, ¿cómo respaldan técnicamente esta decisión en un escenario real?`
          )
          .then((textoPreg) => {
            void iniciarInterrogacionPvp(salaIdActual, elegido.jugadorId, textoPreg).then(
              setSala
            );
          });
      }, 1800);
      return () => window.clearTimeout(timer);
    }

    // 5b. Cerrar turno del Juez NPC una vez que el expositor responde
    if (estadoPvp.fasePvp === "interrogacion" && estadoPvp.interrogacionActiva) {
      const inter = estadoPvp.interrogacionActiva;
      const juezEsNpc = Boolean(
        inter.juezJugadorId &&
          sala.jugadores.find((j) => j.id === inter.juezJugadorId)?.esNpc
      );
      if (!juezEsNpc) return;
      const ultimoMsg = inter.mensajes[inter.mensajes.length - 1];
      if (!ultimoMsg || ultimoMsg.rol !== "expositor") return;
      if (cierreTurnoNpcJuezRef.current === ultimoMsg.id) return;
      cierreTurnoNpcJuezRef.current = ultimoMsg.id;

      const timer = window.setTimeout(() => {
        const notaNpc = Number((5.2 + Math.random() * 1.3).toFixed(1));
        void cerrarTurnoInterrogacionPvp(
          salaIdActual,
          notaNpc,
          "Evaluación registrada por juez NPC.",
          false
        ).then(setSala);
      }, 2200);
      return () => window.clearTimeout(timer);
    }
  }, [
    sala?.id,
    sala?.anfitrionId,
    sala?.jugadores,
    sala?.estadoPvp,
    jugadorId,
    modoJuego,
    turnoActualEsJuezNpc,
    analisisParticipacionPvp.metricas,
    laminaActual,
    configFireworks,
    resumenSoloLaminasVistas
  ]);

  async function handleSalirDeSala() {
    consolidarParcialYDetenerMic();
    handleDesconectarVozEquipo();
    detenerVoz();
    if (document.pointerLockElement) document.exitPointerLock();
    if (sala) {
      await salirDeSala(sala.id, jugadorId);
    }
    setSala(null);
    setLaminaIdx(0);
    setLaminasVistas([0]);
    setFaseSecreto("oculto");
    setCercaSecreto(false);
    setModalPinAbierto(false);
    secretoDisparadoRef.current = false;
    caminataNpcDisparadaRef.current = false;
    ultimoMsgRespondidoNpcRef.current = null;
    turnoNpcJuezKeyRef.current = null;
    cierreTurnoNpcJuezRef.current = null;
    setNpcExpositorHablando(null);
    setSegundos(0);
    setSegundosLaminaActual(0);
    setTiemposPorLamina({});
    setTranscripcionPorLamina({});
    setInformeFinalIa(null);
    setBoletaSesionId(null);
    setCargandoInformeIa(false);
    protocoloMarceloDisparadoRef.current = false;
    setAlertas([]);
    setComprensionComision(68);
    setReaccionesDocentes({});
    laminasYaPreguntadasRef.current = [];
    angulosUsadosRef.current = [];
    setHistorialPreguntas([]);
    setPreguntaActual(null);
    setUltimaEvaluacion(null);
    setTranscripcionLamina("");
    setTranscripcionGlobal([]);
    setProfesorActivoId(null);
    setErrorApi(null);
    setErrorLobby(null);
    setFase("menu_partidas");
  }

  const modalControles = modalControlesAbierto ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-800 bg-[#100F15] shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
              Ajustes en Vivo
            </div>
            <h2 className="text-base font-bold text-white">Controles de Teclado y Mouse</h2>
          </div>
          <button
            type="button"
            onClick={() => setModalControlesAbierto(false)}
            className="rounded-lg border border-stone-700 bg-stone-900 p-1.5 text-stone-300 hover:border-amber-500/50 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">
          <PanelControles
            controles={controles}
            onCambiarControles={handleCambiarControles}
            compacto
          />
        </div>
      </div>
    </div>
  ) : null;

  const modalAvatar = modalAvatarAbierto ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-800 bg-[#100F15] shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
              Identidad Online
            </div>
            <h2 className="text-base font-bold text-white">Personalizar Mi Avatar 3D</h2>
          </div>
          <button
            type="button"
            onClick={() => setModalAvatarAbierto(false)}
            className="rounded-lg border border-stone-700 bg-stone-900 p-1.5 text-stone-300 hover:border-amber-500/50 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">
          <PanelAvatar avatar={avatar} onCambiarAvatar={handleCambiarAvatar} compacto />
        </div>
      </div>
    </div>
  ) : null;

  // Protocolo de inicio y motor de reacciones / eventos dinámicos del MODO PITCH
  useEffect(() => {
    if (modoJuego !== "pitch" || fase !== "exposicion") {
      pitchAnuncioDisparadoRef.current = false;
      return;
    }
    if (!pitchAnuncioDisparadoRef.current) {
      pitchAnuncioDisparadoRef.current = true;
      setPitchEnBackstage(true);
      setPitchAplaudiendo(true);
      setEventoPitchActivo(null);
      setEventosPitchOcurridos([]);
      setCurvaAtencionPitch([{ segundo: 0, atencion: 78, interes: 76 }]);
      setMetricasPitch({
        atencion: 78,
        comprension: 74,
        interes: 76,
        estadoAnimo: "entusiasmado",
        mensajeEstado: "El público aplaude tu ingreso al escenario."
      });
      hablarComoProfesor(DIALOGO_PRESENTADOR_PITCH, ESPECIALISTAS_PITCH[3], silenciado, () => {
        setPitchAplaudiendo(false);
      });
    }
  }, [modoJuego, fase, silenciado]);

  useEffect(() => {
    if (modoJuego !== "pitch" || fase !== "exposicion" || pitchEnBackstage) return;
    const id = window.setInterval(() => {
      const palabrasRec = `${transcripcionLamina} ${transcripcionParcial}`
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
      setMetricasPitch((prev) => {
        const sig = actualizarMetricasPublicoPitch(prev, {
          palabrasRecientes: microfonoActivo ? Math.max(8, palabrasRec) : palabrasRec,
          segundosEnLaminaActual: segundosLaminaActual,
          eventoActivo: eventoPitchActivo?.tipo ?? null
        });
        setCurvaAtencionPitch((curva) => [
          ...curva.slice(-40),
          { segundo: segundos, atencion: sig.atencion, interes: sig.interes }
        ]);
        return sig;
      });
    }, 6000);
    return () => window.clearInterval(id);
  }, [
    modoJuego,
    fase,
    pitchEnBackstage,
    transcripcionLamina,
    transcripcionParcial,
    microfonoActivo,
    segundosLaminaActual,
    eventoPitchActivo?.tipo,
    segundos
  ]);

  useEffect(() => {
    if (
      modoJuego !== "pitch" ||
      fase !== "exposicion" ||
      pitchEnBackstage ||
      !(sala?.configPitch?.eventosDinamicos ?? true)
    ) {
      return;
    }
    const id = window.setInterval(() => {
      if (eventoPitchActivo) return;
      const ev = elegirEventoDinamicoPitch(eventosPitchOcurridos);
      if (!ev) return;
      setEventoPitchActivo(ev);
      setEventosPitchOcurridos((prev) => [...prev, ev.tipo]);
      window.setTimeout(() => {
        setEventoPitchActivo((act) => (act?.tipo === ev.tipo ? null : act));
      }, ev.duracionSeg * 1000);
    }, 42000);
    return () => window.clearInterval(id);
  }, [modoJuego, fase, pitchEnBackstage, sala?.configPitch?.eventosDinamicos, eventoPitchActivo, eventosPitchOcurridos]);

  // Auto-guardado de boleta al finalizar la defensa y actualización cuando llega el análisis IA
  useEffect(() => {
    if (fase !== "resumen") return;
    if (boletaSesionId) return;
    const resTemp = calcularResumenTemporal(
      presentacionEfectiva.laminas,
      tiemposPorLamina,
      segundos
    );
    const prom =
      historialPreguntas.length > 0
        ? historialPreguntas.reduce((a, b) => a + b.evaluacion.nota, 0) /
          historialPreguntas.length
        : 0;
    const informeEfectivo =
      informeFinalIa ??
      construirInformeFallbackLocal({
        resumenTemporal: resTemp,
        expositoresNombres: [nombreJugador || "Expositor"],
        cantidadPreguntas: historialPreguntas.length,
        promedioNotas: prom
      });

    const { boleta, lista } = guardarBoleta({
      nombreSala: sala?.nombreSala || "Defensa de Título",
      nombrePdf: presentacionEfectiva.nombreArchivo,
      nombreExpositor: nombreJugador || "Expositor",
      modoJuego,
      historial: historialPreguntas,
      alertas,
      uso,
      resumenTemporal: resTemp,
      informeIa: informeEfectivo
    });
    setBoletaSesionId(boleta.id);
    setBoletasGuardadas(lista);

    // Registrar progreso automático de misiones al completar defensa
    registrarProgresoMision("completar_defensa");
    if (resTemp.excesoSeg === 0) {
      registrarProgresoMision("defensa_en_tiempo");
    }
    if ((sala?.jugadores.length ?? 1) >= 2) {
      registrarProgresoMision("jugar_multijugador");
    }
  }, [
    fase,
    boletaSesionId,
    presentacionEfectiva,
    tiemposPorLamina,
    segundos,
    historialPreguntas,
    informeFinalIa,
    nombreJugador,
    sala?.nombreSala,
    modoJuego,
    alertas,
    uso
  ]);

  useEffect(() => {
    if (fase !== "resumen" || !boletaSesionId || !informeFinalIa) return;
    setBoletasGuardadas(
      actualizarBoletaGuardada(boletaSesionId, { informeIa: informeFinalIa, uso })
    );
  }, [fase, boletaSesionId, informeFinalIa, uso]);

  const boletaAbierta = boletaAbiertaId
    ? boletasGuardadas.find((b) => b.id === boletaAbiertaId) ?? null
    : null;

  const panelAmigosElemento =
    usuarioSocial && (fase === "menu_partidas" || fase === "lobby") ? (
      <PanelAmigos
        abierto={panelAmigosAbierto}
        onToggleAbierto={() => {
          if (!panelAmigosAbierto && document.pointerLockElement) {
            document.exitPointerLock();
          }
          setPanelAmigosAbierto((v) => !v);
        }}
        estadoSocial={estadoSocial}
        miSalaActualId={sala?.id ?? null}
        miSalaActualNombre={sala?.nombreSala ?? null}
        onEnviarSolicitud={async (codigoId) => {
          const est = await enviarSolicitudAmistad(codigoId);
          setEstadoSocial(est);
        }}
        onResponderSolicitud={async (solId, acc) => {
          const est = await responderSolicitudAmistad(solId, acc);
          setEstadoSocial(est);
        }}
        onEliminarAmigo={async (amigoId) => {
          const est = await eliminarAmigoSocial(amigoId);
          setEstadoSocial(est);
        }}
        onBloquearUsuario={async (objId) => {
          const est = await bloquearUsuarioSocial(objId);
          setEstadoSocial(est);
        }}
        onDesbloquearUsuario={async (objId) => {
          const est = await desbloquearUsuarioSocial(objId);
          setEstadoSocial(est);
        }}
        onUnirseASalaAmigo={async (salaIdDestino) => {
          const unida = await unirseASala(
            salaIdDestino,
            jugadorId,
            nombreJugador,
            avatar,
            usuarioSocial?.id ?? null
          );
          setPanelAmigosAbierto(false);
          setSala(unida);
          setLaminaIdx(unida.laminaIdx);
          setEtapaIntro(unida.etapaIntro || "pasillo");
          setFase(unida.estado === "en_curso" ? "exposicion" : "lobby");
        }}
        onSolicitarUnirseSala={async (amigoId, salaIdDest, salaNom) => {
          const est = await enviarAccionSalaSocial({
            paraUsuarioId: amigoId,
            tipo: "solicitud_union",
            salaId: salaIdDest,
            salaNombre: salaNom
          });
          setEstadoSocial(est);
        }}
        onInvitarASala={async (amigoId, salaIdAct, salaNom) => {
          const est = await enviarAccionSalaSocial({
            paraUsuarioId: amigoId,
            tipo: "invitacion_sala",
            salaId: salaIdAct,
            salaNombre: salaNom
          });
          setEstadoSocial(est);
        }}
        onResponderNotificacionSala={async (invId, aceptar) => {
          const { estado, unirseASalaId } = await responderNotificacionSalaSocial(
            invId,
            aceptar
          );
          setEstadoSocial(estado);
          if (unirseASalaId) {
            const unida = await unirseASala(
              unirseASalaId,
              jugadorId,
              nombreJugador,
              avatar,
              usuarioSocial?.id ?? null
            );
            setPanelAmigosAbierto(false);
            setSala(unida);
            setLaminaIdx(unida.laminaIdx);
            setEtapaIntro(unida.etapaIntro || "pasillo");
            setFase(unida.estado === "en_curso" ? "exposicion" : "lobby");
          }
        }}
      />
    ) : null;

  // FASES DE MENÚ (0: Bienvenida, 1: Menú Principal) sobre EscenaMenu3D persistente
  // El Lobby ahora es un Hall Universitario 3D interactivo conectado sin cortes a Auditorio3D!
  if (fase === "bienvenida" || fase === "menu_partidas") {
    const modoCamaraMenu: ModoCamaraMenu3D =
      fase === "bienvenida"
        ? "portada"
        : enEditorAvatarMenu
          ? "avatar"
          : "menu";

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#060509]">
        <EscenaMenu3D
          modo={modoCamaraMenu}
          miAvatar={avatar}
          jugadoresLobby={sala?.jugadores ?? []}
          portadorLaserId={sala?.portadorLaserId ?? null}
          enfoqueAvatar={enfoqueAvatarMenu}
          saludoTrigger={saludoAvatarTrigger}
        />

        {fase === "bienvenida" && (
          <PantallaBienvenida
            onAbrirControles={abrirModalControles}
            onAutenticado={(u) => {
              localStorage.setItem("defensa3d_nombre_jugador", u.alias);
              setUsuarioSocial(u);
              setNombreJugador(u.alias);
              setFase("menu_partidas");
            }}
          />
        )}

        {fase === "menu_partidas" && (
          <MenuPartidas
            nombreJugador={nombreJugador}
            codigoUsuarioSocial={usuarioSocial?.codigoId ?? null}
            onCambiarNombre={() => {
              cerrarSesionSocial();
              setUsuarioSocial(null);
              setEstadoSocial(null);
              setPanelAmigosAbierto(false);
              setFase("bienvenida");
            }}
            presentacion={presentacion}
            proyectos={proyectosGuardados}
            proyectoActivoId={proyectoActivoId}
            onGuardarNuevoProyecto={handleGuardarNuevoProyecto}
            onSeleccionarProyecto={handleSeleccionarProyecto}
            onRenombrarProyecto={handleRenombrarProyecto}
            onEliminarProyecto={handleEliminarProyecto}
            boletas={boletasGuardadas}
            onVerBoleta={(b) => setBoletaAbiertaId(b.id)}
            onEliminarBoleta={(id) => {
              setBoletasGuardadas(eliminarBoletaGuardada(id));
              if (boletaAbiertaId === id) setBoletaAbiertaId(null);
            }}
            estadoMisiones={estadoMisiones}
            onReclamarMision={(misionId) => {
              const { estadoActualizado } = reclamarMision(estadoMisiones, misionId);
              setEstadoMisiones(estadoActualizado);
            }}
            onReclamarTodasMisiones={() => {
              const { estadoActualizado } = reclamarTodasLasMisiones(estadoMisiones);
              setEstadoMisiones(estadoActualizado);
            }}
            modelo={modelo}
            onCambiarModelo={setModelo}
            apiKeyOpcional={apiKeyOpcional}
            onCambiarApiKey={setApiKeyOpcional}
            topeUsd={topeUsd}
            onCambiarTopeUsd={setTopeUsd}
            monitorAutomatico={monitorAutomatico}
            onCambiarMonitorAutomatico={setMonitorAutomatico}
            controles={controles}
            onCambiarControles={handleCambiarControles}
            avatar={avatar}
            onCambiarAvatar={handleCambiarAvatar}
            onCambioSeccionCamara={setEnEditorAvatarMenu}
            enfoqueAvatar={enfoqueAvatarMenu}
            onCambiarEnfoqueAvatar={setEnfoqueAvatarMenu}
            onProbarSaludoAvatar={() => setSaludoAvatarTrigger((n) => n + 1)}
            onCrearPartida={async (
              nombreSala,
              modoSeleccionado,
              visibilidadSeleccionada,
              configPersonalizadaSeleccionada,
              configPitchSeleccionada
            ) => {
              const pres = presentacion ?? crearPresentacionDemo();
              if (!presentacion) setPresentacion(pres);
              const nueva = await crearSala({
                nombreSala,
                modoJuego: modoSeleccionado,
                configPersonalizada: configPersonalizadaSeleccionada,
                configPitch: configPitchSeleccionada,
                visibilidad: visibilidadSeleccionada,
                jugadorId,
                jugadorNombre: nombreJugador,
                usuarioSocialId: usuarioSocial?.id ?? null,
                avatar,
                nombrePdf: pres.nombreArchivo,
                totalLaminas: pres.laminas.length
              });
              void subirLaminasSala(nueva.id, pres.laminas).catch(() => {});
              cinematicaPuertaDisparadaRef.current = false;
              laminasDescargadasSalaRef.current = nueva.id;
              setEnEditorAvatarMenu(false);
              setSala(nueva);
              setLaminaIdx(0);
              setErrorLobby(null);
              setFase("lobby");
            }}
            onUnirsePartida={async (salaId) => {
              const unida = await unirseASala(
                salaId,
                jugadorId,
                nombreJugador,
                avatar,
                usuarioSocial?.id ?? null
              );
              cinematicaPuertaDisparadaRef.current = false;
              laminasDescargadasSalaRef.current = null;
              try {
                const srv = await obtenerLaminasSala(salaId);
                if (srv.laminas.length > 0) {
                  setPresentacion({ nombreArchivo: srv.nombrePdf, laminas: srv.laminas });
                  laminasDescargadasSalaRef.current = salaId;
                } else if (!presentacion) {
                  const pub = await intentarCargarPdfPublico();
                  setPresentacion(pub ?? crearPresentacionDemo());
                }
              } catch {
                if (!presentacion) {
                  const pub = await intentarCargarPdfPublico();
                  setPresentacion(pub ?? crearPresentacionDemo());
                }
              }
              setEnEditorAvatarMenu(false);
              setSala(unida);
              setLaminaIdx(unida.laminaIdx);
              setEtapaIntro(unida.etapaIntro || "pasillo");
              setErrorLobby(null);
              setFase(unida.estado === "en_curso" ? "exposicion" : "lobby");
            }}
          />
        )}

      {panelAmigosElemento}

        {boletaAbierta && (
          <ResumenDefensaModal
            historial={boletaAbierta.historial}
            alertas={boletaAbierta.alertas}
            uso={boletaAbierta.uso}
            resumenTemporal={boletaAbierta.resumenTemporal}
            informeIa={boletaAbierta.informeIa}
            cargandoInformeIa={false}
            yaGuardada
            etiquetaCerrar="CERRAR BOLETA"
            onDescargarBoleta={() => descargarBoletaArchivo(boletaAbierta)}
            onReiniciar={() => setBoletaAbiertaId(null)}
          />
        )}

        {modalControles}
        {modalAvatar}
      </div>
    );
  }

  const profesorActual =
    fase === "preguntas"
      ? comisionActiva[turnoProfesorIdx % comisionActiva.length]
      : null;

  const esModoPitchEnVivo = modoJuego === "pitch" && fase !== "lobby";

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#070B14]">
      {esModoPitchEnVivo ? (
        <AuditorioPitch3D
          laminaImagenUrl={laminaActual?.imagenDataUrl ?? null}
          densidadPublico={sala?.configPitch?.densidadPublico ?? "media"}
          enBackstage={pitchEnBackstage}
          aplaudiendo={pitchAplaudiendo}
          estadoAnimo={metricasPitch.estadoAnimo}
          eventoDinamicoActivo={eventoPitchActivo?.tipo ?? null}
          segundosRestantes={Math.max(
            0,
            (sala?.configPitch?.duracionObjetivoSeg ?? 300) - segundos
          )}
          excedido={segundos > (sala?.configPitch?.duracionObjetivoSeg ?? 300)}
          controles={controles}
          onEntrarAlEscenario={() => {
            setPitchEnBackstage(false);
            setPitchAplaudiendo(true);
            setEtapaIntro("exposicion");
            window.setTimeout(() => setPitchAplaudiendo(false), 3500);
          }}
          onCambiarLamina={(delta) => {
            cambiarLaminaDelta(delta > 0 ? 1 : -1);
          }}
        />
      ) : (
        <Auditorio3D
        laminaImagenUrl={laminaActual?.imagenDataUrl ?? null}
        enLobby={fase === "lobby"}
        laminaEnsayoLobbyUrl={
          presentacionEfectiva.laminas[
            laminaEnsayoLobbyIdx % Math.max(1, presentacionEfectiva.laminas.length)
          ]?.imagenDataUrl ?? null
        }
        etapaIntro={etapaIntro}
        modoJuego={modoJuego}
        permiteObjetosSandbox={reglasSala.permiteObjetosSandbox}
        permiteEmotes={reglasSala.permiteEmotes}
        permiteEasterEgg={reglasSala.permiteEasterEgg}
        usaRolesComision={tieneComisionHumana}
        rolPvp={miRolPvp}
        juezEnNotebook={tieneComisionHumana && miRolPvp === "juez" && notebookAbierto}
        puestoJuezPvp={miPuestoJuezPvp}
        puestosOcupadosHumanos={puestosOcupadosHumanos}
        faseSecreto={faseSecreto}
        objetoEquipado={objetoEquipado}
        emoteLocalDisparado={emoteLocalDisparado}
        miColorPiel={avatar.colorPiel}
        eventoSandboxRemoto={eventoSandboxRemoto}
        modoCamara={modoCamara}
        profesorActivoId={profesorActivoId}
        profesorHablando={profesorHablando}
        alertaProfesorId={alertaProfesorId}
        reaccionesDocentes={reaccionesDocentes}
        microfonoActivo={microfonoActivo}
        tieneLaser={tieneLaser}
        controles={controles}
        companeros={companeros}
        laserRemoto={tieneLaser ? null : (sala?.laser ?? null)}
        onCambiarLaminaDelta={cambiarLaminaDelta}
        onIniciarPrimeraDiapo={handleIniciarPrimeraDiapo}
        onExpositoresFrenteATv={() => ejecutarProtocoloMarceloLocal(true)}
        onPromptInteraccionLobby={setPromptInteraccionLobby}
        onCambiarLaminaEnsayoLobby={(delta) => {
          reproducirClickPresentador(silenciado);
          const total = Math.max(1, presentacionEfectiva.laminas.length);
          setLaminaEnsayoLobbyIdx((prev) => (prev + delta + total) % total);
        }}
        onEventoLobby={(tipo) => {
          if (tipo === "bebida") {
            reproducirSonidoBebida(silenciado);
            registrarProgresoMision("sacar_bebida_lobby");
          } else if (tipo === "canasta") {
            reproducirCanastaBasquet(silenciado);
            registrarProgresoMision("encestar_basquet");
          }
        }}
        onCompletarTocarPuerta={handleCompletarTocarPuerta}
        onProgresoPuerta={({ cerca, progreso }) => {
          setCercaDePuerta(cerca);
          setProgresoTocarPuerta(progreso);
        }}
        onProximidadSecreto={setCercaSecreto}
        onAbrirPinSecreto={() => setModalPinAbierto(true)}
        onLanzarObjetoSandbox={({ objeto, origen, velocidad }) => {
          reproducirLanzamiento(silenciado);
          registrarProgresoMision("lanzar_objeto_sandbox");
          if (sala?.id && reglasSala.permiteObjetosSandbox) {
            void enviarEventoSandbox(sala.id, {
              de: jugadorId,
              autorNombre: nombreJugador || "Expositor",
              subtipo: "lanzar",
              objeto,
              origen,
              velocidad
            });
          }
        }}
        onGolpearProfesorSandbox={(profId, objeto) => {
          reproducirGolpeProfesor(silenciado, objeto === "tomate" || objeto === "cafe");
          const prof = [...COMISION_EVALUADORA, PROFE_SEBA].find((p) => p.id === profId);
          const frases = [
            "¡Oiga, más respeto con la comisión!",
            "¡Eso le va a costar un punto en la rúbrica!",
            "¡Anotado en el acta de defensa!",
            "¡Cuidado con mi laptop!"
          ];
          const frase = frases[Math.floor(Math.random() * frases.length)];
          if (prof) {
            setReaccionGolpeToast(`${prof.nombre}: “${frase}”`);
            window.setTimeout(() => setReaccionGolpeToast(null), 3200);
          }
          if (sala?.id && modoJuego === "sandbox") {
            void enviarEventoSandbox(sala.id, {
              de: jugadorId,
              autorNombre: nombreJugador || "Expositor",
              subtipo: "golpe_profesor",
              objeto,
              profesorId: profId
            });
          }
        }}
        onEstadoPointerLock={setPointerLockActivo}
        onEstadoLaser={setLaserActivo}
        onSyncPosicionLaser={(datos) => {
          if (sala?.id) {
            void sincronizarEstadoSala(sala.id, {
              jugadorId,
              x: datos.x,
              z: datos.z,
              yaw: datos.yaw,
              laser: tieneLaser ? datos.laser : undefined
            });
          }
        }}
      />
      )}

      {fase === "lobby" && sala && (
        <LobbySala
          sala={sala}
          miJugadorId={jugadorId}
          pointerLockActivo={pointerLockActivo}
          promptInteraccion={promptInteraccionLobby}
          error={errorLobby || errorVozEquipo}
          vozEquipoConectada={vozEquipoConectada}
          vozEquipoMute={vozEquipoMute}
          vozEquipoPeers={vozEquipoPeers}
          onToggleVozEquipo={() => void handleToggleVozEquipo()}
          onDesconectarVozEquipo={handleDesconectarVozEquipo}
          onAbrirControles={abrirModalControles}
          onAbrirAvatar={() => {
            if (document.pointerLockElement) document.exitPointerLock();
            setModalAvatarAbierto(true);
          }}
          onAbrirAmigos={
            usuarioSocial
              ? () => {
                  if (document.pointerLockElement) document.exitPointerLock();
                  setPanelAmigosAbierto(true);
                }
              : undefined
          }
          onCambiarVisibilidad={async (nuevaVisibilidad) => {
            setErrorLobby(null);
            try {
              const act = await cambiarVisibilidadSala(sala.id, jugadorId, nuevaVisibilidad);
              setSala(act);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onToggleListo={async (listo) => {
            setErrorLobby(null);
            try {
              const act = await cambiarListoSala(sala.id, jugadorId, listo);
              setSala(act);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onAsignarLaser={async (targetId) => {
            setErrorLobby(null);
            try {
              const act = await asignarLaserSala(sala.id, jugadorId, targetId);
              setSala(act);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onAsignarRol={async (targetId, nuevoRol) => {
            setErrorLobby(null);
            try {
              const act = await asignarRolJugadorSala(sala.id, jugadorId, targetId, nuevoRol);
              setSala(act);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onAgregarNpc={async () => {
            setErrorLobby(null);
            try {
              const act = await agregarNpcSala(sala.id, jugadorId);
              setSala(act);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onQuitarNpc={async (npcId) => {
            setErrorLobby(null);
            try {
              const act = await quitarNpcSala(sala.id, jugadorId, npcId);
              setSala(act);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onIniciar={async () => {
            setErrorLobby(null);
            try {
              caminataNpcDisparadaRef.current = false;
              cinematicaPuertaDisparadaRef.current = false;
              protocoloMarceloDisparadoRef.current = false;
              ultimoMsgRespondidoNpcRef.current = null;
              turnoNpcJuezKeyRef.current = null;
              cierreTurnoNpcJuezRef.current = null;
              setNpcExpositorHablando(null);
              setPromptInteraccionLobby(null);
              const act = await iniciarSalaDefensa(sala.id, jugadorId);
              setSala(act);
              setSegundos(0);
              setModoCamara("primera_persona");
              reproducirNotificacionSala(silenciado);
              if (act.modoJuego === "pvp") {
                const yoEnSala = act.jugadores.find((j) => j.id === jugadorId);
                const rol = yoEnSala?.rolPvp ?? "expositor";
                setRevelacionRolPvp({ rol, puesto: yoEnSala?.puestoComision });
                window.setTimeout(() => setRevelacionRolPvp(null), 3600);
              }
              setFase("exposicion");
              // Transición continua: Marcelo Leiva abre la puerta e invita a pasar al auditorio
              window.setTimeout(() => {
                handleCompletarTocarPuerta();
              }, 550);
            } catch (err) {
              setErrorLobby(err instanceof Error ? err.message : String(err));
            }
          }}
          onSalir={handleSalirDeSala}
        />
      )}

      {(fase === "exposicion" || fase === "preguntas") &&
        tieneComisionHumana &&
        miRolPvp === "juez" && (
          <HudJurado
            puestoJuez={miPuestoJuezPvp ?? 0}
            segundosTranscurridos={segundos}
            duracionObjetivoSeg={reglasSala.duracionObjetivoSeg}
            laminaActual={laminaIdx + 1}
            totalLaminas={presentacionEfectiva.laminas.length}
            notebookAbierto={notebookAbierto}
            vozEquipoConectada={vozEquipoConectada}
            vozEquipoMute={vozEquipoMute}
            onToggleVoz={() => void handleToggleVozEquipo()}
            onToggleNotebook={() => {
              if (!notebookAbierto && document.pointerLockElement) document.exitPointerLock();
              setNotebookAbierto((v) => !v);
            }}
            onSolicitarTurnoPregunta={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              setNotebookTab("evaluar");
              setNotebookAbierto(true);
            }}
            onAbrirPanelEvaluacion={() => {
              if (document.pointerLockElement) document.exitPointerLock();
              setNotebookTab("evaluar");
              setNotebookAbierto((v) => !v);
            }}
            onSalir={() => void handleSalirDeSala()}
          />
        )}

      {esModoPitchEnVivo && (fase === "exposicion" || fase === "preguntas") && (
        <HudPitch
          submodo={sala?.configPitch?.submodo ?? "startup"}
          enBackstage={pitchEnBackstage}
          segundosTranscurridos={segundos}
          duracionObjetivoSeg={sala?.configPitch?.duracionObjetivoSeg ?? 300}
          segundosEnLamina={segundosLaminaActual}
          laminaActual={laminaIdx + 1}
          totalLaminas={presentacionEfectiva.laminas.length}
          totalEspectadores={cantidadEspectadoresPorDensidad(
            sala?.configPitch?.densidadPublico ?? "media"
          )}
          metricas={metricasPitch}
          eventoActivo={eventoPitchActivo}
          microfonoActivo={microfonoActivo}
          onToggleMicrofono={toggleMicrofono}
          onCambiarLamina={(delta) => {
            cambiarLaminaDelta(delta > 0 ? 1 : -1);
          }}
          onSalirAlEscenario={() => {
            setPitchEnBackstage(false);
            setPitchAplaudiendo(true);
            setEtapaIntro("exposicion");
            window.setTimeout(() => setPitchAplaudiendo(false), 3500);
          }}
          onTerminarPitch={() => {
            detenerVoz();
            if (document.pointerLockElement) document.exitPointerLock();
            setFase("resumen");
          }}
          onSalir={() => void handleSalirDeSala()}
        />
      )}

      {(fase === "exposicion" || fase === "preguntas") &&
        !esModoPitchEnVivo &&
        !(tieneComisionHumana && miRolPvp === "juez") && (
        <HudDefensa
          fase={fase}
          etapaIntro={etapaIntro}
          modoJuego={modoJuego}
          objetoEquipado={objetoEquipado}
          faseSecreto={faseSecreto}
          cercaSecreto={cercaSecreto}
          cercaDePuerta={cercaDePuerta}
          progresoTocarPuerta={progresoTocarPuerta}
          dialogoMarcelo={dialogoMarcelo}
          onSaltarIntro={() => {
            detenerVoz();
            setProfesorActivoId(null);
            setProfesorHablando(false);
            setEtapaIntro("esperando_diapo");
            if (sala?.id) {
              void cambiarEtapaSala(sala.id, "esperando_diapo").catch(() => {});
            }
          }}
          onIniciarPrimeraDiapo={handleIniciarPrimeraDiapo}
          segundosTranscurridos={segundos}
          segundosLaminaActual={segundosLaminaActual}
          laminaActualNum={laminaIdx + 1}
          totalLaminas={presentacionEfectiva.laminas.length}
          tituloLaminaActual={inferirTituloLamina(laminaActual, laminaIdx)}
          modoCamara={modoCamara}
          onCambiarCamara={setModoCamara}
          pointerLockActivo={pointerLockActivo}
          laserActivo={laserActivo}
          tieneLaser={tieneLaser}
          esLider={!sala || sala.anfitrionId === jugadorId}
          nombrePortadorLaser={nombrePortadorLaser}
          jugadoresSala={sala?.jugadores ?? []}
          onCederLaser={(targetId) => {
            if (sala?.id) {
              void asignarLaserSala(sala.id, jugadorId, targetId).then(setSala);
            }
          }}
          silenciado={silenciado}
          controles={controles}
          onAbrirControles={abrirModalControles}
          vozEquipoConectada={vozEquipoConectada}
          vozEquipoMute={vozEquipoMute}
          vozEquipoPeers={vozEquipoPeers}
          onToggleVozEquipo={() => void handleToggleVozEquipo()}
          onToggleSilenciado={() => {
            if (!silenciado) detenerVoz();
            setSilenciado((s) => !s);
          }}
          uso={uso}
          topeUsd={topeUsd}
          microfonoActivo={microfonoActivo}
          onToggleMicrofono={toggleMicrofono}
          transcripcionLamina={transcripcionLamina}
          transcripcionParcial={transcripcionParcial}
          onCambiarTranscripcionManual={setTranscripcionLamina}
          alertas={alertas}
          comprensionComision={comprensionComision}
          reaccionesDocentes={reaccionesDocentes}
          revisandoExplicacion={revisandoExplicacion}
          onRevisarAhora={() =>
            void revisarExplicacionActual(
              `${transcripcionLamina} ${transcripcionParcial}`.trim()
            )
          }
          onLaminaAnterior={() => cambiarLaminaDelta(-1)}
          onLaminaSiguiente={() => cambiarLaminaDelta(1)}
          onPasarAPreguntas={() => void handlePasarAPreguntas()}
          profesorActual={profesorActual}
          preguntaActual={preguntaActual}
          cantidadLaminasVistas={laminasVistas.length}
          cargandoPregunta={cargandoPregunta}
          respuestaUsuario={respuestaUsuario}
          onCambiarRespuestaUsuario={setRespuestaUsuario}
          evaluandoRespuesta={evaluandoRespuesta}
          ultimaEvaluacion={ultimaEvaluacion}
          numeroPregunta={historialPreguntas.length + (ultimaEvaluacion ? 0 : 1)}
          onEnviarRespuesta={() => void handleEnviarRespuesta()}
          onSiguientePregunta={() => {
            const sig = turnoProfesorIdx + 1;
            setTurnoProfesorIdx(sig);
            void pedirSiguientePregunta(sig);
          }}
          onVolverAExposicion={() => {
            consolidarParcialYDetenerMic();
            detenerVoz();
            setProfesorActivoId(null);
            setProfesorHablando(false);
            setPreguntaActual(null);
            setUltimaEvaluacion(null);
            setFase("exposicion");
          }}
          onFinalizarDefensa={() => {
            consolidarParcialYDetenerMic();
            detenerVoz();
            if (document.pointerLockElement) document.exitPointerLock();
            setFase("resumen");
            const resTemp = calcularResumenTemporal(
              presentacionEfectiva.laminas,
              tiemposPorLamina,
              segundos
            );
            const expositoresNombres =
              sala && sala.jugadores.length > 0
                ? sala.jugadores
                    .filter((j) => !j.rolPvp || j.rolPvp === "expositor")
                    .map((j) => j.nombre)
                : [nombreJugador || "Expositor"];
            const prom =
              historialPreguntas.length > 0
                ? historialPreguntas.reduce((a, b) => a + b.evaluacion.nota, 0) /
                  historialPreguntas.length
                : 0;
            setInformeFinalIa(
              construirInformeFallbackLocal({
                resumenTemporal: resTemp,
                expositoresNombres,
                cantidadPreguntas: historialPreguntas.length,
                promedioNotas: prom
              })
            );
            setCargandoInformeIa(true);
            void generarInformeFinalDefensa(configFireworks, {
              laminas: presentacionEfectiva.laminas,
              resumenTemporal: resTemp,
              transcripcionPorLamina,
              expositoresNombres,
              historialPreguntas: historialPreguntas.map((h) => ({
                profesorNombre: h.profesor.nombre,
                pregunta: h.pregunta,
                respuesta: h.respuesta,
                nota: h.evaluacion.nota
              }))
            })
              .then(setInformeFinalIa)
              .finally(() => setCargandoInformeIa(false));
          }}
          errorApi={errorApi}
        />
      )}

      {fase === "resumen" && (() => {
        const resTemp = calcularResumenTemporal(
          presentacionEfectiva.laminas,
          tiemposPorLamina,
          segundos
        );
        const prom =
          historialPreguntas.length > 0
            ? historialPreguntas.reduce((a, b) => a + b.evaluacion.nota, 0) /
              historialPreguntas.length
            : 0;
        const informeEfectivo =
          informeFinalIa ??
          construirInformeFallbackLocal({
            resumenTemporal: resTemp,
            expositoresNombres: [nombreJugador || "Expositor"],
            cantidadPreguntas: historialPreguntas.length,
            promedioNotas: prom
          });
        if (modoJuego === "pitch") {
          const pitchReport = calcularPitchReport({
            metricasFinales: metricasPitch,
            curvaAtencion: curvaAtencionPitch,
            resumenTemporal: resTemp,
            historialPreguntas,
            eventosSuperados: eventosPitchOcurridos.length
          });
          return (
            <PitchReportModal
              nombreSala={sala?.nombreSala || "Pitch THE COMMITTEE"}
              report={pitchReport}
              onReiniciar={() => void handleSalirDeSala()}
            />
          );
        }

        const boletaActual = boletaSesionId
          ? boletasGuardadas.find((b) => b.id === boletaSesionId) ?? null
          : null;
        return (
          <ResumenDefensaModal
            historial={historialPreguntas}
            alertas={alertas}
            uso={uso}
            resumenTemporal={resTemp}
            informeIa={informeEfectivo}
            cargandoInformeIa={cargandoInformeIa}
            yaGuardada={Boolean(boletaSesionId)}
            onGuardarBoleta={() => {
              if (boletaSesionId) return;
              const { boleta, lista } = guardarBoleta({
                nombreSala: sala?.nombreSala || "Defensa de Título",
                nombrePdf: presentacionEfectiva.nombreArchivo,
                nombreExpositor: nombreJugador || "Expositor",
                modoJuego,
                historial: historialPreguntas,
                alertas,
                uso,
                resumenTemporal: resTemp,
                informeIa: informeEfectivo
              });
              setBoletaSesionId(boleta.id);
              setBoletasGuardadas(lista);
            }}
            onDescargarBoleta={() => {
              if (boletaActual) {
                descargarBoletaArchivo(boletaActual);
                return;
              }
              const { boleta, lista } = guardarBoleta({
                nombreSala: sala?.nombreSala || "Defensa de Título",
                nombrePdf: presentacionEfectiva.nombreArchivo,
                nombreExpositor: nombreJugador || "Expositor",
                modoJuego,
                historial: historialPreguntas,
                alertas,
                uso,
                resumenTemporal: resTemp,
                informeIa: informeEfectivo
              });
              setBoletaSesionId(boleta.id);
              setBoletasGuardadas(lista);
              descargarBoletaArchivo(boleta);
            }}
            onReiniciar={() => void handleSalirDeSala()}
          />
        );
      })()}

      {modalControles}
      {modalAvatar}

      {modalPinAbierto && faseSecreto === "oculto" && (
        <ModalPinSecreto
          onCerrar={() => setModalPinAbierto(false)}
          onPinCorrecto={() => {
            iniciarSecuenciaSecretaLocal();
            if (sala?.id) {
              void activarSecretoSala(sala.id, PIN_SECRETO_CORRECTO).catch(() => {});
            }
          }}
        />
      )}

      {faseSecreto === "historia" && (
        <HistoriaImagenesInomitible onTerminar={handleTerminarHistoriaSecreta} />
      )}

      {reglasSala.permiteObjetosSandbox && (
        <RuedaObjetosSandbox
          abierta={ruedaAbierta}
          seleccionado={objetoEquipado}
          onSeleccionar={setObjetoEquipado}
          teclaRueda={formatearTecla(controles.teclas.ruedaObjetos)}
        />
      )}

      {(reglasSala.permiteEmotes || fase === "lobby") && (
        <RuedaEmotesSandbox
          abierta={ruedaEmotesAbierta}
          seleccionado={emoteSeleccionado}
          onSeleccionar={setEmoteSeleccionado}
          onDisparar={dispararEmote}
          teclaRueda={formatearTecla(controles.teclas.ruedaEmotes)}
        />
      )}

      {reaccionGolpeToast && reglasSala.permiteObjetosSandbox && (
        <div className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2 rounded-xl border border-pink-500/50 bg-[#140B18]/92 px-4 py-2 text-xs font-bold text-pink-200 shadow-2xl backdrop-blur-md">
          💥 {reaccionGolpeToast}
        </div>
      )}

      {/* REVELACIÓN DE ROL (PvP o Personalizada con Jurados) */}
      {revelacionRolPvp && tieneComisionHumana && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="game-cut border-2 border-amber-400 bg-[#0D0B14] px-10 py-8 text-center shadow-[0_0_90px_rgba(245,158,11,0.3)]">
            <div className="font-mono text-xs font-bold uppercase tracking-[0.26em] text-amber-400">
              SORTEO DE ROLES · DEFENSA PVP
            </div>
            <div className="font-game mt-2 text-6xl font-extrabold uppercase text-white">
              {revelacionRolPvp.rol === "juez" ? "JUEZ DE COMISIÓN" : "EXPOSITOR"}
            </div>
            <p className="mt-2 font-mono text-xs text-stone-300">
              {revelacionRolPvp.rol === "juez"
                ? `Sentado en Puesto #${(revelacionRolPvp.puesto ?? 0) + 1} · Abre tu Notebook con [TAB]`
                : "Apareces en el pasillo · Prepara tu entrada y defensa"}
            </p>
          </div>
        </div>
      )}

      {/* NOTEBOOK INTELIGENTE DEL JUEZ HUMANO (PvP o Personalizada con Jurado) */}
      {tieneComisionHumana &&
        miRolPvp === "juez" &&
        (fase === "exposicion" || fase === "preguntas") &&
        sala?.estadoPvp && (
        <NotebookJuezPvp
          abierto={notebookAbierto}
          onToggleAbierto={() => setNotebookAbierto((v) => !v)}
          tabActiva={notebookTab}
          onCambiarTab={setNotebookTab}
          miJugadorId={jugadorId}
          miNombre={nombreJugador || "Juez"}
          laminaActualNum={laminaIdx + 1}
          laminasDisponibles={presentacionEfectiva.laminas}
          laminasVistasIndices={laminasVistas}
          estadoPvp={sala.estadoPvp}
          metricas={analisisParticipacionPvp.metricas}
          recomendacionIa={analisisParticipacionPvp.recomendacionTexto}
          copiloto={copilotoPvp}
          cargandoCopiloto={cargandoCopilotoPvp}
          onAnalizarAhora={() => {
            if (!laminaActual) return;
            setCargandoCopilotoPvp(true);
            const textoGlobal = Object.values(sala.estadoPvp?.participacion ?? {})
              .flatMap((p) => p.fragmentos)
              .join(" ");
            void analizarCopilotoJuezPvp(configFireworks, {
              laminaActual,
              laminasVistasResumen: resumenSoloLaminasVistas,
              transcripcionEscuchada: textoGlobal || transcripcionLamina
            })
              .then(setCopilotoPvp)
              .catch((err) => setErrorApi(err instanceof Error ? err.message : String(err)))
              .finally(() => setCargandoCopilotoPvp(false));
          }}
          repreguntaIa={repreguntaPvp}
          cargandoRepregunta={cargandoRepreguntaPvp}
          onPedirSugerenciaFocalizada={() => {
            const inter = sala.estadoPvp?.interrogacionActiva;
            if (!inter) return;
            setCargandoRepreguntaPvp(true);
            const frag = sala.estadoPvp?.participacion[inter.expositorId]?.fragmentos ?? [];
            void sugerirRepreguntaFocalizadaPvp(configFireworks, {
              expositorNombre: inter.expositorNombre,
              fragmentosExpositor: frag,
              laminasVistasResumen: resumenSoloLaminasVistas,
              mensajesInterrogacion: inter.mensajes.map((m) => ({ rol: m.rol, texto: m.texto }))
            })
              .then(setRepreguntaPvp)
              .catch((err) => setErrorApi(err instanceof Error ? err.message : String(err)))
              .finally(() => setCargandoRepreguntaPvp(false));
          }}
          onSeleccionarExpositor={(expId) => {
            setRepreguntaPvp(null);
            void iniciarInterrogacionPvp(sala.id, expId).then(setSala);
          }}
          onEjecutarTurnoBotIa={() => {
            const elegido = elegirExpositorParaBotIA(analisisParticipacionPvp.metricas);
            const asiento =
              sala.estadoPvp?.asientosComision[
                (sala.estadoPvp?.turnoComisionIdx ?? 0) % 3
              ];
            if (!elegido || !asiento || !laminaActual) return;
            const profBot =
              COMISION_EVALUADORA.find((p) => p.id === asiento.profesorBotId) ??
              COMISION_EVALUADORA[0];
            void generarPreguntaComision(configFireworks, {
              profesor: profBot,
              laminaActual,
              laminasVistasResumen: resumenSoloLaminasVistas,
              transcripcionEscuchada:
                sala.estadoPvp?.participacion[elegido.jugadorId]?.fragmentos.join(" ") ?? "",
              preguntasPrevias: []
            }).then((preg) => {
              void iniciarInterrogacionPvp(sala.id, elegido.jugadorId, preg.pregunta).then(
                setSala
              );
            });
          }}
          onEnviarPreguntaJuez={(txt) => {
            void enviarMensajeInterrogacionPvp(
              sala.id,
              nombreJugador || "Juez",
              "juez",
              txt
            ).then(setSala);
          }}
          onCerrarInterrogacion={(notaEmitida, comentarioEmitido, finalizar) => {
            setRepreguntaPvp(null);
            void cerrarTurnoInterrogacionPvp(
              sala.id,
              notaEmitida,
              comentarioEmitido,
              finalizar
            ).then((act) => {
              setSala(act);
              if (finalizar) setFase("resumen");
            });
          }}
          hayNpcsExpositores={npcsExpositoresPvp.length > 0}
          npcExpositorHablando={npcExpositorHablando}
          onFinalizarExposicionNpcs={() => {
            setNpcExpositorHablando(null);
            void terminarExposicionPvp(sala.id).then(setSala);
          }}
          turnoActualEsJuezNpc={turnoActualEsJuezNpc}
        />
      )}

      {/* PANEL DE INTERROGACIÓN INDIVIDUAL PARA EXPOSITORES */}
      {tieneComisionHumana && miRolPvp === "expositor" && sala?.estadoPvp && (
        <PanelInterrogacionExpositorPvp
          miJugadorId={jugadorId}
          estadoPvp={sala.estadoPvp}
          onEnviarRespuesta={(txt) => {
            void enviarMensajeInterrogacionPvp(
              sala.id,
              nombreJugador || "Expositor",
              "expositor",
              txt
            ).then(setSala);
          }}
        />
      )}

      {/* MENÚ DE PAUSA IN-GAME [ESC] (Sala de Espera + Exposición + Preguntas) */}
      {menuPausaAbierto &&
        !modalControlesAbierto &&
        (fase === "lobby" || fase === "exposicion" || fase === "preguntas") && (
          <MenuPausaModal
            nombreSala={sala?.nombreSala}
            etiquetaModo={
              modoJuego === "sandbox"
                ? "SANDBOX"
                : modoJuego === "pitch"
                  ? "MODO PITCH"
                  : modoJuego === "pvp"
                    ? "DEFENSA PVP"
                    : modoJuego === "personalizada"
                      ? "PERSONALIZADA"
                      : "DEFENSA DE TÍTULO"
            }
            tiempoTexto={
              fase === "lobby"
                ? "SALA DE ESPERA"
                : `${String(Math.floor(segundos / 60)).padStart(2, "0")}:${String(segundos % 60).padStart(2, "0")}`
            }
            silenciado={silenciado}
            microfonoActivo={microfonoActivo}
            modoCamara={modoCamara}
            puedeCambiarCamara={
              fase !== "lobby" &&
              !esModoPitchEnVivo &&
              !(tieneComisionHumana && miRolPvp === "juez")
            }
            onReanudar={() => setMenuPausaAbierto(false)}
            onAbrirControles={() => {
              setModalControlesAbierto(true);
            }}
            onToggleSilenciado={() => {
              if (!silenciado) detenerVoz();
              setSilenciado((s) => !s);
            }}
            onToggleMicrofono={toggleMicrofono}
            onCambiarCamara={() =>
              setModoCamara((prev) => (prev === "primera_persona" ? "expositor" : "primera_persona"))
            }
            onSalirPartida={() => {
              setMenuPausaAbierto(false);
              void handleSalirDeSala();
            }}
          />
        )}

      {panelAmigosElemento}

      {toastMision && (
        <div className="hud-animate-in pointer-events-none fixed left-1/2 top-5 z-50 -translate-x-1/2">
          <div className="game-cut-sm flex items-center gap-3 border border-amber-400 bg-[#0B0A13]/95 px-5 py-2.5 shadow-[0_0_40px_rgba(245,158,11,0.35)] backdrop-blur-md">
            <span className="bg-amber-500 px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase text-stone-950">
              MISIÓN COMPLETADA
            </span>
            <span className="font-game text-xl font-extrabold uppercase text-white">
              {toastMision.titulo}
            </span>
            <span className="font-mono text-xs font-extrabold text-amber-300">
              +{toastMision.recompensaXp} XP
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
