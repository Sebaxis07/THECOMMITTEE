import type { ConfigAvatar } from "./avatarConfig";
import type { ProfesorId } from "./contextoProyecto";

export type RolPvp = "expositor" | "juez";

export interface JugadorSala {
  id: string;
  nombre: string;
  avatar?: ConfigAvatar;
  listo: boolean;
  esAnfitrion: boolean;
  esNpc?: boolean;
  rolPvp?: RolPvp;
  puestoComision?: number; // 0 | 1 | 2 cuando es juez humano en Defensa PvP
  x: number;
  z: number;
  yaw: number;
}

export interface EstadoLaserCompartido {
  activo: boolean;
  x: number;
  y: number;
  z: number;
}

export type ModoJuegoSala = "practica" | "sandbox" | "pvp";
export type VisibilidadSala = "publica" | "privada";

export interface AsientoComisionPvp {
  puesto: number;
  tipo: "humano" | "ia";
  jugadorId?: string;
  nombre: string;
  profesorBotId?: ProfesorId;
}

export interface RegistroParticipacionPvp {
  segundosHabla: number;
  palabras: number;
  laminas: number[];
  fragmentos: string[];
  incoherencias: string[];
}

export interface MensajeInterrogacionPvp {
  id: string;
  autorNombre: string;
  rol: "juez" | "expositor";
  texto: string;
  creadoEn: string;
}

export interface InterrogacionActivaPvp {
  juezAsientoIdx: number;
  juezJugadorId?: string;
  juezNombre: string;
  juezEsIa: boolean;
  expositorId: string;
  expositorNombre: string;
  mensajes: MensajeInterrogacionPvp[];
  notaEmitida?: number;
}

export interface EstadoSalaPvp {
  fasePvp: "exposicion" | "seleccion_expositor" | "interrogacion" | "finalizada";
  asientosComision: AsientoComisionPvp[];
  participacion: Record<string, RegistroParticipacionPvp>;
  turnoComisionIdx: number;
  interrogacionActiva: InterrogacionActivaPvp | null;
  historialNotas: {
    juezNombre: string;
    expositorNombre: string;
    nota: number;
    comentario: string;
  }[];
}

export type TipoObjetoSandbox =
  | "laser"
  | "tomate"
  | "zapato"
  | "avion"
  | "cafe"
  | "golpe";

export type TipoEmoteSandbox =
  | "pulgar"
  | "dedo_medio"
  | "saludar"
  | "aplaudir"
  | "bailar"
  | "saludo_militar";

export interface EventoSandboxRed {
  de: string;
  autorNombre: string;
  subtipo: "lanzar" | "golpe_profesor" | "emote";
  objeto: TipoObjetoSandbox;
  emote?: TipoEmoteSandbox;
  origen?: [number, number, number];
  velocidad?: [number, number, number];
  profesorId?: string;
}

export type EtapaIntroCompartida =
  | "pasillo"
  | "tocando_puerta"
  | "bienvenida_marcelo"
  | "marcelo_caminando"
  | "esperando_diapo"
  | "protocolo_marcelo"
  | "activando_cronometro"
  | "exposicion";

export interface LaminaCompartida {
  numero: number;
  texto: string;
  imagenDataUrl: string;
  ancho: number;
  alto: number;
}

export interface SalaDefensa {
  id: string;
  nombreSala: string;
  modoJuego: ModoJuegoSala;
  visibilidad: VisibilidadSala;
  invitadosSocialIds?: string[];
  anfitrionId: string;
  estado: "lobby" | "en_curso";
  etapaIntro: EtapaIntroCompartida;
  portadorLaserId: string | null;
  laminaIdx: number;
  totalLaminas: number;
  nombrePdf: string;
  tieneLaminasServidor?: boolean;
  profeSebaDesbloqueado?: boolean;
  estadoPvp?: EstadoSalaPvp;
  jugadores: JugadorSala[];
  laser: EstadoLaserCompartido;
  creadaEn: string;
}

export interface ResumenSalaLista {
  id: string;
  nombreSala: string;
  modoJuego: ModoJuegoSala;
  visibilidad: VisibilidadSala;
  anfitrionNombre: string;
  estado: "lobby" | "en_curso";
  cantidadJugadores: number;
  maxJugadores: number;
  nombrePdf: string;
  totalLaminas: number;
  creadaEn: string;
}

export interface FiltrosBuscadorSalas {
  texto?: string;
  modo?: ModoJuegoSala | "todos";
  soloEnLobby?: boolean;
  ocultarLlenas?: boolean;
}

/**
 * Valida si un jugador puede unirse a una sala respetando cupo máximo y privacidad
 * (en salas privadas solo pueden entrar jugadores ya presentes o invitados autorizados).
 */
