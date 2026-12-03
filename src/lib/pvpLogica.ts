import { COMISION_EVALUADORA, type ProfesorId } from "./contextoProyecto";
import type {
  AsientoComisionPvp,
  JugadorSala,
  RegistroParticipacionPvp
} from "./salasTipos";

export const MAX_JUGADORES_SALA = 8;

export interface DistribucionPvp {
  total: number;
  expositores: number;
  juecesHumanos: number;
  juecesIA: number;
}

/**
 * Regla exacta de distribución PvP (1 a 8 jugadores):
 * Siempre hay exactamente 3 evaluadores (jueces humanos + bots IA).
 * Prioriza al menos 3 expositores cuando hay suficientes participantes:
 * 8->(5,3,0), 7->(4,3,0), 6->(3,3,0), 5->(3,2,1), 4->(3,1,2), 3->(3,0,3), 2->(2,0,3), 1->(1,0,3).
 */
export function calcularDistribucionPvp(totalJugadores: number): DistribucionPvp {
  const total = Math.max(1, Math.min(MAX_JUGADORES_SALA, Math.floor(totalJugadores)));
  const juecesHumanos = Math.min(3, Math.max(0, total - 3));
  const juecesIA = 3 - juecesHumanos;
  const expositores = total - juecesHumanos;
  return { total, expositores, juecesHumanos, juecesIA };
}

/**
 * Sorteo 100% aleatorio de roles (Fisher-Yates).
 * Nadie (ni el líder) puede elegir, rechazar ni intercambiar su rol.
 */
export function sortearRolesPvp(
  jugadores: JugadorSala[],
  randomFn: () => number = Math.random
): {
  jugadoresActualizados: JugadorSala[];
  asientosComision: AsientoComisionPvp[];
  primerExpositorId: string | null;
} {
  const dist = calcularDistribucionPvp(jugadores.length);
  const copia = [...jugadores];

  // Barajado Fisher-Yates
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    const tmp = copia[i];
    copia[i] = copia[j];
    copia[j] = tmp;
  }

  const juecesSorteados = copia.slice(0, dist.juecesHumanos);
  const expositoresSorteados = copia.slice(dist.juecesHumanos);

  const juecesIds = new Map<string, number>();
  juecesSorteados.forEach((j, idx) => {
    juecesIds.set(j.id, idx);
  });

  const posicionesMesaX = [-2.1, 0.3, 2.7];

  const jugadoresActualizados: JugadorSala[] = jugadores.map((j) => {
    const puesto = juecesIds.get(j.id);
    if (puesto !== undefined) {
      return {
        ...j,
        rolPvp: "juez",
        puestoComision: puesto,
        x: posicionesMesaX[puesto] ?? 0.3,
        z: 1.55,
        yaw: 0
      };
    }
    const idxExp = expositoresSorteados.findIndex((e) => e.id === j.id);
    return {
      ...j,
      rolPvp: "expositor",
      puestoComision: undefined,
      x: -0.45 + (Math.max(0, idxExp) % 3) * 0.65,
      z: 11.6 + Math.floor(Math.max(0, idxExp) / 3) * 0.65,
      yaw: 0
    };
  });

  // Construir los 3 asientos obligatorios de la comisión (humanos + bots IA en vacantes)
  const asientosComision: AsientoComisionPvp[] = [0, 1, 2].map((puesto) => {
    const humano = juecesSorteados[puesto];
    if (humano) {
      return {
        puesto,
        tipo: "humano",
        jugadorId: humano.id,
        nombre: humano.nombre
      };
    }
    const bot = COMISION_EVALUADORA[puesto] ?? COMISION_EVALUADORA[0];
    return {
      puesto,
      tipo: "ia",
      nombre: bot.nombre,
      profesorBotId: bot.id as ProfesorId
    };
  });

  return {
    jugadoresActualizados,
    asientosComision,
    primerExpositorId: expositoresSorteados[0]?.id ?? null
  };
}

/**
 * Aplica los roles elegidos manualmente en el Lobby (modo Partida Personalizada):
 * toma hasta 3 jugadores marcados como "juez" (garantizando al menos 1 expositor)
 * y completa los asientos restantes de la comisión con profesores IA.
 */
