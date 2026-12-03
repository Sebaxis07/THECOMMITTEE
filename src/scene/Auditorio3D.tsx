import { useEffect, useRef } from "react";
import * as THREE from "three";
import profeSebaImg from "../img/profeseba.jpeg";
import { resolverPosicionAuditorio } from "../lib/colisionesAuditorio";
import {
  META_REACCIONES_DOCENTE,
  type EstadoReaccionDocente,
  type MapaReaccionesDocentes
} from "../lib/comprensionComision";
import { COMISION_EVALUADORA, PROFE_SEBA, type ProfesorId } from "../lib/contextoProyecto";
import type { ConfigAvatar } from "../lib/avatarConfig";
import type { ConfigControles } from "../lib/controlesConfig";
import type {
  EstadoLaserCompartido,
  EventoSandboxRed,
  JugadorSala,
  ModoJuegoSala,
  TipoEmoteSandbox,
  TipoObjetoSandbox
} from "../lib/salasTipos";
import {
  actualizarAnimacionAvatar,
  construirAvatar3D,
  crearManoEmote3D
} from "./avatar3dBuilder";
import {
  construirHallUniversitario,
  crearBebidaMano3D,
  type HallUniversitarioRig
} from "./hallUniversitarioBuilder";
import {
  actualizarAnimacionJuez,
  construirJuez3D,
  construirMobiliarioJuez,
  type RigJuezArticulado
} from "./juez3dBuilder";

export type ModoCamara3D = "primera_persona" | "expositor" | "pantalla" | "comision";

export type FaseSecreto3D =
  | "oculto"
  | "historia"
  | "entrada_puerta"
  | "caminando"
  | "activo";

export type EtapaIntro3D =
  | "pasillo"
  | "tocando_puerta"
  | "bienvenida_marcelo"
  | "marcelo_caminando"
  | "esperando_diapo"
  | "protocolo_marcelo"
  | "activando_cronometro"
  | "exposicion";

interface Props {
  laminaImagenUrl: string | null;
  enLobby?: boolean;
  laminaEnsayoLobbyUrl?: string | null;
  etapaIntro: EtapaIntro3D;
  modoJuego: ModoJuegoSala;
  permiteObjetosSandbox?: boolean;
  permiteEmotes?: boolean;
  permiteEasterEgg?: boolean;
  usaRolesComision?: boolean;
  rolPvp?: "expositor" | "juez";
  juezEnNotebook?: boolean;
  puestoJuezPvp?: number;
  puestosOcupadosHumanos?: number[];
  faseSecreto: FaseSecreto3D;
  objetoEquipado: TipoObjetoSandbox;
  emoteLocalDisparado: { emote: TipoEmoteSandbox; _seq: number } | null;
  miColorPiel: string;
  eventoSandboxRemoto: (EventoSandboxRed & { _seq: number }) | null;
  modoCamara: ModoCamara3D;
  profesorActivoId: ProfesorId | null;
  profesorHablando: boolean;
  alertaProfesorId: ProfesorId | null;
  reaccionesDocentes?: MapaReaccionesDocentes;
  microfonoActivo: boolean;
  tieneLaser: boolean;
  controles: ConfigControles;
  companeros: JugadorSala[];
  laserRemoto: EstadoLaserCompartido | null;
  onCambiarLaminaDelta: (delta: -1 | 1) => void;
  onIniciarPrimeraDiapo: () => void;
  onExpositoresFrenteATv?: () => void;
  onPromptInteraccionLobby?: (prompt: { tecla: string; accion: string } | null) => void;
  onCambiarLaminaEnsayoLobby?: (delta: -1 | 1) => void;
  onEventoLobby?: (tipo: "bebida" | "canasta") => void;
  onCompletarTocarPuerta: () => void;
  onProgresoPuerta?: (datos: { cerca: boolean; progreso: number }) => void;
  onProximidadSecreto?: (cerca: boolean) => void;
  onAbrirPinSecreto?: () => void;
  onLanzarObjetoSandbox?: (datos: {
    objeto: TipoObjetoSandbox;
    origen: [number, number, number];
    velocidad: [number, number, number];
  }) => void;
  onGolpearProfesorSandbox?: (profesorId: ProfesorId, objeto: TipoObjetoSandbox) => void;
  onEstadoPointerLock?: (bloqueado: boolean) => void;
  onEstadoLaser?: (activo: boolean) => void;
  onSyncPosicionLaser?: (datos: {
    x: number;
    z: number;
    yaw: number;
    laser: EstadoLaserCompartido;
  }) => void;
}

function crearTexturaVinetaEmoji(estado: EstadoReaccionDocente): THREE.CanvasTexture {
  const meta = META_REACCIONES_DOCENTE[estado];
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    // Globo de viñeta estilo cómic con piquito inferior
    const x = 22;
    const y = 18;
    const w = 212;
    const h = 176;
    const r = 28;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(152, y + h);
    ctx.lineTo(128, 240);
    ctx.lineTo(104, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = meta.fondoHex;
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = meta.colorHex;
    ctx.stroke();

    // Etiqueta superior breve
    ctx.fillStyle = meta.colorHex;
    ctx.font = "900 22px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(meta.etiqueta, 128, 52);

    // Emoji grande centrado
    ctx.font = "96px Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif";
    ctx.fillText(meta.emoji, 128, 130);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function trazarPoligonoBiselado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cut: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function crearPlacaTexto(titulo: string, subtitulo: string, colorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 128);
    grad.addColorStop(0, "#12131F");
    grad.addColorStop(1, "#090A12");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 128);

    // Acento izquierdo con brillo sutil
    ctx.fillStyle = colorHex;
    ctx.fillRect(0, 0, 10, 128);

    // Borde sutil superior e inferior
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 510, 126);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "800 30px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(titulo, 28, 56);

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "600 20px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(subtitulo, 28, 94);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Nameplate flotante 3D para jugadores (billboard):
 * ancho dinámico ajustado al nombre, estética glass táctica con esquinas biseladas,
 * acento luminoso, badge de rol y puntero inferior.
 */