export function puedeUnirseASala(
  sala: SalaDefensa,
  params: {
    jugadorId: string;
    usuarioSocialId?: string | null;
    maxJugadores?: number;
  }
): { ok: boolean; codigo?: "llena" | "privada"; motivo?: string } {
  const { jugadorId, usuarioSocialId, maxJugadores = 8 } = params;
  const yaEsta = sala.jugadores.some((j) => j.id === jugadorId);
  if (yaEsta) {
    return { ok: true };
  }

  if (sala.visibilidad === "privada") {
    const socialLimpio = usuarioSocialId?.trim() || "";
    const autorizado = Boolean(socialLimpio) && Boolean(sala.invitadosSocialIds?.includes(socialLimpio));
    if (!autorizado) {
      return {
        ok: false,
        codigo: "privada",
        motivo: "Esta sala es privada (solo por invitación). Pide una invitación al anfitrión."
      };
    }
  }

  if (sala.jugadores.length >= maxJugadores) {
    return {
      ok: false,
      codigo: "llena",
      motivo: `La sala alcanzó el máximo de ${maxJugadores} jugadores.`
    };
  }

  return { ok: true };
}

/**
 * Filtra y ordena salas públicas para el módulo Buscador de Partidas Públicas.
 */
export function filtrarSalasPublicas(
  salas: ResumenSalaLista[],
  filtros: FiltrosBuscadorSalas = {}
): ResumenSalaLista[] {
  const texto = (filtros.texto || "").trim().toLowerCase().replace(/^#/, "");
  const modo = filtros.modo ?? "todos";
  const soloEnLobby = Boolean(filtros.soloEnLobby);
  const ocultarLlenas = Boolean(filtros.ocultarLlenas);

  return salas
    .filter((s) => {
      if (s.visibilidad !== "publica") return false;
      if (modo !== "todos" && s.modoJuego !== modo) return false;
      if (soloEnLobby && s.estado !== "lobby") return false;
      if (ocultarLlenas && s.cantidadJugadores >= s.maxJugadores) return false;
      if (texto) {
        const campos = [s.id, s.nombreSala, s.anfitrionNombre, s.nombrePdf]
          .join(" ")
          .toLowerCase();
        if (!campos.includes(texto)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      // Primero salas en lobby con cupo disponible
      const aDisponible = a.estado === "lobby" && a.cantidadJugadores < a.maxJugadores ? 1 : 0;
      const bDisponible = b.estado === "lobby" && b.cantidadJugadores < b.maxJugadores ? 1 : 0;
      if (aDisponible !== bDisponible) return bDisponible - aDisponible;
      // Luego por fecha de creación (más recientes primero)
      return b.creadaEn.localeCompare(a.creadaEn);
    });
}

/**
 * Regla de inicio:
 * - Al menos 1 jugador (no se exige más de una persona).
 * - TODOS los jugadores en la sala deben estar marcados como `listo: true`.
 * - Exactamente 1 jugador activo debe tener asignado el láser (`portadorLaserId`).
 */
export function puedeIniciarSala(sala: SalaDefensa): { ok: boolean; motivo?: string } {
  if (sala.jugadores.length === 0) {
    return { ok: false, motivo: "Debe haber al menos 1 expositor en la sala." };
  }
  const pendientes = sala.jugadores.filter((j) => !j.listo);
  if (pendientes.length > 0) {
    const nombres = pendientes.map((j) => j.nombre).join(", ");
    return { ok: false, motivo: `Faltan por marcar Listo: ${nombres}.` };
  }
  const portadorExiste =
    Boolean(sala.portadorLaserId) &&
    sala.jugadores.some((j) => j.id === sala.portadorLaserId);
  if (!portadorExiste) {
    return { ok: false, motivo: "Debes elegir a 1 expositor para llevar el láser." };
  }
  return { ok: true };
}

/**
 * Asigna el láser de forma exclusiva a un solo jugador presente en la sala.
 */
export function asignarPortadorLaser(sala: SalaDefensa, jugadorId: string): SalaDefensa {
  const existe = sala.jugadores.some((j) => j.id === jugadorId);
  if (!existe) {
    throw new Error("El jugador seleccionado no está en la sala.");
  }
  return {
    ...sala,
    portadorLaserId: jugadorId,
    laser: { activo: false, x: 0, y: 0, z: 0 }
  };
}

/**
 * Retira a un jugador y reasigna anfitrión y láser si correspondía.
 */
export function retirarJugadorDeSala(sala: SalaDefensa, jugadorId: string): SalaDefensa {
  const restantes = sala.jugadores.filter((j) => j.id !== jugadorId);
  if (restantes.length === 0) {
    return {
      ...sala,
      jugadores: [],
      portadorLaserId: null,
      laser: { activo: false, x: 0, y: 0, z: 0 }
    };
  }

  let nuevoAnfitrionId = sala.anfitrionId;
  if (sala.anfitrionId === jugadorId) {
    nuevoAnfitrionId = restantes[0].id;
  }

  const jugadoresActualizados = restantes.map((j) => ({
    ...j,
    esAnfitrion: j.id === nuevoAnfitrionId
  }));

  const nuevoPortador =
    sala.portadorLaserId === jugadorId ? jugadoresActualizados[0].id : sala.portadorLaserId;

  return {
    ...sala,
    anfitrionId: nuevoAnfitrionId,
    portadorLaserId: nuevoPortador,
    jugadores: jugadoresActualizados,
    laser:
      sala.portadorLaserId === jugadorId
        ? { activo: false, x: 0, y: 0, z: 0 }
        : sala.laser
  };
}
