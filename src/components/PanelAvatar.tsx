import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCcw, Shuffle, Smile, Sparkles, Shirt } from "lucide-react";
import {
  AVATAR_DEFECTO,
  COLORES_ACCESORIO,
  COLORES_OJOS,
  COLORES_PELO,
  COLORES_ROPA,
  DECORACIONES,
  EXPRESIONES,
  generarAvatarAleatorio,
  MARCAS_CARA,
  PEINADOS,
  sanearAvatar,
  TIPOS_GORRO,
  TIPOS_LENTES,
  TIPOS_OJOS,
  TONOS_PIEL,
  type ConfigAvatar
} from "../lib/avatarConfig";
import { construirAvatar3D } from "../scene/avatar3dBuilder";

const NOMBRES_PEINADO: Record<ConfigAvatar["peinado"], string> = {
  ninguno: "Sin pelo",
  corto: "Corto",
  largo: "Largo",
  rizado: "Rizado",
  copete: "Copete",
  moicano: "Moicano",
  mono: "Moño"
};

const NOMBRES_OJOS: Record<ConfigAvatar["ojos"], string> = {
  normales: "Normales",
  felices: "Felices",
  serios: "Serios",
  guino: "Guiño",
  grandes: "Grandes"
};

const NOMBRES_EXPRESION: Record<ConfigAvatar["expresion"], string> = {
  sonrisa: "Sonrisa",
  serio: "Serio",
  confiado: "Confiado",
  sorprendido: "Sorprendido",
  nervioso: "Nervioso",
  barba: "Barba",
  bigote: "Bigote"
};

const NOMBRES_MARCA: Record<ConfigAvatar["marcaCara"], string> = {
  ninguna: "Ninguna",
  rubor: "Rubor",
  pecas: "Pecas",
  curita: "Curita",
  cicatriz: "Cicatriz"
};

const NOMBRES_LENTES: Record<ConfigAvatar["lentes"], string> = {
  ninguno: "Sin lentes",
  clasicos: "Clásicos",
  redondos: "Redondos",
  sol: "De sol",
  cuadrados: "Cuadrados"
};

const NOMBRES_GORRO: Record<ConfigAvatar["gorro"], string> = {
  ninguno: "Sin gorro",
  jockey: "Jockey",
  beanie: "Beanie",
  birrete: "Birrete 🎓",
  sombrero: "Sombrero",
  corona: "Corona 👑",
  audifonos: "Audífonos 🎧",
  casco_minero: "Casco Minero ⛑️"
};

const NOMBRES_DECORACION: Record<ConfigAvatar["decoracion"], string> = {
  ninguna: "Ninguna",
  corbata: "Corbata",
  humita: "Humita",
  cadena_oro: "Cadena Oro",
  bufanda: "Bufanda",
  credencial: "Credencial"
};

/**
 * Mini retrato SVG liviano para tarjetas del Lobby y Sidebar.
 */
export function MiniAvatar2D({
  avatar,
  size = 36
}: {
  avatar?: ConfigAvatar;
  size?: number;
}) {
  const av = sanearAvatar(avatar);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0 rounded-full border border-stone-700/80 bg-[#14121C]"
    >
      {/* Torso */}
      <path d="M12 64 C14 48, 50 48, 52 64 Z" fill={av.colorRopa} />
      {/* Cabeza */}
      <circle cx="32" cy="31" r="16" fill={av.colorPiel} />
      {/* Pelo simple */}
      {av.peinado !== "ninguno" && (
        <path
          d="M16 29 C16 14, 48 14, 48 29 C44 21, 20 21, 16 29 Z"
          fill={av.colorPelo}
        />
      )}
      {/* Ojos */}
      <circle cx="26" cy="31" r="2.3" fill={av.colorOjos} />
      {av.ojos === "guino" ? (
        <line x1="35" y1="31" x2="41" y2="31" stroke="#18181B" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <circle cx="38" cy="31" r="2.3" fill={av.colorOjos} />
      )}
      {/* Lentes */}
      {av.lentes !== "ninguno" && (
        <g stroke="#18181B" strokeWidth="1.8" fill={av.lentes === "sol" ? "#09090B" : "rgba(186,230,253,0.3)"}>
          <rect x="21" y="27.5" width="9" height="6.5" rx={av.lentes === "redondos" ? 4 : 1.5} />
          <rect x="34" y="27.5" width="9" height="6.5" rx={av.lentes === "redondos" ? 4 : 1.5} />
          <line x1="30" y1="30.5" x2="34" y2="30.5" />
        </g>
      )}
      {/* Boca */}
      {av.expresion === "serio" ? (
        <line x1="27" y1="39" x2="37" y2="39" stroke="#291812" strokeWidth="2" strokeLinecap="round" />
      ) : av.expresion === "sorprendido" ? (
        <circle cx="32" cy="39.5" r="2.5" fill="#7F1D1D" />
      ) : (
        <path d="M26 38 Q32 43 38 38" fill="none" stroke="#291812" strokeWidth="2" strokeLinecap="round" />
      )}
      {/* Gorro */}
      {av.gorro === "birrete" && (
        <g>
          <polygon points="32,7 52,14 32,20 12,14" fill={av.colorAccesorio} />
          <line x1="48" y1="15" x2="48" y2="25" stroke="#F59E0B" strokeWidth="2" />
        </g>
      )}
      {av.gorro === "jockey" && (
        <g fill={av.colorAccesorio}>
          <path d="M16 22 C18 11, 46 11, 48 22 Z" />
          <rect x="28" y="19" width="22" height="4" rx="2" />
        </g>
      )}
      {av.gorro === "beanie" && (
        <g fill={av.colorAccesorio}>
          <path d="M16 23 C17 11, 47 11, 48 23 Z" />
          <circle cx="32" cy="10" r="3.5" />
        </g>
      )}
      {av.gorro === "sombrero" && (
        <g fill={av.colorAccesorio}>
          <rect x="11" y="18" width="42" height="3.5" rx="1.5" />
          <rect x="20" y="9" width="24" height="10" rx="2" />
        </g>
      )}
    </svg>
  );
}