function crearPlacaJugador3D(
  nombre: string,
  rol: string,
  colorHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 184;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const nombreLimpio = nombre.trim().slice(0, 22) || "Jugador";
    const rolLimpio = rol.trim().toUpperCase();

    ctx.font = "800 42px 'Segoe UI', system-ui, sans-serif";
    const anchoNombre = ctx.measureText(nombreLimpio).width;
    ctx.font = "700 20px 'Segoe UI', system-ui, sans-serif";
    const anchoRol = ctx.measureText(rolLimpio).width + 36;

    const cardW = Math.min(600, Math.max(250, Math.ceil(Math.max(anchoNombre + 92, anchoRol + 76))));
    const cardH = 128;
    const x = Math.round((canvas.width - cardW) / 2);
    const y = 16;
    const cut = 18;

    // Sombra exterior suave
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    trazarPoligonoBiselado(ctx, x, y, cardW, cardH, cut);
    const bg = ctx.createLinearGradient(x, y, x, y + cardH);
    bg.addColorStop(0, "rgba(18, 17, 29, 0.94)");
    bg.addColorStop(1, "rgba(8, 8, 15, 0.92)");
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.restore();

    // Brillo ambiental sutil en el borde superior
    ctx.save();
    trazarPoligonoBiselado(ctx, x, y, cardW, cardH, cut);
    ctx.clip();
    const glow = ctx.createLinearGradient(x, y, x + cardW, y);
    glow.addColorStop(0, "rgba(245, 158, 11, 0.22)");
    glow.addColorStop(0.5, "rgba(255, 255, 255, 0.08)");
    glow.addColorStop(1, "rgba(245, 158, 11, 0.0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, cardW, 3);

    // Barra lateral izquierda luminosa
    ctx.fillStyle = colorHex;
    ctx.fillRect(x, y, 8, cardH);
    ctx.restore();

    // Contorno nítido
    trazarPoligonoBiselado(ctx, x + 1, y + 1, cardW - 2, cardH - 2, cut);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Puntero triangular inferior centrado
    const cx = canvas.width / 2;
    ctx.beginPath();
    ctx.moveTo(cx - 12, y + cardH);
    ctx.lineTo(cx + 12, y + cardH);
    ctx.lineTo(cx, y + cardH + 14);
    ctx.closePath();
    ctx.fillStyle = colorHex;
    ctx.fill();

    // Punto indicador de estado en línea + Nombre del jugador
    const textStartX = x + 32;
    ctx.save();
    ctx.fillStyle = "#10B981";
    ctx.shadowColor = "#10B981";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(textStartX + 7, y + 48, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 42px 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(nombreLimpio, textStartX + 26, y + 48, cardW - 76);

    // Pill badge para el rol (EXPOSITOR)
    const pillX = textStartX;
    const pillY = y + 80;
    const pillH = 30;
    const pillW = Math.min(cardW - 56, Math.max(120, Math.ceil(anchoRol)));
    ctx.fillStyle = "rgba(245, 158, 11, 0.18)";
    ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 1.5;
    trazarPoligonoBiselado(ctx, pillX, pillY, pillW, pillH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FCD34D";
    ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(rolLimpio, pillX + 14, pillY + pillH / 2 + 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function crearTexturaPantallaEspera(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(0, 0, 1280, 12);
    ctx.fillStyle = "#93C5FD";
    ctx.font = "bold 26px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DEFENSA DE PROYECTO DE TÍTULO · TIHI84", 640, 260);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "bold 52px Segoe UI, sans-serif";
    ctx.fillText("Sala Lista para Exposición", 640, 345);
    ctx.fillStyle = "#94A3B8";
    ctx.font = "26px Segoe UI, sans-serif";
    ctx.fillText("Presiona [E] o Clic Derecho con el control láser para iniciar la Diapositiva 1", 640, 430);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Auditorio3D({
  laminaImagenUrl,
  enLobby = false,
  laminaEnsayoLobbyUrl,
  etapaIntro,
  modoJuego,
  permiteObjetosSandbox,
  permiteEmotes,
  permiteEasterEgg,
  usaRolesComision,
  rolPvp,
  juezEnNotebook = false,
  puestoJuezPvp,
  puestosOcupadosHumanos,
  faseSecreto,
  objetoEquipado,
  emoteLocalDisparado,
  miColorPiel,
  eventoSandboxRemoto,
  modoCamara,
  profesorActivoId,
  profesorHablando,
  alertaProfesorId,
  reaccionesDocentes,
  microfonoActivo,
  tieneLaser,
  controles,
  companeros,
  laserRemoto,
  onCambiarLaminaDelta,
  onIniciarPrimeraDiapo,
  onExpositoresFrenteATv,
  onPromptInteraccionLobby,
  onCambiarLaminaEnsayoLobby,
  onEventoLobby,
  onCompletarTocarPuerta,
  onProgresoPuerta,
  onProximidadSecreto,
  onAbrirPinSecreto,
  onLanzarObjetoSandbox,
  onGolpearProfesorSandbox,
  onEstadoPointerLock,
  onEstadoLaser,
  onSyncPosicionLaser
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const screenMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const tvEnsayoLobbyMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const texturaEsperaRef = useRef<THREE.CanvasTexture | null>(null);
  const micLedMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const spawnProyectilRef = useRef<
    ((objeto: TipoObjetoSandbox, origen: [number, number, number], vel: [number, number, number], esRemoto: boolean) => void) | null
  >(null);
  const golpearProfesorVisualRef = useRef<((profId: ProfesorId, objeto: TipoObjetoSandbox) => void) | null>(null);
  const dispararEmoteLocalRef = useRef<((emote: TipoEmoteSandbox) => void) | null>(null);
  const dispararEmoteCompaneroRef = useRef<((jugadorId: string, emote: TipoEmoteSandbox) => void) | null>(null);

  const callbacksRef = useRef({
    onCambiarLaminaDelta,
    onIniciarPrimeraDiapo,
    onExpositoresFrenteATv,
    onPromptInteraccionLobby,
    onCambiarLaminaEnsayoLobby,
    onEventoLobby,
    onCompletarTocarPuerta,
    onProgresoPuerta,
    onProximidadSecreto,
    onAbrirPinSecreto,
    onLanzarObjetoSandbox,
    onGolpearProfesorSandbox,
    onEstadoPointerLock,
    onEstadoLaser,
    onSyncPosicionLaser
  });
  callbacksRef.current = {
    onCambiarLaminaDelta,
    onIniciarPrimeraDiapo,
    onExpositoresFrenteATv,
    onPromptInteraccionLobby,
    onCambiarLaminaEnsayoLobby,
    onEventoLobby,
    onCompletarTocarPuerta,
    onProgresoPuerta,
    onProximidadSecreto,
    onAbrirPinSecreto,
    onLanzarObjetoSandbox,
    onGolpearProfesorSandbox,
    onEstadoPointerLock,
    onEstadoLaser,
    onSyncPosicionLaser
  };

  const objetosSandboxHabilitados = permiteObjetosSandbox ?? modoJuego === "sandbox";
  const emotesHabilitados = permiteEmotes ?? modoJuego === "sandbox";
  const easterEggHabilitado = permiteEasterEgg ?? modoJuego === "sandbox";
  const comisionHumanaActiva = usaRolesComision ?? modoJuego === "pvp";

  const estadoRef = useRef({
    enLobby,
    etapaIntro,
    modoJuego,
    objetosSandboxHabilitados,
    emotesHabilitados,
    easterEggHabilitado,
    comisionHumanaActiva,
    rolPvp,
    juezEnNotebook,
    puestoJuezPvp,
    puestosOcupadosHumanos,
    faseSecreto,
    objetoEquipado,
    modoCamara,
    profesorActivoId,
    profesorHablando,
    alertaProfesorId,
    reaccionesDocentes,
    microfonoActivo,
    tieneLaser,
    controles,
    companeros,
    laserRemoto
  });

  useEffect(() => {
    estadoRef.current = {
      enLobby,
      etapaIntro,
      modoJuego,
      objetosSandboxHabilitados,
      emotesHabilitados,
      easterEggHabilitado,
      comisionHumanaActiva,
      rolPvp,
      juezEnNotebook,
      puestoJuezPvp,
      puestosOcupadosHumanos,
      faseSecreto,
      objetoEquipado,
      modoCamara,
      profesorActivoId,
      profesorHablando,
      alertaProfesorId,
      reaccionesDocentes,
      microfonoActivo,
      tieneLaser,
      controles,
      companeros,
      laserRemoto
    };
    if (micLedMatRef.current) {
      micLedMatRef.current.emissive.setHex(microfonoActivo ? 0x10b981 : 0xef4444);
      micLedMatRef.current.color.setHex(microfonoActivo ? 0x34d399 : 0xf87171);
    }
    if (modoCamara !== "primera_persona" && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [
    enLobby,
    etapaIntro,
    modoJuego,
    objetosSandboxHabilitados,
    emotesHabilitados,
    easterEggHabilitado,
    comisionHumanaActiva,
    rolPvp,
    juezEnNotebook,
    puestoJuezPvp,
    puestosOcupadosHumanos,
    faseSecreto,
    objetoEquipado,
    modoCamara,
    profesorActivoId,
    profesorHablando,
    alertaProfesorId,
    reaccionesDocentes,
    microfonoActivo,
    tieneLaser,
    controles,
    companeros,
    laserRemoto
  ]);

  // Reproducir eventos sandbox recibidos de compañeros por SSE
  useEffect(() => {
    if (
      !eventoSandboxRemoto ||
      (!objetosSandboxHabilitados && !emotesHabilitados)
    )
      return;
    if (
      eventoSandboxRemoto.subtipo === "lanzar" &&
      eventoSandboxRemoto.origen &&
      eventoSandboxRemoto.velocidad
    ) {
      spawnProyectilRef.current?.(
        eventoSandboxRemoto.objeto,
        eventoSandboxRemoto.origen,
        eventoSandboxRemoto.velocidad,
        true
      );
    } else if (
      eventoSandboxRemoto.subtipo === "golpe_profesor" &&
      eventoSandboxRemoto.profesorId
    ) {
      golpearProfesorVisualRef.current?.(
        eventoSandboxRemoto.profesorId as ProfesorId,
        eventoSandboxRemoto.objeto
      );
    } else if (
      eventoSandboxRemoto.subtipo === "emote" &&
      eventoSandboxRemoto.emote &&
      eventoSandboxRemoto.de
    ) {
      dispararEmoteCompaneroRef.current?.(eventoSandboxRemoto.de, eventoSandboxRemoto.emote);
    }
  }, [eventoSandboxRemoto, modoJuego]);

  // Disparar animación de mano 3D en 1ª persona cuando el usuario ejecuta un emote
  useEffect(() => {
    if (!emoteLocalDisparado || (!emotesHabilitados && !enLobby)) return;
    dispararEmoteLocalRef.current?.(emoteLocalDisparado.emote);
  }, [emoteLocalDisparado, modoJuego]);

  // Actualizar pantalla 3D: muestra carátula de espera hasta que comience la Diapositiva 1
  useEffect(() => {
    if (!screenMatRef.current) return;
    if (etapaIntro !== "exposicion") {
      if (texturaEsperaRef.current) {
        screenMatRef.current.map = texturaEsperaRef.current;
        screenMatRef.current.color.setHex(0xffffff);
        screenMatRef.current.needsUpdate = true;
      }
      return;
    }
    if (!laminaImagenUrl) return;
    const loader = new THREE.TextureLoader();
    loader.load(laminaImagenUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      if (screenMatRef.current && estadoRef.current.etapaIntro === "exposicion") {
        if (screenMatRef.current.map && screenMatRef.current.map !== texturaEsperaRef.current) {
          screenMatRef.current.map.dispose();
        }
        screenMatRef.current.map = tex;
        screenMatRef.current.color.setHex(0xffffff);
        screenMatRef.current.needsUpdate = true;
      }
    });
  }, [laminaImagenUrl, etapaIntro]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.022);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.05,
      80
    );
    camera.rotation.order = "YXZ";
    scene.add(camera);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // Luces base
    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.5));
    scene.add(new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.45));

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 0.75);
    keyLight.position.set(4, 9, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const superficiesLaser: THREE.Object3D[] = [];

    // ------------------------------------------------------------------
    // Piso Auditorio + Piso Pasillo
    // ------------------------------------------------------------------
    const piso = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 36),
      new THREE.MeshStandardMaterial({ color: 0x1a1614, roughness: 0.78, metalness: 0.08 })
    );
    piso.rotation.x = -Math.PI / 2;
    piso.position.z = 3;
    piso.receiveShadow = true;
    scene.add(piso);
    superficiesLaser.push(piso);

    const paredMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });

    // Paredes principales del auditorio
    const paredFondo = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 0.4), paredMat);
    paredFondo.position.set(0, 4.5, -7.2);
    scene.add(paredFondo);
    superficiesLaser.push(paredFondo);

    const paredIzq = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 13.6), paredMat);
    paredIzq.position.set(-10.5, 4.5, -0.6);
    scene.add(paredIzq);
    superficiesLaser.push(paredIzq);

    const paredDer = new THREE.Mesh(new THREE.BoxGeometry(0.4, 9, 13.6), paredMat);
    paredDer.position.set(10.5, 4.5, -0.6);
    scene.add(paredDer);
    superficiesLaser.push(paredDer);

    // Pared divisoria entre Auditorio y Pasillo (z = 6.0) con vano de puerta x ∈ [-0.85, 0.85]
    const divIzq = new THREE.Mesh(new THREE.BoxGeometry(9.65, 9, 0.35), paredMat);
    divIzq.position.set(-5.675, 4.5, 6.0);
    scene.add(divIzq);

    const divDer = new THREE.Mesh(new THREE.BoxGeometry(9.65, 9, 0.35), paredMat);
    divDer.position.set(5.675, 4.5, 6.0);
    scene.add(divDer);

    const dintel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 6.4, 0.35), paredMat);
    dintel.position.set(0, 5.8, 6.0);
    scene.add(dintel);

    // ------------------------------------------------------------------
    // Hall Universitario Interactivo 3D (5 zonas: descanso, pasillo, TV ensayo, recreativa, puerta)
    // ------------------------------------------------------------------
    const hall: HallUniversitarioRig = construirHallUniversitario(null);
    scene.add(hall.grupo);
    tvEnsayoLobbyMatRef.current = hall.tvEnsayoMat;

    const bebidaMano = crearBebidaMano3D();
    camera.add(bebidaMano);

    // ------------------------------------------------------------------
    // Puerta 3D Pivotante (bisagra izquierda en x = -0.85, z = 6.0)
    // ------------------------------------------------------------------
    const puertaPivote = new THREE.Group();
    puertaPivote.position.set(-0.85, 0, 6.0);

    const hojaPuerta = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.58, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.6, metalness: 0.08 })
    );
    hojaPuerta.position.set(0.85, 1.29, 0);
    hojaPuerta.castShadow = true;
    puertaPivote.add(hojaPuerta);

    // Ventanilla vertical en la puerta
    const vidrioPuerta = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.15, 0.12),
      new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.55
      })
    );
    vidrioPuerta.position.set(1.22, 1.62, 0);
    puertaPivote.add(vidrioPuerta);

    // Manillas metálicas a ambos lados
    const manillaMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      metalness: 0.85,
      roughness: 0.25
    });
    const manillaExt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.08), manillaMat);
    manillaExt.position.set(1.48, 1.12, 0.08);
    const manillaInt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.08), manillaMat);
    manillaInt.position.set(1.48, 1.12, -0.08);
    puertaPivote.add(manillaExt, manillaInt);

    scene.add(puertaPivote);

    // Listones acústicos pared fondo del auditorio
    const listonMat = new THREE.MeshStandardMaterial({ color: 0x2b211a, roughness: 0.7 });
    for (let x = -9; x <= 9; x += 1.2) {
      const liston = new THREE.Mesh(new THREE.BoxGeometry(0.14, 8.5, 0.12), listonMat);
      liston.position.set(x, 4.25, -6.96);
      scene.add(liston);
    }

    // ------------------------------------------------------------------
    // Pantalla Gigante de Proyección 3D
    // ------------------------------------------------------------------
    const pantallaGrupo = new THREE.Group();
    pantallaGrupo.position.set(0, 3.65, -6.7);

    const marcoPantalla = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 4.9, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 })
    );
    pantallaGrupo.add(marcoPantalla);

    const texEspera = crearTexturaPantallaEspera();
    texturaEsperaRef.current = texEspera;
    const screenMat = new THREE.MeshBasicMaterial({ map: texEspera });
    screenMatRef.current = screenMat;

    const lienzoPantalla = new THREE.Mesh(new THREE.PlaneGeometry(8.16, 4.58), screenMat);
    lienzoPantalla.position.z = 0.09;
    pantallaGrupo.add(lienzoPantalla);
    superficiesLaser.push(lienzoPantalla);

    const luzPantalla = new THREE.PointLight(0x93c5fd, 0.9, 11);
    luzPantalla.position.set(0, 0, 1.4);
    pantallaGrupo.add(luzPantalla);
    scene.add(pantallaGrupo);

    // ------------------------------------------------------------------
    // Podio del Expositor
    // ------------------------------------------------------------------
    const podioGrupo = new THREE.Group();
    podioGrupo.position.set(-4.3, 0, -2.5);
    podioGrupo.rotation.y = 0.45;

    const basePodio = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.25, 0.72),
      new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.65 })
    );
    basePodio.position.y = 0.625;
    basePodio.castShadow = true;
    podioGrupo.add(basePodio);

    const atril = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 0.08, 0.84),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.3 })
    );
    atril.position.set(0, 1.28, 0.02);
    atril.rotation.x = 0.22;
    podioGrupo.add(atril);

    const cuelloMic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.018, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 })
    );
    cuelloMic.position.set(0.26, 1.44, 0.14);
    cuelloMic.rotation.x = -0.35;
    podioGrupo.add(cuelloMic);

    const micLedMat = new THREE.MeshStandardMaterial({
      color: 0xf87171,
      emissive: 0xef4444,
      emissiveIntensity: 1.5
    });
    micLedMatRef.current = micLedMat;
    const puntaMic = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), micLedMat);
    puntaMic.position.set(0.26, 1.58, 0.2);
    podioGrupo.add(puntaMic);

    scene.add(podioGrupo);
    superficiesLaser.push(basePodio);

    // ------------------------------------------------------------------
    // Esquina Secreta "???" (panel misterioso con PIN 6767 en x=-8.2, z=4.6)
    // ------------------------------------------------------------------
    const esquinaSecretaGrupo = new THREE.Group();
    esquinaSecretaGrupo.position.set(-8.2, 0, 4.6);

    const pedestalSecreto = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 1.35, 0.45),
      new THREE.MeshStandardMaterial({ color: 0x140f1c, roughness: 0.5, metalness: 0.35 })
    );
    pedestalSecreto.position.y = 0.675;
    esquinaSecretaGrupo.add(pedestalSecreto);

    const placaSecreta = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.24),
      new THREE.MeshBasicMaterial({
        map: crearPlacaTexto("???", "Acceso Restringido", "#EC4899"),
        side: THREE.DoubleSide
      })
    );
    placaSecreta.position.set(0, 1.52, 0);
    placaSecreta.rotation.y = Math.PI * 0.25;
    esquinaSecretaGrupo.add(placaSecreta);

    const ledSecretoMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0xec4899,
      emissiveIntensity: 1.6
    });
    const ledSecreto = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), ledSecretoMat);
    ledSecreto.position.set(0.18, 1.38, 0.14);
    esquinaSecretaGrupo.add(ledSecreto);

    const luzSecreta = new THREE.PointLight(0xec4899, 0.9, 4.2);
    luzSecreta.position.set(0.3, 1.5, -0.3);
    esquinaSecretaGrupo.add(luzSecreta);
    scene.add(esquinaSecretaGrupo);

    // ------------------------------------------------------------------
    // Mesa de la Comisión + 3 Profesores Base + 4º Juez Secreto (Profe Seba)
    // ------------------------------------------------------------------
    const mesa = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.92, 1.35),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.15 })
    );
    mesa.position.set(-0.6, 0.46, 0.9);
    mesa.castShadow = true;
    mesa.receiveShadow = true;
    scene.add(mesa);
    superficiesLaser.push(mesa);

    const cubiertaMesa = new THREE.Mesh(
      new THREE.BoxGeometry(9.72, 0.07, 1.44),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.2 })
    );
    cubiertaMesa.position.set(-0.6, 0.94, 0.9);
    scene.add(cubiertaMesa);

    const posicionesX = [-2.1, 0.3, 2.7, -4.3];
    const texturasVineta: Record<EstadoReaccionDocente, THREE.CanvasTexture> = {
      le_gusta: crearTexturaVinetaEmoji("le_gusta"),
      dudas: crearTexturaVinetaEmoji("dudas"),
      no_gusta: crearTexturaVinetaEmoji("no_gusta"),
      no_entiende: crearTexturaVinetaEmoji("no_entiende")
    };

    const rigs: RigJuezArticulado[] = [];
    const mueblesProfeSeba: THREE.Object3D[] = [];
    let ledCronometroMarcelo: THREE.MeshStandardMaterial | null = null;
    const texturaProfeSeba = new THREE.TextureLoader().load(profeSebaImg);
    texturaProfeSeba.colorSpace = THREE.SRGBColorSpace;

    [...COMISION_EVALUADORA, PROFE_SEBA].forEach((prof, idx) => {
      const esProfeSeba = prof.id === "profeseba";
      const px = posicionesX[idx];
      const pz = 1.55;
      const colorAcento = new THREE.Color(prof.colorHex);

      // Mobiliario ejecutivo (silla ergonómica, laptop, libreta abierta, taza y cronómetro para Marcelo)
      const mobiliario = construirMobiliarioJuez(px, pz, colorAcento, prof.id === "presidente");
      if (prof.id === "presidente" && mobiliario.userData.ledCronometroMat) {
        ledCronometroMarcelo = mobiliario.userData.ledCronometroMat as THREE.MeshStandardMaterial;
      }
      scene.add(mobiliario);
      if (esProfeSeba) mueblesProfeSeba.push(mobiliario);

      const placaTex = crearPlacaTexto(
        prof.nombre,
        prof.cargo.split("·")[0].trim(),
        prof.colorHex
      );
      const placa = new THREE.Mesh(
        new THREE.PlaneGeometry(1.55, 0.38),
        new THREE.MeshBasicMaterial({ map: placaTex })
      );
      placa.position.set(px, 0.62, pz - 1.35);
      placa.rotation.y = Math.PI;
      scene.add(placa);
      if (esProfeSeba) mueblesProfeSeba.push(placa);

      // Juez 3D articulado completo con identidad propia
      const rig = construirJuez3D({
        prof,
        idx,
        px,
        pz,
        texturaProfeSeba,
        texturaVinetaInicial: texturasVineta.le_gusta
      });
      scene.add(rig.foco);
      scene.add(rig.grupo);
      rigs.push(rig);
    });

    // ------------------------------------------------------------------
    // Mano tocando la puerta (visible solo durante cinemática de golpes)
    // ------------------------------------------------------------------
    const manoGolpeGrupo = new THREE.Group();
    manoGolpeGrupo.position.set(0.18, -0.16, -0.55);
    const puno = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xe2b89b, roughness: 0.6 })
    );
    const manga = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.062, 0.28, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 })
    );
    manga.rotation.x = Math.PI / 2;
    manga.position.z = 0.16;
    manoGolpeGrupo.add(puno, manga);
    manoGolpeGrupo.visible = false;
    camera.add(manoGolpeGrupo);

    // ------------------------------------------------------------------
    // Control Presentador 3D en Mano (Viewmodel adjunto a la cámara)
    // ------------------------------------------------------------------
    const controlGrupo = new THREE.Group();
    controlGrupo.position.set(0.28, -0.24, -0.46);
    controlGrupo.rotation.set(0.08, -0.14, 0.06);

    const cuerpoControl = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.028, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.45 })
    );
    controlGrupo.add(cuerpoControl);

    const botonLaserMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.6
    });
    const botonLaser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.008, 14),
      botonLaserMat
    );
    botonLaser.position.set(0, 0.016, -0.025);
    controlGrupo.add(botonLaser);

    const botonSlideMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x0f172a,
      emissiveIntensity: 0.3
    });
    const botonPrev = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.007, 0.026), botonSlideMat);
    botonPrev.position.set(-0.015, 0.015, 0.02);
    const botonNext = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.007, 0.026), botonSlideMat);
    botonNext.position.set(0.015, 0.015, 0.02);
    controlGrupo.add(botonPrev, botonNext);

    const ledControlMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5
    });
    const ledControl = new THREE.Mesh(new THREE.SphereGeometry(0.005, 10, 10), ledControlMat);
    ledControl.position.set(0, 0.016, -0.068);
    controlGrupo.add(ledControl);

    const puntaLaser = new THREE.Object3D();
    puntaLaser.position.set(0, 0.004, -0.105);
    controlGrupo.add(puntaLaser);

    camera.add(controlGrupo);

    // ------------------------------------------------------------------
    // Haz Láser Rojo 3D + Punto Luminoso
    // ------------------------------------------------------------------
    const laserGeom = new THREE.CylinderGeometry(0.0045, 0.0045, 1, 8);
    laserGeom.rotateX(Math.PI / 2);
    const laserBeam = new THREE.Mesh(
      laserGeom,
      new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.72 })
    );
    laserBeam.visible = false;
    scene.add(laserBeam);

    const laserDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.042, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff3333 })
    );
    laserDot.visible = false;
    scene.add(laserDot);

    const laserGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.35 })
    );
    laserGlow.visible = false;
    scene.add(laserGlow);

    const laserLight = new THREE.PointLight(0xff1e1e, 0, 2.5);
    scene.add(laserLight);

    // ------------------------------------------------------------------
    // Estado FPS + Puerta + Cinemática Marcelo Leiva
    // ------------------------------------------------------------------
    // Aparece en el pasillo mirando directamente hacia la puerta (z = 6.0)
    const fpsPos = new THREE.Vector3(0, 1.72, 12.2);
    let yaw = 0;
    let pitch = 0.02;
    let pointerLocked = false;
    let arrastrandoMouse = false;
    let laserToggle = false;
    let laserMouseDown = false;
    let clickAnimTimer = 0;
    let progresoTocar = 0;
    let golpeDisparado = false;
    let ultimoReportePuertaMs = 0;
    let cercaSecretoActual = false;
    let profeSebaCaminataProgreso = 0;

    // ------------------------------------------------------------------
    // Motor Sandbox: Proyectiles 3D, manchas de impacto y golpes a profesores
    // ------------------------------------------------------------------
    interface ProyectilActivo {
      mesh: THREE.Object3D;
      vel: THREE.Vector3;
      objeto: TipoObjetoSandbox;
      esRemoto: boolean;
      vida: number;
    }
    interface EfectoSplat {
      mesh: THREE.Object3D;
      vida: number;
    }
    const proyectiles: ProyectilActivo[] = [];
    const efectosSplat: EfectoSplat[] = [];
    const recoilProfesores = new Map<ProfesorId, number>();

    // Manos 3D articuladas en primera persona para Emotes (Sandbox)
    const manoEmoteDer = crearManoEmote3D(miColorPiel || "#E8BA9B");
    manoEmoteDer.grupo.visible = false;
    manoEmoteDer.grupo.position.set(-0.24, -0.22, -0.46);
    camera.add(manoEmoteDer.grupo);

    const manoEmoteIzq = crearManoEmote3D(miColorPiel || "#E8BA9B");
    manoEmoteIzq.grupo.visible = false;
    manoEmoteIzq.grupo.scale.x = -1;
    manoEmoteIzq.grupo.position.set(0.24, -0.22, -0.46);
    camera.add(manoEmoteIzq.grupo);

    let emoteLocalActual: TipoEmoteSandbox | null = null;
    let emoteLocalTimer = 0;

    dispararEmoteLocalRef.current = (emote: TipoEmoteSandbox) => {
      emoteLocalActual = emote;
      emoteLocalTimer = 2.8;
      manoEmoteDer.aplicarPose(emote);
      manoEmoteIzq.aplicarPose(emote);
    };

    const EMOJI_POR_EMOTE: Record<TipoEmoteSandbox, string> = {
      pulgar: "👍",
      dedo_medio: "🖕",
      saludar: "👋",
      aplaudir: "👏",
      bailar: "💃",
      saludo_militar: "🫡"
    };

    const crearSpriteEmote = (emote: TipoEmoteSandbox): THREE.Sprite => {
      const c = document.createElement("canvas");
      c.width = 128;
      c.height = 128;
      const cx = c.getContext("2d");
      if (cx) {
        cx.beginPath();
        cx.arc(64, 64, 54, 0, Math.PI * 2);
        cx.fillStyle = "rgba(15, 11, 22, 0.88)";
        cx.fill();
        cx.lineWidth = 5;
        cx.strokeStyle = "#EC4899";
        cx.stroke();
        cx.font = "68px Segoe UI Emoji, Apple Color Emoji, sans-serif";
        cx.textAlign = "center";
        cx.textBaseline = "middle";
        cx.fillText(EMOJI_POR_EMOTE[emote] ?? "✨", 64, 70);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
      sp.position.set(0, 2.62, 0);
      sp.scale.set(0.55, 0.55, 1);
      return sp;
    };

    const emotesCompaneros = new Map<
      string,
      { emote: TipoEmoteSandbox; timer: number; sprite: THREE.Sprite | null }
    >();

    dispararEmoteCompaneroRef.current = (jugadorId: string, emote: TipoEmoteSandbox) => {
      const prev = emotesCompaneros.get(jugadorId);
      if (prev?.sprite && prev.sprite.parent) {
        prev.sprite.parent.remove(prev.sprite);
      }
      emotesCompaneros.set(jugadorId, { emote, timer: 3.0, sprite: null });
    };

    const crearMeshProyectil = (objeto: TipoObjetoSandbox): THREE.Object3D => {
      const g = new THREE.Group();
      if (objeto === "tomate") {
        const bola = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 12, 12),
          new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 })
        );
        const tallo = new THREE.Mesh(
          new THREE.ConeGeometry(0.04, 0.06, 5),
          new THREE.MeshStandardMaterial({ color: 0x16a34a })
        );
        tallo.position.y = 0.11;
        g.add(bola, tallo);
      } else if (objeto === "zapato") {
        const suela = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.08, 0.32),
          new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 })
        );
        const tope = new THREE.Mesh(
          new THREE.BoxGeometry(0.13, 0.09, 0.16),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
        );
        tope.position.set(0, 0.07, -0.05);
        g.add(suela, tope);
      } else if (objeto === "avion") {
        const ala = new THREE.Mesh(
          new THREE.ConeGeometry(0.14, 0.38, 3),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 })
        );
        ala.rotation.x = Math.PI / 2;
        g.add(ala);
      } else {
        // Café
        const vaso = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.065, 0.18, 12),
          new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4 })
        );
        const tapa = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.025, 12),
          new THREE.MeshStandardMaterial({ color: 0x18181b })
        );
        tapa.position.y = 0.1;
        g.add(vaso, tapa);
      }
      return g;
    };

    const crearBurstImpacto = (pos: THREE.Vector3, objeto: TipoObjetoSandbox) => {
      const color =
        objeto === "tomate"
          ? 0xdc2626
          : objeto === "cafe"
            ? 0x78350f
            : objeto === "golpe"
              ? 0xf59e0b
              : 0xf472b6;
      const burst = new THREE.Group();
      burst.position.copy(pos);
      for (let i = 0; i < 6; i += 1) {
        const gota = new THREE.Mesh(
          new THREE.SphereGeometry(0.045 + Math.random() * 0.04, 8, 8),
          new THREE.MeshBasicMaterial({ color })
        );
        gota.position.set(
          (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.35,
          (Math.random() - 0.5) * 0.35
        );
        burst.add(gota);
      }
      scene.add(burst);
      efectosSplat.push({ mesh: burst, vida: 3.5 });
    };

    const activarGolpeVisualProfesor = (profId: ProfesorId, objeto: TipoObjetoSandbox) => {
      recoilProfesores.set(profId, 1.5);
      const rig = rigs.find((r) => r.id === profId);
      if (rig) {
        crearBurstImpacto(
          new THREE.Vector3(rig.grupo.position.x, 1.62, rig.grupo.position.z - 0.15),
          objeto
        );
      }
    };
    golpearProfesorVisualRef.current = activarGolpeVisualProfesor;

    const spawnProyectil = (
      objeto: TipoObjetoSandbox,
      origen: [number, number, number],
      vel: [number, number, number],
      esRemoto: boolean
    ) => {
      const mesh = crearMeshProyectil(objeto);
      mesh.position.set(origen[0], origen[1], origen[2]);
      scene.add(mesh);
      proyectiles.push({
        mesh,
        vel: new THREE.Vector3(vel[0], vel[1], vel[2]),
        objeto,
        esRemoto,
        vida: 4.5
      });
    };
    spawnProyectilRef.current = spawnProyectil;

    const intentarGolpeCuerpoACuerpo = () => {
      if (!estadoRef.current.objetosSandboxHabilitados) return;
      const dirCam = new THREE.Vector3();
      camera.getWorldDirection(dirCam);
      let mejorProf: RigJuezArticulado | null = null;
      let mejorDist = 3.2;

      for (const rig of rigs) {
        if (!rig.grupo.visible) continue;
        const posProf = new THREE.Vector3(rig.grupo.position.x, 1.5, rig.grupo.position.z);
        const dist = posProf.distanceTo(fpsPos);
        if (dist < mejorDist) {
          const hacia = posProf.clone().sub(fpsPos).normalize();
          if (hacia.dot(dirCam) > 0.45) {
            mejorDist = dist;
            mejorProf = rig;
          }
        }
      }
      if (mejorProf) {
        activarGolpeVisualProfesor(mejorProf.id, "golpe");
        callbacksRef.current.onGolpearProfesorSandbox?.(mejorProf.id, "golpe");
      }
    };

    const dispararAccionSandbox = () => {
      const obj = estadoRef.current.objetoEquipado;
      if (!estadoRef.current.objetosSandboxHabilitados || obj === "laser") return;
      if (obj === "golpe") {
        intentarGolpeCuerpoACuerpo();
        return;
      }
      const dirCam = new THREE.Vector3();
      camera.getWorldDirection(dirCam);
      const origenVec = camera.position.clone().addScaledVector(dirCam, 0.55);
      const rapidez = obj === "avion" ? 13.5 : 11.2;
      const velVec = dirCam.multiplyScalar(rapidez);
      velVec.y += obj === "avion" ? 0.6 : 2.1;

      const origen: [number, number, number] = [
        Number(origenVec.x.toFixed(2)),
        Number(origenVec.y.toFixed(2)),
        Number(origenVec.z.toFixed(2))
      ];
      const velocidad: [number, number, number] = [
        Number(velVec.x.toFixed(2)),
        Number(velVec.y.toFixed(2)),
        Number(velVec.z.toFixed(2))
      ];
      spawnProyectil(obj, origen, velocidad, false);
      callbacksRef.current.onLanzarObjetoSandbox?.({ objeto: obj, origen, velocidad });
    };

    // Si el usuario saltó el pasillo directamente a exposición, colocarlo en el auditorio
    if (estadoRef.current.etapaIntro === "exposicion") {
      fpsPos.set(-2.4, 1.72, -1.6);
      yaw = -0.32;
    }

    const teclas = new Set<string>();
    const raycaster = new THREE.Raycaster();
    const centroNdc = new THREE.Vector2(0, 0);
    const origenLaserMundo = new THREE.Vector3();
    const dirLaser = new THREE.Vector3();

    const estaEscribiendo = () => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    };

    const dispararBotonPresentador = (delta: -1 | 1) => {
      if (!estadoRef.current.tieneLaser) return;
      if (estadoRef.current.etapaIntro === "esperando_diapo") {
        clickAnimTimer = 0.25;
        ledControlMat.emissive.setHex(0x22c55e);
        ledControlMat.emissiveIntensity = 3.0;
        callbacksRef.current.onIniciarPrimeraDiapo();
        return;
      }
      if (estadoRef.current.etapaIntro !== "exposicion") return;
      clickAnimTimer = 0.22;
      ledControlMat.emissive.setHex(delta > 0 ? 0x22c55e : 0x3b82f6);
      ledControlMat.emissiveIntensity = 2.5;
      callbacksRef.current.onCambiarLaminaDelta(delta);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (estaEscribiendo()) return;
      const code = e.code;
      teclas.add(code);

      if (estadoRef.current.modoCamara === "primera_persona") {
        const etapa = estadoRef.current.etapaIntro;
        const tCfg = estadoRef.current.controles.teclas;

        // Interacciones dentro del Hall Universitario (Lobby interactivo)
        if (estadoRef.current.enLobby && !e.repeat) {
          if (code === tCfg.interactuarPuerta) {
            if (intentarInteraccionHall()) {
              e.preventDefault();
              return;
            }
          } else if (
            code === tCfg.laminaAnterior &&
            Math.hypot(fpsPos.x - hall.tvEnsayoPos.x, fpsPos.z - hall.tvEnsayoPos.z) < 3.2
          ) {
            e.preventDefault();
            callbacksRef.current.onCambiarLaminaEnsayoLobby?.(-1);
            return;
          }
        }

        // Interacción con la esquina secreta "???" (Sandbox o Personalizada con Easter Egg)
        if (
          estadoRef.current.easterEggHabilitado &&
          cercaSecretoActual &&
          estadoRef.current.faseSecreto === "oculto" &&
          code === tCfg.interactuarPuerta
        ) {
          e.preventDefault();
          if (document.pointerLockElement) document.exitPointerLock();
          callbacksRef.current.onAbrirPinSecreto?.();
          return;
        }

        // Tecla F: lanzar objeto equipado o golpear profesor cercano
        if (
          estadoRef.current.objetosSandboxHabilitados &&
          code === "KeyF" &&
          !e.repeat &&
          (etapa === "exposicion" || etapa === "esperando_diapo")
        ) {
          if (estadoRef.current.objetoEquipado !== "laser") {
            dispararAccionSandbox();
          } else {
            intentarGolpeCuerpoACuerpo();
          }
          return;
        }

        if (etapa === "exposicion" || etapa === "esperando_diapo") {
          if (code === tCfg.laser && estadoRef.current.tieneLaser) {
            laserToggle = !laserToggle;
            callbacksRef.current.onEstadoLaser?.(laserToggle || laserMouseDown);
          } else if (code === tCfg.laminaSiguiente) {
            dispararBotonPresentador(1);
          } else if (code === tCfg.laminaAnterior && etapa === "exposicion") {
            dispararBotonPresentador(-1);
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      teclas.delete(e.code);
    };

    const onPointerLockChange = () => {
      pointerLocked = document.pointerLockElement === renderer.domElement;
      if (!pointerLocked) {
        laserMouseDown = false;
        callbacksRef.current.onEstadoLaser?.(laserToggle);
      }
      callbacksRef.current.onEstadoPointerLock?.(pointerLocked);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (estadoRef.current.modoCamara !== "primera_persona") return;
      if (
        estadoRef.current.etapaIntro === "tocando_puerta" ||
        estadoRef.current.etapaIntro === "bienvenida_marcelo"
      ) {
        return;
      }
      if (!pointerLocked && !arrastrandoMouse) return;
      const cfg = estadoRef.current.controles;
      const sens = 0.0022 * cfg.sensibilidadMouse;
      const dirY = cfg.invertirEjeY ? -1 : 1;
      yaw -= e.movementX * sens;
      pitch = Math.max(-0.75, Math.min(0.85, pitch - e.movementY * sens * dirY));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (estadoRef.current.modoCamara !== "primera_persona") return;
      if (e.button === 0) {
        if (!pointerLocked) {
          try {
            const p = renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | void;
            if (p && typeof p.catch === "function") {
              p.catch(() => {
                // Chromium bloquea Pointer Lock ~1s justo después de presionar ESC; usar arrastre mientras tanto
              });
            }
          } catch {
            // noop
          }
          arrastrandoMouse = true;
        } else if (estadoRef.current.enLobby && llevandoPelota) {
          lanzarPelotaEnMano();
        } else if (
          estadoRef.current.objetosSandboxHabilitados &&
          estadoRef.current.objetoEquipado !== "laser" &&
          (estadoRef.current.etapaIntro === "exposicion" ||
            estadoRef.current.etapaIntro === "esperando_diapo")
        ) {
          dispararAccionSandbox();
        } else if (
          estadoRef.current.tieneLaser &&
          (estadoRef.current.etapaIntro === "exposicion" ||
            estadoRef.current.etapaIntro === "esperando_diapo")
        ) {
          laserMouseDown = true;
          callbacksRef.current.onEstadoLaser?.(true);
        }
      } else if (e.button === 2 && pointerLocked && estadoRef.current.tieneLaser) {
        dispararBotonPresentador(1);
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        arrastrandoMouse = false;
        laserMouseDown = false;
        callbacksRef.current.onEstadoLaser?.(laserToggle);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (estadoRef.current.modoCamara !== "primera_persona" || !pointerLocked) return;
      if (e.deltaY > 0) dispararBotonPresentador(1);
      else if (e.deltaY < 0) dispararBotonPresentador(-1);
    };

    const onContextMenu = (e: MouseEvent) => {
      if (pointerLocked) e.preventDefault();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("pointerlockchange", onPointerLockChange);
    window.addEventListener("mousemove", onMouseMove);
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: true });
    renderer.domElement.addEventListener("contextmenu", onContextMenu);

    // Avatares 3D personalizados de compañeros en tiempo real
    const avataresCompaneros = new Map<string, { grupo: THREE.Group; firma: string }>();
    const crearAvatarCompanero = (nombre: string, avatar?: ConfigAvatar): THREE.Group => {
      const g = new THREE.Group();
      const modelo = construirAvatar3D(avatar);
      // En FPS yaw=0 mira hacia -Z; rotamos el modelo (+Z frontal) 180° para orientar la cara
      modelo.rotation.y = Math.PI;
      g.add(modelo);

      const placa = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: crearPlacaJugador3D(nombre, "EXPOSITOR", "#F59E0B"),
          transparent: true,
          depthWrite: false
        })
      );
      placa.scale.set(1.05, 0.30, 1);
      placa.position.y = 2.26;
      g.add(placa);
      return g;
    };

    const targetCamPos = new THREE.Vector3();
    const targetLookAt = new THREE.Vector3();
    const currentLookAt = new THREE.Vector3(0.1, 2.1, -2.2);
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();

    let ultimoSyncMs = 0;
    let marceloCaminataProgreso = 0;
    let tiempoFrenteTv = 0;
    let protocoloTvDisparado = false;

    // Estado de interacciones del Hall Universitario (Lobby)
    let sentadoEnId: string | null = null;
    let alturaOjosActual = 1.72;
    let bebidaTimer = 0;
    let llevandoPelota = false;
    const pelotaVel = new THREE.Vector3(0, 0, 0);
    let puntosBasquet = 0;
    let cooldownCanasta = 0;
    let ultimoPromptLobbyFirma = "";

    const lanzarPelotaEnMano = () => {
      if (!llevandoPelota) return;
      llevandoPelota = false;
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
      hall.pelotaMesh.position.copy(camera.position).addScaledVector(dir, 0.72);
      hall.pelotaMesh.position.y -= 0.06;
      pelotaVel.copy(dir).multiplyScalar(8.4);
      pelotaVel.y += 2.4;
    };

    const intentarInteraccionHall = (): boolean => {
      if (fpsPos.z < 6.1) return false;
      // 1. Si lleva la pelota de básquet -> lanzarla hacia donde apunta la cámara
      if (llevandoPelota) {
        lanzarPelotaEnMano();
        return true;
      }
      // 2. Si ya está sentado -> levantarse
      if (sentadoEnId) {
        sentadoEnId = null;
        return true;
      }
      // 3. Sentarse en un sillón / banca cercano
      for (const as of hall.asientos) {
        if (Math.hypot(fpsPos.x - as.x, fpsPos.z - as.z) < 1.85) {
          sentadoEnId = as.id;
          fpsPos.set(as.x, 1.24, as.z);
          yaw = as.yawSentado;
          pitch = 0;
          return true;
        }
      }
      // 4. Máquina expendedora -> bebida virtual en mano
      if (Math.hypot(fpsPos.x - hall.expendedoraPos.x, fpsPos.z - hall.expendedoraPos.z) < 2.2) {
        bebidaTimer = 2.6;
        callbacksRef.current.onEventoLobby?.("bebida");
        return true;
      }
      // 5. TV de preparación -> avanzar diapositiva de ensayo
      if (Math.hypot(fpsPos.x - hall.tvEnsayoPos.x, fpsPos.z - hall.tvEnsayoPos.z) < 3.2) {
        callbacksRef.current.onCambiarLaminaEnsayoLobby?.(1);
        return true;
      }
      // 6. Pelota de básquetbol -> agarrarla en mano para apuntar y lanzar tú mismo
      const pPos = hall.pelotaMesh.position;
      if (Math.hypot(fpsPos.x - pPos.x, fpsPos.z - pPos.z) < 2.6) {
        llevandoPelota = true;
        pelotaVel.set(0, 0, 0);
        return true;
      }
      return false;
    };

    const clock = new THREE.Clock();
    let rafId = 0;

    function animar() {
      rafId = requestAnimationFrame(animar);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const st = estadoRef.current;
      const etapa = st.etapaIntro;

      // Detección automática de expositores frente al televisor/pantalla para iniciar protocolo de Marcelo
      if (etapa === "pasillo" || etapa === "tocando_puerta") {
        tiempoFrenteTv = 0;
        protocoloTvDisparado = false;
      } else if (etapa === "esperando_diapo" && st.rolPvp !== "juez" && !protocoloTvDisparado) {
        const frenteAlTv =
          fpsPos.z <= -0.35 && fpsPos.z >= -4.8 && Math.abs(fpsPos.x) <= 3.6;
        if (frenteAlTv) {
          tiempoFrenteTv += dt;
          if (tiempoFrenteTv >= 0.75) {
            protocoloTvDisparado = true;
            callbacksRef.current.onExpositoresFrenteATv?.();
          }
        } else {
          tiempoFrenteTv = Math.max(0, tiempoFrenteTv - dt * 1.5);
        }
      }

      // LED del cronómetro en la mesa de Marcelo Leiva
      if (ledCronometroMarcelo) {
        const activo = etapa === "activando_cronometro" || etapa === "exposicion";
        ledCronometroMarcelo.color.setHex(activo ? 0x10b981 : 0xf59e0b);
        ledCronometroMarcelo.emissive.setHex(activo ? 0x10b981 : 0xf59e0b);
        ledCronometroMarcelo.emissiveIntensity =
          etapa === "activando_cronometro" ? 1.8 + Math.sin(t * 18) * 0.6 : activo ? 1.2 : 0.45;
      }

      // LED de la Puerta de Defensa en el Hall Universitario (Rojo en Lobby, Verde al iniciar)
      const puertaDesbloqueada = !st.enLobby && etapa !== "pasillo" && etapa !== "tocando_puerta";
      hall.ledPuertaMat.color.setHex(puertaDesbloqueada ? 0x10b981 : 0xef4444);
      hall.ledPuertaMat.emissive.setHex(puertaDesbloqueada ? 0x10b981 : 0xef4444);

      // Animación de bebida en mano 1ª persona (máquina expendedora)
      if (bebidaTimer > 0) {
        bebidaTimer = Math.max(0, bebidaTimer - dt);
        bebidaMano.visible = true;
        const p = 1 - bebidaTimer / 2.6;
        const subir = Math.sin(Math.min(1, p * 1.4) * Math.PI);
        bebidaMano.position.set(-0.22 + subir * 0.14, -0.22 + subir * 0.14, -0.4 + subir * 0.08);
        bebidaMano.rotation.z = -subir * 0.65;
      } else {
        bebidaMano.visible = false;
      }

      // Física de la pelota de básquetbol del Hall + detección de canasta
      if (cooldownCanasta > 0) cooldownCanasta = Math.max(0, cooldownCanasta - dt);
      const pPos = hall.pelotaMesh.position;
      if (!st.enLobby && llevandoPelota) {
        llevandoPelota = false;
      }
      if (llevandoPelota) {
        const dirVista = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
        const derVista = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
        pPos
          .copy(camera.position)
          .addScaledVector(dirVista, 0.72)
          .addScaledVector(derVista, 0.22);
        pPos.y -= 0.24 - Math.sin(t * 4.5) * 0.015;
        hall.pelotaMesh.rotation.y += dt * 1.4;
      } else if (pelotaVel.lengthSq() > 0.001 || pPos.y > 0.165) {
        pelotaVel.y -= 9.8 * dt;
        pPos.addScaledVector(pelotaVel, dt);
        hall.pelotaMesh.rotation.x += pelotaVel.z * dt * 2.5;
        hall.pelotaMesh.rotation.z -= pelotaVel.x * dt * 2.5;

        // Rebote en suelo
        if (pPos.y < 0.16) {
          pPos.y = 0.16;
          pelotaVel.y = Math.abs(pelotaVel.y) * 0.62;
          pelotaVel.x *= 0.85;
          pelotaVel.z *= 0.85;
          if (Math.abs(pelotaVel.y) < 0.35) pelotaVel.y = 0;
        }
        // Rebote en tablero de básquetbol
        if (
          pPos.x > 6.8 &&
          pPos.y > 2.35 &&
          pPos.y < 3.7 &&
          Math.abs(pPos.z - hall.aroPos.z) < 0.82
        ) {
          pPos.x = 6.8;
          pelotaVel.x = -Math.abs(pelotaVel.x) * 0.58;
        }
        // Rebote en límites del Hall
        if (pPos.x > 7.2 || pPos.x < -7.2) {
          pPos.x = Math.max(-7.2, Math.min(7.2, pPos.x));
          pelotaVel.x *= -0.7;
        }
        if (pPos.z > 15.95 || pPos.z < 6.4) {
          pPos.z = Math.max(6.4, Math.min(15.95, pPos.z));
          pelotaVel.z *= -0.7;
        }
        // Detección de enceste en el aro
        if (
          cooldownCanasta <= 0 &&
          pelotaVel.y < 0 &&
          pPos.distanceTo(hall.aroPos) < 0.48
        ) {
          cooldownCanasta = 1.4;
          puntosBasquet += 1;
          hall.actualizarMarcadorBasquet(puntosBasquet);
          callbacksRef.current.onEventoLobby?.("canasta");
        }
      }

      // Prompts contextuales interactivos dentro del Hall Universitario
      if (st.enLobby) {
        let promptObj: { tecla: string; accion: string } | null = null;
        if (llevandoPelota) {
          promptObj = { tecla: "CLIC / E", accion: "Lanzar pelota de básquet" };
        } else if (sentadoEnId) {
          promptObj = { tecla: "E", accion: "Levantarse del asiento" };
        } else if (hall.asientos.some((a) => Math.hypot(fpsPos.x - a.x, fpsPos.z - a.z) < 1.85)) {
          promptObj = { tecla: "E", accion: "Sentarse a descansar" };
        } else if (Math.hypot(fpsPos.x - hall.expendedoraPos.x, fpsPos.z - hall.expendedoraPos.z) < 2.2) {
          promptObj = { tecla: "E", accion: "Sacar bebida virtual" };
        } else if (Math.hypot(fpsPos.x - hall.tvEnsayoPos.x, fpsPos.z - hall.tvEnsayoPos.z) < 3.2) {
          promptObj = { tecla: "E", accion: "Siguiente diapositiva (Ensayo libre)" };
        } else if (Math.hypot(fpsPos.x - pPos.x, fpsPos.z - pPos.z) < 2.6) {
          promptObj = { tecla: "E", accion: "Agarrar pelota de básquet" };
        } else if (Math.abs(fpsPos.x) < 1.35 && fpsPos.z < 7.2) {
          promptObj = { tecla: "🔒", accion: "Puerta cerrada · Esperando a que todos estén listos" };
        }
        const firmaPrompt = promptObj ? `${promptObj.tecla}|${promptObj.accion}` : "";
        if (firmaPrompt !== ultimoPromptLobbyFirma) {
          ultimoPromptLobbyFirma = firmaPrompt;
          callbacksRef.current.onPromptInteraccionLobby?.(promptObj);
        }
      } else if (ultimoPromptLobbyFirma !== "") {
        ultimoPromptLobbyFirma = "";
        callbacksRef.current.onPromptInteraccionLobby?.(null);
      }

      // Puerta abierta desde bienvenida_marcelo en adelante (y se abre dramáticamente si entra Profe Seba)
      const faseSec = st.faseSecreto;
      const anguloPuertaObjetivo =
        faseSec === "entrada_puerta" || faseSec === "caminando"
          ? -1.85
          : etapa === "pasillo" || etapa === "tocando_puerta"
            ? 0
            : -1.78;
      puertaPivote.rotation.y += (anguloPuertaObjetivo - puertaPivote.rotation.y) * 0.08;

      // Esquina secreta: visible cuando el Easter Egg está habilitado
      const esSandbox = st.easterEggHabilitado;
      esquinaSecretaGrupo.visible = esSandbox;
      ledSecretoMat.emissiveIntensity =
        esSandbox && faseSec === "oculto" ? 1.2 + Math.sin(t * 4.5) * 0.8 : 0.2;
      const mostrarProfeSeba =
        esSandbox &&
        (faseSec === "entrada_puerta" || faseSec === "caminando" || faseSec === "activo");
      for (const m of mueblesProfeSeba) m.visible = mostrarProfeSeba;

      const rigProfeSeba = rigs.find((r) => r.id === "profeseba");
      if (rigProfeSeba) {
        rigProfeSeba.grupo.visible = mostrarProfeSeba;
        rigProfeSeba.halo.visible = mostrarProfeSeba;
        if (faseSec === "entrada_puerta") {
          rigProfeSeba.grupo.position.set(0.15, Math.sin(t * 3) * 0.02, 5.15);
          rigProfeSeba.grupo.rotation.y = 0; // Mirando hacia adentro de la sala (-Z)
          rigProfeSeba.cabeza.rotation.y = Math.sin(t * 2.2) * 0.14;
          profeSebaCaminataProgreso = 0;
        } else if (faseSec === "caminando") {
          profeSebaCaminataProgreso = Math.min(1, profeSebaCaminataProgreso + dt / 2.6);
          const p = profeSebaCaminataProgreso;
          const sx = THREE.MathUtils.lerp(0.15, rigProfeSeba.baseX, p);
          const sz = THREE.MathUtils.lerp(5.15, rigProfeSeba.baseZ, p);
          rigProfeSeba.grupo.position.set(sx, Math.abs(Math.sin(t * 11)) * 0.06, sz);
          rigProfeSeba.grupo.rotation.y = p < 0.85 ? 0.85 : 0;
        } else if (faseSec === "activo") {
          rigProfeSeba.grupo.position.x += (rigProfeSeba.baseX - rigProfeSeba.grupo.position.x) * 0.15;
          rigProfeSeba.grupo.position.z += (rigProfeSeba.baseZ - rigProfeSeba.grupo.position.z) * 0.15;
          rigProfeSeba.grupo.rotation.y += (0 - rigProfeSeba.grupo.rotation.y) * 0.15;
        }
      }

      // Mano tocando la puerta solo durante "tocando_puerta"
      manoGolpeGrupo.visible = etapa === "tocando_puerta";
      if (etapa === "tocando_puerta") {
        manoGolpeGrupo.position.z = -0.52 - Math.abs(Math.sin(t * 11)) * 0.14;
      }

      const enFps = st.modoCamara === "primera_persona";
      const puedeMostrarControl =
        enFps &&
        st.tieneLaser &&
        (etapa === "esperando_diapo" || etapa === "exposicion");
      controlGrupo.visible = puedeMostrarControl;

      // Sincronizar avatares 3D personalizados de compañeros con interpolación fluida independiente de FPS
      const idsPresentes = new Set(st.companeros.map((c) => c.id));
      for (const [id, entry] of avataresCompaneros.entries()) {
        if (!idsPresentes.has(id)) {
          scene.remove(entry.grupo);
          avataresCompaneros.delete(id);
        }
      }
      const alphaPos = 1 - Math.exp(-13 * dt);
      const alphaRot = 1 - Math.exp(-15 * dt);
      for (const comp of st.companeros) {
        const firma = `${comp.nombre}|${JSON.stringify(comp.avatar ?? null)}`;
        let entry = avataresCompaneros.get(comp.id);
        if (!entry || entry.firma !== firma) {
          if (entry) scene.remove(entry.grupo);
          const nuevoGrupo = crearAvatarCompanero(comp.nombre, comp.avatar);
          nuevoGrupo.position.set(comp.x, 0, comp.z);
          nuevoGrupo.rotation.y = comp.yaw;
          scene.add(nuevoGrupo);
          entry = { grupo: nuevoGrupo, firma };
          avataresCompaneros.set(comp.id, entry);
        }
        const dx = comp.x - entry.grupo.position.x;
        const dz = comp.z - entry.grupo.position.z;
        const dist = Math.hypot(dx, dz);

        entry.grupo.position.x += dx * alphaPos;
        entry.grupo.position.z += dz * alphaPos;

        // Detectar si este compañero está sentado en un sillón/banca del Hall Universitario
        const compSentado =
          st.enLobby &&
          dist < 0.05 &&
          hall.asientos.some((a) => Math.hypot(comp.x - a.x, comp.z - a.z) < 0.45);

        // Bobbing suave al caminar o altura baja sobre el cojín al estar sentado
        const objetivoYComp = compSentado
          ? -0.24
          : dist > 0.04
            ? Math.abs(Math.sin(t * 11)) * 0.045
            : 0;
        entry.grupo.position.y += (objetivoYComp - entry.grupo.position.y) * alphaPos;

        // Interpolación por el ángulo más corto en yaw
        let diffYaw = comp.yaw - entry.grupo.rotation.y;
        while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
        while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
        entry.grupo.rotation.y += diffYaw * alphaRot;

        // Animación procedural (respiración, sentado, caminata con piernas/brazos) + Emote en 3ra persona
        const emComp = emotesCompaneros.get(comp.id);
        const modeloAv = entry.grupo.children[0];
        const bIzq = modeloAv?.userData?.brazoIzq as THREE.Group | undefined;
        const bDer = modeloAv?.userData?.brazoDer as THREE.Group | undefined;
        const cabAv = modeloAv?.userData?.cabeza as THREE.Group | undefined;
        const emoteActivo = Boolean(emComp && emComp.timer > 0);

        if (modeloAv instanceof THREE.Group) {
          const faseComp =
            Array.from(comp.id).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 0.17;
          actualizarAnimacionAvatar(modeloAv, {
            t,
            dt,
            caminando: !compSentado && dist > 0.04,
            sentado: compSentado,
            enEmote: emoteActivo,
            faseOffset: faseComp
          });
        }

        if (emComp && emComp.timer > 0) {
          emComp.timer -= dt;
          if (!emComp.sprite) {
            emComp.sprite = crearSpriteEmote(emComp.emote);
            entry.grupo.add(emComp.sprite);
          }
          emComp.sprite.position.y = 2.62 + Math.sin(t * 6) * 0.06;

          if (emComp.emote === "bailar") {
            entry.grupo.position.y = Math.abs(Math.sin(t * 10)) * 0.16;
            if (bDer) {
              bDer.rotation.x = -2.2 + Math.sin(t * 10) * 0.6;
              bDer.rotation.z = -0.35;
            }
            if (bIzq) {
              bIzq.rotation.x = -2.2 - Math.sin(t * 10) * 0.6;
              bIzq.rotation.z = 0.35;
            }
            if (cabAv) cabAv.rotation.z = Math.sin(t * 10) * 0.2;
          } else if (emComp.emote === "saludar") {
            if (bDer) {
              bDer.rotation.x = -2.5;
              bDer.rotation.z = -0.4 + Math.sin(t * 14) * 0.45;
            }
          } else if (emComp.emote === "aplaudir") {
            const clap = Math.abs(Math.sin(t * 14)) * 0.45;
            if (bDer) {
              bDer.rotation.x = -1.2;
              bDer.rotation.z = 0.25 + clap;
            }
            if (bIzq) {
              bIzq.rotation.x = -1.2;
              bIzq.rotation.z = -0.25 - clap;
            }
          } else if (emComp.emote === "pulgar" || emComp.emote === "dedo_medio") {
            if (bDer) {
              bDer.rotation.x = -1.65;
              bDer.rotation.z = -0.1;
            }
          } else if (emComp.emote === "saludo_militar") {
            if (bDer) {
              bDer.rotation.x = -2.25;
              bDer.rotation.z = 0.45;
            }
          }

          if (emComp.timer <= 0) {
            if (emComp.sprite && emComp.sprite.parent) emComp.sprite.parent.remove(emComp.sprite);
            emotesCompaneros.delete(comp.id);
          }
        }
      }

      // ------------------------------------------------------------------
      // Posición y animación especial de Marcelo Leiva (Jefe de Carrera)
      // ------------------------------------------------------------------
      const rigMarcelo = rigs.find((r) => r.id === "presidente");
      if (rigMarcelo) {
        if (etapa === "pasillo" || etapa === "tocando_puerta") {
          rigMarcelo.grupo.position.set(0.15, 0, 4.75);
          rigMarcelo.grupo.rotation.y = Math.PI; // Mirando hacia la puerta/pasillo
          marceloCaminataProgreso = 0;
        } else if (etapa === "bienvenida_marcelo") {
          rigMarcelo.grupo.position.set(0.15, Math.sin(t * 2) * 0.01, 4.95);
          rigMarcelo.grupo.rotation.y = Math.PI;
          rigMarcelo.cabeza.rotation.x = Math.sin(t * 7) * 0.11;
          rigMarcelo.cabeza.rotation.y = Math.sin(t * 2.5) * 0.12;
          marceloCaminataProgreso = 0;
        } else if (etapa === "marcelo_caminando") {
          marceloCaminataProgreso = Math.min(1, marceloCaminataProgreso + dt / 2.6);
          const p = marceloCaminataProgreso;
          // Camina desde la puerta (0.15, 4.95) hasta su silla (2.7, 1.55)
          const mx = THREE.MathUtils.lerp(0.15, rigMarcelo.baseX, p);
          const mz = THREE.MathUtils.lerp(4.95, rigMarcelo.baseZ, p);
          rigMarcelo.grupo.position.set(mx, Math.abs(Math.sin(t * 10)) * 0.05, mz);
          // Mira en dirección de la caminata y al final gira hacia el escenario (0)
          const angDestino = p < 0.85 ? -0.62 : 0;
          rigMarcelo.grupo.rotation.y += (angDestino - rigMarcelo.grupo.rotation.y) * 0.12;
        } else {
          rigMarcelo.grupo.position.x += (rigMarcelo.baseX - rigMarcelo.grupo.position.x) * 0.15;
          rigMarcelo.grupo.position.z += (rigMarcelo.baseZ - rigMarcelo.grupo.position.z) * 0.15;
          rigMarcelo.grupo.rotation.y += (0 - rigMarcelo.grupo.rotation.y) * 0.15;
        }
      }

      // Ocultar bots profesores en puestos ocupados por jueces humanos en Defensa PvP
      const puestosHumanos = new Set(st.puestosOcupadosHumanos ?? []);
      rigs.forEach((rig, idxRig) => {
        if (rig.id === "profeseba") return;
        const ocupadoPorHumano = st.comisionHumanaActiva && puestosHumanos.has(idxRig);
        rig.grupo.visible = !ocupadoPorHumano;
        rig.halo.visible = !ocupadoPorHumano;
      });

      // ------------------------------------------------------------------
      // Cámara Primera Persona + Mecánica de Puerta (o Juez Sentado en PvP)
      // ------------------------------------------------------------------
      if (enFps) {
        if (st.comisionHumanaActiva && st.rolPvp === "juez") {
          // Perspectiva del juez sentado: alterna suavemente entre 1ª persona (expositores) y acercamiento al Notebook
          const asientoX = posicionesX[st.puestoJuezPvp ?? 0] ?? 0.3;
          fpsPos.set(asientoX, 1.54, 1.52);
          if (st.juezEnNotebook) {
            const camNotebook = new THREE.Vector3(asientoX, 1.18, 1.08);
            camera.position.lerp(camNotebook, Math.min(1, dt * 7));
            camera.rotation.x += (-0.48 - camera.rotation.x) * Math.min(1, dt * 7);
            camera.rotation.y += (0 - camera.rotation.y) * Math.min(1, dt * 7);
            camera.rotation.z = 0;
          } else {
            const camAsiento = new THREE.Vector3(
              asientoX,
              1.54 + Math.sin(t * 1.4) * 0.004,
              1.52
            );
            camera.position.lerp(camAsiento, Math.min(1, dt * 8));
            camera.rotation.x += (pitch - camera.rotation.x) * Math.min(1, dt * 10);
            camera.rotation.y += (yaw - camera.rotation.y) * Math.min(1, dt * 10);
            camera.rotation.z = 0;
          }
        } else if (faseSec === "entrada_puerta" || faseSec === "caminando") {
          // Cinemática 3D enfocando la puerta mientras entra Profe Seba
          const camDestino = new THREE.Vector3(0.2, 1.85, 2.35);
          camera.position.lerp(camDestino, 0.08);
          const objetivoMira =
            faseSec === "entrada_puerta"
              ? new THREE.Vector3(0.15, 1.55, 5.15)
              : new THREE.Vector3(
                  rigProfeSeba?.grupo.position.x ?? -2.0,
                  1.5,
                  rigProfeSeba?.grupo.position.z ?? 3.0
                );
          camera.lookAt(objetivoMira);
        } else if (etapa === "tocando_puerta" || etapa === "bienvenida_marcelo") {
          // Cinemática suave enfocando la puerta y a Marcelo Leiva
          fpsPos.lerp(new THREE.Vector3(0, 1.72, 7.25), 0.08);
          yaw += (0 - yaw) * 0.1;
          pitch += (-0.02 - pitch) * 0.1;
          camera.position.copy(fpsPos);
          camera.rotation.set(pitch, yaw, 0);
        } else {
          // Movimiento libre configurado
          const tCfg = st.controles.teclas;
          let moveZ = 0;
          let moveX = 0;
          if (!estaEscribiendo()) {
            if (teclas.has(tCfg.avanzar)) moveZ += 1;
            if (teclas.has(tCfg.retroceder)) moveZ -= 1;
            if (teclas.has(tCfg.derecha)) moveX += 1;
            if (teclas.has(tCfg.izquierda)) moveX -= 1;
          }

          const moviendose = moveZ !== 0 || moveX !== 0;
          if (moviendose) {
            if (sentadoEnId) {
              sentadoEnId = null;
              fpsPos.y = 1.72;
            }
            const vel = 3.6 * st.controles.velocidadCaminar * dt;
            forward.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
            right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

            const nx = fpsPos.x + (forward.x * moveZ + right.x * moveX) * vel;
            const nz = fpsPos.z + (forward.z * moveZ + right.z * moveX) * vel;
            const puertaAbierta = !st.enLobby && etapa !== "pasillo";
            const nuevaPos = resolverPosicionAuditorio(fpsPos.x, fpsPos.z, nx, nz, puertaAbierta);
            fpsPos.x = nuevaPos.x;
            fpsPos.z = nuevaPos.z;
          }

          const bob = moviendose ? Math.sin(t * 9.5) * 0.032 : Math.sin(t * 1.5) * 0.005;
          const alturaOjosObjetivo = sentadoEnId ? 1.2 : 1.72 + bob;
          alturaOjosActual += (alturaOjosObjetivo - alturaOjosActual) * Math.min(1, dt * 10);
          camera.position.set(fpsPos.x, alturaOjosActual, fpsPos.z);
          camera.rotation.set(pitch, yaw, 0);

          // Mecánica de Mantener tecla de interacción frente a la puerta (solo cuando ya salió del Lobby)
          if (!st.enLobby && etapa === "pasillo") {
            const cerca = Math.abs(fpsPos.x) <= 1.6 && fpsPos.z <= 8.6;
            if (cerca && teclas.has(st.controles.teclas.interactuarPuerta) && !estaEscribiendo()) {
              progresoTocar = Math.min(1, progresoTocar + dt / 1.05);
              if (progresoTocar >= 1 && !golpeDisparado) {
                golpeDisparado = true;
                callbacksRef.current.onCompletarTocarPuerta();
              }
            } else {
              progresoTocar = Math.max(0, progresoTocar - dt * 2.5);
            }
            const ahora = performance.now();
            if (ahora - ultimoReportePuertaMs > 40) {
              ultimoReportePuertaMs = ahora;
              callbacksRef.current.onProgresoPuerta?.({ cerca, progreso: progresoTocar });
            }
          } else {
            golpeDisparado = false;
            progresoTocar = 0;

            // Detección de proximidad a la esquina secreta "???" (solo modo Sandbox)
            const cercaSec =
              esSandbox &&
              faseSec === "oculto" &&
              (etapa === "esperando_diapo" || etapa === "exposicion") &&
              Math.hypot(fpsPos.x - -8.2, fpsPos.z - 4.6) < 2.25;
            if (cercaSec !== cercaSecretoActual) {
              cercaSecretoActual = cercaSec;
              callbacksRef.current.onProximidadSecreto?.(cercaSec);
            }
          }
        }

        // Animación de mano(s) 3D de Emote en 1ª persona (Sandbox o Lobby interactivo)
        if (emoteLocalTimer > 0 && emoteLocalActual && (st.emotesHabilitados || st.enLobby)) {
          emoteLocalTimer = Math.max(0, emoteLocalTimer - dt);
          const faseEm = emoteLocalActual;
          manoEmoteDer.grupo.visible = true;
          manoEmoteIzq.grupo.visible = faseEm === "aplaudir" || faseEm === "bailar";

          if (faseEm === "pulgar") {
            manoEmoteDer.grupo.position.set(-0.18, -0.14 + Math.sin(t * 7) * 0.018, -0.42);
            manoEmoteDer.grupo.rotation.set(0.1, 0.55, 0.15);
          } else if (faseEm === "dedo_medio") {
            manoEmoteDer.grupo.position.set(-0.14, -0.12 + Math.sin(t * 8) * 0.015, -0.4);
            manoEmoteDer.grupo.rotation.set(0.08, Math.PI, 0);
          } else if (faseEm === "saludar") {
            manoEmoteDer.grupo.position.set(-0.2, -0.1, -0.44);
            manoEmoteDer.grupo.rotation.set(0, 0.2, Math.sin(t * 14) * 0.45);
          } else if (faseEm === "aplaudir") {
            const sep = 0.05 + Math.abs(Math.sin(t * 13)) * 0.14;
            manoEmoteDer.grupo.position.set(-sep, -0.15, -0.44);
            manoEmoteDer.grupo.rotation.set(0.2, -0.7, 0);
            manoEmoteIzq.grupo.position.set(sep, -0.15, -0.44);
            manoEmoteIzq.grupo.rotation.set(0.2, 0.7, 0);
          } else if (faseEm === "bailar") {
            manoEmoteDer.grupo.position.set(-0.24, -0.12 + Math.sin(t * 10) * 0.09, -0.44);
            manoEmoteDer.grupo.rotation.set(0, 0.2, Math.sin(t * 10) * 0.35);
            manoEmoteIzq.grupo.position.set(0.24, -0.12 - Math.sin(t * 10) * 0.09, -0.44);
            manoEmoteIzq.grupo.rotation.set(0, -0.2, -Math.sin(t * 10) * 0.35);
          } else if (faseEm === "saludo_militar") {
            manoEmoteDer.grupo.position.set(0.12, 0.08, -0.34);
            manoEmoteDer.grupo.rotation.set(0.2, -0.4, 0.65);
          }
        } else {
          manoEmoteDer.grupo.visible = false;
          manoEmoteIzq.grupo.visible = false;
        }

        // Animación del control presentador
        if (clickAnimTimer > 0) {
          clickAnimTimer = Math.max(0, clickAnimTimer - dt);
          controlGrupo.position.z = -0.46 + Math.sin(clickAnimTimer * 28) * 0.012;
        } else {
          controlGrupo.position.z = -0.46;
          ledControlMat.emissiveIntensity += (0.4 - ledControlMat.emissiveIntensity) * 0.12;
        }

        // Láser 3D
        const laserEncendido =
          puedeMostrarControl && (laserToggle || laserMouseDown);
        botonLaserMat.emissiveIntensity = laserEncendido ? 2.6 : 0.4;
        let laserEstadoParaSync: EstadoLaserCompartido = { activo: false, x: 0, y: 0, z: 0 };

        if (laserEncendido) {
          raycaster.setFromCamera(centroNdc, camera);
          const hits = raycaster.intersectObjects(superficiesLaser, false);
          puntaLaser.getWorldPosition(origenLaserMundo);

          if (hits.length > 0) {
            const puntoImpacto = hits[0].point;
            const distancia = origenLaserMundo.distanceTo(puntoImpacto);

            laserBeam.visible = true;
            laserBeam.position.copy(origenLaserMundo).lerp(puntoImpacto, 0.5);
            laserBeam.scale.set(1, 1, distancia);
            laserBeam.lookAt(puntoImpacto);

            dirLaser.subVectors(origenLaserMundo, puntoImpacto).normalize();
            laserDot.position.copy(puntoImpacto).addScaledVector(dirLaser, 0.015);
            laserGlow.position.copy(laserDot.position);
            laserLight.position.copy(puntoImpacto).addScaledVector(dirLaser, 0.12);

            laserDot.visible = true;
            laserGlow.visible = true;
            laserLight.intensity = 1.6;
            laserEstadoParaSync = {
              activo: true,
              x: laserDot.position.x,
              y: laserDot.position.y,
              z: laserDot.position.z
            };
          } else {
            laserBeam.visible = false;
            laserDot.visible = false;
            laserGlow.visible = false;
            laserLight.intensity = 0;
          }
        } else if (!st.tieneLaser && st.laserRemoto?.activo) {
          laserBeam.visible = false;
          laserDot.position.set(st.laserRemoto.x, st.laserRemoto.y, st.laserRemoto.z);
          laserGlow.position.copy(laserDot.position);
          laserLight.position.copy(laserDot.position);
          laserDot.visible = true;
          laserGlow.visible = true;
          laserLight.intensity = 1.5;
        } else {
          laserBeam.visible = false;
          laserDot.visible = false;
          laserGlow.visible = false;
          laserLight.intensity = 0;
        }

        const ahoraMs = performance.now();
        if (ahoraMs - ultimoSyncMs > 55) {
          ultimoSyncMs = ahoraMs;
          callbacksRef.current.onSyncPosicionLaser?.({
            x: Number(fpsPos.x.toFixed(3)),
            z: Number(fpsPos.z.toFixed(3)),
            yaw: Number(yaw.toFixed(3)),
            laser: laserEstadoParaSync
          });
        }
      } else {
        laserBeam.visible = false;
        laserDot.visible = false;
        laserGlow.visible = false;
        laserLight.intensity = 0;

        if (st.modoCamara === "pantalla") {
          targetCamPos.set(0.2, 2.9, 1.8);
          targetLookAt.set(0, 3.35, -6.7);
        } else if (st.modoCamara === "comision") {
          const rigActivo = rigs.find((r) => r.id === st.profesorActivoId);
          const focusX = rigActivo ? rigActivo.baseX : 0.3;
          targetCamPos.set(focusX * 0.65, 2.05, -2.0);
          targetLookAt.set(focusX, 1.38, 1.55);
        } else {
          targetCamPos.set(-4.6, 2.6, 4.9);
          targetLookAt.set(0.1, 2.1, -2.2);
        }

        camera.position.lerp(targetCamPos, 0.06);
        currentLookAt.lerp(targetLookAt, 0.075);
        camera.lookAt(currentLookAt);
      }

      // Simular proyectiles 3D activos (Sandbox)
      for (let i = proyectiles.length - 1; i >= 0; i -= 1) {
        const p = proyectiles[i];
        p.vida -= dt;
        const grav = p.objeto === "avion" ? -2.2 : -9.8;
        p.vel.y += grav * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += dt * 7;
        p.mesh.rotation.z += dt * 5;

        let impacto = false;
        // Revisar impacto con profesores
        for (const rig of rigs) {
          if (!rig.grupo.visible) continue;
          const dx = p.mesh.position.x - rig.grupo.position.x;
          const dy = p.mesh.position.y - 1.45;
          const dz = p.mesh.position.z - rig.grupo.position.z;
          if (Math.hypot(dx, dy, dz) < 0.62) {
            impacto = true;
            activarGolpeVisualProfesor(rig.id, p.objeto);
            if (!p.esRemoto) {
              callbacksRef.current.onGolpearProfesorSandbox?.(rig.id, p.objeto);
            }
            break;
          }
        }

        // Revisar choque con suelo o paredes
        if (
          !impacto &&
          (p.mesh.position.y <= 0.1 ||
            p.mesh.position.z <= -6.6 ||
            p.mesh.position.z >= 14.0 ||
            Math.abs(p.mesh.position.x) >= 9.2)
        ) {
          impacto = true;
          crearBurstImpacto(p.mesh.position.clone(), p.objeto);
        }

        if (impacto || p.vida <= 0) {
          scene.remove(p.mesh);
          proyectiles.splice(i, 1);
        }
      }

      // Limpiar salpicaduras temporales
      for (let i = efectosSplat.length - 1; i >= 0; i -= 1) {
        efectosSplat[i].vida -= dt;
        if (efectosSplat[i].vida <= 0) {
          scene.remove(efectosSplat[i].mesh);
          efectosSplat.splice(i, 1);
        }
      }

      // Animar profesores con sistema articulado completo (caminata, lip-sync, parpadeo, apuntes, gestos y viñetas)
      for (let i = 0; i < rigs.length; i += 1) {
        const rig = rigs[i];
        const marceloCaminando = rig.id === "presidente" && etapa === "marcelo_caminando";
        const marceloBienvenida = rig.id === "presidente" && etapa === "bienvenida_marcelo";
        const marceloProtocolo = rig.id === "presidente" && etapa === "protocolo_marcelo";
        const marceloCronometro = rig.id === "presidente" && etapa === "activando_cronometro";
        const sebaCaminando = rig.id === "profeseba" && faseSec === "caminando";
        const sebaEntrada = rig.id === "profeseba" && faseSec === "entrada_puerta";

        const recoil = recoilProfesores.get(rig.id) ?? 0;
        if (recoil > 0) {
          recoilProfesores.set(rig.id, Math.max(0, recoil - dt));
        }

        const esActivo = st.profesorActivoId === rig.id;
        const tieneAlerta = st.alertaProfesorId === rig.id;
        const reaccion = st.reaccionesDocentes?.[rig.id] ?? null;

        actualizarAnimacionJuez(rig, {
          t,
          dt,
          caminando: marceloCaminando || sebaCaminando,
          hablando:
            (esActivo && st.profesorHablando) ||
            marceloBienvenida ||
            marceloProtocolo ||
            sebaEntrada,
          esActivo: esActivo || marceloProtocolo || marceloCronometro,
          tieneAlerta,
          reaccion,
          recoil,
          activandoCronometro: marceloCronometro,
          mirandoExpositores: marceloProtocolo
        });

        // Viñeta 3D con emoji flotando arriba de la cabeza del docente
        if (reaccion && rig.grupo.visible && !marceloCaminando && !marceloBienvenida) {
          if (rig.vinetaEstado !== reaccion) {
            rig.vinetaEstado = reaccion;
            const sprMat = rig.vinetaSprite.material as THREE.SpriteMaterial;
            sprMat.map = texturasVineta[reaccion];
            sprMat.needsUpdate = true;
            rig.vinetaSprite.scale.set(0.55, 0.55, 1);
          }
          rig.vinetaSprite.visible = true;
          rig.vinetaSprite.position.y = rig.vinetaBaseY + Math.sin(t * 3.4 + i) * 0.06;
          const escalaObj = reaccion === "no_entiende" ? 0.8 + Math.sin(t * 6) * 0.04 : 0.76;
          rig.vinetaSprite.scale.x += (escalaObj - rig.vinetaSprite.scale.x) * 0.14;
          rig.vinetaSprite.scale.y += (escalaObj - rig.vinetaSprite.scale.y) * 0.14;
        } else {
          rig.vinetaSprite.visible = false;
          rig.vinetaEstado = null;
        }
      }

      renderer.render(scene, camera);
    }

    animar();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      window.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("contextmenu", onContextMenu);
      texEspera.dispose();
      hall.dispose();
      Object.values(texturasVineta).forEach((tx) => tx.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Actualizar textura del TV de Ensayo Libre en la Zona de Preparación del Hall
  useEffect(() => {
    const mat = tvEnsayoLobbyMatRef.current;
    const url = laminaEnsayoLobbyUrl ?? laminaImagenUrl;
    if (!mat || !url) return;
    let cancelado = false;
    const loader = new THREE.TextureLoader();
    loader.load(url, (tex) => {
      if (cancelado) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      const anterior = mat.map;
      mat.map = tex;
      mat.color.setHex(0xffffff);
      mat.needsUpdate = true;
      if (anterior) anterior.dispose();
    });
    return () => {
      cancelado = true;
    };
  }, [laminaEnsayoLobbyUrl, laminaImagenUrl]);

  return <div ref={containerRef} className="h-full w-full cursor-crosshair" />;
}