export function aplicarRolesManuales(jugadores: JugadorSala[]): {
  jugadoresActualizados: JugadorSala[];
  asientosComision: AsientoComisionPvp[];
  primerExpositorId: string | null;
  tieneJuecesHumanos: boolean;
} {
  const posicionesMesaX = [-2.1, 0.3, 2.7];
  const juecesElegidos = jugadores.filter((j) => j.rolPvp === "juez").slice(0, 3);
  let expositores = jugadores.filter((j) => !juecesElegidos.some((jz) => jz.id === j.id));

  // Garantizar al menos 1 expositor si todos fueron marcados como jurado
  if (expositores.length === 0 && juecesElegidos.length > 0) {
    const movido = juecesElegidos.pop()!;
    expositores = [movido];
  }

  const juecesMap = new Map<string, number>();
  juecesElegidos.forEach((j, idx) => juecesMap.set(j.id, idx));

  const jugadoresActualizados: JugadorSala[] = jugadores.map((j) => {
    const puesto = juecesMap.get(j.id);
    if (puesto !== undefined) {
      return {
        ...j,
        rolPvp: "juez",
        puestoComision: puesto,
        x: posicionesMesaX[puesto] ?? 0.3,
        z: 1.55,
        yaw: 0
      };
    }
    const idxExp = expositores.findIndex((e) => e.id === j.id);
    return {
      ...j,
      rolPvp: "expositor",
      puestoComision: undefined,
      x: -0.45 + (Math.max(0, idxExp) % 3) * 0.65,
      z: 11.6 + Math.floor(Math.max(0, idxExp) / 3) * 0.65,
      yaw: 0
    };
  });

  const asientosComision: AsientoComisionPvp[] = [0, 1, 2].map((puesto) => {
    const humano = juecesElegidos[puesto];
    if (humano) {
      return {
        puesto,
        tipo: "humano",
        jugadorId: humano.id,
        nombre: humano.nombre
      };
    }
    const bot = COMISION_EVALUADORA[puesto] ?? COMISION_EVALUADORA[0];
    return {
      puesto,
      tipo: "ia",
      nombre: bot.nombre,
      profesorBotId: bot.id as ProfesorId
    };
  });

  return {
    jugadoresActualizados,
    asientosComision,
    primerExpositorId: expositores[0]?.id ?? null,
    tieneJuecesHumanos: juecesElegidos.length > 0
  };
}

export interface MetricaExpositorPvp {
  jugadorId: string;
  nombre: string;
  segundosHabla: number;
  porcentaje: number;
  palabras: number;
  laminas: number[];
  incoherencias: string[];
  dominio: "Alto" | "Medio" | "Evidencia insuficiente";
  recomendadoPorIa: boolean;
}

/**
 * Calcula estadísticas de participación por expositor y distingue explícitamente
 * entre falta de conocimiento y "Evidencia insuficiente" para evaluar.
 */
export function calcularMetricasParticipacion(
  expositores: JugadorSala[],
  registros: Record<string, RegistroParticipacionPvp>
): { metricas: MetricaExpositorPvp[]; recomendacionTexto: string } {
  const totalSeg = expositores.reduce(
    (acc, e) => acc + (registros[e.id]?.segundosHabla ?? 0),
    0
  );

  const base = expositores.map((e) => {
    const r = registros[e.id];
    const seg = r?.segundosHabla ?? 0;
    const palabras = r?.palabras ?? 0;
    const laminas = r?.laminas ?? [];
    const incoherencias = r?.incoherencias ?? [];
    const pct = totalSeg > 0 ? Math.round((seg / totalSeg) * 100) : 0;

    let dominio: MetricaExpositorPvp["dominio"] = "Evidencia insuficiente";
    if (palabras >= 45 || seg >= 45) {
      dominio = incoherencias.length > 0 ? "Medio" : "Alto";
    } else if (palabras >= 15 || seg >= 15) {
      dominio = "Medio";
    }

    return {
      jugadorId: e.id,
      nombre: e.nombre,
      segundosHabla: seg,
      porcentaje: pct,
      palabras,
      laminas,
      incoherencias,
      dominio,
      recomendadoPorIa: false
    };
  });

  if (base.length === 0) {
    return { metricas: [], recomendacionTexto: "No hay expositores registrados." };
  }

  // Encontrar quién habló menos (o tuvo incoherencias)
  const ordenado = [...base].sort((a, b) => {
    if (a.segundosHabla !== b.segundosHabla) return a.segundosHabla - b.segundosHabla;
    return a.palabras - b.palabras;
  });
  const menor = ordenado[0];
  menor.recomendadoPorIa = true;

  const recomendacionTexto =
    menor.dominio === "Evidencia insuficiente"
      ? `${menor.nombre} registra la menor participación (${menor.porcentaje}%). Se recomienda comprobar su dominio técnico del proyecto.`
      : `${menor.nombre} tuvo la participación más acotada (${menor.porcentaje}%). Conviene validar su aporte específico.`;

  return { metricas: base, recomendacionTexto };
}

/**
 * Selección autónoma de un bot IA: prioriza a quien habló menos o tiene
 * incoherencias (70%), manteniendo un 30% aleatorio para conservar la incertidumbre.
 */
export function elegirExpositorParaBotIA(
  metricas: MetricaExpositorPvp[],
  randomFn: () => number = Math.random
): MetricaExpositorPvp | null {
  if (metricas.length === 0) return null;
  if (metricas.length === 1) return metricas[0];

  if (randomFn() < 0.7) {
    const conIncoherencia = metricas.find((m) => m.incoherencias.length > 0);
    if (conIncoherencia) return conIncoherencia;
    const rec = metricas.find((m) => m.recomendadoPorIa);
    if (rec) return rec;
  }

  return metricas[Math.floor(randomFn() * metricas.length)];
}
