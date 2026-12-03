import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ConfigAvatar } from "../lib/avatarConfig";
import type { JugadorSala } from "../lib/salasTipos";
import { actualizarAnimacionAvatar, construirAvatar3D } from "./avatar3dBuilder";
import { construirDecoracionMenu3D } from "./escenaMenuDecoracionBuilder";

export type ModoCamaraMenu3D = "portada" | "menu" | "avatar" | "lobby";
export type EnfoqueCamaraAvatar = "cuerpo" | "rostro" | "espalda";

interface Props {
  modo: ModoCamaraMenu3D;
  miAvatar: ConfigAvatar;
  jugadoresLobby: JugadorSala[];
  portadorLaserId: string | null;
  enfoqueAvatar?: EnfoqueCamaraAvatar;
  saludoTrigger?: number;
}

/**
 * Escena 3D viva a 60 FPS detrás de Bienvenida, Menú Principal y Lobby.
 * Permite paneo cinematográfico, zoom directo a tu avatar al editarlo
 * (Cuerpo / Rostro / Espalda + saludo interactivo) y formación de escuadrón 3D en Lobby.
 */
export function EscenaMenu3D({
  modo,
  miAvatar,
  jugadoresLobby,
  portadorLaserId,
  enfoqueAvatar = "cuerpo",
  saludoTrigger = 0
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const estadoRef = useRef({
    modo,
    miAvatar,
    jugadoresLobby,
    portadorLaserId,
    enfoqueAvatar,
    saludoTrigger
  });
  estadoRef.current = {
    modo,
    miAvatar,
    jugadoresLobby,
    portadorLaserId,
    enfoqueAvatar,
    saludoTrigger
  };

  const escenaRef = useRef<THREE.Scene | null>(null);
  const grupoAvataresRef = useRef<THREE.Group | null>(null);

  // 1. Inicializar escena 3D persistente (sin reiniciar al cambiar de pantalla)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060509);
    scene.fog = new THREE.FogExp2(0x060509, 0.042);
    escenaRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(1.2, 2.0, 5.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Piso arquitectónico oscuro con retícula sutil
    const piso = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0x0b0a10, roughness: 0.45, metalness: 0.25 })
    );
    piso.rotation.x = -Math.PI / 2;
    piso.receiveShadow = true;
    scene.add(piso);

    const grilla = new THREE.GridHelper(32, 32, 0x2b2438, 0x15121d);
    grilla.position.y = 0.005;
    scene.add(grilla);

    // Escenario trasero completo: pantalla gigante proyectada, butacas, mesa de comisión, atril, listones y plantas
    const { grupo: decoracionAuditorio, pantallaMaterial } = construirDecoracionMenu3D();
    scene.add(decoracionAuditorio);

    // Iluminación ambiental suave sobre el auditorio trasero (mesa, butacas y listones)
    const luzEscenarioTrasero = new THREE.PointLight(0xfbbf24, 3.2, 16, 1.1);
    luzEscenarioTrasero.position.set(0, 4.4, -3.2);
    scene.add(luzEscenarioTrasero);

    const luzPantallaAmbiental = new THREE.PointLight(0x60a5fa, 2.2, 14, 1.2);
    luzPantallaAmbiental.position.set(0, 3.3, -4.6);
    scene.add(luzPantallaAmbiental);

    // Iluminación de estudio de 3 puntos + Foco directo sobre el avatar
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x1c1726, 1.15);
    scene.add(hemi);

    // Luz clave frontal (ilumina nítidamente rostro, ojos, ropa y accesorios)
    const luzFrontal = new THREE.DirectionalLight(0xfffbeb, 2.2);
    luzFrontal.position.set(2.4, 3.2, 4.5);
    luzFrontal.castShadow = true;
    scene.add(luzFrontal);

    // Foco cenital real apuntando al pedestal del avatar (decay bajo para iluminación brillante)
    const focoTarget = new THREE.Object3D();
    focoTarget.position.set(1.15, 1.25, 0);
    scene.add(focoTarget);

    const focoPrincipal = new THREE.SpotLight(0xfff7ed, 14.0, 16, Math.PI / 4.2, 0.5, 0.8);
    focoPrincipal.position.set(1.15, 5.2, 1.4);
    focoPrincipal.target = focoTarget;
    focoPrincipal.castShadow = true;
    scene.add(focoPrincipal);

    // Cono volumétrico sutil del foco sobre el pedestal del avatar
    const conoLuz = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 5.2, 28, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef3c7,
        transparent: true,
        opacity: 0.065,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    conoLuz.position.set(1.15, 2.6, 0);
    scene.add(conoLuz);

    // Contraluz cálida + rim rojo sutil para separar la silueta del fondo
    const luzAmbar = new THREE.DirectionalLight(0xf59e0b, 1.1);
    luzAmbar.position.set(-3.0, 2.8, -3.0);
    scene.add(luzAmbar);

    const luzRojaContra = new THREE.PointLight(0xef4444, 2.4, 12, 1.0);
    luzRojaContra.position.set(3.6, 2.2, -2.0);
    scene.add(luzRojaContra);

    // Partículas de polvo flotando en la luz del escenario
    const cantParticulas = 110;
    const posPart = new Float32Array(cantParticulas * 3);
    for (let i = 0; i < cantParticulas; i += 1) {
      posPart[i * 3] = (Math.random() - 0.5) * 14;
      posPart[i * 3 + 1] = Math.random() * 5.2 + 0.3;
      posPart[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const geoPart = new THREE.BufferGeometry();
    geoPart.setAttribute("position", new THREE.BufferAttribute(posPart, 3));
    const matPart = new THREE.PointsMaterial({
      color: 0xfcd34d,
      size: 0.045,
      transparent: true,
      opacity: 0.55
    });
    const polvo = new THREE.Points(geoPart, matPart);
    scene.add(polvo);

    // Contenedor de avatares en escena
    const grupoAvatares = new THREE.Group();
    scene.add(grupoAvatares);
    grupoAvataresRef.current = grupoAvatares;

    // Arrastre horizontal para girar tu avatar cuando estás en modo "avatar" o "menu"
    let arrastrando = false;
    let lastX = 0;
    let rotUsuario = 0.25;

    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement) !== renderer.domElement) return;
      arrastrando = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!arrastrando) return;
      rotUsuario += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const onUp = () => {
      arrastrando = false;
    };

    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();
    const currentLook = new THREE.Vector3(0.4, 1.25, 0);
    const clock = new THREE.Clock();
    let prevT = 0;
    let prevEnfoque: EnfoqueCamaraAvatar = estadoRef.current.enfoqueAvatar;
    let prevSaludoTrigger = estadoRef.current.saludoTrigger;
    let saludoHastaT = 0;
    let rotObjetivoSnap: number | null = null;
    let rafId = 0;

    const animar = () => {
      rafId = requestAnimationFrame(animar);
      const t = clock.getElapsedTime();
      const dt = Math.min(0.05, Math.max(0.001, t - prevT));
      prevT = t;
      const { modo: m, enfoqueAvatar: enf, saludoTrigger: st } = estadoRef.current;

      if (st !== prevSaludoTrigger) {
        prevSaludoTrigger = st;
        saludoHastaT = t + 2.2;
      }
      if (enf !== prevEnfoque) {
        prevEnfoque = enf;
        if (enf === "espalda") rotObjetivoSnap = Math.PI + 0.18;
        else if (enf === "rostro") rotObjetivoSnap = 0.08;
        else rotObjetivoSnap = 0.22;
      }
      if (arrastrando) {
        rotObjetivoSnap = null;
      }

      polvo.rotation.y = t * 0.02;
      polvo.position.y = Math.sin(t * 0.4) * 0.12;
      pantallaMaterial.emissiveIntensity = 0.52 + Math.sin(t * 1.1) * 0.05;

      if (m === "portada") {
        targetPos.set(0.75 + Math.sin(t * 0.28) * 0.45, 1.75, 4.45);
        targetLook.set(0.35, 1.25, -0.3);
        focoTarget.position.set(1.15, 1.25, 0);
        focoPrincipal.position.set(1.15, 5.2, 1.4);
        conoLuz.position.set(1.15, 2.6, 0);
        conoLuz.visible = true;
      } else if (m === "menu") {
        targetPos.set(0.35 + Math.sin(t * 0.25) * 0.25, 1.68, 4.15);
        targetLook.set(0.45, 1.22, 0);
        focoTarget.position.set(1.15, 1.25, 0);
        focoPrincipal.position.set(1.15, 5.2, 1.4);
        conoLuz.position.set(1.15, 2.6, 0);
        conoLuz.visible = true;
      } else if (m === "avatar") {
        if (enf === "rostro") {
          targetPos.set(0.68, 1.63, 1.72);
          targetLook.set(0.92, 1.56, 0);
        } else if (enf === "espalda") {
          targetPos.set(0.34, 1.44, 2.95);
          targetLook.set(0.62, 1.15, 0);
        } else {
          targetPos.set(0.32, 1.45, 3.08);
          targetLook.set(0.6, 1.1, 0);
        }
        focoTarget.position.set(1.15, 1.35, 0);
        focoPrincipal.position.set(1.15, 4.8, 1.8);
        conoLuz.position.set(1.15, 2.6, 0);
        conoLuz.visible = true;
      } else {
        // Lobby: plano general de escuadrón 3D centrado con foco general
        targetPos.set(Math.sin(t * 0.22) * 0.35, 1.85, 4.75);
        targetLook.set(0, 1.25, 0);
        focoTarget.position.set(0, 1.25, 0);
        focoPrincipal.position.set(0, 5.6, 2.0);
        conoLuz.visible = false;
      }

      camera.position.lerp(targetPos, 0.075);
      currentLook.lerp(targetLook, 0.075);
      camera.lookAt(currentLook);

      // Rotación suave de tu avatar en modo portada/menu/avatar + animación viva
      if (m !== "lobby" && grupoAvatares.children[0]) {
        if (m === "avatar" && rotObjetivoSnap !== null) {
          rotUsuario += (rotObjetivoSnap - rotUsuario) * 0.1;
          if (Math.abs(rotObjetivoSnap - rotUsuario) < 0.01) {
            rotObjetivoSnap = null;
          }
        } else if (!arrastrando) {
          rotUsuario += m === "avatar" ? 0.0022 : 0.003;
        }
        grupoAvatares.children[0].rotation.y = rotUsuario;
      }
      const saludando = m === "avatar" && t < saludoHastaT;
      grupoAvatares.children.forEach((slot, idx) => {
        const av = slot.children[0];
        if (av instanceof THREE.Group) {
          const esMioSaludando = idx === 0 && saludando;
          actualizarAnimacionAvatar(av, {
            t,
            dt,
            caminando: false,
            enEmote: esMioSaludando,
            faseOffset: idx * 1.35
          });
          if (esMioSaludando) {
            const brazoDer = av.userData?.brazoDer as THREE.Group | undefined;
            const codoDer = av.userData?.codoDer as THREE.Group | undefined;
            const cabeza = av.userData?.cabeza as THREE.Group | undefined;
            if (brazoDer) {
              brazoDer.rotation.x = -2.45;
              brazoDer.rotation.z = -0.35 + Math.sin(t * 14) * 0.32;
            }
            if (codoDer) {
              codoDer.rotation.x = -0.55;
            }
            if (cabeza) {
              cabeza.rotation.z = Math.sin(t * 7) * 0.08;
            }
          }
        }
      });

      renderer.render(scene, camera);
    };
    animar();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 2. Reconstruir avatares 3D cuando cambian el modo, tu avatar o los jugadores del Lobby
  useEffect(() => {
    const cont = grupoAvataresRef.current;
    if (!cont) return;

    while (cont.children.length > 0) {
      cont.remove(cont.children[0]);
    }

    if (modo === "lobby" && jugadoresLobby.length > 0) {
      const total = jugadoresLobby.length;
      const sep = 1.45;
      jugadoresLobby.forEach((j, idx) => {
        const x = (idx - (total - 1) / 2) * sep;
        const slot = new THREE.Group();
        slot.position.set(x, 0, 0);

        const av = construirAvatar3D(j.avatar);
        slot.add(av);

        // Aro de estado en el piso (verde=Listo, rojo=Porta láser, ámbar=esperando)
        const llevaLaser = portadorLaserId === j.id;
        const colorAro = j.listo ? 0x10b981 : llevaLaser ? 0xef4444 : 0xf59e0b;
        const aro = new THREE.Mesh(
          new THREE.RingGeometry(0.46, 0.56, 32),
          new THREE.MeshBasicMaterial({ color: colorAro, side: THREE.DoubleSide })
        );
        aro.rotation.x = -Math.PI / 2;
        aro.position.y = 0.015;
        slot.add(aro);

        // Luz roja dramática si este jugador porta el láser
        if (llevaLaser) {
          const luzL = new THREE.PointLight(0xef4444, 1.8, 4.5);
          luzL.position.set(0, 2.3, 0.5);
          slot.add(luzL);
        }

        cont.add(slot);
      });
    } else {
      // Tu personaje parado a la derecha del escenario (x = 1.15)
      const slot = new THREE.Group();
      slot.position.set(1.15, 0, 0);
      const av = construirAvatar3D(miAvatar);
      slot.add(av);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.72, 0.08, 32),
        new THREE.MeshStandardMaterial({ color: 0x14121d, roughness: 0.4, metalness: 0.4 })
      );
      pedestal.position.y = 0.04;
      slot.add(pedestal);

      const aro = new THREE.Mesh(
        new THREE.RingGeometry(0.63, 0.68, 36),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
      );
      aro.rotation.x = -Math.PI / 2;
      aro.position.y = 0.082;
      slot.add(aro);

      cont.add(slot);
    }
  }, [modo, miAvatar, jugadoresLobby, portadorLaserId]);

  return <div ref={mountRef} className="fixed inset-0 z-0 h-full w-full" />;
}
