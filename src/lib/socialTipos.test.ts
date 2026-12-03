import { describe, expect, it } from "vitest";
import {
  formatearCodigoId,
  generarTag4Unico,
  normalizarCodigoId
} from "./socialTipos";

describe("socialTipos (formato Alias#1234 y generación única de tag)", () => {
  it("formatea y normaliza códigos de amistad Alias#1234", () => {
    expect(formatearCodigoId("Sebastián", "4821")).toBe("Sebastián#4821");
    expect(formatearCodigoId("Seba#99", "7")).toBe("Seba99#0007");
    expect(normalizarCodigoId("  seba # 4821 ")).toBe("SEBA#4821");
  });

  it("genera siempre un tag de 4 dígitos (1000..9999) evitando colisiones", () => {
    const existentes = new Set(["SEBA#1000", "SEBA#1001"]);
    const tag = generarTag4Unico("Seba", existentes, () => 0.42);
    expect(tag).toMatch(/^\d{4}$/);
    expect(Number(tag)).toBeGreaterThanOrEqual(1000);
    expect(Number(tag)).toBeLessThanOrEqual(9999);
    expect(existentes.has(`SEBA#${tag}`)).toBe(false);
  });
});
