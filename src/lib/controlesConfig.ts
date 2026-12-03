export type AccionTecla =
  | "avanzar"
  | "retroceder"
  | "izquierda"
  | "derecha"
  | "interactuarPuerta"
  | "laser"
  | "laminaAnterior"
  | "laminaSiguiente"
  | "ruedaObjetos"
  | "ruedaEmotes"
  | "muteMicrofono"
  | "muteProfesores";

export interface ConfigControles {
  teclas: Record<AccionTecla, string>;
  sensibilidadMouse: number; // 0.4 a 2.5
  invertirEjeY: boolean;
  velocidadCaminar: number; // 0.6 a 1.6
}

export const CONTROLES_DEFECTO: ConfigControles = {
  teclas: {
    avanzar: "KeyW",
    retroceder: "KeyS",
    izquierda: "KeyA",
    derecha: "KeyD",
    interactuarPuerta: "KeyE",
    laser: "KeyL",
    laminaAnterior: "KeyQ",
    laminaSiguiente: "KeyE",
    ruedaObjetos: "KeyB",
    ruedaEmotes: "KeyG",
    muteMicrofono: "KeyM",
    muteProfesores: "KeyN"
  },
  sensibilidadMouse: 1.0,
  invertirEjeY: false,
  velocidadCaminar: 1.0
};

const STORAGE_KEY = "defensa3d_controles_v1";

function limitar(valor: unknown, min: number, max: number, defecto: number): number {
  const n = Number(valor);
  if (!Number.isFinite(n)) return defecto;
  return Math.min(max, Math.max(min, Number(n.toFixed(2))));
}

export function sanearControles(entrada: unknown): ConfigControles {
  if (!entrada || typeof entrada !== "object") {
    return {
      ...CONTROLES_DEFECTO,
      teclas: { ...CONTROLES_DEFECTO.teclas }
    };
  }
  const obj = entrada as Partial<ConfigControles>;
  const teclasEntrada = (obj.teclas ?? {}) as Partial<Record<AccionTecla, unknown>>;
  const teclas: Record<AccionTecla, string> = { ...CONTROLES_DEFECTO.teclas };

  (Object.keys(CONTROLES_DEFECTO.teclas) as AccionTecla[]).forEach((accion) => {
    const val = teclasEntrada[accion];
    if (typeof val === "string" && val.trim().length > 0) {
      teclas[accion] = val.trim();
    }
  });

  return {
    teclas,
    sensibilidadMouse: limitar(obj.sensibilidadMouse, 0.4, 2.5, CONTROLES_DEFECTO.sensibilidadMouse),
    invertirEjeY: Boolean(obj.invertirEjeY),
    velocidadCaminar: limitar(obj.velocidadCaminar, 0.6, 1.6, CONTROLES_DEFECTO.velocidadCaminar)
  };
}

export function cargarControles(): ConfigControles {
  if (typeof window === "undefined") return sanearControles(null);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return sanearControles(null);
    return sanearControles(JSON.parse(raw));
  } catch {
    return sanearControles(null);
  }
}

export function guardarControles(cfg: ConfigControles): ConfigControles {
  const limpio = sanearControles(cfg);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(limpio));
    } catch {
      // noop si localStorage está restringido
    }
  }
  return limpio;
}

export function formatearTecla(code: string): string {
  if (!code) return "—";
  if (code.startsWith("Key")) return code.slice(3).toUpperCase();
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Numpad")) return `NUM ${code.slice(6)}`;
  switch (code) {
    case "Space":
      return "ESPACIO";
    case "ShiftLeft":
    case "ShiftRight":
      return "SHIFT";
    case "ControlLeft":
    case "ControlRight":
      return "CTRL";
    case "AltLeft":
    case "AltRight":
      return "ALT";
    case "Tab":
      return "TAB";
    case "Enter":
      return "ENTER";
    case "ArrowUp":
      return "↑";
    case "ArrowDown":
      return "↓";
    case "ArrowLeft":
      return "←";
    case "ArrowRight":
      return "→";
    default:
      return code.toUpperCase();
  }
}
