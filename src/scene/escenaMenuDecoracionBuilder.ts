import * as THREE from "three";

export interface DecoracionMenu3DResultado {
  grupo: THREE.Group;
  pantallaMaterial: THREE.MeshStandardMaterial;
}

function crearTexturaPantallaMenu(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Fondo azul-obsidiana estilo proyección de auditorio
  const bg = ctx.createLinearGradient(0, 0, 1024, 512);
  bg.addColorStop(0, "#0D1528");
  bg.addColorStop(0.55, "#111C34");
  bg.addColorStop(1, "#090F1E");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Grilla técnica sutil
  ctx.strokeStyle = "rgba(96, 165, 250, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Cabecera superior
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(48, 40, 8, 52);
  ctx.fillStyle = "#FCD34D";
  ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("INACAP · AUDITORIO DE DEFENSA DE TÍTULO · TIHI84", 72, 60);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 42px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("THE COMMITTEE", 70, 96);

  // Badge LIVE arriba a la derecha
  ctx.fillStyle = "rgba(239, 68, 68, 0.22)";
  ctx.fillRect(835, 44, 140, 34);
  ctx.strokeStyle = "rgba(239, 68, 68, 0.7)";
  ctx.lineWidth = 2;
  ctx.strokeRect(835, 44, 140, 34);
  ctx.fillStyle = "#EF4444";
  ctx.beginPath();
  ctx.arc(856, 61, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#FCA5A5";
  ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("SALA ACTIVA", 872, 67);

  // Tarjeta izquierda: gráfico de barras
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(48, 128, 440, 320);
  ctx.strokeStyle = "rgba(59, 130, 246, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 128, 440, 320);

  ctx.fillStyle = "#93C5FD";
  ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("RÚBRICA DE EVALUACIÓN · COMISIÓN IA", 72, 162);

  const alturas = [110, 165, 138, 205, 182, 224];
  const colores = ["#3B82F6", "#60A5FA", "#38BDF8", "#F59E0B", "#34D399", "#FBBF24"];
  alturas.forEach((h, i) => {
    const bx = 84 + i * 62;
    const by = 414 - h;
    ctx.fillStyle = colores[i];
    ctx.fillRect(bx, by, 38, h);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(bx, by, 38, 6);
  });

  // Tarjeta derecha: gráfico de torta + líneas de resumen
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(520, 128, 456, 320);
  ctx.strokeStyle = "rgba(245, 158, 11, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(520, 128, 456, 320);

  ctx.fillStyle = "#FDE68A";
  ctx.font = "700 16px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("DISTRIBUCIÓN OFICIAL · 05:00 MIN", 544, 162);

  // Torta circular
  const cx = 640;
  const cy = 296;
  const r = 82;
  const segmentos: [number, number, string][] = [
    [0, Math.PI * 0.7, "#F59E0B"],
    [Math.PI * 0.7, Math.PI * 1.45, "#3B82F6"],
    [Math.PI * 1.45, Math.PI * 2, "#10B981"]
  ];
  for (const [ini, fin, col] of segmentos) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, ini, fin);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 42, 0, Math.PI * 2);
  ctx.fillStyle = "#0F172A";
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 22px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("05:00", cx, cy + 8);
  ctx.textAlign = "left";

  // Barras de texto a la derecha de la torta
  const etiquetas = [
    { txt: "EXPOSICIÓN TÉCNICA", pct: 0.88, col: "#F59E0B" },
    { txt: "ARQUITECTURA Y DATOS", pct: 0.74, col: "#3B82F6" },
    { txt: "RONDA DE PREGUNTAS", pct: 0.92, col: "#10B981" }
  ];
  etiquetas.forEach((item, idx) => {
    const ry = 228 + idx * 58;
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(item.txt, 756, ry);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(756, ry + 10, 192, 12);
    ctx.fillStyle = item.col;
    ctx.fillRect(756, ry + 10, Math.round(192 * item.pct), 12);
  });

  // Borde inferior decorativo
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(48, 470, 928, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function crearTexturaLetrero(
  texto: string,
  bgHex: string,
  textHex: string,
  subrayadoHex?: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 128);
  if (subrayadoHex) {
    ctx.fillStyle = subrayadoHex;
    ctx.fillRect(0, 114, 512, 14);
  }
  ctx.fillStyle = textHex;
  ctx.font = "900 60px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(texto, 256, 60);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Construye una butaca de auditorio estilizada (tapizado burdeo + apoyabrazos + base metálica).
 */
function crearButacaAuditorio(
  matTapiz: THREE.Material,
  matMetal: THREE.Material,
  matMadera: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Base y patas
  const pataIzq = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.46), matMetal);
  pataIzq.position.set(-0.27, 0.22, 0);
  g.add(pataIzq);

  const pataDer = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.46), matMetal);
  pataDer.position.set(0.27, 0.22, 0);
  g.add(pataDer);

  // Asiento
  const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.46), matTapiz);
  asiento.position.set(0, 0.44, 0.02);
  asiento.castShadow = true;
  asiento.receiveShadow = true;
  g.add(asiento);

  // Respaldo ligeramente reclinado
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.1), matTapiz);
  respaldo.position.set(0, 0.74, -0.2);
  respaldo.rotation.x = -0.12;
  respaldo.castShadow = true;
  g.add(respaldo);

  // Apoyabrazos de madera
  const brazoIzq = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.44), matMadera);
  brazoIzq.position.set(-0.27, 0.62, 0.02);
  g.add(brazoIzq);

  const brazoDer = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.44), matMadera);
  brazoDer.position.set(0.27, 0.62, 0.02);
  g.add(brazoDer);

  return g;
}

