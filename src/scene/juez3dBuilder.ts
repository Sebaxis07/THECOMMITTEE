import * as THREE from "three";
import type { EstadoReaccionDocente } from "../lib/comprensionComision";
import type { ProfesorComision, ProfesorId } from "../lib/contextoProyecto";

export interface RigJuezArticulado {
  id: ProfesorId;
  grupo: THREE.Group;
  torsoGrupo: THREE.Group;
  cabeza: THREE.Group;
  hombroIzq: THREE.Group;
  codoIzq: THREE.Group;
  hombroDer: THREE.Group;
  codoDer: THREE.Group;
  piernaIzq: THREE.Group;
  piernaDer: THREE.Group;
  cejaIzq: THREE.Mesh | null;
  cejaDer: THREE.Mesh | null;
  parpadoIzq: THREE.Mesh | null;
  parpadoDer: THREE.Mesh | null;
  boca: THREE.Mesh | null;
  lapiz: THREE.Object3D | null;
  foco: THREE.SpotLight;
  halo: THREE.Mesh;
  vinetaSprite: THREE.Sprite;
  vinetaBaseY: number;
  vinetaEstado: EstadoReaccionDocente | null;
  baseX: number;
  baseZ: number;
  indice: number;
}

export interface EstadoAnimacionJuez {
  t: number;
  dt: number;
  caminando: boolean;
  hablando: boolean;
  esActivo: boolean;
  tieneAlerta: boolean;
  reaccion: EstadoReaccionDocente | null;
  recoil: number;
  activandoCronometro?: boolean;
  mirandoExpositores?: boolean;
}

function lerp(actual: number, objetivo: number, factor: number): number {
  return actual + (objetivo - actual) * factor;
}

function crearTexturaInterrogacion(colorHex: string): THREE.Texture {
  if (typeof document === "undefined") {
    return new THREE.Texture();
  }
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(17, 15, 36, 0.92)";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = colorHex;
    ctx.stroke();

    ctx.fillStyle = "#F3E8FF";
    ctx.font = "900 156px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 128, 140);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearLentes3D(colorMarco: number, grosor: number): THREE.Group {
  const lentes = new THREE.Group();
  const marcoMat = new THREE.MeshStandardMaterial({
    color: colorMarco,
    metalness: 0.65,
    roughness: 0.25
  });
  const cristalMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.1,
    metalness: 0.2
  });

  [-0.072, 0.072].forEach((x) => {
    const aro = new THREE.Mesh(
      new THREE.BoxGeometry(0.105, 0.064, 0.014),
      marcoMat
    );
    aro.position.set(x, 0, 0);
    // Hueco visual simulado con cristal ligeramente adelante
    const cristal = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.048, 0.017),
      cristalMat
    );
    cristal.position.set(x, 0, 0);
    lentes.add(aro, cristal);
  });

  const puente = new THREE.Mesh(
    new THREE.BoxGeometry(0.045, grosor, 0.014),
    marcoMat
  );
  puente.position.set(0, 0.008, 0);
  lentes.add(puente);

  // Patillas laterales
  [-0.125, 0.125].forEach((x) => {
    const patilla = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, grosor, 0.18),
      marcoMat
    );
    patilla.position.set(x, 0.006, 0.09);
    lentes.add(patilla);
  });

  return lentes;
}

/**
 * Construye silla ejecutiva, laptop, libreta abierta con hojas y taza de café
 * para el puesto de cada juez en la mesa evaluadora.
 */