interface Props {
  avatar: ConfigAvatar;
  onCambiarAvatar: (nuevo: ConfigAvatar) => void;
  compacto?: boolean;
  ocultarPreview3D?: boolean;
}

type TabAvatar = "cara" | "pelo" | "accesorios";

export function PanelAvatar({
  avatar,
  onCambiarAvatar,
  compacto = false,
  ocultarPreview3D = false
}: Props) {
  const [tab, setTab] = useState<TabAvatar>("cara");
  const mountRef = useRef<HTMLDivElement | null>(null);
  const avatarGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  // Inicializar mini-escena 3D de vista previa giratoria
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 260;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0a10);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(0, 1.38, 2.55);
    camera.lookAt(0, 1.25, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Iluminación de estudio cálida + contra-luz roja sutil
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const luzFrente = new THREE.DirectionalLight(0xfffbeb, 1.25);
    luzFrente.position.set(2.2, 3.2, 3.0);
    scene.add(luzFrente);

    const luzContra = new THREE.PointLight(0xf59e0b, 1.4, 8);
    luzContra.position.set(-1.8, 2.2, -1.6);
    scene.add(luzContra);

    // Pedestal circular
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.7, 0.1, 32),
      new THREE.MeshStandardMaterial({ color: 0x181622, roughness: 0.5, metalness: 0.3 })
    );
    pedestal.position.y = -0.05;
    scene.add(pedestal);

    const aroPedestal = new THREE.Mesh(
      new THREE.RingGeometry(0.61, 0.65, 36),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide })
    );
    aroPedestal.rotation.x = -Math.PI / 2;
    aroPedestal.position.y = 0.005;
    scene.add(aroPedestal);

    // Arrastre con mouse para girar 360°
    let arrastrando = false;
    let lastX = 0;
    let rotY = 0.25;

    const onDown = (e: PointerEvent) => {
      arrastrando = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!arrastrando) return;
      rotY += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
    };
    const onUp = () => {
      arrastrando = false;
    };

    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    let rafId = 0;
    const animar = () => {
      rafId = requestAnimationFrame(animar);
      if (!arrastrando) rotY += 0.005;
      if (avatarGroupRef.current) {
        avatarGroupRef.current.rotation.y = rotY;
      }
      renderer.render(scene, camera);
    };
    animar();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 260;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
      avatarGroupRef.current = null;
    };
  }, []);

  // Reconstruir el mesh 3D cada vez que cambia el avatar
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (avatarGroupRef.current) {
      scene.remove(avatarGroupRef.current);
    }
    const nuevoGrupo = construirAvatar3D(avatar);
    scene.add(nuevoGrupo);
    avatarGroupRef.current = nuevoGrupo;
  }, [avatar]);

  const setCampo = <K extends keyof ConfigAvatar>(campo: K, valor: ConfigAvatar[K]) => {
    onCambiarAvatar({ ...avatar, [campo]: valor });
  };

  return (
    <div className={ocultarPreview3D ? "space-y-4" : "grid grid-cols-1 gap-5 lg:grid-cols-12"}>
      {/* Izquierda: Vista previa 3D interactiva (oculta si ya está el escenario 3D vivo detrás) */}
      {!ocultarPreview3D && (
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="relative overflow-hidden rounded-xl border border-stone-800 bg-[#0B0A10]">
            <div
              ref={mountRef}
              className={`w-full cursor-grab active:cursor-grabbing ${compacto ? "h-64" : "h-80"}`}
            />
            <div className="pointer-events-none absolute bottom-2.5 inset-x-0 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-stone-500">
              Arrastra para girar 360°
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onCambiarAvatar(generarAvatarAleatorio())}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20"
            >
              <Shuffle className="h-3.5 w-3.5" /> Aleatorio
            </button>
            <button
              type="button"
              onClick={() => onCambiarAvatar({ ...AVATAR_DEFECTO })}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-xs font-semibold text-stone-300 transition hover:border-stone-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Restablecer
            </button>
          </div>
        </div>
      )}

      {ocultarPreview3D && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onCambiarAvatar(generarAvatarAleatorio())}
            className="game-cut-sm inline-flex items-center justify-center gap-1.5 bg-amber-500/20 px-3 py-2 text-xs font-bold uppercase tracking-wider text-amber-200 transition hover:bg-amber-500/30"
          >
            <Shuffle className="h-3.5 w-3.5" /> Aleatorio
          </button>
          <button
            type="button"
            onClick={() => onCambiarAvatar({ ...AVATAR_DEFECTO })}
            className="game-cut-sm inline-flex items-center justify-center gap-1.5 bg-stone-900/90 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-stone-300 transition hover:bg-stone-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restablecer
          </button>
        </div>
      )}

      {/* Derecha: Controles de personalización */}
      <div className={ocultarPreview3D ? "space-y-3" : "space-y-4 lg:col-span-7"}>
        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-stone-800 bg-[#09080D] p-1">
          {(
            [
              { id: "cara", label: "Cara y Piel", icono: Smile },
              { id: "pelo", label: "Pelo y Ropa", icono: Shirt },
              { id: "accesorios", label: "Gorros y Lentes", icono: Sparkles }
            ] as const
          ).map((t) => {
            const Icono = t.icono;
            const activo = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition ${
                  activo
                    ? "bg-amber-500 text-stone-950"
                    : "text-stone-400 hover:bg-stone-900 hover:text-stone-200"
                }`}
              >
                <Icono className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Contenido del tab */}
        <div className="space-y-4 rounded-xl border border-stone-800/90 bg-[#0D0C12]/90 p-4">
          {tab === "cara" && (
            <>
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Color de piel
                </div>
                <div className="flex flex-wrap gap-2">
                  {TONOS_PIEL.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCampo("colorPiel", hex)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        avatar.colorPiel === hex
                          ? "scale-110 border-amber-400 ring-2 ring-amber-400/40"
                          : "border-stone-700 hover:scale-105"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Estilo de ojos
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TIPOS_OJOS.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setCampo("ojos", o)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.ojos === o
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_OJOS[o]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Color de ojos
                </div>
                <div className="flex flex-wrap gap-2">
                  {COLORES_OJOS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCampo("colorOjos", hex)}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        avatar.colorOjos === hex
                          ? "scale-110 border-amber-400"
                          : "border-stone-700 hover:scale-105"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Boca y expresión
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {EXPRESIONES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setCampo("expresion", ex)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.expresion === ex
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_EXPRESION[ex]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Detalle facial
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {MARCAS_CARA.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCampo("marcaCara", m)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.marcaCara === m
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_MARCA[m]}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "pelo" && (
            <>
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Peinado
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PEINADOS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setCampo("peinado", p)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.peinado === p
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_PEINADO[p]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Color de pelo y cejas
                </div>
                <div className="flex flex-wrap gap-2">
                  {COLORES_PELO.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCampo("colorPelo", hex)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        avatar.colorPelo === hex
                          ? "scale-110 border-amber-400"
                          : "border-stone-700 hover:scale-105"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Color de chaqueta / tenida
                </div>
                <div className="flex flex-wrap gap-2">
                  {COLORES_ROPA.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCampo("colorRopa", hex)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        avatar.colorRopa === hex
                          ? "scale-110 border-amber-400"
                          : "border-stone-700 hover:scale-105"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "accesorios" && (
            <>
              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Gorro / Sombrero
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TIPOS_GORRO.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setCampo("gorro", g)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.gorro === g
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_GORRO[g]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Color del gorro
                </div>
                <div className="flex flex-wrap gap-2">
                  {COLORES_ACCESORIO.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCampo("colorAccesorio", hex)}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        avatar.colorAccesorio === hex
                          ? "scale-110 border-amber-400"
                          : "border-stone-700 hover:scale-105"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Decoración de cuello / pecho
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {DECORACIONES.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCampo("decoracion", d)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.decoracion === d
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_DECORACION[d]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  Lentes
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TIPOS_LENTES.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setCampo("lentes", l)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        avatar.lentes === l
                          ? "border-amber-500 bg-amber-500/15 text-amber-200"
                          : "border-stone-800 bg-stone-950 text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      {NOMBRES_LENTES[l]}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
