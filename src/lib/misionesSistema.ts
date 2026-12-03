export type TipoMision = "diaria" | "semanal";

export type TipoEventoMision =
  | "completar_defensa"
  | "responder_pregunta"
  | "obtener_nota_alta"
  | "defensa_en_tiempo"
  | "jugar_multijugador"
  | "encestar_basquet"
  | "usar_emote"
  | "lanzar_objeto_sandbox"
  | "sacar_bebida_lobby"
  | "subir_pdf";

export interface PlantillaMision {
  plantillaId: string;
  tipo: TipoMision;
  titulo: string;
  descripcion: string;
  evento: TipoEventoMision;
  meta: number;
  recompensaXp: number;
}

export interface MisionActiva extends PlantillaMision {
  id: string;
  progreso: number;
  reclamada: boolean;
}

export interface EstadoMisionesJugador {
  usuarioKey: string;
  claveDia: string;
  claveSemana: string;
  xpTotal: number;
  rachaDias: number;
  ultimoDiaCompletado: string | null;
  diarias: MisionActiva[];
  semanales: MisionActiva[];
}

export interface InfoNivelJugador {
  nivel: number;
  titulo: string;
  xpTotal: number;
  xpEnNivel: number;
  xpSiguienteNivel: number;
  porcentaje: number;
}

const POOL_DIARIAS: PlantillaMision[] = [
  {
    plantillaId: "d_defensa",
    tipo: "diaria",
    titulo: "Ensayo del Día",
    descripcion: "Completa 1 defensa de título hasta la boleta final.",
    evento: "completar_defensa",
    meta: 1,
    recompensaXp: 150
  },
  {
    plantillaId: "d_preguntas",
    tipo: "diaria",
    titulo: "Dominio Técnico",
    descripcion: "Responde 3 preguntas de la comisión evaluadora.",
    evento: "responder_pregunta",
    meta: 3,
    recompensaXp: 150
  },
  {
    plantillaId: "d_nota_alta",
    tipo: "diaria",
    titulo: "Nota Sobresaliente",
    descripcion: "Obtén una calificación de 5.5 o superior.",
    evento: "obtener_nota_alta",
    meta: 1,
    recompensaXp: 180
  },
  {
    plantillaId: "d_tiempo",
    tipo: "diaria",
    titulo: "Reloj Suizo",
    descripcion: "Termina una defensa dentro del límite oficial de 05:00.",
    evento: "defensa_en_tiempo",
    meta: 1,
    recompensaXp: 200
  },
  {
    plantillaId: "d_basquet",
    tipo: "diaria",
    titulo: "Tirador del Hall",
    descripcion: "Encesta 2 veces en el aro de básquet del Lobby.",
    evento: "encestar_basquet",
    meta: 2,
    recompensaXp: 120
  },
  {
    plantillaId: "d_emotes",
    tipo: "diaria",
    titulo: "Buen Ambiente",
    descripcion: "Usa 3 emotes 3D [G] en el Lobby o Sandbox.",
    evento: "usar_emote",
    meta: 3,
    recompensaXp: 100
  },
  {
    plantillaId: "d_bebida",
    tipo: "diaria",
    titulo: "Pausa de Café",
    descripcion: "Saca 2 bebidas de la máquina expendedora del Lobby.",
    evento: "sacar_bebida_lobby",
    meta: 2,
    recompensaXp: 100
  },
  {
    plantillaId: "d_sandbox",
    tipo: "diaria",
    titulo: "Caos Controlado",
    descripcion: "Lanza 4 objetos 3D [B] en modo Sandbox.",
    evento: "lanzar_objeto_sandbox",
    meta: 4,
    recompensaXp: 120
  }
];

const POOL_SEMANALES: PlantillaMision[] = [
  {
    plantillaId: "s_maraton",
    tipo: "semanal",
    titulo: "Maratón de Ensayos",
    descripcion: "Completa 5 defensas de título durante la semana.",
    evento: "completar_defensa",
    meta: 5,
    recompensaXp: 500
  },
  {
    plantillaId: "s_preguntas",
    tipo: "semanal",
    titulo: "Interrogatorio Superado",
    descripcion: "Responde 15 preguntas de la comisión evaluadora.",
    evento: "responder_pregunta",
    meta: 15,
    recompensaXp: 450
  },
  {
    plantillaId: "s_excelencia",
    tipo: "semanal",
    titulo: "Excelencia Académica",
    descripcion: "Consigue 4 evaluaciones con nota 5.5 o superior.",
    evento: "obtener_nota_alta",
    meta: 4,
    recompensaXp: 550
  },
  {
    plantillaId: "s_equipo",
    tipo: "semanal",
    titulo: "Trabajo en Equipo",
    descripcion: "Completa 3 defensas en salas con 2 o más integrantes.",
    evento: "jugar_multijugador",
    meta: 3,
    recompensaXp: 400
  },
  {
    plantillaId: "s_basquet",
    tipo: "semanal",
    titulo: "Estrella del Hall",
    descripcion: "Encesta 10 canastas en el Lobby durante la semana.",
    evento: "encestar_basquet",
    meta: 10,
    recompensaXp: 350
  },
  {
    plantillaId: "s_pdf",
    tipo: "semanal",
    titulo: "Portafolio al Día",
    descripcion: "Sube o guarda 2 presentaciones PDF en tu biblioteca.",
    evento: "subir_pdf",
    meta: 2,
    recompensaXp: 350
  }
];

