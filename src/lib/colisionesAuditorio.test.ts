import { describe, expect, it } from "vitest";
import { resolverPosicionAuditorio } from "./colisionesAuditorio";

describe("colisionesAuditorio (fix teletransportación en esquinas)", () => {
  it("NO teletransporta al jugador desde la esquina trasera izquierda hacia la puerta", () => {
    const res = resolverPosicionAuditorio(-8.2, 5.4, -8.3, 5.8, true);
    expect(res.x).toBeCloseTo(-8.3, 2);
    expect(res.z).toBeCloseTo(5.55, 2);
  });

  it("NO teletransporta al jugador desde la esquina trasera derecha hacia la puerta", () => {
    const res = resolverPosicionAuditorio(8.0, 5.45, 8.2, 5.9, true);
    expect(res.x).toBeCloseTo(8.2, 2);
    expect(res.z).toBeCloseTo(5.55, 2);
  });

  it("sí permite cruzar el umbral hacia el pasillo cuando el jugador está frente a la puerta", () => {
    const res = resolverPosicionAuditorio(0.1, 5.5, 0.1, 5.85, true);
    expect(res.x).toBeCloseTo(0.1, 2);
    expect(res.z).toBeCloseTo(5.85, 2);
  });

  it("permite recorrer libremente las zonas laterales del Hall Universitario con puerta cerrada", () => {
    const lounge = resolverPosicionAuditorio(0, 12, -5.5, 13.0, false);
    expect(lounge.x).toBeCloseTo(-5.5, 2);
    expect(lounge.z).toBeCloseTo(13.0, 2);

    const recreativa = resolverPosicionAuditorio(0, 12, 6.2, 14.5, false);
    expect(recreativa.x).toBeCloseTo(6.2, 2);
    expect(recreativa.z).toBeCloseTo(14.5, 2);

    // No puede atravesar la puerta cerrada
    const bloqueado = resolverPosicionAuditorio(0, 7.0, 0, 5.0, false);
    expect(bloqueado.z).toBeGreaterThanOrEqual(6.35);
  });
});
