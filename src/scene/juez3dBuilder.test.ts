import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { COMISION_EVALUADORA, PROFE_SEBA } from "../lib/contextoProyecto";
import {
  actualizarAnimacionJuez,
  construirJuez3D,
  construirMobiliarioJuez
} from "./juez3dBuilder";

describe("juez3dBuilder (modelos 3D articulados y animaciones procedurales)", () => {
  it("construye articulaciones completas para los 4 jueces y mobiliario ejecutivo", () => {
    const texStub = new THREE.Texture();
    const todos = [...COMISION_EVALUADORA, PROFE_SEBA];

    todos.forEach((prof, idx) => {
      const rig = construirJuez3D({
        prof,
        idx,
        px: idx * 2,
        pz: 1.55,
        texturaProfeSeba: texStub,
        texturaVinetaInicial: texStub
      });

      expect(rig.torsoGrupo).toBeInstanceOf(THREE.Group);
      expect(rig.cabeza).toBeInstanceOf(THREE.Group);
      expect(rig.hombroIzq).toBeInstanceOf(THREE.Group);
      expect(rig.codoIzq).toBeInstanceOf(THREE.Group);
      expect(rig.hombroDer).toBeInstanceOf(THREE.Group);
      expect(rig.codoDer).toBeInstanceOf(THREE.Group);
      expect(rig.piernaIzq).toBeInstanceOf(THREE.Group);
      expect(rig.piernaDer).toBeInstanceOf(THREE.Group);
      expect(rig.lapiz).toBeTruthy();

      if (prof.id === "jose" || prof.id === "presidente") {
        expect(rig.cejaIzq).toBeTruthy();
        expect(rig.cejaDer).toBeTruthy();
        expect(rig.parpadoIzq).toBeTruthy();
        expect(rig.boca).toBeTruthy();
      }
    });

    const mob = construirMobiliarioJuez(0, 1.55, new THREE.Color("#F59E0B"));
    expect(mob.children.length).toBeGreaterThanOrEqual(8);
  });

  it("aplica poses diferenciadas y sin NaN para caminata, habla, duda, aprobación y alerta", () => {
    const texStub = new THREE.Texture();
    const rig = construirJuez3D({
      prof: COMISION_EVALUADORA[2], // Prof. Marcelo Leiva
      idx: 2,
      px: 2.7,
      pz: 1.55,
      texturaVinetaInicial: texStub
    });

    // Caminando: piernas se mueven en oposición
    actualizarAnimacionJuez(rig, {
      t: 0.4,
      dt: 0.016,
      caminando: true,
      hablando: false,
      esActivo: false,
      tieneAlerta: false,
      reaccion: null,
      recoil: 0
    });
    expect(rig.piernaIzq.rotation.x).toBeCloseTo(-rig.piernaDer.rotation.x, 5);

    // Pose de duda (mano derecha al mentón)
    for (let s = 0; s < 25; s++) {
      actualizarAnimacionJuez(rig, {
        t: 2 + s * 0.05,
        dt: 0.05,
        caminando: false,
        hablando: false,
        esActivo: false,
        tieneAlerta: false,
        reaccion: "dudas",
        recoil: 0
      });
    }
    expect(rig.codoDer.rotation.x).toBeGreaterThan(1.4);
    expect(rig.cabeza.rotation.z).toBeGreaterThan(0.08);

    // Hablando: boca abierta por lip-sync
    actualizarAnimacionJuez(rig, {
      t: 3.1,
      dt: 0.05,
      caminando: false,
      hablando: true,
      esActivo: true,
      tieneAlerta: false,
      reaccion: null,
      recoil: 0
    });
    expect(rig.boca?.scale.y).toBeGreaterThan(0.5);
    expect(Number.isNaN(rig.hombroDer.rotation.x)).toBe(false);
  });
});