const STORAGE_PREFIX = "defensa3d_misiones_v1_";

export function obtenerClaveDia(fecha: Date = new Date()): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function obtenerClaveSemana(fecha: Date = new Date()): string {
  const d = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function hashCadena(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seleccionarDeterministico(
  pool: PlantillaMision[],
  cantidad: number,
  semilla: string
): MisionActiva[] {
  const ordenadas = [...pool].sort(
    (a, b) => hashCadena(`${semilla}:${a.plantillaId}`) - hashCadena(`${semilla}:${b.plantillaId}`)
  );
  return ordenadas.slice(0, cantidad).map((p) => ({
    ...p,
    id: `${p.plantillaId}_${semilla}`,
    progreso: 0,
    reclamada: false
  }));
}

export function calcularNivelDesdeXp(xpTotal: number): InfoNivelJugador {
  const xp = Math.max(0, Math.floor(xpTotal));
  const XP_POR_NIVEL = 500;
  const nivel = Math.floor(xp / XP_POR_NIVEL) + 1;
  const xpEnNivel = xp % XP_POR_NIVEL;
  const porcentaje = Math.min(100, Math.round((xpEnNivel / XP_POR_NIVEL) * 100));

  const titulo =
    nivel >= 11
      ? "Leyenda INACAP"
      : nivel >= 8
        ? "Maestro de Comisión"
        : nivel >= 5
          ? "Defensor Destacado"
          : nivel >= 3
            ? "Expositor Técnico"
            : "Postulante";

  return {
    nivel,
    titulo,
    xpTotal: xp,
    xpEnNivel,
    xpSiguienteNivel: XP_POR_NIVEL,
    porcentaje
  };
}

export function calcularTiempoRestanteReinicio(tipo: TipoMision, ahora: Date = new Date()): string {
  if (tipo === "diaria") {
    const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 0, 0, 0);
    const diffSeg = Math.max(0, Math.floor((manana.getTime() - ahora.getTime()) / 1000));
    const h = Math.floor(diffSeg / 3600);
    const m = Math.floor((diffSeg % 3600) / 60);
    const s = diffSeg % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  // Próximo lunes 00:00 local
  const dia = ahora.getDay(); // 0=dom, 1=lun..6=sab
  const diasHastaLunes = dia === 0 ? 1 : 8 - dia;
  const proxLunes = new Date(
    ahora.getFullYear(),
    ahora.getMonth(),
    ahora.getDate() + diasHastaLunes,
    0,
    0,
    0
  );
  const diffSeg = Math.max(0, Math.floor((proxLunes.getTime() - ahora.getTime()) / 1000));
  const d = Math.floor(diffSeg / 86400);
  const h = Math.floor((diffSeg % 86400) / 3600);
  const m = Math.floor((diffSeg % 3600) / 60);
  return `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m`;
}

function normalizarUsuarioKey(raw?: string | null): string {
  return (raw || "invitado").trim().toUpperCase().replace(/[^A-Z0-9#_-]/g, "") || "INVITADO";
}

export function guardarEstadoMisiones(estado: EstadoMisionesJugador): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${estado.usuarioKey}`, JSON.stringify(estado));
  } catch {
    // noop
  }
}

export function cargarEstadoMisiones(
  usuarioKeyRaw?: string | null,
  ahora: Date = new Date()
): EstadoMisionesJugador {
  const usuarioKey = normalizarUsuarioKey(usuarioKeyRaw);
  const claveDia = obtenerClaveDia(ahora);
  const claveSemana = obtenerClaveSemana(ahora);

  let previo: Partial<EstadoMisionesJugador> | null = null;
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${usuarioKey}`);
      if (raw) previo = JSON.parse(raw) as Partial<EstadoMisionesJugador>;
    } catch {
      previo = null;
    }
  }

  const diarias =
    previo?.claveDia === claveDia && Array.isArray(previo.diarias) && previo.diarias.length > 0
      ? previo.diarias
      : seleccionarDeterministico(POOL_DIARIAS, 3, `${usuarioKey}:${claveDia}`);

  const semanales =
    previo?.claveSemana === claveSemana &&
    Array.isArray(previo.semanales) &&
    previo.semanales.length > 0
      ? previo.semanales
      : seleccionarDeterministico(POOL_SEMANALES, 4, `${usuarioKey}:${claveSemana}`);

  const estado: EstadoMisionesJugador = {
    usuarioKey,
    claveDia,
    claveSemana,
    xpTotal: Math.max(0, Number(previo?.xpTotal || 0)),
    rachaDias: Math.max(0, Number(previo?.rachaDias || 0)),
    ultimoDiaCompletado: previo?.ultimoDiaCompletado ?? null,
    diarias,
    semanales
  };

  guardarEstadoMisiones(estado);
  return estado;
}