/**
 * Construye una silla ejecutiva de la mesa de comisión.
 */
function crearSillaEjecutiva(matCuero: THREE.Material, matMetal: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.05, 12), matMetal);
  base.position.y = 0.03;
  g.add(base);

  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10), matMetal);
  piston.position.y = 0.24;
  g.add(piston);

  const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.5), matCuero);
  asiento.position.y = 0.47;
  g.add(asiento);

  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.09), matCuero);
  respaldo.position.set(0, 0.84, -0.22);
  respaldo.rotation.x = -0.08;
  g.add(respaldo);

  return g;
}

/**
 * Construye un macetero moderno con planta ornamental.
 */
function crearPlantaDecorativa(
  matMacetero: THREE.Material,
  matTierra: THREE.Material,
  matHoja: THREE.Material,
  matOro: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const macetero = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.52, 16), matMacetero);
  macetero.position.y = 0.26;
  macetero.castShadow = true;
  g.add(macetero);

  const aroOro = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 8, 24), matOro);
  aroOro.rotation.x = Math.PI / 2;
  aroOro.position.y = 0.49;
  g.add(aroOro);

  const tierra = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 14), matTierra);
  tierra.position.y = 0.51;
  g.add(tierra);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.72, 8), matTierra);
  tronco.position.y = 0.86;
  g.add(tronco);

  const copas: [number, number, number, number][] = [
    [0, 1.32, 0, 0.34],
    [-0.2, 1.15, 0.14, 0.24],
    [0.2, 1.18, -0.1, 0.25],
    [0.08, 1.48, 0.08, 0.22],
    [-0.14, 1.38, -0.14, 0.2]
  ];
  for (const [cx, cy, cz, cr] of copas) {
    const hoja = new THREE.Mesh(new THREE.DodecahedronGeometry(cr, 0), matHoja);
    hoja.position.set(cx, cy, cz);
    hoja.castShadow = true;
    g.add(hoja);
  }

  return g;
}

/**
 * Construye toda la escenografía 3D del Menú Principal (auditorio THE COMMITTEE):
 * - Pantalla gigante proyectada atrás + barra de focos
 * - Pared con listones de madera acústicos, columnas y letrero INACAP
 * - Mesa de la comisión evaluadora con 3 sillas ejecutivas, 3 laptops, carpetas y café
 * - Filas de butacas de auditorio a izquierda y derecha
 * - Atril del expositor con micrófono y tablet
 * - Alfombra de escenario y plantas ornamentales
 */
