export type TipoPeinado =
  | "ninguno"
  | "corto"
  | "largo"
  | "rizado"
  | "copete"
  | "moicano"
  | "mono"
  | "spiky"
  | "bob"
  | "coleta"
  | "degradado"
  | "ondulado";

export type TipoOjos =
  | "normales"
  | "felices"
  | "serios"
  | "guino"
  | "grandes"
  | "determinados"
  | "cansados"
  | "estrella";

export type TipoExpresion =
  | "sonrisa"
  | "serio"
  | "confiado"
  | "sorprendido"
  | "nervioso"
  | "feliz_abierta"
  | "sonrisa_lado"
  | "barba"
  | "bigote";

export type TipoVelloFacial =
  | "ninguno"
  | "barba_corta"
  | "barba_completa"
  | "candado"
  | "bigote"
  | "bigote_imperial";

export type TipoLentes =
  | "ninguno"
  | "clasicos"
  | "redondos"
  | "sol"
  | "cuadrados"
  | "visor_cyber"
  | "monoculo"
  | "aviador";

export type TipoGorro =
  | "ninguno"
  | "jockey"
  | "beanie"
  | "birrete"
  | "sombrero"
  | "corona"
  | "audifonos"
  | "casco_minero"
  | "boina"
  | "bandana"
  | "lentes_vr"
  | "diadema_gato"
  | "corona_laurel";

export type TipoDecoracion =
  | "ninguna"
  | "corbata"
  | "humita"
  | "cadena_oro"
  | "bufanda"
  | "credencial"
  | "pin_dorado"
  | "microfono_vincha"
  | "medalla"
  | "panuelo_bolsillo";

export type TipoMarcaCara =
  | "ninguna"
  | "rubor"
  | "pecas"
  | "curita"
  | "cicatriz"
  | "tatuaje_dorado"
  | "ojeras"
  | "lunar"
  | "vendaje_nariz";

export type EstiloRopa =
  | "traje_formal"
  | "poleron"
  | "chaleco_tech"
  | "bata_lab"
  | "chaqueta_cuero"
  | "camisa_casual";

export type TipoEspalda =
  | "ninguna"
  | "mochila"
  | "capa"
  | "alas_doradas"
  | "jetpack"
  | "portafolio";

export type ComplexionAvatar = "delgado" | "estandar" | "atletico";

export interface ConfigAvatar {
  colorPiel: string;
  colorRopa: string;
  estiloRopa?: EstiloRopa;
  colorCamisa?: string;
  colorPantalon?: string;
  colorZapatos?: string;
  complexion?: ComplexionAvatar;
  peinado: TipoPeinado;
  colorPelo: string;
  ojos: TipoOjos;
  colorOjos: string;
  expresion: TipoExpresion;
  velloFacial?: TipoVelloFacial;
  marcaCara: TipoMarcaCara;
  lentes: TipoLentes;
  gorro: TipoGorro;
  decoracion: TipoDecoracion;
  espalda?: TipoEspalda;
  colorAccesorio: string;
}

export interface PresetAvatar {
  id: string;
  nombre: string;
  subtitulo: string;
  acento: string;
  config: ConfigAvatar;
}

export const TONOS_PIEL = [
  "#FDE4D2",
  "#F8D9C4",
  "#F1C7A8",
  "#E8BA9B",
  "#DDA780",
  "#D19A72",
  "#BE8459",
  "#B0744D",
  "#98603C",
  "#845032",
  "#6C3E24",
  "#5A3420"
] as const;

export const COLORES_ROPA = [
  "#111827",
  "#1E293B",
  "#1D4ED8",
  "#0F766E",
  "#14532D",
  "#7F1D1D",
  "#991B1B",
  "#B45309",
  "#D97706",
  "#4C1D95",
  "#3F3F46",
  "#E2E8F0"
] as const;

export const COLORES_CAMISA = [
  "#F8FAFC",
  "#E2E8F0",
  "#18181B",
  "#DBEAFE",
  "#FEF3C7",
  "#FCE7F3",
  "#DCFCE7",
  "#991B1B",
  "#1E3A8A",
  "#0F172A",
  "#F59E0B",
  "#6D28D9"
] as const;