export function construirMobiliarioJuez(
  px: number,
  pz: number,
  colorAcento: THREE.Color,
  conCronometro = false
): THREE.Group {
  const mobiliario = new THREE.Group();

  // Silla ejecutiva ergonómica (respaldo + asiento + apoyabrazos + columna)
  const cueroMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.62, metalness: 0.12 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.78 });

  const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.56), cueroMat);
  asiento.position.set(px, 0.54, pz + 0.05);
  asiento.castShadow = true;
  mobiliario.add(asiento);

  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.86, 0.09), cueroMat);
  respaldo.position.set(px, 1.0, pz + 0.34);
  respaldo.rotation.x = 0.07;
  respaldo.castShadow = true;
  mobiliario.add(respaldo);

  const cabecera = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.1), cueroMat);
  cabecera.position.set(px, 1.48, pz + 0.37);
  mobiliario.add(cabecera);

  [-0.31, 0.31].forEach((ox) => {
    const soporte = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.05), metalMat);
    soporte.position.set(px + ox, 0.68, pz + 0.08);
    const apoya = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.38), cueroMat);
    apoya.position.set(px + ox, 0.8, pz + 0.08);
    mobiliario.add(soporte, apoya);
  });

  const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.48, 10), metalMat);
  columna.position.set(px, 0.26, pz + 0.05);
  const baseEstrella = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 8), metalMat);
  baseEstrella.position.set(px, 0.03, pz + 0.05);
  mobiliario.add(columna, baseEstrella);

  // Laptop con pantalla iluminada del color de acento
  const laptopBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.024, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.28 })
  );
  laptopBase.position.set(px - 0.14, 0.99, pz - 0.46);
  mobiliario.add(laptopBase);

  const laptopPantalla = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.3, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: colorAcento,
      emissiveIntensity: 0.22
    })
  );
  laptopPantalla.position.set(px - 0.14, 1.13, pz - 0.61);
  laptopPantalla.rotation.x = -0.25;
  mobiliario.add(laptopPantalla);

  // Libreta abierta con hojas blancas a la derecha de la laptop (para tomar apuntes)
  const libretaTapa = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.014, 0.23),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 })
  );
  libretaTapa.position.set(px + 0.32, 0.985, pz - 0.44);
  libretaTapa.rotation.y = -0.12;
  const hojas = new THREE.Mesh(
    new THREE.BoxGeometry(0.29, 0.016, 0.21),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  hojas.position.set(px + 0.32, 0.99, pz - 0.44);
  hojas.rotation.y = -0.12;
  mobiliario.add(libretaTapa, hojas);

  // Taza de café de cerámica
  const taza = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.036, 0.095, 12),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
  );
  taza.position.set(px + 0.58, 1.025, pz - 0.56);
  const cafe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.01, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.4 })
  );
  cafe.position.set(px + 0.58, 1.07, pz - 0.56);
  mobiliario.add(taza, cafe);

  if (conCronometro) {
    // Cronómetro digital de mesa frente a la mano derecha de Marcelo Leiva
    const baseCrono = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.045, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 })
    );
    baseCrono.position.set(px + 0.22, 1.005, pz - 0.62);
    const botonCrono = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.02, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
    );
    botonCrono.position.set(px + 0.22, 1.035, pz - 0.62);
    const ledCronoMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9
    });
    const ledCrono = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.014), ledCronoMat);
    ledCrono.position.set(px + 0.22, 1.015, pz - 0.675);
    mobiliario.add(baseCrono, botonCrono, ledCrono);
    mobiliario.userData.ledCronometroMat = ledCronoMat;
  }

  return mobiliario;
}

/**
 * Construye un juez 3D articulado completo con identidad única por profesor.
 */
