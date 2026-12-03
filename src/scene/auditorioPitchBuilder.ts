import * as THREE from "three";
import {
  cantidadEspectadoresPorDensidad,
  ESPECIALISTAS_PITCH,
  type EstadoAnimoPublico
} from "../lib/pitchLogica";
import type { DensidadPublicoPitch } from "../lib/salasTipos";

export type PersonalidadEspectador =
  | "entusiasmado"
  | "curioso"
  | "esceptico"
  | "distraido"
  | "critico";

interface SlotEspectador {
  x: number;
  y: number;
  z: number;
  fase: number;
  personalidad: PersonalidadEspectador;
}

export interface AuditorioPitchSceneResult {
  grupo: THREE.Group;
  pantallaMaterial: THREE.MeshStandardMaterial;
  puertaBackstagePivote: THREE.Group;
  totalEspectadores: number;
  actualizarPublico: (t: number, estadoAnimo: EstadoAnimoPublico, aplaudiendo: boolean) => void;
  actualizarCronometroPiso: (texto: string, alerta?: boolean) => void;
}

function crearTexturaPlacaVip(nombre: string, cargo: string, colorHex: string): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#0B0A12";
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 12, 128);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 30px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(nombre, 26, 54);
  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 20px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(cargo, 26, 94);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Construye el Auditorio de Conferencias 3D de THE COMMITTEE (Modo Pitch):
 * - Escenario elevado negro/dorado con atril, micrófono y monitor de cronómetro
 * - Pantalla panorámica gigante (10.6 x 5.0)
 * - Camarines / backstage con puerta abatible lateral
 * - Primera fila VIP con los 5 Especialistas IA
 * - Gradas con 80, 112 o 144 espectadores instanciados vía THREE.InstancedMesh (60 FPS)
 */