export const COLORES_PANTALON = [
  "#0F172A",
  "#111827",
  "#1E293B",
  "#27272A",
  "#1E3A8A",
  "#3F3F46",
  "#44403C",
  "#78350F",
  "#14532D",
  "#581C87",
  "#7F1D1D",
  "#D6D3D1"
] as const;

export const COLORES_ZAPATOS = [
  "#09090B",
  "#18181B",
  "#451A03",
  "#78350F",
  "#F8FAFC",
  "#DC2626",
  "#1D4ED8",
  "#D97706",
  "#059669",
  "#7C3AED",
  "#52525B",
  "#F59E0B"
] as const;

export const COLORES_PELO = [
  "#171717",
  "#2E1B11",
  "#4A2E1B",
  "#7C2D12",
  "#925E28",
  "#D9A84E",
  "#FDE68A",
  "#9CA3AF",
  "#F8FAFC",
  "#DC2626",
  "#2563EB",
  "#9333EA"
] as const;

export const COLORES_OJOS = [
  "#1C1917",
  "#4A2E1B",
  "#92400E",
  "#D97706",
  "#1D4ED8",
  "#0284C7",
  "#15803D",
  "#0E7490",
  "#7E22CE",
  "#BE123C",
  "#E11D48",
  "#F59E0B"
] as const;

export const COLORES_ACCESORIO = [
  "#18181B",
  "#B91C1C",
  "#EF4444",
  "#D97706",
  "#F59E0B",
  "#1D4ED8",
  "#0284C7",
  "#047857",
  "#6D28D9",
  "#DB2777",
  "#F8FAFC",
  "#52525B"
] as const;

export const PEINADOS: readonly TipoPeinado[] = [
  "ninguno",
  "corto",
  "spiky",
  "degradado",
  "copete",
  "largo",
  "ondulado",
  "bob",
  "rizado",
  "coleta",
  "mono",
  "moicano"
];

export const TIPOS_OJOS: readonly TipoOjos[] = [
  "normales",
  "felices",
  "serios",
  "determinados",
  "guino",
  "grandes",
  "cansados",
  "estrella"
];

export const EXPRESIONES: readonly TipoExpresion[] = [
  "sonrisa",
  "feliz_abierta",
  "confiado",
  "sonrisa_lado",
  "serio",
  "sorprendido",
  "nervioso"
];

export const VELLOS_FACIALES: readonly TipoVelloFacial[] = [
  "ninguno",
  "barba_corta",
  "barba_completa",
  "candado",
  "bigote",
  "bigote_imperial"
];

export const MARCAS_CARA: readonly TipoMarcaCara[] = [
  "ninguna",
  "rubor",
  "pecas",
  "lunar",
  "curita",
  "vendaje_nariz",
  "ojeras",
  "cicatriz",
  "tatuaje_dorado"
];

export const TIPOS_LENTES: readonly TipoLentes[] = [
  "ninguno",
  "clasicos",
  "redondos",
  "cuadrados",
  "sol",
  "aviador",
  "visor_cyber",
  "monoculo"
];

export const TIPOS_GORRO: readonly TipoGorro[] = [
  "ninguno",
  "jockey",
  "beanie",
  "birrete",
  "sombrero",
  "boina",
  "bandana",
  "corona",
  "corona_laurel",
  "audifonos",
  "lentes_vr",
  "diadema_gato",
  "casco_minero"
];

export const DECORACIONES: readonly TipoDecoracion[] = [
  "ninguna",
  "corbata",
  "humita",
  "credencial",
  "microfono_vincha",
  "pin_dorado",
  "panuelo_bolsillo",
  "cadena_oro",
  "medalla",
  "bufanda"
];

export const ESTILOS_ROPA: readonly EstiloRopa[] = [
  "traje_formal",
  "poleron",
  "chaleco_tech",
  "bata_lab",
  "chaqueta_cuero",
  "camisa_casual"
];

