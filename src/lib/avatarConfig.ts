export type TipoPeinado =
  | "ninguno"
  | "corto"
  | "largo"
  | "rizado"
  | "copete"
  | "moicano"
  | "mono";
export type TipoOjos = "normales" | "felices" | "serios" | "guino" | "grandes";
export type TipoExpresion =
  | "sonrisa"
  | "serio"
  | "confiado"
  | "sorprendido"
  | "nervioso"
  | "barba"
  | "bigote";
export type TipoLentes = "ninguno" | "clasicos" | "redondos" | "sol" | "cuadrados";
export type TipoGorro =
  | "ninguno"
  | "jockey"
  | "beanie"
  | "birrete"
  | "sombrero"
  | "corona"
  | "audifonos"
  | "casco_minero";
export type TipoDecoracion =
  | "ninguna"
  | "corbata"
  | "humita"
  | "cadena_oro"
  | "bufanda"
  | "credencial";
export type TipoMarcaCara = "ninguna" | "rubor" | "pecas" | "curita" | "cicatriz";

export interface ConfigAvatar {
  colorPiel: string;
  colorRopa: string;
  peinado: TipoPeinado;
  colorPelo: string;
  ojos: TipoOjos;
  colorOjos: string;
  expresion: TipoExpresion;
  marcaCara: TipoMarcaCara;
  lentes: TipoLentes;
  gorro: TipoGorro;
  decoracion: TipoDecoracion;
  colorAccesorio: string;
}

export const TONOS_PIEL = [
  "#F8D9C4",
  "#E8BA9B",
  "#D19A72",
  "#B0744D",
  "#845032",
  "#5A3420"
] as const;

export const COLORES_ROPA = [
  "#1E293B",
  "#1D4ED8",
  "#7F1D1D",
  "#14532D",
  "#B45309",
  "#3F3F46"
] as const;

export const COLORES_PELO = [
  "#171717",
  "#4A2E1B",
  "#925E28",
  "#D9A84E",
  "#7C2D12",
  "#9CA3AF"
] as const;

export const COLORES_OJOS = [
  "#1C1917",
  "#4A2E1B",
  "#1D4ED8",
  "#15803D",
  "#0E7490",
  "#7E22CE"
] as const;

export const COLORES_ACCESORIO = [
  "#18181B",
  "#B91C1C",
  "#1D4ED8",
  "#D97706",
  "#047857",
  "#6D28D9"
] as const;

export const PEINADOS: readonly TipoPeinado[] = [
  "ninguno",
  "corto",
  "largo",
  "rizado",
  "copete",
  "moicano",
  "mono"
];

export const TIPOS_OJOS: readonly TipoOjos[] = [
  "normales",
  "felices",
  "serios",
  "guino",
  "grandes"
];

export const EXPRESIONES: readonly TipoExpresion[] = [
  "sonrisa",
  "serio",
  "confiado",
  "sorprendido",
  "nervioso",
  "barba",
  "bigote"
];

export const MARCAS_CARA: readonly TipoMarcaCara[] = [
  "ninguna",
  "rubor",
  "pecas",
  "curita",
  "cicatriz"
];

export const TIPOS_LENTES: readonly TipoLentes[] = [
  "ninguno",
  "clasicos",
  "redondos",
  "sol",
  "cuadrados"
];

export const TIPOS_GORRO: readonly TipoGorro[] = [
  "ninguno",
  "jockey",
  "beanie",
  "birrete",
  "sombrero",
  "corona",
  "audifonos",
  "casco_minero"
];

export const DECORACIONES: readonly TipoDecoracion[] = [
  "ninguna",
  "corbata",
  "humita",
  "cadena_oro",
  "bufanda",
  "credencial"
];

export const AVATAR_DEFECTO: ConfigAvatar = {
  colorPiel: "#E8BA9B",
  colorRopa: "#1E293B",
  peinado: "corto",
  colorPelo: "#171717",
  ojos: "normales",
  colorOjos: "#1C1917",
  expresion: "sonrisa",
  marcaCara: "rubor",
  lentes: "ninguno",
  gorro: "ninguno",
  decoracion: "corbata",
  colorAccesorio: "#B91C1C"
};

const STORAGE_KEY = "defensa3d_avatar_v1";

function elegirValido<T extends string>(val: unknown, permitidos: readonly T[], def: T): T {
  return typeof val === "string" && (permitidos as readonly string[]).includes(val)
    ? (val as T)
    : def;
}

function esColorHex(val: unknown): val is string {
  return typeof val === "string" && /^#[0-9A-Fa-f]{6}$/.test(val);
}

export function sanearAvatar(entrada: unknown): ConfigAvatar {
  if (!entrada || typeof entrada !== "object") {
    return { ...AVATAR_DEFECTO };
  }
  const o = entrada as Partial<ConfigAvatar>;
  return {
    colorPiel: esColorHex(o.colorPiel) ? o.colorPiel : AVATAR_DEFECTO.colorPiel,
    colorRopa: esColorHex(o.colorRopa) ? o.colorRopa : AVATAR_DEFECTO.colorRopa,
    peinado: elegirValido(o.peinado, PEINADOS, AVATAR_DEFECTO.peinado),
    colorPelo: esColorHex(o.colorPelo) ? o.colorPelo : AVATAR_DEFECTO.colorPelo,
    ojos: elegirValido(o.ojos, TIPOS_OJOS, AVATAR_DEFECTO.ojos),
    colorOjos: esColorHex(o.colorOjos) ? o.colorOjos : AVATAR_DEFECTO.colorOjos,
    expresion: elegirValido(o.expresion, EXPRESIONES, AVATAR_DEFECTO.expresion),
    marcaCara: elegirValido(o.marcaCara, MARCAS_CARA, AVATAR_DEFECTO.marcaCara),
    lentes: elegirValido(o.lentes, TIPOS_LENTES, AVATAR_DEFECTO.lentes),
    gorro: elegirValido(o.gorro, TIPOS_GORRO, AVATAR_DEFECTO.gorro),
    decoracion: elegirValido(o.decoracion, DECORACIONES, AVATAR_DEFECTO.decoracion),
    colorAccesorio: esColorHex(o.colorAccesorio) ? o.colorAccesorio : AVATAR_DEFECTO.colorAccesorio
  };
}

export function cargarAvatar(): ConfigAvatar {
  if (typeof window === "undefined") return { ...AVATAR_DEFECTO };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...AVATAR_DEFECTO };
    return sanearAvatar(JSON.parse(raw));
  } catch {
    return { ...AVATAR_DEFECTO };
  }
}

export function guardarAvatar(avatar: ConfigAvatar): ConfigAvatar {
  const limpio = sanearAvatar(avatar);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(limpio));
    } catch {
      // noop
    }
  }
  return limpio;
}

function azar<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

export function generarAvatarAleatorio(): ConfigAvatar {
  return {
    colorPiel: azar(TONOS_PIEL),
    colorRopa: azar(COLORES_ROPA),
    peinado: azar(PEINADOS),
    colorPelo: azar(COLORES_PELO),
    ojos: azar(TIPOS_OJOS),
    colorOjos: azar(COLORES_OJOS),
    expresion: azar(EXPRESIONES),
    marcaCara: azar(MARCAS_CARA),
    lentes: azar(TIPOS_LENTES),
    gorro: azar(TIPOS_GORRO),
    decoracion: azar(DECORACIONES),
    colorAccesorio: azar(COLORES_ACCESORIO)
  };
}
