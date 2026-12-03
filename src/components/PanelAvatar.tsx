import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Backpack,
  Bookmark,
  Check,
  Crown,
  Palette,
  RotateCcw,
  Scissors,
  Shirt,
  Shuffle,
  Smile,
  Sparkles,
  Trash2,
  Wand2
} from "lucide-react";
import {
  AVATAR_DEFECTO,
  cargarLooksGuardados,
  COLORES_ACCESORIO,
  COLORES_CAMISA,
  COLORES_OJOS,
  COLORES_PANTALON,
  COLORES_PELO,
  COLORES_ROPA,
  COLORES_ZAPATOS,
  COMPLEXIONES,
  DECORACIONES,
  eliminarLookEnSlot,
  ESTILOS_ROPA,
  EXPRESIONES,
  generarAvatarAleatorio,
  guardarLookEnSlot,
  MARCAS_CARA,
  PEINADOS,
  PRESETS_AVATAR,
  sanearAvatar,
  TIPOS_ESPALDA,
  TIPOS_GORRO,
  TIPOS_LENTES,
  TIPOS_OJOS,
  TONOS_PIEL,
  VELLOS_FACIALES,
  type ComplexionAvatar,
  type ConfigAvatar,
  type EstiloRopa,
  type LookGuardadoSlot,
  type TipoEspalda,
  type TipoVelloFacial
} from "../lib/avatarConfig";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { construirAvatar3D } from "../scene/avatar3dBuilder";
import type { EnfoqueCamaraAvatar } from "../scene/EscenaMenu3D";

const NOMBRES_PEINADO: Record<ConfigAvatar["peinado"], string> = {
  ninguno: "Sin pelo",
  corto: "Corto",
  spiky: "Spiky ✨",
  degradado: "Degradado",
  copete: "Copete",
  largo: "Largo",
  ondulado: "Ondulado",
  bob: "Bob",
  rizado: "Rizado",
  coleta: "Coleta",
  mono: "Moño",
  moicano: "Moicano"
};

const NOMBRES_OJOS: Record<ConfigAvatar["ojos"], string> = {
  normales: "Normales",
  felices: "Felices",
  serios: "Serios",
  determinados: "Determinados",
  guino: "Guiño",
  grandes: "Grandes",
  cansados: "Cansados",
  estrella: "Estrella ★"
};

const NOMBRES_EXPRESION: Record<string, string> = {
  sonrisa: "Sonrisa",
  feliz_abierta: "Alegre",
  confiado: "Confiado",
  sonrisa_lado: "Pícara",
  serio: "Serio",
  sorprendido: "Sorprendido",
  nervioso: "Nervioso"
};

const NOMBRES_VELLO: Record<TipoVelloFacial, string> = {
  ninguno: "Sin vello",
  barba_corta: "Barba 3 días",
  barba_completa: "Barba llena",
  candado: "Candado",
  bigote: "Bigote",
  bigote_imperial: "Imperial"
};

const NOMBRES_MARCA: Record<ConfigAvatar["marcaCara"], string> = {
  ninguna: "Ninguna",
  rubor: "Rubor",
  pecas: "Pecas",
  lunar: "Lunar",
  curita: "Curita",
  vendaje_nariz: "Vendaje",
  ojeras: "Ojeras",
  cicatriz: "Cicatriz",
  tatuaje_dorado: "Tatuaje Oro"
};

const NOMBRES_LENTES: Record<ConfigAvatar["lentes"], string> = {
  ninguno: "Sin lentes",
  clasicos: "Clásicos",
  redondos: "Redondos",
  cuadrados: "Cuadrados",
  sol: "De sol",
  aviador: "Aviador",
  visor_cyber: "Visor Cyber",
  monoculo: "Monóculo"
};

const NOMBRES_GORRO: Record<ConfigAvatar["gorro"], string> = {
  ninguno: "Sin gorro",
  jockey: "Jockey",
  beanie: "Beanie",
  birrete: "Birrete 🎓",
  sombrero: "Sombrero",
  boina: "Boina",
  bandana: "Bandana",
  corona: "Corona 👑",
  corona_laurel: "Laurel Oro",
  audifonos: "Audífonos 🎧",
  lentes_vr: "Visor VR",
  diadema_gato: "Orejas Gato",
  casco_minero: "Casco Minero"
};