export const TIPOS_ESPALDA: readonly TipoEspalda[] = [
  "ninguna",
  "mochila",
  "capa",
  "alas_doradas",
  "jetpack",
  "portafolio"
];

export const COMPLEXIONES: readonly ComplexionAvatar[] = ["delgado", "estandar", "atletico"];

export const AVATAR_DEFECTO: ConfigAvatar = {
  colorPiel: "#E8BA9B",
  colorRopa: "#1E293B",
  estiloRopa: "traje_formal",
  colorCamisa: "#F8FAFC",
  colorPantalon: "#111827",
  colorZapatos: "#18181B",
  complexion: "estandar",
  peinado: "corto",
  colorPelo: "#171717",
  ojos: "normales",
  colorOjos: "#1C1917",
  expresion: "sonrisa",
  velloFacial: "ninguno",
  marcaCara: "rubor",
  lentes: "ninguno",
  gorro: "ninguno",
  decoracion: "corbata",
  espalda: "ninguna",
  colorAccesorio: "#B91C1C"
};

export const PRESETS_AVATAR: readonly PresetAvatar[] = [
  {
    id: "ejecutivo_gold",
    nombre: "Ejecutivo Gold",
    subtitulo: "Pitch & Gala THE COMMITTEE",
    acento: "#F59E0B",
    config: {
      colorPiel: "#E8BA9B",
      colorRopa: "#111827",
      estiloRopa: "traje_formal",
      colorCamisa: "#F8FAFC",
      colorPantalon: "#0F172A",
      colorZapatos: "#09090B",
      complexion: "estandar",
      peinado: "spiky",
      colorPelo: "#171717",
      ojos: "determinados",
      colorOjos: "#1C1917",
      expresion: "confiado",
      velloFacial: "barba_corta",
      marcaCara: "ninguna",
      lentes: "ninguno",
      gorro: "ninguno",
      decoracion: "microfono_vincha",
      espalda: "ninguna",
      colorAccesorio: "#F59E0B"
    }
  },
  {
    id: "tech_founder",
    nombre: "Tech Founder",
    subtitulo: "Startup & Silicon Valley",
    acento: "#38BDF8",
    config: {
      colorPiel: "#F1C7A8",
      colorRopa: "#1E293B",
      estiloRopa: "chaleco_tech",
      colorCamisa: "#DBEAFE",
      colorPantalon: "#1E293B",
      colorZapatos: "#F8FAFC",
      complexion: "estandar",
      peinado: "degradado",
      colorPelo: "#2E1B11",
      ojos: "normales",
      colorOjos: "#0284C7",
      expresion: "sonrisa",
      velloFacial: "ninguno",
      marcaCara: "ninguna",
      lentes: "clasicos",
      gorro: "ninguno",
      decoracion: "credencial",
      espalda: "mochila",
      colorAccesorio: "#0284C7"
    }
  },
  {
    id: "ingeniero_lab",
    nombre: "Ingeniero Lab",
    subtitulo: "Investigación & Prototipos",
    acento: "#10B981",
    config: {
      colorPiel: "#D19A72",
      colorRopa: "#E2E8F0",
      estiloRopa: "bata_lab",
      colorCamisa: "#0F766E",
      colorPantalon: "#1E293B",
      colorZapatos: "#18181B",
      complexion: "estandar",
      peinado: "ondulado",
      colorPelo: "#4A2E1B",
      ojos: "grandes",
      colorOjos: "#15803D",
      expresion: "feliz_abierta",
      velloFacial: "ninguno",
      marcaCara: "pecas",
      lentes: "redondos",
      gorro: "ninguno",
      decoracion: "credencial",
      espalda: "portafolio",
      colorAccesorio: "#047857"
    }
  },
  {
    id: "cyber_expositor",
    nombre: "Cyber Expositor",
    subtitulo: "Futurista · Neón & Visor",
    acento: "#A855F7",
    config: {
      colorPiel: "#E8BA9B",
      colorRopa: "#111827",
      estiloRopa: "chaqueta_cuero",
      colorCamisa: "#6D28D9",
      colorPantalon: "#0F172A",
      colorZapatos: "#7C3AED",
      complexion: "atletico",
      peinado: "moicano",
      colorPelo: "#9333EA",
      ojos: "estrella",
      colorOjos: "#7E22CE",
      expresion: "sonrisa_lado",
      velloFacial: "ninguno",
      marcaCara: "tatuaje_dorado",
      lentes: "visor_cyber",
      gorro: "audifonos",
      decoracion: "cadena_oro",
      espalda: "jetpack",
      colorAccesorio: "#6D28D9"
    }
  },
  {
    id: "graduado_gala",
    nombre: "Titulado de Gala",
    subtitulo: "Birrete & Capa Ceremonial",
    acento: "#EF4444",
    config: {
      colorPiel: "#F8D9C4",
      colorRopa: "#7F1D1D",
      estiloRopa: "traje_formal",
      colorCamisa: "#FEF3C7",
      colorPantalon: "#111827",
      colorZapatos: "#09090B",
      complexion: "estandar",
      peinado: "bob",
      colorPelo: "#171717",
      ojos: "felices",
      colorOjos: "#4A2E1B",
      expresion: "sonrisa",
      velloFacial: "ninguno",
      marcaCara: "rubor",
      lentes: "ninguno",
      gorro: "birrete",
      decoracion: "medalla",
      espalda: "capa",
      colorAccesorio: "#B91C1C"
    }
  },
  {
    id: "street_casual",
    nombre: "Street Casual",
    subtitulo: "Polerón Urbano & Beanie",
    acento: "#EC4899",
    config: {
      colorPiel: "#B0744D",
      colorRopa: "#B45309",
      estiloRopa: "poleron",
      colorCamisa: "#18181B",
      colorPantalon: "#27272A",
      colorZapatos: "#F8FAFC",
      complexion: "estandar",
      peinado: "rizado",
      colorPelo: "#171717",
      ojos: "guino",
      colorOjos: "#4A2E1B",
      expresion: "confiado",
      velloFacial: "candado",
      marcaCara: "curita",
      lentes: "sol",
      gorro: "beanie",
      decoracion: "cadena_oro",
      espalda: "mochila",
      colorAccesorio: "#D97706"
    }
  }
];

