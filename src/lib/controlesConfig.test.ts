import { describe, expect, it } from "vitest";
import {
  CONTROLES_DEFECTO,
  formatearTecla,
  sanearControles
} from "./controlesConfig";

describe("controlesConfig (formateo y saneamiento)", () => {
  it("formatea códigos de teclado a etiquetas limpias para el HUD", () => {
    expect(formatearTecla("KeyM")).toBe("M");
    expect(formatearTecla("Digit4")).toBe("4");
    expect(formatearTecla("Space")).toBe("ESPACIO");
    expect(formatearTecla("ShiftLeft")).toBe("SHIFT");
    expect(formatearTecla("ArrowRight")).toBe("→");
  });

  it("sanea entradas corruptas o fuera de rango devolviendo límites seguros", () => {
    const limpio = sanearControles({
      teclas: { muteMicrofono: "KeyV", avanzar: "" },
      sensibilidadMouse: 99,
      invertirEjeY: true,
      velocidadCaminar: -3
    });

    expect(limpio.teclas.muteMicrofono).toBe("KeyV");
    expect(limpio.teclas.avanzar).toBe(CONTROLES_DEFECTO.teclas.avanzar);
    expect(limpio.sensibilidadMouse).toBe(2.5);
    expect(limpio.invertirEjeY).toBe(true);
    expect(limpio.velocidadCaminar).toBe(0.6);
  });

  it("devuelve valores por defecto cuando recibe null o formato inválido", () => {
    expect(sanearControles(null)).toEqual(CONTROLES_DEFECTO);
    expect(sanearControles("invalido")).toEqual(CONTROLES_DEFECTO);
  });
});