const NOMBRES_DECORACION: Record<ConfigAvatar["decoracion"], string> = {
  ninguna: "Ninguna",
  corbata: "Corbata",
  humita: "Humita",
  credencial: "Credencial",
  microfono_vincha: "Mic. Pitch",
  pin_dorado: "Pin Dorado",
  panuelo_bolsillo: "Pañuelo",
  cadena_oro: "Cadena Oro",
  medalla: "Medalla",
  bufanda: "Bufanda"
};

const NOMBRES_ESTILO_ROPA: Record<EstiloRopa, { nombre: string; desc: string }> = {
  traje_formal: { nombre: "Traje Formal", desc: "Chaqueta con solapas" },
  poleron: { nombre: "Polerón Hoodie", desc: "Capucha y bolsillo" },
  chaleco_tech: { nombre: "Chaleco Tech", desc: "Estilo founder" },
  bata_lab: { nombre: "Bata de Lab", desc: "Ingeniería y ciencia" },
  chaqueta_cuero: { nombre: "Chaqueta Biker", desc: "Cierres metálicos" },
  camisa_casual: { nombre: "Camisa Casual", desc: "Arremangada y cinturón" }
};

const NOMBRES_ESPALDA: Record<TipoEspalda, string> = {
  ninguna: "Ninguno",
  mochila: "Mochila Tech",
  capa: "Capa de Gala",
  alas_doradas: "Alas Doradas",
  jetpack: "Jetpack Sci-Fi",
  portafolio: "Tubo Planos"
};

const NOMBRES_COMPLEXION: Record<ComplexionAvatar, string> = {
  delgado: "Esbelto",
  estandar: "Estándar",
  atletico: "Atlético"
};

/**
 * Mini retrato SVG liviano para tarjetas del Lobby, Presets y Sidebar.
 */
