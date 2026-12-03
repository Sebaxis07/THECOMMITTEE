import * as THREE from "three";
import { sanearAvatar, type ConfigAvatar } from "../lib/avatarConfig";
import type { TipoEmoteSandbox } from "../lib/salasTipos";

/**
 * Dibuja los ojos, cejas, boca/expresión y detalles faciales en un Canvas nítido.
 */
export function crearTexturaRostroAvatar(avatar: ConfigAvatar): THREE.Texture {
  if (typeof document === "undefined") return new THREE.Texture();
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    // Cejas
    ctx.strokeStyle = avatar.colorPelo;
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    if (avatar.ojos === "serios") {
      ctx.beginPath();
      ctx.moveTo(64, 82);
      ctx.lineTo(108, 94);
      ctx.moveTo(192, 82);
      ctx.lineTo(148, 94);
      ctx.stroke();
    } else if (avatar.expresion === "nervioso" || avatar.expresion === "sorprendido") {
      ctx.beginPath();
      ctx.moveTo(64, 90);
      ctx.quadraticCurveTo(88, 70, 108, 86);
      ctx.moveTo(148, 86);
      ctx.quadraticCurveTo(168, 70, 192, 90);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(66, 86);
      ctx.quadraticCurveTo(88, 78, 108, 86);
      ctx.moveTo(148, 86);
      ctx.quadraticCurveTo(168, 78, 190, 86);
      ctx.stroke();
    }

    // Ojos
    const dibujarOjo = (cx: number, cy: number, esDer: boolean) => {
      if (avatar.ojos === "felices") {
        ctx.strokeStyle = "#18181B";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(cx, cy + 7, 16, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        return;
      }
      if (avatar.ojos === "guino" && esDer) {
        ctx.strokeStyle = "#18181B";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx - 15, cy);
        ctx.lineTo(cx + 15, cy);
        ctx.stroke();
        return;
      }

      const r = avatar.ojos === "grandes" ? 17 : 13;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = avatar.colorOjos;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.66, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#09090B";
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx - r * 0.24, cy - r * 0.26, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
    };

    dibujarOjo(88, 114, false);
    dibujarOjo(168, 114, true);

    // Detalle facial (rubor, pecas, curita o cicatriz)
    if (avatar.marcaCara === "rubor") {
      ctx.fillStyle = "rgba(239, 68, 68, 0.24)";
      ctx.beginPath();
      ctx.ellipse(62, 140, 16, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(194, 140, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (avatar.marcaCara === "pecas") {
      ctx.fillStyle = "rgba(120, 53, 15, 0.55)";
      [
        [62, 136],
        [72, 142],
        [66, 147],
        [184, 136],
        [194, 142],
        [188, 147]
      ].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (avatar.marcaCara === "curita") {
      ctx.save();
      ctx.translate(186, 142);
      ctx.rotate(-0.22);
      ctx.fillStyle = "#F5D0A9";
      ctx.strokeStyle = "#B45309";
      ctx.lineWidth = 2.5;
      ctx.fillRect(-18, -8, 36, 16);
      ctx.strokeRect(-18, -8, 36, 16);
      ctx.fillStyle = "#E5B68A";
      ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
    } else if (avatar.marcaCara === "cicatriz") {
      ctx.strokeStyle = "#991B1B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(154, 72);
      ctx.lineTo(176, 148);
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(154, 96);
      ctx.lineTo(168, 92);
      ctx.moveTo(160, 122);
      ctx.lineTo(174, 118);
      ctx.stroke();
    }

    // Boca / Expresión
    ctx.strokeStyle = "#291812";
    ctx.fillStyle = "#7F1D1D";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";

    if (avatar.expresion === "sonrisa") {
      ctx.beginPath();
      ctx.arc(128, 152, 26, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else if (avatar.expresion === "serio") {
      ctx.beginPath();
      ctx.moveTo(104, 168);
      ctx.lineTo(152, 168);
      ctx.stroke();
    } else if (avatar.expresion === "confiado") {
      ctx.beginPath();
      ctx.moveTo(100, 170);
      ctx.quadraticCurveTo(132, 176, 160, 154);
      ctx.stroke();
    } else if (avatar.expresion === "sorprendido") {
      ctx.beginPath();
      ctx.ellipse(128, 168, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (avatar.expresion === "nervioso") {
      ctx.beginPath();
      ctx.moveTo(96, 168);
      ctx.quadraticCurveTo(107, 159, 118, 168);
      ctx.quadraticCurveTo(128, 177, 138, 168);
      ctx.quadraticCurveTo(149, 159, 160, 168);
      ctx.stroke();
    } else if (avatar.expresion === "barba") {
      ctx.fillStyle = avatar.colorPelo;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.arc(128, 168, 46, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#F8FAFC";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(128, 156, 18, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    } else if (avatar.expresion === "bigote") {
      ctx.fillStyle = avatar.colorPelo;
      ctx.beginPath();
      ctx.ellipse(112, 156, 20, 8, -0.18, 0, Math.PI * 2);
      ctx.ellipse(144, 156, 20, 8, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(112, 174);
      ctx.lineTo(144, 174);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Construye un avatar 3D estilizado (con anatomía limpia, peinados sin clipping,
 * lentes, gorros temáticos y decoraciones de pecho/cuello) mirando hacia +Z.
 */
export function construirAvatar3D(entrada: ConfigAvatar | undefined): THREE.Group {
  const avatar = sanearAvatar(entrada);
  const root = new THREE.Group();

  const matPiel = new THREE.MeshStandardMaterial({ color: avatar.colorPiel, roughness: 0.58 });
  const matRopa = new THREE.MeshStandardMaterial({ color: avatar.colorRopa, roughness: 0.62 });
  const matPelo = new THREE.MeshStandardMaterial({ color: avatar.colorPelo, roughness: 0.78 });
  const matAcc = new THREE.MeshStandardMaterial({
    color: avatar.colorAccesorio,
    roughness: 0.45,
    metalness: 0.2
  });
  const matOro = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.25,
    metalness: 0.75,
    roughness: 0.25
  });

  // Cadera + Piernas articuladas desde la pelvis (y = 0.72) + zapatillas con suela
  const matPantalon = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.82 });
  const matZapato = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 });
  const matSuela = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
  const matCamisa = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.23), matPantalon);
  pelvis.position.set(0, 0.72, 0);
  root.add(pelvis);

  const crearPiernaArticulada = (px: number): THREE.Group => {
    const pGrupo = new THREE.Group();
    pGrupo.position.set(px, 0.7, 0);
    const pierna = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.068, 0.62, 12), matPantalon);
    pierna.position.y = -0.31;
    pierna.castShadow = true;
    const zapato = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.075, 0.21), matZapato);
    zapato.position.set(0, -0.645, 0.04);
    const suela = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.024, 0.22), matSuela);
    suela.position.set(0, -0.688, 0.04);
    pGrupo.add(pierna, zapato, suela);
    return pGrupo;
  };
  const piernaIzq = crearPiernaArticulada(-0.11);
  const piernaDer = crearPiernaArticulada(0.11);
  root.add(piernaIzq, piernaDer);

  // Torso superior articulado desde cintura (y = 0.76) para respiración y balanceo
  const torsoGrupo = new THREE.Group();
  torsoGrupo.position.set(0, 0.76, 0);
  root.add(torsoGrupo);

  // Chaqueta estructurada con solapas en V, camisa interior y botones
  const pecho = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.25), matRopa);
  pecho.position.set(0, 0.29, 0);
  pecho.castShadow = true;
  torsoGrupo.add(pecho);

  const camisa = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.035), matCamisa);
  camisa.position.set(0, 0.38, 0.122);
  torsoGrupo.add(camisa);

  [-0.088, 0.088].forEach((sx, i) => {
    const solapa = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.31, 0.036), matRopa);
    solapa.position.set(sx, 0.38, 0.126);
    solapa.rotation.z = i === 0 ? 0.17 : -0.17;
    torsoGrupo.add(solapa);
  });

  [0.14, 0.24].forEach((by) => {
    const boton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 0.014, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
    );
    boton.rotation.x = Math.PI / 2;
    boton.position.set(0, by, 0.132);
    torsoGrupo.add(boton);
  });

  // Decoración de cuello / pecho (relativa a torsoGrupo, yOffset = -0.76)
  if (avatar.decoracion === "corbata") {
    const nudo = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.05, 0.035), matAcc);
    nudo.position.set(0, 0.51, 0.138);
    const hoja = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.25, 0.025), matAcc);
    hoja.position.set(0, 0.36, 0.14);
    torsoGrupo.add(nudo, hoja);
  } else if (avatar.decoracion === "humita") {
    const izq = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.075, 4), matAcc);
    izq.rotation.z = -Math.PI / 2;
    izq.position.set(-0.042, 0.51, 0.142);
    const der = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.075, 4), matAcc);
    der.rotation.z = Math.PI / 2;
    der.position.set(0.042, 0.51, 0.142);
    const centro = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), matAcc);
    centro.position.set(0, 0.51, 0.146);
    torsoGrupo.add(izq, der, centro);
  } else if (avatar.decoracion === "cadena_oro") {
    const cadena = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.015, 8, 22, Math.PI), matOro);
    cadena.rotation.z = Math.PI;
    cadena.position.set(0, 0.53, 0.122);
    const medalla = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 16), matOro);
    medalla.rotation.x = Math.PI / 2;
    medalla.position.set(0, 0.38, 0.142);
    torsoGrupo.add(cadena, medalla);
  } else if (avatar.decoracion === "bufanda") {
    const cuelloBuf = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.052, 10, 24), matAcc);
    cuelloBuf.rotation.x = Math.PI / 2;
    cuelloBuf.position.set(0, 0.57, 0.01);
    const cola = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.25, 0.038), matAcc);
    cola.position.set(0.1, 0.42, 0.14);
    torsoGrupo.add(cuelloBuf, cola);
  } else if (avatar.decoracion === "credencial") {
    const cinta = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.012, 8, 20, Math.PI), matAcc);
    cinta.rotation.z = Math.PI;
    cinta.position.set(0, 0.54, 0.122);
    const tarjeta = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.135, 0.015), matCamisa);
    tarjeta.position.set(0, 0.34, 0.142);
    const franja = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.028, 0.018), matAcc);
    franja.position.set(0, 0.39, 0.144);
    torsoGrupo.add(cinta, tarjeta, franja);
  }

  // Brazos bi-articulados (hombro -> brazo -> codo -> antebrazo -> puño -> mano)
  const crearBrazoPivote = (lado: -1 | 1) => {
    const pivote = new THREE.Group();
    pivote.position.set(lado * 0.29, 0.5, 0);

    const hombroEsf = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), matRopa);
    const brazoSup = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.054, 0.27, 12), matRopa);
    brazoSup.position.set(0, -0.14, 0);
    brazoSup.castShadow = true;
    pivote.add(hombroEsf, brazoSup);

    const codo = new THREE.Group();
    codo.position.set(0, -0.27, 0);
    const codoEsf = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 10), matRopa);
    const antebrazo = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.24, 12), matRopa);
    antebrazo.position.y = -0.12;
    antebrazo.castShadow = true;
    const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.032, 10), matCamisa);
    puno.position.y = -0.235;
    const mano = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), matPiel);
    mano.scale.set(0.92, 1.12, 0.8);
    mano.position.set(0, -0.28, 0.01);
    codo.add(codoEsf, antebrazo, puno, mano);
    codo.rotation.x = -0.18; // ligera flexión natural de descanso hacia +Z

    pivote.add(codo);
    pivote.rotation.z = -lado * 0.1;
    return { pivote, codo };
  };
  const bIzq = crearBrazoPivote(-1);
  const bDer = crearBrazoPivote(1);
  const brazoIzq = bIzq.pivote;
  const brazoDer = bDer.pivote;
  torsoGrupo.add(brazoIzq, brazoDer);

  // Cuello
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.14, 12), matPiel);
  cuello.position.set(0, 0.61, 0);
  torsoGrupo.add(cuello);

  // Cabeza (relativa a torsoGrupo -> altura total ~1.59)
  const cabezaGrupo = new THREE.Group();
  cabezaGrupo.position.set(0, 0.83, 0);

  const craneo = new THREE.Mesh(new THREE.SphereGeometry(0.222, 24, 24), matPiel);
  craneo.scale.set(0.96, 1.05, 0.98);
  craneo.castShadow = true;
  cabezaGrupo.add(craneo);

  // Nariz 3D sutil
  const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 8), matPiel);
  nariz.rotation.x = Math.PI / 2.2;
  nariz.position.set(0, -0.015, 0.222);
  cabezaGrupo.add(nariz);

  // Orejas
  [-0.215, 0.215].forEach((ox) => {
    const oreja = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), matPiel);
    oreja.scale.set(0.55, 1.12, 0.8);
    oreja.position.set(ox, -0.01, 0);
    cabezaGrupo.add(oreja);
  });

  // Rostro 2D de alta nitidez (frente en +Z)
  const rostroTex = crearTexturaRostroAvatar(avatar);
  const rostroPlano = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.3),
    new THREE.MeshBasicMaterial({ map: rostroTex, transparent: true, depthWrite: false })
  );
  rostroPlano.position.set(0, 0.0, 0.228);
  cabezaGrupo.add(rostroPlano);

  // Peinados 3D (construidos detrás/encima del rostro para CERO clipping con la cara!)
  if (avatar.peinado === "corto") {
    const corona = new THREE.Mesh(
      new THREE.SphereGeometry(0.236, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      matPelo
    );
    corona.position.y = 0.035;
    const nuca = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.16), matPelo);
    nuca.position.set(0, -0.02, -0.14);
    cabezaGrupo.add(corona, nuca);
  } else if (avatar.peinado === "largo") {
    const corona = new THREE.Mesh(
      new THREE.SphereGeometry(0.238, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      matPelo
    );
    corona.position.y = 0.035;
    // Cortina trasera detrás de la cabeza (z = -0.16)
    const espalda = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.14), matPelo);
    espalda.position.set(0, -0.14, -0.16);
    // Dos mechones laterales finos que enmarcan sin tapar el rostro
    [-0.21, 0.21].forEach((mx) => {
      const mechon = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.36, 10), matPelo);
      mechon.position.set(mx, -0.11, -0.04);
      cabezaGrupo.add(mechon);
    });
    cabezaGrupo.add(corona, espalda);
  } else if (avatar.peinado === "rizado") {
    const offsets: [number, number, number][] = [
      [0, 0.22, 0],
      [-0.14, 0.18, 0.01],
      [0.14, 0.18, 0.01],
      [-0.19, 0.09, -0.06],
      [0.19, 0.09, -0.06],
      [0, 0.16, -0.16],
      [-0.11, 0.2, -0.11],
      [0.11, 0.2, -0.11],
      [0, 0.04, -0.2]
    ];
    offsets.forEach(([ox, oy, oz]) => {
      const rizo = new THREE.Mesh(new THREE.SphereGeometry(0.092, 10, 10), matPelo);
      rizo.position.set(ox, oy, oz);
      cabezaGrupo.add(rizo);
    });
  } else if (avatar.peinado === "copete") {
    const base = new THREE.Mesh(
      new THREE.SphereGeometry(0.234, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      matPelo
    );
    base.position.y = 0.035;
    const copete = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.22), matPelo);
    copete.position.set(0, 0.22, 0.06);
    copete.rotation.x = -0.26;
    cabezaGrupo.add(base, copete);
  } else if (avatar.peinado === "moicano") {
    const cresta = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.36), matPelo);
    cresta.position.set(0, 0.24, -0.01);
    const cola = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.2, 0.1), matPelo);
    cola.position.set(0, 0.08, -0.21);
    cabezaGrupo.add(cresta, cola);
  } else if (avatar.peinado === "mono") {
    const base = new THREE.Mesh(
      new THREE.SphereGeometry(0.236, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      matPelo
    );
    base.position.y = 0.03;
    const bolita = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), matPelo);
    bolita.position.set(0, 0.25, -0.12);
    const cole = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 18), matAcc);
    cole.rotation.x = Math.PI / 2;
    cole.position.set(0, 0.21, -0.1);
    cabezaGrupo.add(base, bolita, cole);
  }

  // Lentes 3D
  if (avatar.lentes !== "ninguno") {
    const lentesGrupo = new THREE.Group();
    lentesGrupo.position.set(0, 0.024, 0.235);

    const matMarco = new THREE.MeshStandardMaterial({
      color: avatar.lentes === "sol" ? 0x09090b : 0x18181b,
      metalness: 0.65,
      roughness: 0.22
    });
    const matCristal = new THREE.MeshStandardMaterial({
      color: avatar.lentes === "sol" ? 0x09090b : 0xbae6fd,
      transparent: true,
      opacity: avatar.lentes === "sol" ? 0.92 : 0.34,
      roughness: 0.12,
      metalness: 0.35
    });

    if (avatar.lentes === "redondos") {
      [-0.07, 0.07].forEach((lx) => {
        const aro = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 8, 20), matMarco);
        aro.position.set(lx, 0, 0);
        const vidrio = new THREE.Mesh(new THREE.CircleGeometry(0.043, 18), matCristal);
        vidrio.position.set(lx, 0, -0.002);
        lentesGrupo.add(aro, vidrio);
      });
    } else {
      const ancho = avatar.lentes === "cuadrados" ? 0.094 : 0.09;
      const alto = avatar.lentes === "sol" ? 0.064 : 0.056;
      [-0.07, 0.07].forEach((lx) => {
        const lente = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.012), matCristal);
        lente.position.set(lx, 0, 0);
        const bordeTop = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.012, 0.012, 0.016), matMarco);
        bordeTop.position.set(lx, alto / 2, 0.002);
        const bordeBot = new THREE.Mesh(new THREE.BoxGeometry(ancho + 0.012, 0.01, 0.016), matMarco);
        bordeBot.position.set(lx, -alto / 2, 0.002);
        lentesGrupo.add(lente, bordeTop, bordeBot);
      });
    }

    const puente = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.012), matMarco);
    puente.position.set(0, 0.006, 0.003);
    lentesGrupo.add(puente);

    [-0.12, 0.12].forEach((px) => {
      const patilla = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.21), matMarco);
      patilla.position.set(px, 0.006, -0.1);
      lentesGrupo.add(patilla);
    });

    cabezaGrupo.add(lentesGrupo);
  }

  // Gorros / Accesorios de cabeza 3D
  if (avatar.gorro === "jockey") {
    const copa = new THREE.Mesh(
      new THREE.SphereGeometry(0.242, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.46),
      matAcc
    );
    copa.position.y = 0.06;
    const visera = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.22), matAcc);
    visera.position.set(0, 0.1, 0.21);
    visera.rotation.x = 0.12;
    cabezaGrupo.add(copa, visera);
  } else if (avatar.gorro === "beanie") {
    const gorro = new THREE.Mesh(
      new THREE.SphereGeometry(0.246, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      matAcc
    );
    gorro.position.y = 0.055;
    const borde = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.032, 10, 24), matAcc);
    borde.rotation.x = Math.PI / 2;
    borde.position.y = 0.085;
    const pompon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), matAcc);
    pompon.position.set(0, 0.32, 0);
    cabezaGrupo.add(gorro, borde, pompon);
  } else if (avatar.gorro === "birrete") {
    const baseBirrete = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.11, 16), matAcc);
    baseBirrete.position.y = 0.19;
    const tablero = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.024, 0.44), matAcc);
    tablero.position.y = 0.255;
    tablero.rotation.y = Math.PI / 4;
    const boton = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), matOro);
    boton.position.y = 0.272;
    const borla = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.17, 8), matOro);
    borla.position.set(0.2, 0.17, 0.06);
    cabezaGrupo.add(baseBirrete, tablero, boton, borla);
  } else if (avatar.gorro === "sombrero") {
    const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.024, 24), matAcc);
    ala.position.y = 0.15;
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.18, 20), matAcc);
    copa.position.y = 0.24;
    const cinta = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.212, 0.04, 20), matOro);
    cinta.position.y = 0.175;
    cabezaGrupo.add(ala, copa, cinta);
  } else if (avatar.gorro === "corona") {
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.09, 16, 1, true), matOro);
    aro.position.y = 0.24;
    cabezaGrupo.add(aro);
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const punta = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.1, 4), matOro);
      punta.position.set(Math.cos(ang) * 0.15, 0.31, Math.sin(ang) * 0.15);
      cabezaGrupo.add(punta);
    }
  } else if (avatar.gorro === "audifonos") {
    const diadema = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.022, 10, 24, Math.PI), matAcc);
    diadema.position.y = 0.02;
    cabezaGrupo.add(diadema);
    [-0.25, 0.25].forEach((ax) => {
      const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16), matAcc);
      copa.rotation.z = Math.PI / 2;
      copa.position.set(ax, 0.01, 0);
      const led = new THREE.Mesh(
        new THREE.RingGeometry(0.035, 0.052, 16),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      led.rotation.y = Math.PI / 2;
      led.position.set(ax + (ax > 0 ? 0.032 : -0.032), 0.01, 0);
      cabezaGrupo.add(copa, led);
    });
  } else if (avatar.gorro === "casco_minero") {
    const matCasco = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.3,
      metalness: 0.15
    });
    const domo = new THREE.Mesh(
      new THREE.SphereGeometry(0.252, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      matCasco
    );
    domo.position.y = 0.06;
    const alaCasco = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.025, 22), matCasco);
    alaCasco.position.y = 0.085;
    const linterna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.045, 0.055, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfef08a,
        emissiveIntensity: 1.8
      })
    );
    linterna.rotation.x = Math.PI / 2;
    linterna.position.set(0, 0.17, 0.245);
    cabezaGrupo.add(domo, alaCasco, linterna);
  }

  torsoGrupo.add(cabezaGrupo);
  root.userData = {
    torsoGrupo,
    brazoIzq,
    brazoDer,
    codoIzq: bIzq.codo,
    codoDer: bDer.codo,
    piernaIzq,
    piernaDer,
    cabeza: cabezaGrupo
  };
  return root;
}

