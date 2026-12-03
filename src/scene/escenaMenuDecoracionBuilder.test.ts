import { describe, expect, it } from "vitest";
import { construirDecoracionMenu3D } from "./escenaMenuDecoracionBuilder";

describe("escenaMenuDecoracionBuilder (ambientación 3D del Menú Principal)", () => {
  it("construye todos los subgrupos esperados sin errores en entorno Node", () => {
    const { grupo, pantallaMaterial } = construirDecoracionMenu3D();

    expect(grupo.name).toBe("decoracion_menu_3d");
    expect(pantallaMaterial).toBeDefined();

    const nombresHijos = grupo.children.map((c) => c.name);
    expect(nombresHijos).toContain("arquitectura_trasera");
    expect(nombresHijos).toContain("pantalla_gigante_trasera");
    expect(nombresHijos).toContain("mesa_comision");
    expect(nombresHijos).toContain("butacas_auditorio");
    expect(nombresHijos).toContain("atril_expositor");
    expect(nombresHijos).toContain("plantas_decorativas");
  });

  it("incluye 12 butacas de auditorio y 2 plantas ornamentales", () => {
    const { grupo } = construirDecoracionMenu3D();
    const butacas = grupo.getObjectByName("butacas_auditorio");
    const plantas = grupo.getObjectByName("plantas_decorativas");

    expect(butacas?.children).toHaveLength(12);
    expect(plantas?.children).toHaveLength(2);
  });
});