export function construirDecoracionMenu3D(): DecoracionMenu3DResultado {
  const grupo = new THREE.Group();
  grupo.name = "decoracion_menu_3d";

  // Materiales compartidos
  const matParedOscura = new THREE.MeshStandardMaterial({ color: 0x0e0c16, roughness: 0.88 });
  const matMadera = new THREE.MeshStandardMaterial({
    color: 0x4a2c18,
    roughness: 0.62,
    metalness: 0.08
  });
  const matMaderaOscura = new THREE.MeshStandardMaterial({
    color: 0x24160e,
    roughness: 0.55,
    metalness: 0.12
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: 0x1e2230,
    roughness: 0.38,
    metalness: 0.72
  });
  const matOro = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.28,
    roughness: 0.3,
    metalness: 0.85
  });
  const matTapizBurdeo = new THREE.MeshStandardMaterial({
    color: 0x6b182a,
    roughness: 0.82,
    metalness: 0.05
  });
  const matCueroNegro = new THREE.MeshStandardMaterial({
    color: 0x1a1c26,
    roughness: 0.52,
    metalness: 0.15
  });
  const matHoja = new THREE.MeshStandardMaterial({ color: 0x1f5c3a, roughness: 0.78 });
  const matTierra = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.95 });
  const matLaptopPantalla = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x2563eb,
    emissiveIntensity: 0.75,
    roughness: 0.2
  });

  // 1. PARED TRASERA + LISTONES DE MADERA + COLUMNAS + LETRERO INACAP
  const arquitectura = new THREE.Group();
  arquitectura.name = "arquitectura_trasera";

  const fondoPared = new THREE.Mesh(new THREE.PlaneGeometry(26, 10), matParedOscura);
  fondoPared.position.set(0, 5, -6.2);
  fondoPared.receiveShadow = true;
  arquitectura.add(fondoPared);

  // Listones verticales de madera a izquierda y derecha de la pantalla
  const geoListon = new THREE.BoxGeometry(0.14, 6.4, 0.16);
  for (let i = 0; i < 8; i += 1) {
    const xIzq = -6.8 + i * 0.34;
    const lIzq = new THREE.Mesh(geoListon, matMadera);
    lIzq.position.set(xIzq, 3.2, -6.08);
    arquitectura.add(lIzq);

    const xDer = 4.45 + i * 0.34;
    const lDer = new THREE.Mesh(geoListon, matMadera);
    lDer.position.set(xDer, 3.2, -6.08);
    arquitectura.add(lDer);
  }

  // Dos columnas arquitectónicas enmarcando la pantalla
  for (const colX of [-4.25, 4.25]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.8, 0.42), matMetal);
    col.position.set(colX, 3.4, -5.95);
    col.castShadow = true;
    arquitectura.add(col);

    const ribete = new THREE.Mesh(new THREE.BoxGeometry(0.05, 6.4, 0.44), matOro);
    ribete.position.set(colX, 3.2, -5.94);
    arquitectura.add(ribete);
  }

  // Letrero luminoso INACAP arriba a la derecha
  const texInacap = crearTexturaLetrero("INACAP", "#B91C1C", "#FFFFFF", "#F59E0B");
  const letreroInacap = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.5, 0.1),
    new THREE.MeshStandardMaterial({
      map: texInacap ?? undefined,
      color: texInacap ? 0xffffff : 0xb91c1c,
      emissive: 0x991b1b,
      emissiveIntensity: 0.45,
      roughness: 0.35
    })
  );
  letreroInacap.position.set(5.45, 4.55, -5.92);
  arquitectura.add(letreroInacap);

  grupo.add(arquitectura);

  // 2. PANTALLA GIGANTE PROYECTADA ATRÁS + BARRA DE FOCOS
  const pantallaGrupo = new THREE.Group();
  pantallaGrupo.name = "pantalla_gigante_trasera";

  const marcoPantalla = new THREE.Mesh(new THREE.BoxGeometry(7.9, 4.1, 0.16), matMetal);
  marcoPantalla.position.set(0, 3.25, -5.92);
  pantallaGrupo.add(marcoPantalla);

  const bordeOroSup = new THREE.Mesh(new THREE.BoxGeometry(7.94, 0.05, 0.18), matOro);
  bordeOroSup.position.set(0, 5.31, -5.9);
  pantallaGrupo.add(bordeOroSup);

  const bordeOroInf = new THREE.Mesh(new THREE.BoxGeometry(7.94, 0.05, 0.18), matOro);
  bordeOroInf.position.set(0, 1.19, -5.9);
  pantallaGrupo.add(bordeOroInf);

  const texPantalla = crearTexturaPantallaMenu();
  const pantallaMaterial = new THREE.MeshStandardMaterial({
    map: texPantalla ?? undefined,
    emissiveMap: texPantalla ?? undefined,
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.05
  });
  const pantallaSuperficie = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.8), pantallaMaterial);
  pantallaSuperficie.position.set(0, 3.25, -5.83);
  pantallaGrupo.add(pantallaSuperficie);

  // Truss / barra superior con 3 focos de techo
  const truss = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.12, 0.14), matMetal);
  truss.position.set(0, 5.75, -4.6);
  pantallaGrupo.add(truss);

  for (const fx of [-2.4, 0, 2.4]) {
    const carcasa = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.28, 12), matMetal);
    carcasa.position.set(fx, 5.58, -4.55);
    carcasa.rotation.x = 0.45;
    pantallaGrupo.add(carcasa);

    const lente = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    lente.position.set(fx, 5.45, -4.49);
    lente.rotation.x = Math.PI / 2 + 0.45;
    pantallaGrupo.add(lente);
  }

  grupo.add(pantallaGrupo);

  // 3. MESA DE LA COMISIÓN EVALUADORA + 3 SILLAS EJECUTIVAS + 3 LAPTOPS + CARPETAS
  const mesaGrupo = new THREE.Group();
  mesaGrupo.name = "mesa_comision";
  mesaGrupo.position.set(-0.35, 0, -3.55);

  const cuerpoMesa = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.84, 0.9), matMaderaOscura);
  cuerpoMesa.position.y = 0.42;
  cuerpoMesa.castShadow = true;
  cuerpoMesa.receiveShadow = true;
  mesaGrupo.add(cuerpoMesa);

  const cubiertaMesa = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.07, 1.0), matMadera);
  cubiertaMesa.position.y = 0.86;
  cubiertaMesa.castShadow = true;
  mesaGrupo.add(cubiertaMesa);

  const franjaDoradaMesa = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.045, 0.04), matOro);
  franjaDoradaMesa.position.set(0, 0.78, 0.45);
  mesaGrupo.add(franjaDoradaMesa);

  const texPlacaMesa = crearTexturaLetrero("THE COMMITTEE", "#0B0A12", "#FCD34D", "#F59E0B");
  const placaMesa = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.36),
    new THREE.MeshStandardMaterial({
      map: texPlacaMesa ?? undefined,
      color: 0xffffff,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.18,
      roughness: 0.35
    })
  );
  placaMesa.position.set(0, 0.46, 0.455);
  mesaGrupo.add(placaMesa);

  // 3 sillas ejecutivas y 3 laptops sobre la mesa
  for (const sx of [-1.2, 0, 1.2]) {
    const silla = crearSillaEjecutiva(matCueroNegro, matMetal);
    silla.position.set(sx, 0, -0.72);
    silla.rotation.y = sx === 0 ? 0 : sx < 0 ? 0.14 : -0.14;
    mesaGrupo.add(silla);

    // Laptop abierta
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.3), matMetal);
    laptopBase.position.set(sx, 0.91, -0.05);
    mesaGrupo.add(laptopBase);

    const laptopTapa = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.02), matMetal);
    laptopTapa.position.set(sx, 1.04, 0.1);
    laptopTapa.rotation.x = -0.22;
    mesaGrupo.add(laptopTapa);

    const laptopGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), matLaptopPantalla);
    laptopGlow.position.set(sx, 1.04, 0.088);
    laptopGlow.rotation.y = Math.PI;
    laptopGlow.rotation.x = 0.22;
    mesaGrupo.add(laptopGlow);
  }

  // Pila de carpetas de tesis + taza de café sobre la mesa
  const matPapel = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 });
  for (let p = 0; p < 3; p += 1) {
    const carpeta = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.24), matPapel);
    carpeta.position.set(0.55, 0.91 + p * 0.032, 0.22);
    carpeta.rotation.y = (p - 1) * 0.08;
    mesaGrupo.add(carpeta);
  }
  const taza = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), matCueroNegro);
  taza.position.set(-0.62, 0.95, 0.24);
  mesaGrupo.add(taza);

  grupo.add(mesaGrupo);

  // 4. FILAS DE BUTACAS / SILLAS DE AUDITORIO (IZQUIERDA Y DERECHA)
  const butacasGrupo = new THREE.Group();
  butacasGrupo.name = "butacas_auditorio";

  const posicionesButacas: [number, number, number][] = [
    // Bloque izquierdo (2 filas x 3 butacas)
    [-4.1, -2.3, 0.35],
    [-3.35, -2.55, 0.32],
    [-2.6, -2.8, 0.28],
    [-4.35, -3.55, 0.32],
    [-3.6, -3.8, 0.28],
    [-2.85, -4.05, 0.24],
    // Bloque derecho (2 filas x 3 butacas)
    [2.75, -2.65, -0.32],
    [3.5, -2.4, -0.35],
    [4.25, -2.15, -0.38],
    [2.95, -3.85, -0.28],
    [3.7, -3.6, -0.32],
    [4.45, -3.35, -0.35]
  ];

  for (const [bx, bz, rotY] of posicionesButacas) {
    const butaca = crearButacaAuditorio(matTapizBurdeo, matMetal, matMadera);
    butaca.position.set(bx, 0, bz);
    butaca.rotation.y = rotY;
    butacasGrupo.add(butaca);
  }
  grupo.add(butacasGrupo);

  // 5. ATRIL DEL EXPOSITOR CON MICRÓFONO Y TABLET (A LA DERECHA DEL PEDESTAL)
  const atrilGrupo = new THREE.Group();
  atrilGrupo.name = "atril_expositor";
  atrilGrupo.position.set(2.65, 0, -1.05);
  atrilGrupo.rotation.y = -0.38;

  const baseAtril = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.54), matMetal);
  baseAtril.position.y = 0.04;
  atrilGrupo.add(baseAtril);

  const columnaAtril = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.06, 0.34), matMaderaOscura);
  columnaAtril.position.y = 0.58;
  columnaAtril.castShadow = true;
  atrilGrupo.add(columnaAtril);

  const ribeteAtril = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.36), matOro);
  ribeteAtril.position.y = 0.96;
  atrilGrupo.add(ribeteAtril);

  const bandejaAtril = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.46), matMadera);
  bandejaAtril.position.set(0, 1.13, 0.02);
  bandejaAtril.rotation.x = 0.24;
  atrilGrupo.add(bandejaAtril);

  const tabletAtril = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.22), matLaptopPantalla);
  tabletAtril.position.set(0, 1.17, 0.03);
  tabletAtril.rotation.x = 0.24;
  atrilGrupo.add(tabletAtril);

  const micSoporte = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.24, 8), matMetal);
  micSoporte.position.set(0.22, 1.24, -0.08);
  micSoporte.rotation.z = 0.22;
  atrilGrupo.add(micSoporte);

  const micCabeza = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), matOro);
  micCabeza.position.set(0.19, 1.36, -0.08);
  atrilGrupo.add(micCabeza);

  grupo.add(atrilGrupo);

  // 6. ALFOMBRA DE ESCENARIO + PLANTAS ORNAMENTALES
  const alfombra = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 7.2),
    new THREE.MeshStandardMaterial({ color: 0x1a0b12, roughness: 0.92, metalness: 0.04 })
  );
  alfombra.rotation.x = -Math.PI / 2;
  alfombra.position.set(1.15, 0.008, -1.6);
  alfombra.receiveShadow = true;
  grupo.add(alfombra);

  for (const bordeX of [-0.52, 2.82]) {
    const bordeAlf = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 7.2), matOro);
    bordeAlf.rotation.x = -Math.PI / 2;
    bordeAlf.position.set(bordeX, 0.01, -1.6);
    grupo.add(bordeAlf);
  }

  const plantasGrupo = new THREE.Group();
  plantasGrupo.name = "plantas_decorativas";
  for (const [px, pz] of [
    [-4.95, -5.1],
    [4.95, -5.1]
  ]) {
    const planta = crearPlantaDecorativa(matCueroNegro, matTierra, matHoja, matOro);
    planta.position.set(px, 0, pz);
    plantasGrupo.add(planta);
  }
  grupo.add(plantasGrupo);

  return { grupo, pantallaMaterial };
}
