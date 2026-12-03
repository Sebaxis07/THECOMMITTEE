import { beforeEach, describe, expect, it } from "vitest";
import {
  calcularNivelDesdeXp,
  calcularTiempoRestanteReinicio,
  cargarEstadoMisiones,
  contarMisionesReclamables,
  reclamarMision,
  reclamarTodasLasMisiones,
  registrarEventoMision
} from "./misionesSistema";

function crearMemoriaLocalStorage(): Storage {
  const mapa = new Map<string, string>();
  return {
    get length() {
      return mapa.size;
    },
    clear() {
      mapa.clear();
    },
    getItem(key: string) {
      return mapa.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(mapa.keys())[index] ?? null;
    },
    removeItem(key: string) {
      mapa.delete(key);
    },
    setItem(key: string, value: string) {
      mapa.set(key, value);
    }
  };
}

describe("misionesSistema (diarias, semanales, XP, niveles y rotación)", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: crearMemoriaLocalStorage() },
      configurable: true,
      writable: true
    });
  });

  it("genera 3 misiones diarias y 4 semanales de forma determinística por usuario y fecha", () => {
    const fecha = new Date(2026, 11, 2, 15, 0, 0);
    const est1 = cargarEstadoMisiones("SEBAXIS#2549", fecha);
    const est2 = cargarEstadoMisiones("SEBAXIS#2549", fecha);

    expect(est1.diarias).toHaveLength(3);
    expect(est1.semanales).toHaveLength(4);
    expect(est1.diarias.map((m) => m.id)).toEqual(est2.diarias.map((m) => m.id));
    expect(est1.semanales.map((m) => m.id)).toEqual(est2.semanales.map((m) => m.id));
  });

  it("registra progreso, detecta misiones recién completadas, suma racha y evita doble reclamo", () => {
    const fecha = new Date(2026, 11, 2, 15, 0, 0);
    const inicial = cargarEstadoMisiones("SEBAXIS#2549", fecha);
    const diaria0 = inicial.diarias[0];

    const { estadoActualizado, recienCompletadas } = registrarEventoMision(
      inicial,
      diaria0.evento,
      diaria0.meta
    );

    expect(recienCompletadas.some((m) => m.id === diaria0.id)).toBe(true);
    expect(estadoActualizado.rachaDias).toBe(1);
    expect(contarMisionesReclamables(estadoActualizado)).toBeGreaterThanOrEqual(1);

    const { estadoActualizado: trasReclamo, xpGanado } = reclamarMision(
      estadoActualizado,
      diaria0.id
    );
    expect(xpGanado).toBe(diaria0.recompensaXp);
    expect(trasReclamo.xpTotal).toBe(diaria0.recompensaXp);

    // Segundo reclamo sobre la misma misión no vuelve a sumar XP
    const segundo = reclamarMision(trasReclamo, diaria0.id);
    expect(segundo.xpGanado).toBe(0);
    expect(segundo.estadoActualizado.xpTotal).toBe(diaria0.recompensaXp);
  });

  it("reclama todas las misiones listas y rota las diarias al día siguiente conservando XP", () => {
    const dia1 = new Date(2026, 11, 2, 18, 0, 0);
    let est = cargarEstadoMisiones("JUGADOR#1000", dia1);
    for (const d of est.diarias) {
      est = registrarEventoMision(est, d.evento, d.meta).estadoActualizado;
    }
    const { estadoActualizado: reclamado, xpGanado } = reclamarTodasLasMisiones(est);
    expect(xpGanado).toBeGreaterThan(0);
    expect(contarMisionesReclamables(reclamado)).toBe(0);

    // Al cambiar de día, las diarias se reinician a 0 pero se conserva el XP acumulado
    const dia2 = new Date(2026, 11, 3, 9, 0, 0);
    const siguienteDia = cargarEstadoMisiones("JUGADOR#1000", dia2);
    expect(siguienteDia.xpTotal).toBe(reclamado.xpTotal);
    expect(siguienteDia.claveDia).not.toBe(reclamado.claveDia);
    expect(siguienteDia.diarias.every((m) => m.progreso === 0 && !m.reclamada)).toBe(true);
  });

  it("calcula niveles, títulos académicos y cuenta regresiva de reinicio", () => {
    expect(calcularNivelDesdeXp(0)).toMatchObject({ nivel: 1, titulo: "Postulante" });
    expect(calcularNivelDesdeXp(1000)).toMatchObject({ nivel: 3, titulo: "Expositor Técnico" });
    expect(calcularNivelDesdeXp(5200)).toMatchObject({ nivel: 11, titulo: "Leyenda INACAP" });

    const ahora = new Date(2026, 11, 2, 22, 30, 0);
    expect(calcularTiempoRestanteReinicio("diaria", ahora)).toBe("01:30:00");
    expect(calcularTiempoRestanteReinicio("semanal", ahora)).toMatch(/^\d+d \d{2}h \d{2}m$/);
  });
});
