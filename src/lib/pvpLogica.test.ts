import { describe, expect, it } from "vitest";
import { asignarPerfilNpc, generarIntervencionNpc } from "./npcSimulador";
import {
  calcularDistribucionPvp,
  calcularMetricasParticipacion,
  elegirExpositorParaBotIA,
  sortearRolesPvp
} from "./pvpLogica";
import type { JugadorSala } from "./salasTipos";

function crearJugadores(n: number): JugadorSala[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `j${i + 1}`,
    nombre: `Jugador ${i + 1}`,
    listo: true,
    esAnfitrion: i === 0,
    x: 0,
    z: 11.6,
    yaw: 0
  }));
}

describe("pvpLogica (distribución de roles, sorteo aleatorio y participación)", () => {
  it("cumple exactamente la tabla de distribución de 1 a 8 jugadores con 3 jueces obligatorios", () => {
    expect(calcularDistribucionPvp(8)).toEqual({ total: 8, expositores: 5, juecesHumanos: 3, juecesIA: 0 });
    expect(calcularDistribucionPvp(7)).toEqual({ total: 7, expositores: 4, juecesHumanos: 3, juecesIA: 0 });
    expect(calcularDistribucionPvp(6)).toEqual({ total: 6, expositores: 3, juecesHumanos: 3, juecesIA: 0 });
    expect(calcularDistribucionPvp(5)).toEqual({ total: 5, expositores: 3, juecesHumanos: 2, juecesIA: 1 });
    expect(calcularDistribucionPvp(4)).toEqual({ total: 4, expositores: 3, juecesHumanos: 1, juecesIA: 2 });
    expect(calcularDistribucionPvp(3)).toEqual({ total: 3, expositores: 3, juecesHumanos: 0, juecesIA: 3 });
    expect(calcularDistribucionPvp(2)).toEqual({ total: 2, expositores: 2, juecesHumanos: 0, juecesIA: 3 });
    expect(calcularDistribucionPvp(1)).toEqual({ total: 1, expositores: 1, juecesHumanos: 0, juecesIA: 3 });
  });

  it("sortea roles aleatoriamente y completa siempre 3 asientos de comisión (humanos + bots IA)", () => {
    const { jugadoresActualizados, asientosComision, primerExpositorId } = sortearRolesPvp(
      crearJugadores(5),
      () => 0.4
    );

    expect(asientosComision).toHaveLength(3);
    expect(asientosComision.filter((a) => a.tipo === "humano")).toHaveLength(2);
    expect(asientosComision.filter((a) => a.tipo === "ia")).toHaveLength(1);
    expect(jugadoresActualizados.filter((j) => j.rolPvp === "juez")).toHaveLength(2);
    expect(jugadoresActualizados.filter((j) => j.rolPvp === "expositor")).toHaveLength(3);
    expect(primerExpositorId).toBeTruthy();
  });

  it("calcula porcentajes de participación, marca Evidencia insuficiente y recomienda al que habló menos", () => {
    const exp = crearJugadores(3);
    const { metricas, recomendacionTexto } = calcularMetricasParticipacion(exp, {
      j1: { segundosHabla: 320, palabras: 400, laminas: [1, 2], fragmentos: ["arquitectura"], incoherencias: [] },
      j2: { segundosHabla: 190, palabras: 210, laminas: [3], fragmentos: ["negocio"], incoherencias: [] },
      j3: { segundosHabla: 10, palabras: 8, laminas: [1], fragmentos: ["hola"], incoherencias: [] }
    });

    const m3 = metricas.find((m) => m.jugadorId === "j3")!;
    expect(m3.dominio).toBe("Evidencia insuficiente");
    expect(m3.recomendadoPorIa).toBe(true);
    expect(recomendacionTexto).toContain("Jugador 3");

    const elegidoBot = elegirExpositorParaBotIA(metricas, () => 0.2);
    expect(elegidoBot?.jugadorId).toBe("j3");
  });

  it("sortea roles mezclando 1 humano con 3 a 7 NPCs preservando esNpc y 3 asientos de comisión", () => {
    for (const totalNpcs of [3, 5, 7]) {
      const jugadores: JugadorSala[] = [
        {
          id: "humano-1",
          nombre: "Sebastián",
          listo: true,
          esAnfitrion: true,
          x: 0,
          z: 11.6,
          yaw: 0
        },
        ...Array.from({ length: totalNpcs }, (_, i) => ({
          id: `npc-${i + 1}`,
          nombre: `NPC ${i + 1}`,
          listo: true,
          esAnfitrion: false,
          esNpc: true,
          x: 0,
          z: 11.6,
          yaw: 0
        }))
      ];

      const { jugadoresActualizados, asientosComision, primerExpositorId } = sortearRolesPvp(
        jugadores,
        () => 0.35
      );
      expect(asientosComision).toHaveLength(3);
      expect(jugadoresActualizados).toHaveLength(1 + totalNpcs);
      expect(jugadoresActualizados.filter((j) => j.esNpc)).toHaveLength(totalNpcs);
      expect(primerExpositorId).toBeTruthy();
    }
  });

  it("genera intervenciones desiguales de NPCs (líder > intermedio > callado) e incoherencias", () => {
    expect(asignarPerfilNpc(0)).toBe("lider_tecnico");
    expect(asignarPerfilNpc(1)).toBe("intermedio");
    expect(asignarPerfilNpc(2)).toBe("callado");

    const laminaPar = {
      numero: 2,
      texto: "Arquitectura offline-first con PowerSync y PostgreSQL.",
      imagenDataUrl: "",
      ancho: 800,
      alto: 600
    };
    const lider = generarIntervencionNpc(laminaPar, "lider_tecnico");
    const intermedio = generarIntervencionNpc(laminaPar, "intermedio");
    const callado = generarIntervencionNpc(laminaPar, "callado");

    expect(lider.segundosSimulados).toBeGreaterThan(intermedio.segundosSimulados);
    expect(intermedio.segundosSimulados).toBeGreaterThan(callado.segundosSimulados);
    expect(intermedio.incoherenciaOpcional).toBeTruthy();
  });
});
