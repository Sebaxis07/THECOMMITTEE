import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ConfigControles } from "../lib/controlesConfig";
import type { EstadoAnimoPublico, TipoEventoDinamicoPitch } from "../lib/pitchLogica";
import type { DensidadPublicoPitch } from "../lib/salasTipos";
import { formatearMMSS } from "../lib/tiemposDefensa";
import { construirAuditorioPitch3D } from "./auditorioPitchBuilder";

interface Props {
  laminaImagenUrl: string | null;
  densidadPublico: DensidadPublicoPitch;
  enBackstage: boolean;
  aplaudiendo: boolean;
  estadoAnimo: EstadoAnimoPublico;
  eventoDinamicoActivo: TipoEventoDinamicoPitch | null;
  segundosRestantes: number;
  excedido: boolean;
  controles: ConfigControles;
  onEntrarAlEscenario: () => void;
  onCambiarLamina: (delta: number) => void;
}

/**
 * Escenario 3D cinematográfico exclusivo para THE COMMITTEE — MODO PITCH:
 * - Camarines / Backstage -> entrada al escenario elevado con aplausos
 * - 80 a 144 espectadores instanciados con reacciones en tiempo real
 * - Iluminación dinámica y fallo visual del proyector en eventos dinámicos
 */
export function AuditorioPitch3D({
  laminaImagenUrl,
  densidadPublico,
  enBackstage,
  aplaudiendo,
  estadoAnimo,
  eventoDinamicoActivo,
  segundosRestantes,
  excedido,
  controles,
  onEntrarAlEscenario,
  onCambiarLamina
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pantallaMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const actualizarCronoRef = useRef<((txt: string, alerta?: boolean) => void) | null>(null);

  const estadoRef = useRef({
    enBackstage,
    aplaudiendo,
    estadoAnimo,
    eventoDinamicoActivo,
    controles
  });
  estadoRef.current = {
    enBackstage,
    aplaudiendo,
    estadoAnimo,
    eventoDinamicoActivo,
    controles
  };

  const callbacksRef = useRef({ onEntrarAlEscenario, onCambiarLamina });
  callbacksRef.current = { onEntrarAlEscenario, onCambiarLamina };

  // Actualizar textura de lámina en pantalla panorámica gigante
  useEffect(() => {
    const mat = pantallaMatRef.current;
    if (!mat) return;
    if (!laminaImagenUrl) {
      mat.map = null;
      mat.color.setHex(0x111827);
      mat.needsUpdate = true;
      return;
    }
    const loader = new THREE.TextureLoader();
    loader.load(laminaImagenUrl, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      mat.map = tex;
      mat.color.setHex(0xffffff);
      mat.needsUpdate = true;
    });
  }, [laminaImagenUrl]);

  // Actualizar monitor de cronómetro en el piso del escenario
  useEffect(() => {
    actualizarCronoRef.current?.(formatearMMSS(segundosRestantes), excedido);
  }, [segundosRestantes, excedido]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05040a);
    scene.fog = new THREE.FogExp2(0x05040a, 0.028);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 80);
    camera.rotation.order = "YXZ";

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const pitchScene = construirAuditorioPitch3D(densidadPublico);
    scene.add(pitchScene.grupo);
    pantallaMatRef.current = pitchScene.pantallaMaterial;
    actualizarCronoRef.current = pitchScene.actualizarCronometroPiso;

    // Iluminación dinámica de conferencia
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x161224, 0.95));

    const focoEscenario = new THREE.SpotLight(0xfff7ed, 16, 26, Math.PI / 3.4, 0.45, 0.9);
    focoEscenario.position.set(0, 8.2, -1.5);
    focoEscenario.castShadow = true;
    scene.add(focoEscenario);

    const focoPublico = new THREE.PointLight(0xf59e0b, 3.2, 24, 1.0);
    focoPublico.position.set(0, 6.2, 5.5);
    scene.add(focoPublico);

    // Posición inicial del expositor: camarines si enBackstage, si no directo en el escenario mirando al público (+Z)
    const fpsPos = new THREE.Vector3(enBackstage ? -8.4 : 0, 2.15, -4.1);
    let yaw = enBackstage ? -Math.PI / 2 : Math.PI;
    let pitch = -0.05;
    let entradaDisparada = !enBackstage;

    const teclas = new Set<string>();
    let pointerLocked = false;
    let arrastrando = false;

    const estaEscribiendo = () => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (estaEscribiendo()) return;
      teclas.add(e.code);
      const tCfg = estadoRef.current.controles.teclas;
      if (!e.repeat) {
        if (e.code === tCfg.laminaSiguiente) callbacksRef.current.onCambiarLamina(1);
        else if (e.code === tCfg.laminaAnterior) callbacksRef.current.onCambiarLamina(-1);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => teclas.delete(e.code);

    const onMouseMove = (e: MouseEvent) => {
      if (!pointerLocked && !arrastrando) return;
      const cfg = estadoRef.current.controles;
      const sens = 0.0022 * cfg.sensibilidadMouse;
      const dirY = cfg.invertirEjeY ? -1 : 1;
      yaw -= e.movementX * sens;
      pitch = Math.max(-0.7, Math.min(0.75, pitch - e.movementY * sens * dirY));
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0) {
        if (!pointerLocked) {
          try {
            renderer.domElement.requestPointerLock?.();
          } catch {
            // noop
          }
          arrastrando = true;
        }
      }
    };
    const onMouseUp = () => {
      arrastrando = false;
    };
    const onPointerLockChange = () => {
      pointerLocked = document.pointerLockElement === renderer.domElement;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mousemove", onMouseMove);
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("pointerlockchange", onPointerLockChange);

    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    const clock = new THREE.Clock();
    let rafId = 0;

    const animar = () => {
      rafId = requestAnimationFrame(animar);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const st = estadoRef.current;

      // Puerta de camarines abierta cuando termina el anuncio del presentador
      const angPuerta = st.enBackstage ? 0 : -1.75;
      pitchScene.puertaBackstagePivote.rotation.y +=
        (angPuerta - pitchScene.puertaBackstagePivote.rotation.y) * 0.08;

      // Movimiento libre en el escenario elevado (y salida desde camarines)
      const tCfg = st.controles.teclas;
      let mz = 0;
      let mx = 0;
      if (!estaEscribiendo()) {
        if (teclas.has(tCfg.avanzar)) mz += 1;
        if (teclas.has(tCfg.retroceder)) mz -= 1;
        if (teclas.has(tCfg.derecha)) mx += 1;
        if (teclas.has(tCfg.izquierda)) mx -= 1;
      }
      if (mz !== 0 || mx !== 0) {
        const vel = 3.5 * st.controles.velocidadCaminar * dt;
        forward.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
        right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();
        const nx = fpsPos.x + (forward.x * mz + right.x * mx) * vel;
        const nz = fpsPos.z + (forward.z * mz + right.z * mx) * vel;
        const minX = st.enBackstage ? -11.4 : -6.1;
        fpsPos.x = Math.max(minX, Math.min(6.1, nx));
        fpsPos.z = Math.max(-7.1, Math.min(-1.85, nz));
      }

      // Si el expositor cruza al escenario desde camarines, activar el cronómetro
      if (!entradaDisparada && fpsPos.x > -5.5) {
        entradaDisparada = true;
        callbacksRef.current.onEntrarAlEscenario();
      }

      const bob = mz !== 0 || mx !== 0 ? Math.sin(t * 9) * 0.03 : Math.sin(t * 1.4) * 0.005;
      camera.position.set(fpsPos.x, 2.15 + bob, fpsPos.z);
      camera.rotation.set(pitch, yaw, 0);

      // Iluminación dinámica según estado de ánimo del público
      const intensidadTarget =
        st.estadoAnimo === "entusiasmado" ? 20 : st.estadoAnimo === "distraido" ? 11 : 15;
      focoEscenario.intensity += (intensidadTarget - focoEscenario.intensity) * 0.05;

      // Efecto visual del evento dinámico: Fallo del Proyector
      if (st.eventoDinamicoActivo === "fallo_proyector") {
        const parpadeo = Math.sin(t * 28) > 0.75 ? 0.15 : 0.0;
        pitchScene.pantallaMaterial.color.setRGB(parpadeo, parpadeo, parpadeo);
      } else {
        pitchScene.pantallaMaterial.color.setHex(0xffffff);
      }

      // Animar 80-144 espectadores instanciados
      pitchScene.actualizarPublico(t, st.estadoAnimo, st.aplaudiendo);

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
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("pointerlockchange", onPointerLockChange);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [densidadPublico]);

  return <div ref={mountRef} className="fixed inset-0 z-0 h-full w-full" />;
}
