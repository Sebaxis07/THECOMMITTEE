import * as THREE from "three";
import { describe, expect, it } from "vitest";
import {
  AVATAR_DEFECTO,
  DECORACIONES,
  ESTILOS_ROPA,
  PEINADOS,
  sanearAvatar,
  TIPOS_ESPALDA,
  TIPOS_GORRO,
  TIPOS_LENTES,
  VELLOS_FACIALES
} from "../lib/avatarConfig";
import { actualizarAnimacionAvatar, construirAvatar3D } from "./avatar3dBuilder";

describe("avatar3dBuilder", () => {
  it("construye un avatar articulado con torso, piernas, brazos, codos y cabeza en userData", () => {
    const avatar = construirAvatar3D(AVATAR_DEFECTO);
    const ud = avatar.userData;

    expect(ud.torsoGrupo).toBeInstanceOf(THREE.Group);
    expect(ud.brazoIzq).toBeInstanceOf(THREE.Group);
    expect(ud.brazoDer).toBeInstanceOf(THREE.Group);
    expect(ud.codoIzq).toBeInstanceOf(THREE.Group);
    expect(ud.codoDer).toBeInstanceOf(THREE.Group);
    expect(ud.piernaIzq).toBeInstanceOf(THREE.Group);
    expect(ud.piernaDer).toBeInstanceOf(THREE.Group);
    expect(ud.cabeza).toBeInstanceOf(THREE.Group);

    // La cabeza cuelga del torsoGrupo para acompañar la respiración
    expect((ud.cabeza as THREE.Group).parent).toBe(ud.torsoGrupo);
  });

  it("construye sin errores todos los estilos de ropa, peinados, accesorios de espalda, gorros, lentes y vello facial", () => {
    for (const estiloRopa of ESTILOS_ROPA) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, estiloRopa })).not.toThrow();
    }
    for (const espalda of TIPOS_ESPALDA) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, espalda })).not.toThrow();
    }
    for (const peinado of PEINADOS) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, peinado })).not.toThrow();
    }
    for (const gorro of TIPOS_GORRO) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, gorro })).not.toThrow();
    }
    for (const lentes of TIPOS_LENTES) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, lentes })).not.toThrow();
    }
    for (const decoracion of DECORACIONES) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, decoracion })).not.toThrow();
    }
    for (const velloFacial of VELLOS_FACIALES) {
      expect(() => construirAvatar3D({ ...AVATAR_DEFECTO, velloFacial })).not.toThrow();
    }
  });

  it("migra retrocompatibilidad de avatares legacy con expresion barba/bigote en sanearAvatar", () => {
    const conBarba = sanearAvatar({ ...AVATAR_DEFECTO, expresion: "barba" });
    expect(conBarba.velloFacial).toBe("barba_completa");
    expect(conBarba.expresion).toBe("sonrisa");

    const conBigote = sanearAvatar({ ...AVATAR_DEFECTO, expresion: "bigote" });
    expect(conBigote.velloFacial).toBe("bigote");
    expect(conBigote.expresion).toBe("serio");
  });

  it("anima respiración e idle sin NaN y alterna piernas/brazos opuestos al caminar", () => {
    const avatar = construirAvatar3D(AVATAR_DEFECTO);
    const piernaIzq = avatar.userData.piernaIzq as THREE.Group;
    const piernaDer = avatar.userData.piernaDer as THREE.Group;
    const brazoIzq = avatar.userData.brazoIzq as THREE.Group;
    const brazoDer = avatar.userData.brazoDer as THREE.Group;
    const torso = avatar.userData.torsoGrupo as THREE.Group;

    // Fase idle
    for (let i = 0; i < 10; i += 1) {
      actualizarAnimacionAvatar(avatar, { t: i * 0.15, dt: 0.05, caminando: false });
    }
    expect(Number.isFinite(torso.position.y)).toBe(true);
    expect(Math.abs(piernaIzq.rotation.x)).toBeLessThan(0.05);

    // Fase caminata en t donde sin(t * 9.5) es claramente positivo
    const tPaso = Math.PI / (2 * 9.5);
    for (let i = 0; i < 15; i += 1) {
      actualizarAnimacionAvatar(avatar, { t: tPaso, dt: 0.05, caminando: true });
    }
    expect(piernaIzq.rotation.x).toBeGreaterThan(0.2);
    expect(piernaDer.rotation.x).toBeLessThan(-0.2);
    // Brazos se balancean en oposición a las piernas
    expect(brazoIzq.rotation.x).toBeLessThan(-0.15);
    expect(brazoDer.rotation.x).toBeGreaterThan(0.15);
  });

  it("respeta emotes activos sin sobrescribir la rotación de los brazos", () => {
    const avatar = construirAvatar3D(AVATAR_DEFECTO);
    const brazoDer = avatar.userData.brazoDer as THREE.Group;
    brazoDer.rotation.x = -2.5;

    actualizarAnimacionAvatar(avatar, { t: 1.2, dt: 0.05, caminando: false, enEmote: true });
    expect(brazoDer.rotation.x).toBe(-2.5);
  });

  it("aplica la pose de sentado doblando piernas hacia adelante y relajando brazos", () => {
    const avatar = construirAvatar3D(AVATAR_DEFECTO);
    const piernaIzq = avatar.userData.piernaIzq as THREE.Group;
    const piernaDer = avatar.userData.piernaDer as THREE.Group;
    const codoIzq = avatar.userData.codoIzq as THREE.Group;
    const torso = avatar.userData.torsoGrupo as THREE.Group;

    for (let i = 0; i < 20; i += 1) {
      actualizarAnimacionAvatar(avatar, { t: i * 0.1, dt: 0.05, sentado: true });
    }
    expect(piernaIzq.rotation.x).toBeLessThan(-1.2);
    expect(piernaDer.rotation.x).toBeLessThan(-1.2);
    expect(codoIzq.rotation.x).toBeLessThan(-0.6);
    expect(torso.rotation.x).toBeLessThan(0);
  });
});