export function construirAuditorioPitch3D(
  densidad: DensidadPublicoPitch = "media"
): AuditorioPitchSceneResult {
  const grupo = new THREE.Group();
  grupo.name = "auditorio_pitch_3d";

  const matPiso = new THREE.MeshStandardMaterial({ color: 0x09080f, roughness: 0.55, metalness: 0.22 });
  const matEscenario = new THREE.MeshStandardMaterial({ color: 0x110f1a, roughness: 0.35, metalness: 0.35 });
  const matPared = new THREE.MeshStandardMaterial({ color: 0x0c0b14, roughness: 0.9 });
  const matMadera = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.65 });
  const matOro = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.85
  });
  const matMetal = new THREE.MeshStandardMaterial({ color: 0x1f2433, roughness: 0.4, metalness: 0.72 });
  const matButaca = new THREE.MeshStandardMaterial({ color: 0x5c1425, roughness: 0.82 });

  // 1. PISO PRINCIPAL Y PAREDES DEL AUDITORIO DE CONFERENCIAS
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), matPiso);
  piso.rotation.x = -Math.PI / 2;
  piso.receiveShadow = true;
  grupo.add(piso);

  const paredFondo = new THREE.Mesh(new THREE.PlaneGeometry(30, 11), matPared);
  paredFondo.position.set(0, 5.5, -8.5);
  grupo.add(paredFondo);

  for (const sx of [-13.5, 13.5]) {
    const paredLat = new THREE.Mesh(new THREE.PlaneGeometry(30, 11), matPared);
    paredLat.position.set(sx, 5.5, 4);
    paredLat.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    grupo.add(paredLat);
  }

  // Listones acústicos dorados/madera a ambos lados de la pantalla gigante
  const geoListon = new THREE.BoxGeometry(0.18, 7.2, 0.2);
  for (let i = 0; i < 8; i += 1) {
    const xI = -9.6 + i * 0.48;
    const lI = new THREE.Mesh(geoListon, matMadera);
    lI.position.set(xI, 3.8, -8.35);
    grupo.add(lI);

    const xD = 6.2 + i * 0.48;
    const lD = new THREE.Mesh(geoListon, matMadera);
    lD.position.set(xD, 3.8, -8.35);
    grupo.add(lD);
  }

  // 2. ESCENARIO ELEVADO + PELDAÑOS + ATRIL + MONITOR DE CRONÓMETRO
  const escenarioGrupo = new THREE.Group();
  escenarioGrupo.name = "escenario_elevado";

  const plataforma = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 6.2), matEscenario);
  plataforma.position.set(0, 0.225, -4.6);
  plataforma.receiveShadow = true;
  escenarioGrupo.add(plataforma);

  // Franja dorada iluminada en el borde frontal del escenario
  const bordeOroEsc = new THREE.Mesh(new THREE.BoxGeometry(13.24, 0.055, 0.08), matOro);
  bordeOroEsc.position.set(0, 0.455, -1.5);
  escenarioGrupo.add(bordeOroEsc);

  // Peldaños laterales de acceso
  for (const px of [-5.8, 5.8]) {
    const peldano = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.22, 0.6), matEscenario);
    peldano.position.set(px, 0.11, -1.2);
    escenarioGrupo.add(peldano);
  }

  // Atril de conferencias a la izquierda-centro del escenario
  const atril = new THREE.Group();
  atril.position.set(-1.35, 0.45, -2.55);
  const cuerpoAtril = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.08, 0.42), matMetal);
  cuerpoAtril.position.y = 0.54;
  atril.add(cuerpoAtril);
  const franjaAtril = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.44), matOro);
  franjaAtril.position.y = 0.92;
  atril.add(franjaAtril);
  const tapaAtril = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.52), matMadera);
  tapaAtril.position.set(0, 1.1, 0.02);
  tapaAtril.rotation.x = -0.2;
  atril.add(tapaAtril);
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.28, 8), matOro);
  mic.position.set(0.2, 1.24, 0.08);
  atril.add(mic);
  escenarioGrupo.add(atril);

  // Monitor de piso (confidence monitor) mostrando el cronómetro hacia el expositor
  let cronoCanvas: HTMLCanvasElement | null = null;
  let cronoTex: THREE.CanvasTexture | null = null;
  if (typeof document !== "undefined") {
    cronoCanvas = document.createElement("canvas");
    cronoCanvas.width = 256;
    cronoCanvas.height = 128;
    cronoTex = new THREE.CanvasTexture(cronoCanvas);
    cronoTex.colorSpace = THREE.SRGBColorSpace;
  }
  const actualizarCronometroPiso = (texto: string, alerta = false) => {
    if (!cronoCanvas || !cronoTex) return;
    const ctx = cronoCanvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#060509";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = alerta ? "#EF4444" : "#F59E0B";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 120);
    ctx.fillStyle = alerta ? "#F87171" : "#FCD34D";
    ctx.font = "900 58px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texto, 128, 66);
    cronoTex.needsUpdate = true;
  };
  actualizarCronometroPiso("05:00", false);

  const monitorPiso = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.5, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x0b0a12, roughness: 0.4, metalness: 0.6 })
  );
  monitorPiso.position.set(0, 0.62, -1.85);
  monitorPiso.rotation.x = 0.55;
  escenarioGrupo.add(monitorPiso);

  const pantallaCrono = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 0.42),
    new THREE.MeshBasicMaterial({ map: cronoTex ?? undefined, color: 0xffffff })
  );
  pantallaCrono.position.set(0, 0.72, -1.96);
  pantallaCrono.rotation.y = Math.PI;
  pantallaCrono.rotation.x = -0.55;
  escenarioGrupo.add(pantallaCrono);

  grupo.add(escenarioGrupo);

  // 3. PANTALLA GIGANTE PANORÁMICA (10.6 x 5.0)
  const pantallaGrupo = new THREE.Group();
  pantallaGrupo.name = "pantalla_gigante_pitch";
  const marco = new THREE.Mesh(new THREE.BoxGeometry(11.0, 5.3, 0.22), matMetal);
  marco.position.set(0, 3.65, -8.25);
  pantallaGrupo.add(marco);

  const barraOroTop = new THREE.Mesh(new THREE.BoxGeometry(11.08, 0.07, 0.24), matOro);
  barraOroTop.position.set(0, 6.32, -8.22);
  pantallaGrupo.add(barraOroTop);

  const pantallaMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x111827,
    emissiveIntensity: 0.3,
    roughness: 0.25
  });
  const pantallaMesh = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 5.0), pantallaMaterial);
  pantallaMesh.position.set(0, 3.65, -8.12);
  pantallaGrupo.add(pantallaMesh);
  grupo.add(pantallaGrupo);

  // 4. CAMARINES / BACKSTAGE Y PUERTA DE ACCESO AL ESCENARIO
  const backstageGrupo = new THREE.Group();
  backstageGrupo.name = "camarines_backstage";
  const pisoBackstage = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.45, 5.0), matMadera);
  pisoBackstage.position.set(-9.4, 0.225, -4.6);
  backstageGrupo.add(pisoBackstage);

  const muroSeparador = new THREE.Mesh(new THREE.BoxGeometry(0.25, 4.4, 2.2), matPared);
  muroSeparador.position.set(-6.6, 2.2, -6.2);
  backstageGrupo.add(muroSeparador);

  const puertaBackstagePivote = new THREE.Group();
  puertaBackstagePivote.position.set(-6.6, 0.45, -3.5);
  const hojaPuerta = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 2.1), matMetal);
  hojaPuerta.position.set(0, 1.55, -1.05);
  puertaBackstagePivote.add(hojaPuerta);
  const franjaPuerta = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.9, 0.08), matOro);
  franjaPuerta.position.set(0, 1.55, -1.95);
  puertaBackstagePivote.add(franjaPuerta);
  backstageGrupo.add(puertaBackstagePivote);
  grupo.add(backstageGrupo);

  // 5. PRIMERA FILA VIP: 5 ESPECIALISTAS IA FRENTE AL ESCENARIO
  const vipGrupo = new THREE.Group();
  vipGrupo.name = "primera_fila_especialistas";
  ESPECIALISTAS_PITCH.forEach((esp, idx) => {
    const x = (idx - 2) * 2.25;
    const z = 0.65;

    const mesaVip = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.78, 0.65), matEscenario);
    mesaVip.position.set(x, 0.39, z - 0.35);
    vipGrupo.add(mesaVip);

    const placaTex = crearTexturaPlacaVip(esp.nombre, esp.cargo.split("·")[0].trim(), esp.colorHex);
    const placa = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.32),
      new THREE.MeshStandardMaterial({
        map: placaTex ?? undefined,
        color: 0xffffff,
        emissive: new THREE.Color(esp.colorHex),
        emissiveIntensity: 0.16
      })
    );
    placa.position.set(x, 0.48, z - 0.68);
    placa.rotation.y = Math.PI;
    vipGrupo.add(placa);

    // Personaje estilizado del especialista sentado mirando el escenario (-Z)
    const matTraje = new THREE.MeshStandardMaterial({ color: esp.colorHex, roughness: 0.65 });
    const matPiel = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.6 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.55, 0.26), matTraje);
    torso.position.set(x, 0.92, z + 0.12);
    vipGrupo.add(torso);
    const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), matPiel);
    cabeza.position.set(x, 1.38, z + 0.12);
    vipGrupo.add(cabeza);
  });
  grupo.add(vipGrupo);

  // 6. GRADAS + 80 / 112 / 144 ESPECTADORES INSTANCIADOS (THREE.InstancedMesh)
  const publicoGrupo = new THREE.Group();
  publicoGrupo.name = "publico_instanciado";

  const totalObjetivo = cantidadEspectadoresPorDensidad(densidad);
  const filas = densidad === "baja" ? 5 : densidad === "media" ? 7 : 9;
  const colsPorFila = Math.ceil(totalObjetivo / filas);
  const personalidades: PersonalidadEspectador[] = [
    "entusiasmado",
    "curioso",
    "esceptico",
    "distraido",
    "critico"
  ];

  const slots: SlotEspectador[] = [];
  for (let f = 0; f < filas; f += 1) {
    const zFila = 2.6 + f * 1.42;
    const yGrada = 0.25 + f * 0.32;

    // Grada escalonada
    const grada = new THREE.Mesh(new THREE.BoxGeometry(22.5, yGrada, 1.35), matPiso);
    grada.position.set(0, yGrada / 2, zFila);
    grada.receiveShadow = true;
    publicoGrupo.add(grada);

    for (let c = 0; c < colsPorFila && slots.length < totalObjetivo; c += 1) {
      // Dejar pasillo central y pasillos laterales
      const norm = c - (colsPorFila - 1) / 2;
      const offsetPasillo = norm < 0 ? -0.55 : 0.55;
      const x = norm * 1.05 + offsetPasillo;
      slots.push({
        x,
        y: yGrada,
        z: zFila,
        fase: (f * 1.37 + c * 0.89) % (Math.PI * 2),
        personalidad: personalidades[(f * 3 + c) % personalidades.length]
      });
    }
  }

  const count = slots.length;
  const instButacas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.58, 0.52), matButaca, count);
  const instCuerpos = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.52, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }),
    count
  );
  const instCabezas = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.165, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.6 }),
    count
  );
  const instBrazosDer = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.11, 0.38, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }),
    count
  );

  const paletaRopa = [0x1e293b, 0x334155, 0x3f3f46, 0x1e3a5f, 0x4c1d95, 0x7c2d12, 0x14532d, 0x78350f];
  const dummy = new THREE.Object3D();
  const colorTmp = new THREE.Color();

  slots.forEach((s, i) => {
    dummy.position.set(s.x, s.y + 0.3, s.z + 0.08);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instButacas.setMatrixAt(i, dummy.matrix);

    colorTmp.setHex(paletaRopa[i % paletaRopa.length]);
    instCuerpos.setColorAt(i, colorTmp);
    instBrazosDer.setColorAt(i, colorTmp);
  });
  instButacas.instanceMatrix.needsUpdate = true;
  if (instCuerpos.instanceColor) instCuerpos.instanceColor.needsUpdate = true;
  if (instBrazosDer.instanceColor) instBrazosDer.instanceColor.needsUpdate = true;

  publicoGrupo.add(instButacas, instCuerpos, instCabezas, instBrazosDer);
  grupo.add(publicoGrupo);

  // Controlador centralizado de animaciones progresivas por espectador (sin sincronización robótica)
  const actualizarPublico = (t: number, estadoAnimo: EstadoAnimoPublico, aplaudiendo: boolean) => {
    for (let i = 0; i < count; i += 1) {
      const s = slots[i];
      const f = t + s.fase;
      const entusiasta =
        aplaudiendo || estadoAnimo === "entusiasmado" || s.personalidad === "entusiasmado";
      const levantaMano =
        !aplaudiendo &&
        estadoAnimo === "curioso" &&
        s.personalidad === "curioso" &&
        Math.sin(t * 0.6 + s.fase) > 0.35;
      const distraido =
        !aplaudiendo && estadoAnimo === "distraido" && (s.personalidad === "distraido" || i % 3 === 0);

      const bounce = entusiasta ? Math.abs(Math.sin(f * 6.5)) * 0.06 : Math.sin(f * 1.4) * 0.012;

      // Cuerpo
      dummy.position.set(s.x, s.y + 0.64 + bounce, s.z);
      dummy.rotation.set(distraido ? 0.18 : 0, Math.sin(f * 0.45) * 0.06, 0);
      dummy.updateMatrix();
      instCuerpos.setMatrixAt(i, dummy.matrix);

      // Cabeza
      dummy.position.set(s.x, s.y + 1.08 + bounce, s.z + (distraido ? -0.06 : 0));
      dummy.rotation.set(
        distraido ? 0.42 : entusiasta ? Math.sin(f * 5.2) * 0.14 : Math.sin(f * 1.1) * 0.06,
        Math.sin(f * 0.6) * 0.12,
        0
      );
      dummy.updateMatrix();
      instCabezas.setMatrixAt(i, dummy.matrix);

      // Brazo derecho (aplauso, mano levantada para preguntar o reposo)
      if (levantaMano) {
        dummy.position.set(s.x + 0.28, s.y + 1.06, s.z - 0.05);
        dummy.rotation.set(-2.75 + Math.sin(f * 3) * 0.12, 0, -0.15);
      } else if (aplaudiendo || (estadoAnimo === "entusiasmado" && i % 2 === 0)) {
        dummy.position.set(s.x + 0.22, s.y + 0.76 + bounce, s.z - 0.18);
        dummy.rotation.set(-1.1 + Math.sin(f * 14) * 0.25, 0.35, 0);
      } else {
        dummy.position.set(s.x + 0.27, s.y + 0.62, s.z);
        dummy.rotation.set(distraido ? -0.6 : 0, 0, -0.08);
      }
      dummy.updateMatrix();
      instBrazosDer.setMatrixAt(i, dummy.matrix);
    }

    instCuerpos.instanceMatrix.needsUpdate = true;
    instCabezas.instanceMatrix.needsUpdate = true;
    instBrazosDer.instanceMatrix.needsUpdate = true;
  };

  // Inicializar matrices en t=0
  actualizarPublico(0, "curioso", false);

  return {
    grupo,
    pantallaMaterial,
    puertaBackstagePivote,
    totalEspectadores: count,
    actualizarPublico,
    actualizarCronometroPiso
  };
}
