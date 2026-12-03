import * as THREE from "three";

export interface PuntoAsientoLobby {
  id: string;
  etiqueta: string;
  x: number;
  z: number;
  yawSentado: number;
}

export interface HallUniversitarioRig {
  grupo: THREE.Group;
  asientos: PuntoAsientoLobby[];
  tvEnsayoPos: THREE.Vector3;
  tvEnsayoMat: THREE.MeshBasicMaterial;
  expendedoraPos: THREE.Vector3;
  aroPos: THREE.Vector3;
  pelotaMesh: THREE.Mesh;
  ledPuertaMat: THREE.MeshStandardMaterial;
  actualizarMarcadorBasquet: (puntos: number) => void;
  dispose: () => void;
}

function crearLetreroCanvas(
  titulo: string,
  subtitulo: string,
  colorAcento: string
): THREE.Texture {
  if (typeof document === "undefined") return new THREE.Texture();
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0F1018";
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = colorAcento;
    ctx.fillRect(0, 0, 14, 128);
    ctx.fillStyle = "#F8FAFC";
    ctx.font = "900 32px Segoe UI, sans-serif";
    ctx.fillText(titulo, 30, 56);
    ctx.fillStyle = "#A8A29E";
    ctx.font = "bold 20px Segoe UI, sans-serif";
    ctx.fillText(subtitulo, 30, 96);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearMarcadorCanvas(puntos: number): THREE.Texture {
  if (typeof document === "undefined") return new THREE.Texture();
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#09080F";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 120);
    ctx.fillStyle = "#A8A29E";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CANASTAS", 128, 34);
    ctx.fillStyle = "#10B981";
    ctx.font = "900 66px monospace";
    ctx.fillText(String(puntos).padStart(2, "0"), 128, 102);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crea una bebida virtual en 1ª persona (lata con tapa) para adjuntar a la cámara al consumir.
 */
export function crearBebidaMano3D(): THREE.Group {
  const g = new THREE.Group();
  const lata = new THREE.Mesh(
    new THREE.CylinderGeometry(0.034, 0.034, 0.125, 16),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.65, roughness: 0.25 })
  );
  const banda = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.032, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35 })
  );
  const tapa = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.034, 0.01, 16),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 })
  );
  tapa.position.y = 0.066;
  g.add(lata, banda, tapa);
  g.position.set(-0.24, -0.22, -0.42);
  g.visible = false;
  return g;
}

/**
 * Construye el Hall Universitario 3D interactivo (z: 5.8..16.2, x: -7.5..+7.5)
 * conectado directamente a la Puerta de Defensa del auditorio.
 */
