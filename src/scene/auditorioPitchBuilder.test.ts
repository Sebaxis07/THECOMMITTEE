import { describe, expect, it } from "vitest";
import { construirAuditorioPitch3D } from "./auditorioPitchBuilder";

describe("construirAuditorioPitch3D", () => {
  it("construye el auditorio con 80, 112 o 144 espectadores según densidad", () => {
    const baja = construirAuditorioPitch3D("baja");
    const media = construirAuditorioPitch3D("media");
    const alta = construirAuditorioPitch3D("alta");

    expect(baja.totalEspectadores).toBe(80);
    expect(media.totalEspectadores).toBe(112);
    expect(alta.totalEspectadores).toBe(144);
    expect(media.grupo.name).toBe("auditorio_pitch_3d");
    expect(media.puertaBackstagePivote).toBeDefined();
    expect(media.pantallaMaterial).toBeDefined();
  });

  it("actualiza animaciones del público sin errores para todos los estados de ánimo", () => {
    const escena = construirAuditorioPitch3D("baja");
    expect(() => {
      escena.actualizarPublico(0.5, "entusiasmado", true);
      escena.actualizarPublico(1.5, "curioso", false);
      escena.actualizarPublico(2.5, "esceptico", false);
      escena.actualizarPublico(3.5, "distraido", false);
      escena.actualizarCronometroPiso("04:12", false);
      escena.actualizarCronometroPiso("00:25", true);
    }).not.toThrow();
  });
});
