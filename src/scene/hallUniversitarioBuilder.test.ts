import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  construirHallUniversitario,
  crearBebidaMano3D
} from "./hallUniversitarioBuilder";

describe("hallUniversitarioBuilder (5 zonas interactivas del Lobby 3D)", () => {
  it("construye el Hall Universitario con asientos, TV de ensayo, expendedora, aro y pelota", () => {
    const hall = construirHallUniversitario(null);

    expect(hall.grupo).toBeInstanceOf(THREE.Group);
    expect(hall.asientos.length).toBeGreaterThanOrEqual(3);
    expect(hall.tvEnsayoPos.x).toBeGreaterThan(5);
    expect(hall.expendedoraPos.z).toBeGreaterThan(10);
    expect(hall.pelotaMesh).toBeInstanceOf(THREE.Mesh);
    expect(hall.ledPuertaMat).toBeInstanceOf(THREE.MeshStandardMaterial);

    // Actualizar marcador sin errores
    expect(() => hall.actualizarMarcadorBasquet(3)).not.toThrow();
    hall.dispose();
  });

  it("construye la bebida virtual en 1ª persona oculta por defecto", () => {
    const bebida = crearBebidaMano3D();
    expect(bebida.visible).toBe(false);
    expect(bebida.children.length).toBe(3);
  });
});