export function construirHallUniversitario(texturaTvInicial?: THREE.Texture | null): HallUniversitarioRig {
  const grupo = new THREE.Group();
  const texturasDisposables: THREE.Texture[] = [];

  // ------------------------------------------------------------------
  // 1. ESTRUCTURA DEL HALL UNIVERSITARIO (Pasillo + Salas laterales)
  // ------------------------------------------------------------------
  const pisoHall = new THREE.Mesh(
    new THREE.PlaneGeometry(15.2, 10.6),
    new THREE.MeshStandardMaterial({ color: 0x2a2933, roughness: 0.72, metalness: 0.08 })
  );
  pisoHall.rotation.x = -Math.PI / 2;
  pisoHall.position.set(0, 0.004, 11.05);
  pisoHall.receiveShadow = true;
  grupo.add(pisoHall);

  // Alfombra guía central hacia la Puerta de Defensa
  const alfombraCentral = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 9.6),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.88 })
  );
  alfombraCentral.rotation.x = -Math.PI / 2;
  alfombraCentral.position.set(0, 0.01, 10.8);
  grupo.add(alfombraCentral);

  const techoHall = new THREE.Mesh(
    new THREE.PlaneGeometry(15.2, 10.6),
    new THREE.MeshStandardMaterial({ color: 0x161621, roughness: 0.9 })
  );
  techoHall.rotation.x = Math.PI / 2;
  techoHall.position.set(0, 4.4, 11.05);
  grupo.add(techoHall);

  const muroMat = new THREE.MeshStandardMaterial({ color: 0x222230, roughness: 0.82 });
  const zocaloMat = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.72 });

  // Muros exteriores del Hall (Izquierda x=-7.55, Derecha x=7.55, Fondo z=16.3)
  const muroIzq = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.5, 10.6), muroMat);
  muroIzq.position.set(-7.55, 2.25, 11.05);
  const muroDer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.5, 10.6), muroMat);
  muroDer.position.set(7.55, 2.25, 11.05);
  const muroFondo = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.5, 0.18), muroMat);
  muroFondo.position.set(0, 2.25, 16.3);
  grupo.add(muroIzq, muroDer, muroFondo);

  // Ventanales universitarios iluminados en muro izquierdo y fondo
  const vidrioLuzMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.38,
    roughness: 0.2
  });
  [-4.2, 0, 4.2].forEach((vx) => {
    const ventana = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), vidrioLuzMat);
    ventana.position.set(vx, 2.45, 16.19);
    ventana.rotation.y = Math.PI;
    grupo.add(ventana);
  });

  // Columnas estructurales + zócalo cálido + luces de pasillo
  [-2.6, 2.6].forEach((cx) => {
    [8.2, 13.4].forEach((cz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.4, 0.38), zocaloMat);
      col.position.set(cx, 2.2, cz);
      col.castShadow = true;
      grupo.add(col);
    });
  });

  // Iluminación cálida del Hall
  const luzHall1 = new THREE.PointLight(0xfff1d6, 2.1, 14);
  luzHall1.position.set(-4.2, 3.8, 12.0);
  const luzHall2 = new THREE.PointLight(0xe0f2fe, 2.0, 14);
  luzHall2.position.set(4.2, 3.8, 11.5);
  const luzHallCentro = new THREE.PointLight(0xfef3c7, 2.2, 13);
  luzHallCentro.position.set(0, 3.8, 8.6);
  grupo.add(luzHall1, luzHall2, luzHallCentro);

  // Plantas universitarias decorativas cerca de la puerta
  const macetaMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 });
  const hojaMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  [-1.9, 1.9].forEach((px) => {
    const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.42, 12), macetaMat);
    maceta.position.set(px, 0.21, 6.45);
    const follaje = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), hojaMat);
    follaje.position.set(px, 0.72, 6.45);
    grupo.add(maceta, follaje);
  });

  // ------------------------------------------------------------------
  // 2. SEÑALÉTICA Y LED DE PUERTA DE DEFENSA (x=0, z=5.96)
  // ------------------------------------------------------------------
  const texPuerta = crearLetreroCanvas("SALA DE DEFENSA · TIHI84", "Acceso Comisión Evaluadora", "#F59E0B");
  texturasDisposables.push(texPuerta);
  const letreroPuerta = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.55),
    new THREE.MeshBasicMaterial({ map: texPuerta })
  );
  letreroPuerta.position.set(0, 3.32, 5.96);
  grupo.add(letreroPuerta);

  const ledPuertaMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.5
  });
  const ledPuerta = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), ledPuertaMat);
  ledPuerta.position.set(0, 2.94, 5.96);
  grupo.add(ledPuerta);

  // ------------------------------------------------------------------
  // 3. SALA DE DESCANSO (Izquierda: x=-7.0..-3.2, z=9.8..15.0)
  // ------------------------------------------------------------------
  const alfombraLounge = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 5.4),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 })
  );
  alfombraLounge.rotation.x = -Math.PI / 2;
  alfombraLounge.position.set(-5.2, 0.012, 12.2);
  grupo.add(alfombraLounge);

  const sillonMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 });
  const maderaMesaMat = new THREE.MeshStandardMaterial({ color: 0x5c3d28, roughness: 0.65 });

  const crearSillon = (x: number, z: number, rotY: number) => {
    const s = new THREE.Group();
    s.position.set(x, 0, z);
    s.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.42, 0.78), sillonMat);
    base.position.y = 0.25;
    base.castShadow = true;
    const resp = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 0.18), sillonMat);
    resp.position.set(0, 0.68, -0.32);
    const brazoI = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.78), sillonMat);
    brazoI.position.set(-0.72, 0.52, 0);
    const brazoD = brazoI.clone();
    brazoD.position.x = 0.72;
    s.add(base, resp, brazoI, brazoD);
    grupo.add(s);
  };

  crearSillon(-6.2, 11.1, Math.PI / 2);
  crearSillon(-6.2, 13.4, Math.PI / 2);

  // Banca universitaria adicional
  const banca = new THREE.Group();
  banca.position.set(-4.5, 0, 14.8);
  const tablaBanca = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.55), maderaMesaMat);
  tablaBanca.position.y = 0.46;
  const pataB1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.44, 0.45), macetaMat);
  pataB1.position.set(-0.72, 0.22, 0);
  const pataB2 = pataB1.clone();
  pataB2.position.x = 0.72;
  banca.add(tablaBanca, pataB1, pataB2);
  grupo.add(banca);

  // Mesa de centro con tazas
  const mesaCentro = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.44, 1.9), maderaMesaMat);
  mesaCentro.position.set(-4.5, 0.22, 12.2);
  mesaCentro.castShadow = true;
  grupo.add(mesaCentro);

  const texLounge = crearLetreroCanvas("SALA DE DESCANSO", "Presiona [E] para sentarte", "#38BDF8");
  texturasDisposables.push(texLounge);
  const cartelLounge = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.44),
    new THREE.MeshBasicMaterial({ map: texLounge })
  );
  cartelLounge.position.set(-7.44, 2.85, 12.2);
  cartelLounge.rotation.y = Math.PI / 2;
  grupo.add(cartelLounge);

  const asientos: PuntoAsientoLobby[] = [
    { id: "sillon_1", etiqueta: "Sillón Norte", x: -5.95, z: 11.1, yawSentado: -Math.PI / 2 },
    { id: "sillon_2", etiqueta: "Sillón Sur", x: -5.95, z: 13.4, yawSentado: -Math.PI / 2 },
    { id: "banca_1", etiqueta: "Banca Lounge", x: -4.5, z: 14.55, yawSentado: 0 }
  ];

  // ------------------------------------------------------------------
  // 4. ZONA DE PREPARACIÓN (Derecha arriba: TV de Ensayo Libre PDF)
  // ------------------------------------------------------------------
  const tvEnsayoPos = new THREE.Vector3(7.34, 2.05, 9.4);
  const marcoTv = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 2.05, 3.45),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.35, metalness: 0.65 })
  );
  marcoTv.position.copy(tvEnsayoPos);
  grupo.add(marcoTv);

  const tvEnsayoMat = new THREE.MeshBasicMaterial({
    map: texturaTvInicial ?? null,
    color: texturaTvInicial ? 0xffffff : 0x1e293b
  });
  const pantallaTv = new THREE.Mesh(new THREE.PlaneGeometry(3.26, 1.85), tvEnsayoMat);
  pantallaTv.position.set(7.27, 2.05, 9.4);
  pantallaTv.rotation.y = -Math.PI / 2;
  grupo.add(pantallaTv);

  const texPrep = crearLetreroCanvas("ZONA DE PREPARACIÓN", "Ensayo libre · [E] Siguiente lámina", "#10B981");
  texturasDisposables.push(texPrep);
  const cartelPrep = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.48),
    new THREE.MeshBasicMaterial({ map: texPrep })
  );
  cartelPrep.position.set(7.44, 3.4, 9.4);
  cartelPrep.rotation.y = -Math.PI / 2;
  grupo.add(cartelPrep);

  // ------------------------------------------------------------------
  // 5. ZONA RECREATIVA (Expendedora de Bebidas + Básquetbol Arcade)
  // ------------------------------------------------------------------
  // 5a. Máquina Expendedora 3D
  const expendedoraPos = new THREE.Vector3(6.95, 0, 13.5);
  const expGrupo = new THREE.Group();
  expGrupo.position.copy(expendedoraPos);
  const cuerpoExp = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 2.15, 1.15),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.3 })
  );
  cuerpoExp.position.y = 1.075;
  cuerpoExp.castShadow = true;
  const vitrinaExp = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 1.25, 0.78),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.15
    })
  );
  vitrinaExp.position.set(-0.44, 1.32, -0.06);
  const dispensadorExp = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.32, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.8 })
  );
  dispensadorExp.position.set(-0.43, 0.42, -0.06);
  expGrupo.add(cuerpoExp, vitrinaExp, dispensadorExp);
  grupo.add(expGrupo);

  // 5b. Minijuego de Básquetbol (Tablero + Aro + Marcador + Pelota Física)
  const aroPos = new THREE.Vector3(4.35, 2.55, 15.48);
  const tablero = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.05, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  tablero.position.set(4.35, 2.85, 16.05);
  const cuadroRojo = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.4, 0.09),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  cuadroRojo.position.set(4.35, 2.7, 16.04);
  const aro = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.032, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.5, roughness: 0.35 })
  );
  aro.rotation.x = Math.PI / 2;
  aro.position.copy(aroPos);
  grupo.add(tablero, cuadroRojo, aro);

  let texMarcador = crearMarcadorCanvas(0);
  const marcadorMat = new THREE.MeshBasicMaterial({ map: texMarcador });
  const marcadorMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), marcadorMat);
  marcadorMesh.position.set(4.35, 3.68, 16.12);
  marcadorMesh.rotation.y = Math.PI;
  grupo.add(marcadorMesh);

  const actualizarMarcadorBasquet = (puntos: number) => {
    const nueva = crearMarcadorCanvas(puntos);
    texMarcador.dispose();
    texMarcador = nueva;
    marcadorMat.map = nueva;
    marcadorMat.needsUpdate = true;
  };

  // Pelota física de básquetbol
  const pelotaMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.65 })
  );
  pelotaMesh.position.set(4.35, 0.16, 13.8);
  pelotaMesh.castShadow = true;
  grupo.add(pelotaMesh);

  return {
    grupo,
    asientos,
    tvEnsayoPos,
    tvEnsayoMat,
    expendedoraPos,
    aroPos,
    pelotaMesh,
    ledPuertaMat,
    actualizarMarcadorBasquet,
    dispose: () => {
      texturasDisposables.forEach((tx) => tx.dispose());
      texMarcador.dispose();
    }
  };
}