export function construirJuez3D(params: {
  prof: ProfesorComision;
  idx: number;
  px: number;
  pz: number;
  texturaProfeSeba?: THREE.Texture | null;
  texturaVinetaInicial: THREE.Texture;
}): RigJuezArticulado {
  const { prof, idx, px, pz, texturaProfeSeba, texturaVinetaInicial } = params;
  const esProfeSeba = prof.id === "profeseba";
  const esMarcelo = prof.id === "presidente";
  const esJose = prof.id === "jose";
  const esMisterioso = Boolean(prof.esMisterioso);

  const colorAcento = new THREE.Color(prof.colorHex);
  const grupo = new THREE.Group();
  grupo.position.set(px, 0, pz);

  // Paleta de vestimenta única por juez
  const colorTraje = esMisterioso
    ? 0x141024
    : esMarcelo
      ? 0x181c24
      : esProfeSeba
        ? 0x1b1526
        : 0x172542; // Prof. José azul marino
  const colorPantalon = esMisterioso ? 0x0e0b1a : 0x0f172a;
  const colorPiel = esMisterioso ? 0x141024 : esMarcelo ? 0xdcb192 : 0xe5bfa0;

  const trajeMat = new THREE.MeshStandardMaterial({ color: colorTraje, roughness: 0.68 });
  const camisaMat = new THREE.MeshStandardMaterial({
    color: esMisterioso ? 0x1f1938 : 0xf1f5f9,
    roughness: 0.78
  });
  const corbataMat = new THREE.MeshStandardMaterial({
    color: colorAcento,
    emissive: colorAcento,
    emissiveIntensity: esMisterioso ? 0.35 : 0.14,
    roughness: 0.45
  });
  const pielMat = new THREE.MeshStandardMaterial({ color: colorPiel, roughness: 0.62 });
  const zapatoMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4, metalness: 0.2 });

  // Pelvis / cadera
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.24), new THREE.MeshStandardMaterial({ color: colorPantalon, roughness: 0.8 }));
  pelvis.position.set(0, 0.74, 0);
  grupo.add(pelvis);

  // Piernas articuladas desde la cadera (y = 0.72)
  const crearPierna = (xOffset: number): THREE.Group => {
    const pGrupo = new THREE.Group();
    pGrupo.position.set(xOffset, 0.72, 0);
    const muslo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.072, 0.68, 12),
      new THREE.MeshStandardMaterial({ color: colorPantalon, roughness: 0.82 })
    );
    muslo.position.y = -0.34;
    muslo.castShadow = true;
    const zapato = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.22), zapatoMat);
    zapato.position.set(0, -0.68, -0.05);
    pGrupo.add(muslo, zapato);
    return pGrupo;
  };
  const piernaIzq = crearPierna(-0.12);
  const piernaDer = crearPierna(0.12);
  grupo.add(piernaIzq, piernaDer);

  // Torso superior articulado desde cintura (y = 0.80) para respiración e inclinación
  const torsoGrupo = new THREE.Group();
  torsoGrupo.position.set(0, 0.8, 0);
  grupo.add(torsoGrupo);

  // Chaqueta con forma anatómica (hombros más anchos que cintura)
  const pecho = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.27), trajeMat);
  pecho.position.set(0, 0.29, 0);
  pecho.castShadow = true;
  torsoGrupo.add(pecho);

  // Camisa frontal en V
  const camisa = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.34, 0.03), camisaMat);
  camisa.position.set(0, 0.38, -0.13);
  torsoGrupo.add(camisa);

  // Solapas de la chaqueta en ángulo
  [-0.095, 0.095].forEach((sx, i) => {
    const solapa = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.32, 0.036), trajeMat);
    solapa.position.set(sx, 0.38, -0.132);
    solapa.rotation.z = i === 0 ? -0.18 : 0.18;
    torsoGrupo.add(solapa);
  });

  // Corbata con nudo (o cuello alto violeta para Invitado Especial)
  if (esMisterioso) {
    const cuelloAbrigo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.2, 0.14, 14, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x1a1333,
        emissive: colorAcento,
        emissiveIntensity: 0.2,
        side: THREE.DoubleSide
      })
    );
    cuelloAbrigo.position.set(0, 0.58, 0);
    torsoGrupo.add(cuelloAbrigo);
  } else {
    const nudo = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.035), corbataMat);
    nudo.position.set(0, 0.49, -0.142);
    const corbata = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.27, 0.025), corbataMat);
    corbata.position.set(0, 0.34, -0.144);
    torsoGrupo.add(nudo, corbata);

    // Pañuelo de bolsillo / credencial en pecho izquierdo
    const panuelo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.032, 0.02), corbataMat);
    panuelo.position.set(-0.15, 0.41, -0.138);
    torsoGrupo.add(panuelo);
  }

  // Botones del saco
  [0.14, 0.24].forEach((by) => {
    const boton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.015, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
    );
    boton.rotation.x = Math.PI / 2;
    boton.position.set(0, by, -0.142);
    torsoGrupo.add(boton);
  });

  // Cuello
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.088, 0.14, 12), pielMat);
  cuello.position.set(0, 0.61, 0);
  torsoGrupo.add(cuello);

  // Brazos bi-articulados (Izquierdo en -X, Derecho en +X mirando hacia -Z)
  const crearBrazoArticulado = (lado: -1 | 1, conLapiz: boolean) => {
    const hombro = new THREE.Group();
    hombro.position.set(lado * 0.31, 0.51, 0);

    const esferaHombro = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), trajeMat);
    hombro.add(esferaHombro);

    const brazoSup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.3, 12), trajeMat);
    brazoSup.position.y = -0.15;
    brazoSup.castShadow = true;
    hombro.add(brazoSup);

    const codo = new THREE.Group();
    codo.position.set(0, -0.3, 0);
    hombro.add(codo);

    const esferaCodo = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), trajeMat);
    codo.add(esferaCodo);

    const antebrazo = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.046, 0.27, 12), trajeMat);
    antebrazo.position.y = -0.135;
    antebrazo.castShadow = true;
    codo.add(antebrazo);

    // Puño de camisa visible
    const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 10), camisaMat);
    puno.position.y = -0.265;
    codo.add(puno);

    // Mano
    const mano = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 12),
      esMisterioso
        ? new THREE.MeshStandardMaterial({ color: 0x0f0c1d, roughness: 0.5 })
        : pielMat
    );
    mano.scale.set(0.95, 1.15, 0.78);
    mano.position.y = -0.315;
    codo.add(mano);

    let lapiz: THREE.Object3D | null = null;
    if (conLapiz) {
      const lapizGrupo = new THREE.Group();
      const cuerpoLapiz = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.18, 8),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.2 })
      );
      const punta = new THREE.Mesh(
        new THREE.ConeGeometry(0.008, 0.028, 8),
        new THREE.MeshStandardMaterial({ color: 0x111827 })
      );
      punta.position.y = -0.104;
      punta.rotation.x = Math.PI;
      lapizGrupo.add(cuerpoLapiz, punta);
      lapizGrupo.position.set(0, -0.33, -0.04);
      lapizGrupo.rotation.x = 0.7;
      codo.add(lapizGrupo);
      lapiz = lapizGrupo;
    }

    return { hombro, codo, lapiz };
  };

  const bIzq = crearBrazoArticulado(-1, false);
  const bDer = crearBrazoArticulado(1, true);
  torsoGrupo.add(bIzq.hombro, bDer.hombro);

  // Cabeza expresiva (montada sobre torsoGrupo en y = 0.78 -> altura total ~1.58)
  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.78, 0);
  torsoGrupo.add(cabeza);

  let cejaIzq: THREE.Mesh | null = null;
  let cejaDer: THREE.Mesh | null = null;
  let parpadoIzq: THREE.Mesh | null = null;
  let parpadoDer: THREE.Mesh | null = null;
  let boca: THREE.Mesh | null = null;

  if (esProfeSeba) {
    const matLado = new THREE.MeshStandardMaterial({ color: 0x1f1726, roughness: 0.6 });
    const matCara = texturaProfeSeba
      ? new THREE.MeshBasicMaterial({ map: texturaProfeSeba })
      : new THREE.MeshStandardMaterial({ color: 0xec4899 });
    const cabezaCuadrada = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), [
      matLado,
      matLado,
      matLado,
      matLado,
      matCara,
      matCara
    ]);
    cabezaCuadrada.position.y = 0.04;
    cabezaCuadrada.castShadow = true;
    cabeza.add(cabezaCuadrada);
  } else if (esMisterioso) {
    // Invitado Especial (?): silueta oscura con fedora elegante + emblema '?'
    const craneoMisterio = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0x140f26,
        emissive: colorAcento,
        emissiveIntensity: 0.14,
        roughness: 0.45
      })
    );
    craneoMisterio.castShadow = true;
    cabeza.add(craneoMisterio);

    // Sombrero fedora estilizado
    const sombreroMat = new THREE.MeshStandardMaterial({ color: 0x120d21, roughness: 0.72 });
    const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.025, 22), sombreroMat);
    ala.position.y = 0.14;
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.16, 18), sombreroMat);
    copa.position.y = 0.22;
    const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.192, 0.032, 18), corbataMat);
    cinta.position.y = 0.165;
    cabeza.add(ala, copa, cinta);

    const texInterrogacion = crearTexturaInterrogacion(prof.colorHex);
    const caraInterrogacion = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.24),
      new THREE.MeshBasicMaterial({ map: texInterrogacion, transparent: true })
    );
    caraInterrogacion.position.set(0, 0, -0.21);
    caraInterrogacion.rotation.y = Math.PI;
    cabeza.add(caraInterrogacion);

    const spriteInterrogacion = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: texInterrogacion, transparent: true })
    );
    spriteInterrogacion.position.set(0, 0.54, 0);
    spriteInterrogacion.scale.set(0.32, 0.32, 1);
    cabeza.add(spriteInterrogacion);
  } else {
    // Prof. José y Prof. Marcelo Leiva: rostro humano expresivo completo
    const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.205, 22, 22), pielMat);
    craneo.scale.set(0.96, 1.08, 0.98);
    craneo.castShadow = true;
    cabeza.add(craneo);

    // Orejas
    [-0.195, 0.195].forEach((ox) => {
      const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), pielMat);
      oreja.scale.set(0.55, 1.15, 0.8);
      oreja.position.set(ox, 0.0, 0.01);
      cabeza.add(oreja);
    });

    // Nariz
    const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.068, 8), pielMat);
    nariz.rotation.x = -Math.PI / 2.2;
    nariz.position.set(0, -0.012, -0.205);
    cabeza.add(nariz);

    // Ojos (esclerótica + iris + pupila) + párpados animados
    const blancoOjo = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const irisMat = new THREE.MeshBasicMaterial({ color: esMarcelo ? 0x1e293b : 0x3b2314 });

    const crearOjo = (x: number) => {
      const esclerotica = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), blancoOjo);
      esclerotica.scale.set(1.05, 0.85, 0.6);
      esclerotica.position.set(x, 0.025, -0.182);
      const pupila = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), irisMat);
      pupila.position.set(x, 0.025, -0.198);
      const parpado = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.056, 0.022), pielMat);
      parpado.position.set(x, 0.052, -0.192);
      parpado.scale.y = 0.08; // abierto por defecto
      cabeza.add(esclerotica, pupila, parpado);
      return parpado;
    };
    parpadoIzq = crearOjo(-0.068);
    parpadoDer = crearOjo(0.068);

    // Cejas móviles
    const colorPelo = esMarcelo ? 0x27272a : 0x3b2618;
    const peloMat = new THREE.MeshStandardMaterial({ color: colorPelo, roughness: 0.85 });
    cejaIzq = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.018, 0.02), peloMat);
    cejaIzq.position.set(-0.068, 0.076, -0.196);
    cejaDer = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.018, 0.02), peloMat);
    cejaDer.position.set(0.068, 0.076, -0.196);
    cabeza.add(cejaIzq, cejaDer);

    // Boca animada (lip-sync)
    boca = new THREE.Mesh(
      new THREE.BoxGeometry(0.078, 0.022, 0.02),
      new THREE.MeshBasicMaterial({ color: 0x5c2424 })
    );
    boca.position.set(0, -0.088, -0.19);
    cabeza.add(boca);

    // Cabello con estilo único + lentes + barba (Marcelo)
    const casquetePelo = new THREE.Mesh(
      new THREE.SphereGeometry(0.214, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      peloMat
    );
    casquetePelo.scale.set(0.98, 1.06, 1.02);
    casquetePelo.position.set(0, 0.032, 0.015);
    cabeza.add(casquetePelo);

    if (esJose) {
      // Flequillo estructurado + lentes metálicos finos
      const flequillo = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.1), peloMat);
      flequillo.position.set(-0.02, 0.15, -0.13);
      flequillo.rotation.z = -0.08;
      cabeza.add(flequillo);

      const lentesJose = crearLentes3D(0x94a3b8, 0.012);
      lentesJose.position.set(0, 0.024, -0.212);
      cabeza.add(lentesJose);
    } else if (esMarcelo) {
      // Sienes canosas + barba ejecutiva recortada + lentes marco grueso oscuro
      const canaMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 });
      [-0.185, 0.185].forEach((sx) => {
        const sien = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.09, 0.09), canaMat);
        sien.position.set(sx, 0.05, -0.02);
        cabeza.add(sien);
      });
      const barba = new THREE.Mesh(
        new THREE.SphereGeometry(0.188, 16, 12, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44),
        peloMat
      );
      barba.position.set(0, -0.035, -0.022);
      const bigote = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.03), peloMat);
      bigote.position.set(0, -0.06, -0.194);
      cabeza.add(barba, bigote);

      const lentesMarcelo = crearLentes3D(0x18181b, 0.016);
      lentesMarcelo.position.set(0, 0.024, -0.214);
      cabeza.add(lentesMarcelo);
    }
  }

  // Halo de piso
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.72, 28),
    new THREE.MeshBasicMaterial({
      color: colorAcento,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(0, 0.02, 0);
  grupo.add(halo);

  // Foco cenital individual
  const foco = new THREE.SpotLight(0xffffff, 1.2, 12, Math.PI / 5, 0.6);
  foco.position.set(px, 5.5, 0.4);
  foco.target = grupo;

  // Viñeta 3D con emoji flotante
  const vinetaBaseY = esMisterioso ? 2.46 : 2.18;
  const vinetaSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texturaVinetaInicial,
      transparent: true,
      depthTest: false
    })
  );
  vinetaSprite.position.set(0, vinetaBaseY, 0);
  vinetaSprite.scale.set(0.76, 0.76, 1);
  vinetaSprite.visible = false;
  grupo.add(vinetaSprite);

  return {
    id: prof.id,
    grupo,
    torsoGrupo,
    cabeza,
    hombroIzq: bIzq.hombro,
    codoIzq: bIzq.codo,
    hombroDer: bDer.hombro,
    codoDer: bDer.codo,
    piernaIzq,
    piernaDer,
    cejaIzq,
    cejaDer,
    parpadoIzq,
    parpadoDer,
    boca,
    lapiz: bDer.lapiz,
    foco,
    halo,
    vinetaSprite,
    vinetaBaseY,
    vinetaEstado: null,
    baseX: px,
    baseZ: pz,
    indice: idx
  };
}