const STORAGE_KEY = "defensa3d_avatar_v1";
const LOOKS_STORAGE_KEY = "defensa3d_avatar_looks_v1";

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

  // Migración retrocompatible: si el avatar antiguo guardaba "barba" o "bigote" en expresion,
  // lo migramos automáticamente a velloFacial y dejamos una sonrisa natural en expresion.
  let expresionRaw: unknown = o.expresion;
  let velloRaw: unknown = o.velloFacial;
  if (expresionRaw === "barba") {
    if (!velloRaw || velloRaw === "ninguno") velloRaw = "barba_completa";
    expresionRaw = "sonrisa";
  } else if (expresionRaw === "bigote") {
    if (!velloRaw || velloRaw === "ninguno") velloRaw = "bigote";
    expresionRaw = "serio";
  }

  return {
    colorPiel: esColorHex(o.colorPiel) ? o.colorPiel : AVATAR_DEFECTO.colorPiel,
    colorRopa: esColorHex(o.colorRopa) ? o.colorRopa : AVATAR_DEFECTO.colorRopa,
    estiloRopa: elegirValido(o.estiloRopa, ESTILOS_ROPA, AVATAR_DEFECTO.estiloRopa ?? "traje_formal"),
    colorCamisa: esColorHex(o.colorCamisa) ? o.colorCamisa : AVATAR_DEFECTO.colorCamisa,
    colorPantalon: esColorHex(o.colorPantalon) ? o.colorPantalon : AVATAR_DEFECTO.colorPantalon,
    colorZapatos: esColorHex(o.colorZapatos) ? o.colorZapatos : AVATAR_DEFECTO.colorZapatos,
    complexion: elegirValido(o.complexion, COMPLEXIONES, AVATAR_DEFECTO.complexion ?? "estandar"),
    peinado: elegirValido(o.peinado, PEINADOS, AVATAR_DEFECTO.peinado),
    colorPelo: esColorHex(o.colorPelo) ? o.colorPelo : AVATAR_DEFECTO.colorPelo,
    ojos: elegirValido(o.ojos, TIPOS_OJOS, AVATAR_DEFECTO.ojos),
    colorOjos: esColorHex(o.colorOjos) ? o.colorOjos : AVATAR_DEFECTO.colorOjos,
    expresion: elegirValido(expresionRaw, EXPRESIONES, AVATAR_DEFECTO.expresion),
    velloFacial: elegirValido(velloRaw, VELLOS_FACIALES, AVATAR_DEFECTO.velloFacial ?? "ninguno"),
    marcaCara: elegirValido(o.marcaCara, MARCAS_CARA, AVATAR_DEFECTO.marcaCara),
    lentes: elegirValido(o.lentes, TIPOS_LENTES, AVATAR_DEFECTO.lentes),
    gorro: elegirValido(o.gorro, TIPOS_GORRO, AVATAR_DEFECTO.gorro),
    decoracion: elegirValido(o.decoracion, DECORACIONES, AVATAR_DEFECTO.decoracion),
    espalda: elegirValido(o.espalda, TIPOS_ESPALDA, AVATAR_DEFECTO.espalda ?? "ninguna"),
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

export interface LookGuardadoSlot {
  nombre: string;
  avatar: ConfigAvatar;
}

export function cargarLooksGuardados(): (LookGuardadoSlot | null)[] {
  const vacio: (LookGuardadoSlot | null)[] = [null, null, null];
  if (typeof window === "undefined") return vacio;
  try {
    const raw = window.localStorage.getItem(LOOKS_STORAGE_KEY);
    if (!raw) return vacio;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return vacio;
    return [0, 1, 2].map((i) => {
      const item = parsed[i];
      if (!item || typeof item !== "object" || !item.avatar) return null;
      return {
        nombre: typeof item.nombre === "string" && item.nombre.trim() ? item.nombre.trim() : `Look 0${i + 1}`,
        avatar: sanearAvatar(item.avatar)
      };
    });
  } catch {
    return vacio;
  }
}

export function guardarLookEnSlot(
  slotIdx: number,
  avatar: ConfigAvatar,
  nombre?: string
): (LookGuardadoSlot | null)[] {
  const actual = cargarLooksGuardados();
  if (slotIdx >= 0 && slotIdx < 3) {
    actual[slotIdx] = {
      nombre: nombre?.trim() || `Look 0${slotIdx + 1}`,
      avatar: sanearAvatar(avatar)
    };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LOOKS_STORAGE_KEY, JSON.stringify(actual));
      } catch {
        // noop
      }
    }
  }
  return actual;
}