export interface ParamsAnimacionAvatar {
  t: number;
  dt: number;
  caminando?: boolean;
  enEmote?: boolean;
  faseOffset?: number;
}

/**
 * Actualiza la animación procedural del avatar 3D (respiración de torso,
 * postura relajada con flexión de codos, mirada sutil y ciclo de caminata
 * alternando piernas y brazos opuestos). Respeta emotes activos sin pisarlos.
 */
export function actualizarAnimacionAvatar(
  root: THREE.Group,
  params: ParamsAnimacionAvatar
): void {
  const { t, dt, caminando = false, enEmote = false, faseOffset = 0 } = params;
  const ud = root.userData ?? {};
  const torso = ud.torsoGrupo as THREE.Group | undefined;
  const brazoIzq = ud.brazoIzq as THREE.Group | undefined;
  const brazoDer = ud.brazoDer as THREE.Group | undefined;
  const codoIzq = ud.codoIzq as THREE.Group | undefined;
  const codoDer = ud.codoDer as THREE.Group | undefined;
  const piernaIzq = ud.piernaIzq as THREE.Group | undefined;
  const piernaDer = ud.piernaDer as THREE.Group | undefined;
  const cabeza = ud.cabeza as THREE.Group | undefined;

  const fase = t + faseOffset;
  const alpha = Math.min(1, Math.max(0.05, 1 - Math.exp(-10 * Math.max(dt, 0.001))));
  const lerp = (actual: number, objetivo: number) => actual + (objetivo - actual) * alpha;

  // 1. Respiración y balanceo sutil del torso
  if (torso) {
    const resp = Math.sin(fase * 2.1);
    const targetY = 0.76 + resp * 0.008 + (caminando ? Math.abs(Math.sin(fase * 9.5)) * 0.018 : 0);
    const targetRotX = caminando ? 0.07 : resp * 0.015;
    const targetRotZ = caminando ? Math.sin(fase * 9.5) * 0.035 : Math.sin(fase * 0.85) * 0.022;
    const targetRotY = caminando ? Math.sin(fase * 9.5) * 0.06 : Math.sin(fase * 0.6) * 0.025;
    torso.position.y = lerp(torso.position.y, targetY);
    torso.rotation.x = lerp(torso.rotation.x, targetRotX);
    torso.rotation.z = lerp(torso.rotation.z, targetRotZ);
    torso.rotation.y = lerp(torso.rotation.y, targetRotY);
  }

  // 2. Piernas: ciclo de caminata o postura de descanso
  const paso = Math.sin(fase * 9.5);
  if (piernaIzq && piernaDer) {
    const targetPiernaIzq = caminando ? paso * 0.52 : 0;
    const targetPiernaDer = caminando ? -paso * 0.52 : 0;
    piernaIzq.rotation.x = lerp(piernaIzq.rotation.x, targetPiernaIzq);
    piernaDer.rotation.x = lerp(piernaDer.rotation.x, targetPiernaDer);
  }

  // 3. Brazos, codos y cabeza (solo si no hay un emote tomando control)
  if (!enEmote) {
    if (brazoIzq && brazoDer) {
      const targetBrazoIzqX = caminando ? -paso * 0.44 : Math.sin(fase * 1.4) * 0.035;
      const targetBrazoDerX = caminando ? paso * 0.44 : -Math.sin(fase * 1.4) * 0.035;
      const targetBrazoIzqZ = caminando ? 0.14 : 0.1 + Math.sin(fase * 2.1) * 0.018;
      const targetBrazoDerZ = caminando ? -0.14 : -0.1 - Math.sin(fase * 2.1) * 0.018;

      brazoIzq.rotation.x = lerp(brazoIzq.rotation.x, targetBrazoIzqX);
      brazoDer.rotation.x = lerp(brazoDer.rotation.x, targetBrazoDerX);
      brazoIzq.rotation.z = lerp(brazoIzq.rotation.z, targetBrazoIzqZ);
      brazoDer.rotation.z = lerp(brazoDer.rotation.z, targetBrazoDerZ);
    }

    if (codoIzq && codoDer) {
      const targetCodoIzq = caminando ? -0.32 - Math.max(0, -paso) * 0.25 : -0.18 - Math.sin(fase * 1.6) * 0.04;
      const targetCodoDer = caminando ? -0.32 - Math.max(0, paso) * 0.25 : -0.18 + Math.sin(fase * 1.6) * 0.04;
      codoIzq.rotation.x = lerp(codoIzq.rotation.x, targetCodoIzq);
      codoDer.rotation.x = lerp(codoDer.rotation.x, targetCodoDer);
    }

    if (cabeza) {
      const targetCabY = caminando ? Math.sin(fase * 4.75) * 0.04 : Math.sin(fase * 0.72) * 0.11;
      const targetCabX = caminando ? 0.02 : Math.sin(fase * 1.25) * 0.035;
      const targetCabZ = caminando ? 0 : Math.sin(fase * 0.55) * 0.025;
      cabeza.rotation.y = lerp(cabeza.rotation.y, targetCabY);
      cabeza.rotation.x = lerp(cabeza.rotation.x, targetCabX);
      cabeza.rotation.z = lerp(cabeza.rotation.z, targetCabZ);
    }
  }
}