export function MiniAvatar2D({
  avatar,
  size = 36
}: {
  avatar?: ConfigAvatar;
  size?: number;
}) {
  const av = sanearAvatar(avatar);
  const vello = av.velloFacial ?? "ninguno";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0 rounded-full border border-stone-700/80 bg-[#14121C]"
    >
      {/* Torso */}
      <path d="M12 64 C14 48, 50 48, 52 64 Z" fill={av.colorRopa} />
      <path d="M26 50 L32 62 L38 50 Z" fill={av.colorCamisa ?? "#F8FAFC"} />
      {/* Cabeza */}
      <circle cx="32" cy="31" r="16" fill={av.colorPiel} />
      {/* Pelo simple */}
      {av.peinado !== "ninguno" && (
        <path
          d="M16 29 C16 14, 48 14, 48 29 C44 21, 20 21, 16 29 Z"
          fill={av.colorPelo}
        />
      )}
      {/* Barba */}
      {(vello === "barba_completa" || vello === "barba_corta") && (
        <path
          d="M18 35 C20 48, 44 48, 46 35 C42 41, 22 41, 18 35 Z"
          fill={av.colorPelo}
          opacity={vello === "barba_corta" ? 0.45 : 0.9}
        />
      )}
      {/* Ojos */}
      <circle cx="26" cy="31" r="2.3" fill={av.colorOjos} />
      {av.ojos === "guino" ? (
        <line
          x1="35"
          y1="31"
          x2="41"
          y2="31"
          stroke="#18181B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <circle cx="38" cy="31" r="2.3" fill={av.colorOjos} />
      )}
      {/* Lentes */}
      {av.lentes === "visor_cyber" ? (
        <rect x="19" y="27.5" width="26" height="6" rx="1.5" fill="#38BDF8" opacity="0.85" />
      ) : av.lentes !== "ninguno" ? (
        <g
          stroke="#18181B"
          strokeWidth="1.8"
          fill={av.lentes === "sol" || av.lentes === "aviador" ? "#09090B" : "rgba(186,230,253,0.3)"}
        >
          <rect
            x="21"
            y="27.5"
            width="9"
            height="6.5"
            rx={av.lentes === "redondos" ? 4 : 1.5}
          />
          <rect
            x="34"
            y="27.5"
            width="9"
            height="6.5"
            rx={av.lentes === "redondos" ? 4 : 1.5}
          />
          <line x1="30" y1="30.5" x2="34" y2="30.5" />
        </g>
      ) : null}
      {/* Boca */}
      {av.expresion === "serio" ? (
        <line
          x1="27"
          y1="39"
          x2="37"
          y2="39"
          stroke="#291812"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : av.expresion === "sorprendido" ? (
        <circle cx="32" cy="39.5" r="2.5" fill="#7F1D1D" />
      ) : (
        <path
          d="M26 38 Q32 43 38 38"
          fill="none"
          stroke="#291812"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
      {/* Gorro */}
      {av.gorro === "birrete" && (
        <g>
          <polygon points="32,7 52,14 32,20 12,14" fill={av.colorAccesorio} />
          <line x1="48" y1="15" x2="48" y2="25" stroke="#F59E0B" strokeWidth="2" />
        </g>
      )}
      {av.gorro === "corona" && (
        <polygon points="20,18 23,9 28,15 32,8 36,15 41,9 44,18" fill="#FBBF24" />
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

/**
 * Selector de color curado (12 tonos) + selector libre HEX (<input type="color">).
 */
function SelectorColor({
  titulo,
  colores,
  valor,
  onChange
}: {
  titulo: string;
  colores: readonly string[];
  valor: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
          {titulo}
        </span>
        <span className="font-mono text-[10px] font-bold uppercase text-amber-400/90">{valor}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {colores.map((hex) => {
          const activo = valor.toLowerCase() === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onChange(hex);
              }}
              title={hex}
              className={`relative h-7 w-7 rounded-sm border-2 transition ${
                activo
                  ? "scale-110 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.55)]"
                  : "border-white/15 hover:scale-105 hover:border-white/40"
              }`}
              style={{ backgroundColor: hex }}
            >
              {activo && (
                <Check className="mx-auto h-3.5 w-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]" />
              )}
            </button>
          );
        })}

        {/* Selector libre de cualquier color */}
        <label
          title="Elegir color personalizado"
          className="relative flex h-7 cursor-pointer items-center gap-1 border border-dashed border-amber-400/50 bg-black/60 px-2 font-mono text-[9px] font-bold uppercase text-amber-300 transition hover:border-amber-300 hover:bg-amber-500/15"
        >
          <Palette className="h-3 w-3" />
          <span>LIBRE</span>
          <input
            type="color"
            value={valor}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

interface Props {
  avatar: ConfigAvatar;
  onCambiarAvatar: (nuevo: ConfigAvatar) => void;
  compacto?: boolean;
  ocultarPreview3D?: boolean;
  onSugerirEnfoque?: (enfoque: EnfoqueCamaraAvatar) => void;
}

type TabAvatar = "presets" | "rostro" | "cabello" | "vestimenta" | "cabeza" | "espalda";

const TABS_ESTUDIO: {
  id: TabAvatar;
  label: string;
  icono: typeof Smile;
  enfoque: EnfoqueCamaraAvatar;
}[] = [
  { id: "presets", label: "Presets", icono: Wand2, enfoque: "cuerpo" },
  { id: "rostro", label: "Rostro", icono: Smile, enfoque: "rostro" },
  { id: "cabello", label: "Cabello", icono: Scissors, enfoque: "rostro" },
  { id: "vestimenta", label: "Ropa", icono: Shirt, enfoque: "cuerpo" },
  { id: "cabeza", label: "Cabeza", icono: Crown, enfoque: "rostro" },
  { id: "espalda", label: "Extras", icono: Backpack, enfoque: "espalda" }
];

export function PanelAvatar({
  avatar,
  onCambiarAvatar,
  compacto = false,
  ocultarPreview3D = false,
  onSugerirEnfoque
}: Props) {
  const av = sanearAvatar(avatar);
  const [tab, setTab] = useState<TabAvatar>("presets");
  const [looks, setLooks] = useState<(LookGuardadoSlot | null)[]>(() => cargarLooksGuardados());
  const mountRef = useRef<HTMLDivElement | null>(null);
  const avatarGroupRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  // Inicializar mini-escena 3D de vista previa giratoria (cuando se usa dentro del modal de Lobby)
  useEffect(() => {
    if (ocultarPreview3D) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 260;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0a10);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(0, 1.38, 2.55);
    camera.lookAt(0, 1.22, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const luzFrente = new THREE.DirectionalLight(0xfffbeb, 1.3);
    luzFrente.position.set(2.2, 3.2, 3.0);
    scene.add(luzFrente);

    const luzContra = new THREE.PointLight(0xf59e0b, 1.4, 8);
    luzContra.position.set(-1.8, 2.2, -1.6);
    scene.add(luzContra);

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
      if (!arrastrando) rotY += 0.004;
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
  }, [ocultarPreview3D]);

  useEffect(() => {
    if (ocultarPreview3D) return;
    const scene = sceneRef.current;
    if (!scene) return;
    if (avatarGroupRef.current) {
      scene.remove(avatarGroupRef.current);
    }
    const nuevoGrupo = construirAvatar3D(av);
    scene.add(nuevoGrupo);
    avatarGroupRef.current = nuevoGrupo;
  }, [av, ocultarPreview3D]);

  const setCampo = <K extends keyof ConfigAvatar>(campo: K, valor: ConfigAvatar[K]) => {
    onCambiarAvatar({ ...av, [campo]: valor });
  };

  const cambiarTab = (nuevoTab: TabAvatar) => {
    reproducirClickMenu();
    setTab(nuevoTab);
    const meta = TABS_ESTUDIO.find((t) => t.id === nuevoTab);
    if (meta && onSugerirEnfoque) {
      onSugerirEnfoque(meta.enfoque);
    }
  };

  const botonOpcion = (activo: boolean) =>
    `game-cut-sm border px-2.5 py-1.5 text-left font-mono text-[10px] font-bold uppercase tracking-wide transition ${
      activo
        ? "border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.2)]"
        : "border-white/10 bg-black/55 text-stone-300 hover:border-white/30 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <div className={ocultarPreview3D ? "space-y-3" : "grid grid-cols-1 gap-5 lg:grid-cols-12"}>
      {/* Vista previa 3D embebida (solo para el modal del Lobby) */}
      {!ocultarPreview3D && (
        <div className="flex flex-col gap-3 lg:col-span-5">
          <div className="game-cut relative overflow-hidden border border-amber-400/25 bg-[#0B0A10]">
            <div
              ref={mountRef}
              className={`w-full cursor-grab active:cursor-grabbing ${compacto ? "h-64" : "h-80"}`}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
              Arrastra para girar 360°
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onCambiarAvatar(generarAvatarAleatorio());
              }}
              className="game-cut-sm inline-flex items-center justify-center gap-1.5 border border-amber-500/45 bg-amber-500/15 px-3 py-2 font-mono text-[11px] font-extrabold uppercase text-amber-200 transition hover:bg-amber-500/25"
            >
              <Shuffle className="h-3.5 w-3.5" /> Aleatorio
            </button>
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onCambiarAvatar({ ...AVATAR_DEFECTO });
              }}
              className="game-cut-sm inline-flex items-center justify-center gap-1.5 border border-white/15 bg-black/65 px-3 py-2 font-mono text-[11px] font-bold uppercase text-stone-300 transition hover:border-white/35"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Restablecer
            </button>
          </div>
        </div>
      )}

      {/* Panel principal de categorías y controles */}
      <div className={ocultarPreview3D ? "space-y-3" : "space-y-3 lg:col-span-7"}>
        {/* Rail de 6 categorías con iconos */}
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {TABS_ESTUDIO.map((t) => {
            const Icono = t.icono;
            const activo = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => cambiarTab(t.id)}
                className={`game-cut-sm flex flex-col items-center justify-center gap-1 border px-2 py-2 transition ${
                  activo
                    ? "border-amber-400 bg-amber-500 text-stone-950 shadow-[0_0_20px_rgba(245,158,11,0.35)]"
                    : "border-white/10 bg-black/60 text-stone-300 hover:border-amber-400/45 hover:text-amber-200"
                }`}
              >
                <Icono className="h-4 w-4" />
                <span className="font-mono text-[9px] font-extrabold uppercase tracking-wider">
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Cuerpo del editor */}
        <div className="space-y-4 border border-white/10 bg-[#08070E]/92 p-4 backdrop-blur-md">
          {/* ==================== TAB 1: PRESETS Y MIS LOOKS ==================== */}
          {tab === "presets" && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-400">
                    ARQUETIPOS RÁPIDOS · 1 CLIC
                  </span>
                  <span className="font-mono text-[9px] uppercase text-stone-500">
                    {PRESETS_AVATAR.length} ESTILOS
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {PRESETS_AVATAR.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onMouseEnter={reproducirHoverMenu}
                      onClick={() => {
                        reproducirClickMenu();
                        onCambiarAvatar({ ...p.config });
                      }}
                      className="game-cut-sm group flex items-center gap-3 border border-white/10 bg-black/60 p-2.5 text-left transition hover:border-amber-400/70 hover:bg-amber-500/10"
                    >
                      <MiniAvatar2D avatar={p.config} size={42} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-game text-lg font-extrabold uppercase leading-none text-white group-hover:text-amber-300">
                          {p.nombre}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[9px] text-stone-400">
                          {p.subtitulo}
                        </div>
                      </div>
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: p.acento }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Slots de Looks Guardados */}
              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-400">
                    <Bookmark className="h-3 w-3" /> MIS LOOKS GUARDADOS (3 SLOTS)
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {looks.map((slot, idx) => (
                    <div
                      key={idx}
                      className="game-cut-sm flex flex-col justify-between gap-2 border border-white/10 bg-black/55 p-2.5"
                    >
                      <div className="flex items-center gap-2">
                        {slot ? (
                          <MiniAvatar2D avatar={slot.avatar} size={32} />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-white/20 font-mono text-[10px] text-stone-500">
                            0{idx + 1}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-mono text-[10px] font-extrabold uppercase text-white">
                            {slot ? slot.nombre : `SLOT 0${idx + 1}`}
                          </div>
                          <div className="font-mono text-[8px] uppercase text-stone-500">
                            {slot ? "Guardado" : "Vacío"}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {slot && (
                          <button
                            type="button"
                            onClick={() => {
                              reproducirClickMenu();
                              onCambiarAvatar({ ...slot.avatar });
                            }}
                            className="flex-1 bg-amber-500 px-2 py-1 font-mono text-[9px] font-extrabold uppercase text-stone-950 transition hover:bg-amber-400"
                          >
                            USAR
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            reproducirClickMenu();
                            setLooks(guardarLookEnSlot(idx, av, `Look 0${idx + 1}`));
                          }}
                          className="flex-1 border border-amber-400/40 bg-amber-500/10 px-2 py-1 font-mono text-[9px] font-bold uppercase text-amber-200 transition hover:bg-amber-500/20"
                        >
                          {slot ? "ACT." : "GUARDAR"}
                        </button>
                        {slot && (
                          <button
                            type="button"
                            title="Borrar slot"
                            onClick={() => {
                              reproducirClickMenu();
                              setLooks(eliminarLookEnSlot(idx));
                            }}
                            className="border border-red-500/35 bg-red-950/50 p-1 text-red-300 hover:bg-red-500/20"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ==================== TAB 2: ROSTRO ==================== */}
          {tab === "rostro" && (
            <>
              <SelectorColor
                titulo="Tono de piel"
                colores={TONOS_PIEL}
                valor={av.colorPiel}
                onChange={(hex) => setCampo("colorPiel", hex)}
              />

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Estilo de ojos
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {TIPOS_OJOS.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("ojos", o);
                      }}
                      className={botonOpcion(av.ojos === o)}
                    >
                      {NOMBRES_OJOS[o]}
                    </button>
                  ))}
                </div>
              </div>

              <SelectorColor
                titulo="Color de iris"
                colores={COLORES_OJOS}
                valor={av.colorOjos}
                onChange={(hex) => setCampo("colorOjos", hex)}
              />

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Expresión de boca
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {EXPRESIONES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("expresion", ex);
                      }}
                      className={botonOpcion(av.expresion === ex)}
                    >
                      {NOMBRES_EXPRESION[ex] ?? ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Vello facial (independiente)
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {VELLOS_FACIALES.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("velloFacial", v);
                      }}
                      className={botonOpcion((av.velloFacial ?? "ninguno") === v)}
                    >
                      {NOMBRES_VELLO[v]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Detalle facial
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {MARCAS_CARA.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("marcaCara", m);
                      }}
                      className={botonOpcion(av.marcaCara === m)}
                    >
                      {NOMBRES_MARCA[m]}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ==================== TAB 3: CABELLO ==================== */}
          {tab === "cabello" && (
            <>
              <div className="space-y-2">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Peinado (12 estilos)
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {PEINADOS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("peinado", p);
                      }}
                      className={botonOpcion(av.peinado === p)}
                    >
                      {NOMBRES_PEINADO[p]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-3">
                <SelectorColor
                  titulo="Color de cabello, cejas y barba"
                  colores={COLORES_PELO}
                  valor={av.colorPelo}
                  onChange={(hex) => setCampo("colorPelo", hex)}
                />
              </div>
            </>
          )}

          {/* ==================== TAB 4: VESTIMENTA ==================== */}
          {tab === "vestimenta" && (
            <>
              <div className="space-y-2">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Estilo de vestimenta
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {ESTILOS_ROPA.map((est) => {
                    const info = NOMBRES_ESTILO_ROPA[est];
                    const activo = (av.estiloRopa ?? "traje_formal") === est;
                    return (
                      <button
                        key={est}
                        type="button"
                        onClick={() => {
                          reproducirClickMenu();
                          setCampo("estiloRopa", est);
                        }}
                        className={botonOpcion(activo)}
                      >
                        <div className="truncate">{info.nombre}</div>
                        <div className="mt-0.5 truncate text-[8px] font-normal text-stone-400">
                          {info.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Complexión
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {COMPLEXIONES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("complexion", c);
                      }}
                      className={botonOpcion((av.complexion ?? "estandar") === c)}
                    >
                      {NOMBRES_COMPLEXION[c]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-white/10 pt-3">
                <SelectorColor
                  titulo="Color de chaqueta / prenda principal"
                  colores={COLORES_ROPA}
                  valor={av.colorRopa}
                  onChange={(hex) => setCampo("colorRopa", hex)}
                />
                <SelectorColor
                  titulo="Color de camisa / interior"
                  colores={COLORES_CAMISA}
                  valor={av.colorCamisa ?? "#F8FAFC"}
                  onChange={(hex) => setCampo("colorCamisa", hex)}
                />
                <SelectorColor
                  titulo="Color de pantalón"
                  colores={COLORES_PANTALON}
                  valor={av.colorPantalon ?? "#111827"}
                  onChange={(hex) => setCampo("colorPantalon", hex)}
                />
                <SelectorColor
                  titulo="Color de calzado"
                  colores={COLORES_ZAPATOS}
                  valor={av.colorZapatos ?? "#18181B"}
                  onChange={(hex) => setCampo("colorZapatos", hex)}
                />
              </div>
            </>
          )}

          {/* ==================== TAB 5: CABEZA Y LENTES ==================== */}
          {tab === "cabeza" && (
            <>
              <div className="space-y-2">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Gorros, coronas y cascos (13 estilos)
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {TIPOS_GORRO.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("gorro", g);
                      }}
                      className={botonOpcion(av.gorro === g)}
                    >
                      {NOMBRES_GORRO[g]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Lentes y visores (8 estilos)
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {TIPOS_LENTES.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("lentes", l);
                      }}
                      className={botonOpcion(av.lentes === l)}
                    >
                      {NOMBRES_LENTES[l]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-3">
                <SelectorColor
                  titulo="Color de accesorios (gorro, pecho y espalda)"
                  colores={COLORES_ACCESORIO}
                  valor={av.colorAccesorio}
                  onChange={(hex) => setCampo("colorAccesorio", hex)}
                />
              </div>
            </>
          )}

          {/* ==================== TAB 6: PECHO Y ESPALDA ==================== */}
          {tab === "espalda" && (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-400">
                    <Sparkles className="h-3 w-3" /> ACCESORIO DE ESPALDA 3D
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {TIPOS_ESPALDA.map((esp) => (
                    <button
                      key={esp}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("espalda", esp);
                        onSugerirEnfoque?.("espalda");
                      }}
                      className={botonOpcion((av.espalda ?? "ninguna") === esp)}
                    >
                      {NOMBRES_ESPALDA[esp]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-stone-400">
                  Decoración de cuello y pecho (10 estilos)
                </div>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {DECORACIONES.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        setCampo("decoracion", d);
                        onSugerirEnfoque?.("cuerpo");
                      }}
                      className={botonOpcion(av.decoracion === d)}
                    >
                      {NOMBRES_DECORACION[d]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-3">
                <SelectorColor
                  titulo="Color de accesorios (mochila, capa, corbata)"
                  colores={COLORES_ACCESORIO}
                  valor={av.colorAccesorio}
                  onChange={(hex) => setCampo("colorAccesorio", hex)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
