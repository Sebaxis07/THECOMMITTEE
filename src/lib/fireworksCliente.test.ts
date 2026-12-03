import { afterEach, describe, expect, it, vi } from "vitest";
import { COMISION_EVALUADORA, PROFE_SEBA } from "./contextoProyecto";
import {
  calcularCostoUsd,
  elegirModoProfeSeba,
  generarPreguntaComision,
  parsearJsonSeguro,
  revisarExplicacionEnVivo,
  truncarTexto,
  type UsoPresupuesto
} from "./fireworksCliente";

const fetchOriginal = globalThis.fetch;

describe("fireworksCliente (presupuesto, recorte y parseo)", () => {
  afterEach(() => {
    globalThis.fetch = fetchOriginal;
  });

  it("calcula el costo USD correctamente para DeepSeek V4.1 Flash y Qwen 4 Max", () => {
    expect(
      calcularCostoUsd(1_000_000, "accounts/fireworks/models/deepseek-v4p1-flash")
    ).toBeCloseTo(0.2, 6);
    expect(
      calcularCostoUsd(1_000_000, "accounts/fireworks/models/qwen4-max")
    ).toBeCloseTo(0.9, 6);
  });

  it("recorta textos largos para cuidar tokens", () => {
    const largo = "palabra ".repeat(50);
    const rec = truncarTexto(largo, 30);
    expect(rec.length).toBeLessThanOrEqual(30);
    expect(rec.endsWith("…")).toBe(true);
  });

  it("parsea JSON incluso cuando viene envuelto en bloque markdown ```json", () => {
    const raw =
      '```json\n{"ok": false, "profesorId": "presidente", "severidad": "importante", "observacion": "Término impreciso"}\n```';
    const parsed = parsearJsonSeguro(raw, {
      ok: true,
      profesorId: "jose",
      severidad: "leve",
      observacion: ""
    });
    expect(parsed.ok).toBe(false);
    expect(parsed.profesorId).toBe("presidente");
    expect(parsed.observacion).toBe("Término impreciso");
  });

  it("define los 3 jueces esperados (José, Invitado Especial ? y Marcelo Leiva)", () => {
    expect(COMISION_EVALUADORA.map((p) => p.nombre)).toEqual([
      "Prof. José",
      "Invitado Especial (?)",
      "Prof. Marcelo Leiva"
    ]);
    const invitado = COMISION_EVALUADORA.find((p) => p.id === "invitado");
    const marcelo = COMISION_EVALUADORA.find((p) => p.id === "presidente");
    expect(invitado?.esMisterioso).toBe(true);
    expect(marcelo?.puedeNoTenerDudas).toBe(true);
  });

  it("restringe el prompt de preguntas solo a las láminas vistas y soporta sinDudas", async () => {
    let bodyEnviado = "";
    globalThis.fetch = vi.fn(async (_url, init) => {
      bodyEnviado = String(init?.body ?? "");
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  '{"sinDudas":true,"pregunta":"Por ahora en la portada está todo claro, no tengo dudas todavía.","referencia":"Lámina 1"}'
              }
            }
          ],
          usage: { prompt_tokens: 100, completion_tokens: 25, total_tokens: 125 }
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as unknown as typeof fetch;

    const marcelo = COMISION_EVALUADORA.find((p) => p.id === "presidente")!;
    const res = await generarPreguntaComision(
      {
        modelo: "accounts/fireworks/models/deepseek-v4p1-flash",
        usoActual: {
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          costoEstimadoUsd: 0,
          llamadas: 0
        },
        topeUsdSesion: 0.15,
        onActualizarUso: () => {}
      },
      {
        profesor: marcelo,
        laminaActual: {
          numero: 1,
          texto: "Portada: Proyecto de Título Pensión Señora Miriam",
          imagenDataUrl: "",
          ancho: 100,
          alto: 100
        },
        laminasVistasResumen: "#1: Portada: Proyecto de Título Pensión Señora Miriam",
        transcripcionEscuchada: "Buenos días comisión, presentaremos nuestro proyecto.",
        preguntasPrevias: []
      }
    );

    expect(res.sinDudas).toBe(true);
    expect(bodyEnviado).toContain("Portada: Proyecto de Título");
    expect(bodyEnviado).not.toContain("PowerSync");
    expect(bodyEnviado).not.toContain("Ley 21.719");
  });

  it("bloquea la llamada automáticamente si ya se alcanzó el tope USD de sesión", async () => {
    const usoLleno: UsoPresupuesto = {
      promptTokens: 500_000,
      completionTokens: 250_000,
      totalTokens: 750_000,
      costoEstimadoUsd: 0.15,
      llamadas: 40
    };

    await expect(
      revisarExplicacionEnVivo(
        {
          modelo: "accounts/fireworks/models/deepseek-v4p1-flash",
          usoActual: usoLleno,
          topeUsdSesion: 0.15,
          onActualizarUso: () => {}
        },
        {
          lamina: { numero: 1, texto: "Arquitectura", imagenDataUrl: "", ancho: 100, alto: 100 },
          transcripcion: "Usamos MySQL y Webpay"
        }
      )
    ).rejects.toThrow(/tope de seguridad/i);
  });

  it("sortea 50/50 el modo de Profe Seba entre compleja y absurda", () => {
    expect(elegirModoProfeSeba(() => 0.25)).toBe("compleja");
    expect(elegirModoProfeSeba(() => 0.499)).toBe("compleja");
    expect(elegirModoProfeSeba(() => 0.5)).toBe("absurda");
    expect(elegirModoProfeSeba(() => 0.9)).toBe("absurda");
    expect(PROFE_SEBA.id).toBe("profeseba");
  });
});
