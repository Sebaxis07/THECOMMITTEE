import { describe, expect, it } from "vitest";
import {
  estimarComprensionLocal,
  obtenerEtiquetaComprension,
  obtenerMetaReaccion
} from "./comprensionComision";

describe("comprensionComision (barra de comprensión y viñetas 3D de docentes)", () => {
  it("sube la comprensión y marca reacción le_gusta cuando la explicación alinea con la lámina", () => {
    const lamina =
      "Arquitectura offline-first con PowerSync, PostgreSQL, ledger inmutable de consumos e idempotencia.";
    const dicho =
      "Nuestra arquitectura offline-first usa PowerSync con PostgreSQL manteniendo un ledger inmutable de consumos con idempotencia por registro.";
    const res = estimarComprensionLocal(lamina, dicho, 60);

    expect(res.comprension).toBeGreaterThanOrEqual(78);
    expect(res.reacciones.presidente).toBe("le_gusta");
    expect(res.reacciones.jose).toBe("le_gusta");
  });

  it("baja la comprensión y activa viñetas de dudas o no_entiende cuando hay muletillas y poca claridad", () => {
    const lamina =
      "Modelo relacional normalizado, conciliación diaria por contrato completo y anonimización Ley 21.719.";
    const dicho =
      "Ehh bueno no sé la verdad creo que más o menos hicimos una cosa así pero no me acuerdo bien.";
    const res = estimarComprensionLocal(lamina, dicho, 40);

    expect(res.comprension).toBeLessThan(38);
    expect(res.reacciones.jose).toBe("no_entiende");
    expect(res.reacciones.presidente).toBe("no_gusta");
  });

  it("clasifica correctamente los 4 umbrales de la barra de comprensión y emojis de reacción", () => {
    expect(obtenerEtiquetaComprension(88).texto).toBe("CONVENCIENDO");
    expect(obtenerEtiquetaComprension(65).texto).toBe("ENTENDIENDO BIEN");
    expect(obtenerEtiquetaComprension(45).texto).toBe("CON DUDAS");
    expect(obtenerEtiquetaComprension(20).texto).toBe("NO ENTIENDEN");
    expect(obtenerEtiquetaComprension(20).critico).toBe(true);

    expect(obtenerMetaReaccion("le_gusta").emoji).toBe("👍");
    expect(obtenerMetaReaccion("dudas").emoji).toBe("🤔");
    expect(obtenerMetaReaccion("no_gusta").emoji).toBe("👎");
    expect(obtenerMetaReaccion("no_entiende").emoji).toBe("❓");
  });
});
