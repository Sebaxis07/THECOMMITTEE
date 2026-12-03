import { describe, expect, it } from "vitest";
import {
  AVATAR_DEFECTO,
  DECORACIONES,
  EXPRESIONES,
  generarAvatarAleatorio,
  MARCAS_CARA,
  PEINADOS,
  sanearAvatar,
  TIPOS_GORRO,
  TIPOS_LENTES,
  TIPOS_OJOS,
  TONOS_PIEL
} from "./avatarConfig";

describe("avatarConfig (saneamiento y aleatorizador)", () => {
  it("sanea propiedades inválidas preservando los campos correctos", () => {
    const res = sanearAvatar({
      colorPiel: "#5A3420",
      gorro: "casco_minero",
      decoracion: "cadena_oro",
      marcaCara: "curita",
      lentes: "invalido_xyz",
      expresion: "bigote",
      colorRopa: "no-hex"
    });

    expect(res.colorPiel).toBe("#5A3420");
    expect(res.gorro).toBe("casco_minero");
    expect(res.decoracion).toBe("cadena_oro");
    expect(res.marcaCara).toBe("curita");
    expect(res.lentes).toBe(AVATAR_DEFECTO.lentes);
    expect(res.velloFacial).toBe("bigote");
    expect(res.expresion).toBe("serio");
    expect(res.colorRopa).toBe(AVATAR_DEFECTO.colorRopa);
  });

  it("genera siempre avatares aleatorios dentro de los catálogos válidos", () => {
    for (let i = 0; i < 15; i += 1) {
      const av = generarAvatarAleatorio();
      expect(TONOS_PIEL).toContain(av.colorPiel);
      expect(PEINADOS).toContain(av.peinado);
      expect(TIPOS_OJOS).toContain(av.ojos);
      expect(EXPRESIONES).toContain(av.expresion);
      expect(MARCAS_CARA).toContain(av.marcaCara);
      expect(TIPOS_LENTES).toContain(av.lentes);
      expect(TIPOS_GORRO).toContain(av.gorro);
      expect(DECORACIONES).toContain(av.decoracion);
    }
  });
});