export function contarMisionesReclamables(estado: EstadoMisionesJugador): number {
  const todas = [...estado.diarias, ...estado.semanales];
  return todas.filter((m) => m.progreso >= m.meta && !m.reclamada).length;
}

function esDiaConsecutivo(anteriorIso: string, actualIso: string): boolean {
  const a = new Date(`${anteriorIso}T00:00:00`);
  const b = new Date(`${actualIso}T00:00:00`);
  const diffDias = Math.round((b.getTime() - a.getTime()) / 86400000);
  return diffDias === 1;
}

export function registrarEventoMision(
  estado: EstadoMisionesJugador,
  evento: TipoEventoMision,
  cantidad = 1
): { estadoActualizado: EstadoMisionesJugador; recienCompletadas: MisionActiva[] } {
  const inc = Math.max(1, Math.floor(cantidad));
  const recienCompletadas: MisionActiva[] = [];

  const actualizarLista = (lista: MisionActiva[]) =>
    lista.map((m) => {
      if (m.evento !== evento || m.progreso >= m.meta) return m;
      const nuevoProg = Math.min(m.meta, m.progreso + inc);
      const actualizada: MisionActiva = { ...m, progreso: nuevoProg };
      if (nuevoProg >= m.meta && m.progreso < m.meta) {
        recienCompletadas.push(actualizada);
      }
      return actualizada;
    });

  const diarias = actualizarLista(estado.diarias);
  const semanales = actualizarLista(estado.semanales);

  let rachaDias = estado.rachaDias;
  let ultimoDiaCompletado = estado.ultimoDiaCompletado;
  const completoAlgunaDiariaHoy = recienCompletadas.some((m) => m.tipo === "diaria");
  if (completoAlgunaDiariaHoy && ultimoDiaCompletado !== estado.claveDia) {
    rachaDias =
      ultimoDiaCompletado && esDiaConsecutivo(ultimoDiaCompletado, estado.claveDia)
        ? rachaDias + 1
        : 1;
    ultimoDiaCompletado = estado.claveDia;
  }

  const estadoActualizado: EstadoMisionesJugador = {
    ...estado,
    diarias,
    semanales,
    rachaDias,
    ultimoDiaCompletado
  };

  guardarEstadoMisiones(estadoActualizado);
  return { estadoActualizado, recienCompletadas };
}

export function reclamarMision(
  estado: EstadoMisionesJugador,
  misionId: string
): { estadoActualizado: EstadoMisionesJugador; xpGanado: number } {
  let xpGanado = 0;

  const procesar = (lista: MisionActiva[]) =>
    lista.map((m) => {
      if (m.id !== misionId || m.reclamada || m.progreso < m.meta) return m;
      xpGanado += m.recompensaXp;
      return { ...m, reclamada: true };
    });

  const diarias = procesar(estado.diarias);
  const semanales = procesar(estado.semanales);

  const estadoActualizado: EstadoMisionesJugador = {
    ...estado,
    xpTotal: estado.xpTotal + xpGanado,
    diarias,
    semanales
  };

  guardarEstadoMisiones(estadoActualizado);
  return { estadoActualizado, xpGanado };
}

export function reclamarTodasLasMisiones(
  estado: EstadoMisionesJugador
): { estadoActualizado: EstadoMisionesJugador; xpGanado: number } {
  let xpGanado = 0;

  const procesar = (lista: MisionActiva[]) =>
    lista.map((m) => {
      if (m.reclamada || m.progreso < m.meta) return m;
      xpGanado += m.recompensaXp;
      return { ...m, reclamada: true };
    });

  const diarias = procesar(estado.diarias);
  const semanales = procesar(estado.semanales);

  const estadoActualizado: EstadoMisionesJugador = {
    ...estado,
    xpTotal: estado.xpTotal + xpGanado,
    diarias,
    semanales
  };

  guardarEstadoMisiones(estadoActualizado);
  return { estadoActualizado, xpGanado };
}