export interface RigManoEmote3D {
  grupo: THREE.Group;
  aplicarPose: (emote: TipoEmoteSandbox) => void;
}

/**
 * Construye una mano 3D articulada con palma y 5 dedos para mostrar emotes
 * en primera persona (pulgar arriba, dedo del medio, saludo, aplauso, etc.).
 */
export function crearManoEmote3D(colorPiel: string): RigManoEmote3D {
  const grupo = new THREE.Group();
  const matPiel = new THREE.MeshStandardMaterial({ color: colorPiel, roughness: 0.55 });
  const matManga = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

  const muneca = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.14, 10), matManga);
  muneca.position.set(0, -0.11, 0);
  grupo.add(muneca);

  const palma = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.032), matPiel);
  grupo.add(palma);

  const crearDedo = (x: number, alto: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(x, 0.045, 0);
    const falange = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, alto, 8), matPiel);
    falange.position.y = alto / 2;
    piv.add(falange);
    grupo.add(piv);
    return piv;
  };

  const indice = crearDedo(-0.034, 0.075);
  const medio = crearDedo(-0.011, 0.088);
  const anular = crearDedo(0.012, 0.076);
  const menique = crearDedo(0.035, 0.06);

  const pulgarPiv = new THREE.Group();
  pulgarPiv.position.set(-0.052, -0.005, 0.008);
  const pulgarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.062, 8), matPiel);
  pulgarMesh.position.y = 0.031;
  pulgarPiv.add(pulgarMesh);
  grupo.add(pulgarPiv);

  const aplicarPose = (emote: TipoEmoteSandbox) => {
    // Reset
    [indice, medio, anular, menique].forEach((d) => {
      d.rotation.set(0, 0, 0);
    });
    pulgarPiv.rotation.set(0, 0, 0.55);

    if (emote === "pulgar") {
      // Cerrar 4 dedos y levantar pulgar hacia arriba
      [indice, medio, anular, menique].forEach((d) => {
        d.rotation.x = 1.95;
      });
      pulgarPiv.rotation.set(0, 0, 0.12);
    } else if (emote === "dedo_medio") {
      // Doblar todos menos el dedo medio bien extendido
      indice.rotation.x = 1.95;
      anular.rotation.x = 1.95;
      menique.rotation.x = 1.95;
      medio.rotation.x = -0.05;
      pulgarPiv.rotation.set(0.6, 0, -0.45);
    } else if (emote === "saludar" || emote === "aplaudir" || emote === "bailar") {
      // Mano abierta
      pulgarPiv.rotation.set(0, 0, 0.7);
    } else if (emote === "saludo_militar") {
      // Dedos juntos rectos
      pulgarPiv.rotation.set(0, 0, 0.15);
    }
  };

  return { grupo, aplicarPose };
}