/**
 * Actualiza todas las articulaciones del juez en cada frame según su estado
 * (caminata, habla/lip-sync, alerta, reacciones emocionales o escucha con toma de apuntes).
 */
export function actualizarAnimacionJuez(
  rig: RigJuezArticulado,
  st: EstadoAnimacionJuez
): void {
  const {
    t,
    dt,
    caminando,
    hablando,
    esActivo,
    tieneAlerta,
    reaccion,
    recoil,
    activandoCronometro,
    mirandoExpositores
  } = st;
  const f = Math.min(1, Math.max(0.08, dt * 8));
  const i = rig.indice;

  // 1. Parpadeo natural desfasado (cada ~3.8s por profesor)
  if (rig.parpadoIzq && rig.parpadoDer) {
    const cicloParpadeo = (t + i * 1.37) % 3.9;
    const cerrando = cicloParpadeo > 3.74 ? 1.0 : 0.08;
    rig.parpadoIzq.scale.y = lerp(rig.parpadoIzq.scale.y, cerrando, Math.min(1, dt * 28));
    rig.parpadoDer.scale.y = lerp(rig.parpadoDer.scale.y, cerrando, Math.min(1, dt * 28));
  }

  // 2. Lip-sync procedural de la boca cuando habla
  if (rig.boca) {
    const apertura = hablando
      ? 0.9 + Math.abs(Math.sin(t * 14.5 + i)) * 1.45 + Math.abs(Math.sin(t * 9.2)) * 0.65
      : reaccion === "no_entiende"
        ? 0.95
        : 0.45;
    rig.boca.scale.y = lerp(rig.boca.scale.y, apertura, Math.min(1, dt * 20));
  }

  // 3. Respiración orgánica en el pecho + recoil físico si fue golpeado en Sandbox
  const respiracion = Math.sin(t * 2.1 + i * 1.1) * 0.012;
  rig.torsoGrupo.scale.y = 1 + respiracion;
  if (recoil > 0) {
    rig.grupo.rotation.x = Math.sin(recoil * 14) * 0.28 * (recoil / 1.5);
    rig.cabeza.rotation.z = Math.cos(recoil * 22) * 0.45 * (recoil / 1.5);
  } else {
    rig.grupo.rotation.x *= 0.85;
  }

  // 4. Ciclo de caminata real (cuando Marcelo o Profe Seba entran al auditorio)
  if (caminando) {
    const fase = t * 7.5;
    const paso = Math.sin(fase);
    rig.grupo.position.y = Math.abs(Math.cos(fase)) * 0.045;
    rig.torsoGrupo.rotation.x = lerp(rig.torsoGrupo.rotation.x, 0.04, f);
    rig.piernaIzq.rotation.x = paso * 0.55;
    rig.piernaDer.rotation.x = -paso * 0.55;
    rig.hombroIzq.rotation.x = -paso * 0.42;
    rig.hombroDer.rotation.x = paso * 0.42;
    rig.hombroIzq.rotation.z = lerp(rig.hombroIzq.rotation.z, 0.06, f);
    rig.hombroDer.rotation.z = lerp(rig.hombroDer.rotation.z, -0.06, f);
    rig.codoIzq.rotation.x = lerp(rig.codoIzq.rotation.x, 0.35, f);
    rig.codoDer.rotation.x = lerp(rig.codoDer.rotation.x, 0.35, f);
    rig.cabeza.rotation.x = lerp(rig.cabeza.rotation.x, 0.02, f);
    rig.cabeza.rotation.y = lerp(rig.cabeza.rotation.y, 0, f);
    if (recoil <= 0) rig.cabeza.rotation.z = lerp(rig.cabeza.rotation.z, 0, f);
    return;
  }

  // Sentado en la mesa: piernas quietas hacia adelante
  rig.grupo.position.y = lerp(rig.grupo.position.y, Math.sin(t * 1.6 + i) * 0.006, f);
  rig.piernaIzq.rotation.x = lerp(rig.piernaIzq.rotation.x, 1.35, f);
  rig.piernaDer.rotation.x = lerp(rig.piernaDer.rotation.x, 1.35, f);

  // Objetivos por defecto (escucha atenta / toma de notas periódica)
  let torsoRotX = 0.05;
  let cabX = Math.sin(t * 0.8 + i) * 0.03;
  let cabY = Math.sin(t * 0.45 + i * 1.7) * 0.1; // alterna mirada entre pantalla y expositor
  let cabZ = 0;

  let hIzqX = 0.48;
  let hIzqZ = 0.08;
  let cIzqX = 0.85;

  let hDerX = 0.52;
  let hDerZ = -0.08;
  let cDerX = 0.88;

  let cejaIzqY = 0.076;
  let cejaDerY = 0.076;
  let cejaIzqZ = 0;
  let cejaDerZ = 0;

  if (activandoCronometro) {
    // Marcelo Leiva se inclina hacia la mesa y presiona el cronómetro de 05:00
    torsoRotX = 0.22;
    cabX = 0.28;
    cabY = -0.14;
    hDerX = 1.04 + Math.sin(t * 11) * 0.07;
    hDerZ = -0.05;
    cDerX = 0.72 + Math.cos(t * 11) * 0.08;
    hIzqX = 0.52;
    cIzqX = 0.9;
  } else if (tieneAlerta) {
    // Levanta mano derecha pidiendo la palabra + inclina torso
    torsoRotX = 0.14;
    cabX = -0.04;
    cabY = 0;
    hDerX = 2.45;
    hDerZ = -0.15;
    cDerX = 0.25;
    cejaIzqZ = -0.18;
    cejaDerZ = 0.18;
  } else if (hablando) {
    // Gesticula con ambas manos al hablar/preguntar
    torsoRotX = 0.1;
    cabX = Math.sin(t * 6.4) * 0.08;
    cabY = mirandoExpositores ? 0.14 + Math.sin(t * 2.1) * 0.06 : Math.sin(t * 2.8) * 0.12;
    hIzqX = 0.88 + Math.sin(t * 5.2 + 0.5) * 0.22;
    hIzqZ = 0.18;
    cIzqX = 1.05 + Math.cos(t * 5.2) * 0.25;
    hDerX = 0.92 + Math.cos(t * 4.8) * 0.24;
    hDerZ = -0.18;
    cDerX = 1.1 + Math.sin(t * 4.8) * 0.25;
    cejaIzqY = 0.082 + Math.sin(t * 4) * 0.006;
    cejaDerY = 0.082 + Math.sin(t * 4) * 0.006;
  } else if (reaccion === "dudas") {
    // Pose clásica de pensador: mano derecha al mentón + cabeza ladeada + ceja asimétrica
    torsoRotX = 0.11;
    cabX = 0.04;
    cabY = 0.06;
    cabZ = 0.14;
    hDerX = 1.32;
    hDerZ = 0.28;
    cDerX = 1.72;
    cejaIzqY = 0.086;
    cejaIzqZ = 0.12;
    cejaDerY = 0.072;
    cejaDerZ = 0.16;
  } else if (reaccion === "le_gusta") {
    // Asiente con aprobación + cejas relajadas arriba
    torsoRotX = 0.08;
    cabX = Math.sin(t * 4.2 + i) * 0.12;
    cabY = Math.sin(t * 0.6 + i) * 0.04;
    hDerX = 0.72 + Math.sin(t * 3.5) * 0.08;
    cDerX = 1.15;
    cejaIzqY = 0.086;
    cejaDerY = 0.086;
  } else if (reaccion === "no_gusta") {
    // Recostado hacia atrás, negando suavemente con cejas fruncidas en V
    torsoRotX = -0.09;
    cabX = 0.03;
    cabY = Math.sin(t * 4.2 + i) * 0.18;
    hIzqX = 0.35;
    hIzqZ = -0.18;
    cIzqX = 1.25;
    hDerX = 0.35;
    hDerZ = 0.18;
    cDerX = 1.25;
    cejaIzqY = 0.07;
    cejaDerY = 0.07;
    cejaIzqZ = -0.22;
    cejaDerZ = 0.22;
  } else if (reaccion === "no_entiende") {
    // Ambas manos abiertas hacia arriba ("¿qué estás diciendo?") + cabeza ladeada
    torsoRotX = 0.06;
    cabX = -0.03;
    cabZ = -0.2;
    hIzqX = 1.05 + Math.sin(t * 3.2) * 0.08;
    hIzqZ = 0.34;
    cIzqX = 1.18;
    hDerX = 1.05 + Math.cos(t * 3.2) * 0.08;
    hDerZ = -0.34;
    cDerX = 1.18;
    cejaIzqY = 0.088;
    cejaIzqZ = -0.14;
    cejaDerY = 0.072;
    cejaDerZ = 0.14;
  } else {
    // Idle inteligente: alterna escuchar atento con tomar apuntes en la libreta
    const cicloNotas = (t + i * 3.2) % 9.5;
    const escribiendo = cicloNotas > 5.8 && cicloNotas < 8.6;
    if (escribiendo) {
      torsoRotX = 0.14;
      cabX = 0.24; // baja mirada a la libreta
      cabY = -0.18;
      hDerX = 0.68 + Math.sin(t * 14) * 0.05;
      hDerZ = -0.06 + Math.cos(t * 11) * 0.06;
      cDerX = 0.92 + Math.sin(t * 14) * 0.04;
    }
  }

  // Aplicar interpolación suave a todas las articulaciones
  rig.torsoGrupo.rotation.x = lerp(rig.torsoGrupo.rotation.x, torsoRotX, f);
  rig.cabeza.rotation.x = lerp(rig.cabeza.rotation.x, cabX, f);
  rig.cabeza.rotation.y = lerp(rig.cabeza.rotation.y, cabY, f);
  if (recoil <= 0) {
    rig.cabeza.rotation.z = lerp(rig.cabeza.rotation.z, cabZ, f);
  }

  rig.hombroIzq.rotation.x = lerp(rig.hombroIzq.rotation.x, hIzqX, f);
  rig.hombroIzq.rotation.z = lerp(rig.hombroIzq.rotation.z, hIzqZ, f);
  rig.codoIzq.rotation.x = lerp(rig.codoIzq.rotation.x, cIzqX, f);

  rig.hombroDer.rotation.x = lerp(rig.hombroDer.rotation.x, hDerX, f);
  rig.hombroDer.rotation.z = lerp(rig.hombroDer.rotation.z, hDerZ, f);
  rig.codoDer.rotation.x = lerp(rig.codoDer.rotation.x, cDerX, f);

  if (rig.cejaIzq && rig.cejaDer) {
    rig.cejaIzq.position.y = lerp(rig.cejaIzq.position.y, cejaIzqY, f);
    rig.cejaDer.position.y = lerp(rig.cejaDer.position.y, cejaDerY, f);
    rig.cejaIzq.rotation.z = lerp(rig.cejaIzq.rotation.z, cejaIzqZ, f);
    rig.cejaDer.rotation.z = lerp(rig.cejaDer.rotation.z, cejaDerZ, f);
  }

  // Foco y halo de piso
  const objetivoLuz = esActivo || tieneAlerta ? 4.2 : 1.0;
  rig.foco.intensity += (objetivoLuz - rig.foco.intensity) * 0.08;
  const haloMat = rig.halo.material as THREE.MeshBasicMaterial;
  haloMat.opacity = tieneAlerta
    ? 0.45 + Math.sin(t * 8) * 0.25
    : esActivo
      ? 0.55
      : 0.12;
}