export function eliminarLookEnSlot(slotIdx: number): (LookGuardadoSlot | null)[] {
  const actual = cargarLooksGuardados();
  if (slotIdx >= 0 && slotIdx < 3) {
    actual[slotIdx] = null;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LOOKS_STORAGE_KEY, JSON.stringify(actual));
      } catch {
        // noop
      }
    }
  }
  return actual;
}

function azar<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

export function generarAvatarAleatorio(): ConfigAvatar {
  return {
    colorPiel: azar(TONOS_PIEL),
    colorRopa: azar(COLORES_ROPA),
    estiloRopa: azar(ESTILOS_ROPA),
    colorCamisa: azar(COLORES_CAMISA),
    colorPantalon: azar(COLORES_PANTALON),
    colorZapatos: azar(COLORES_ZAPATOS),
    complexion: azar(COMPLEXIONES),
    peinado: azar(PEINADOS),
    colorPelo: azar(COLORES_PELO),
    ojos: azar(TIPOS_OJOS),
    colorOjos: azar(COLORES_OJOS),
    expresion: azar(EXPRESIONES),
    velloFacial: azar(VELLOS_FACIALES),
    marcaCara: azar(MARCAS_CARA),
    lentes: azar(TIPOS_LENTES),
    gorro: azar(TIPOS_GORRO),
    decoracion: azar(DECORACIONES),
    espalda: azar(TIPOS_ESPALDA),
    colorAccesorio: azar(COLORES_ACCESORIO)
  };
}
