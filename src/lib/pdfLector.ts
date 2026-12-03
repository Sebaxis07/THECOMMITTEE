import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface LaminaPdf {
  numero: number;
  texto: string;
  imagenDataUrl: string;
  ancho: number;
  alto: number;
}

export interface PresentacionCargada {
  nombreArchivo: string;
  laminas: LaminaPdf[];
}

async function procesarDocumentoPdf(
  datos: ArrayBuffer,
  nombreArchivo: string,
  onProgreso?: (actual: number, total: number) => void
): Promise<PresentacionCargada> {
  const loadingTask = pdfjsLib.getDocument({ data: datos });
  const pdf = await loadingTask.promise;
  const total = pdf.numPages;
  const laminas: LaminaPdf[] = [];

  for (let i = 1; i <= total; i += 1) {
    const page = await pdf.getPage(i);
    onProgreso?.(i, total);

    // Extraer texto limpio de la lámina
    const textContent = await page.getTextContent();
    const texto = textContent.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    // Renderizar a canvas (escala ~1.4x: nítido para textura 3D y liviano en RAM)
    const viewport = page.getViewport({ scale: 1.4 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext("2d");

    if (ctx) {
      await page.render({
        canvasContext: ctx,
        viewport
      }).promise;
    }

    laminas.push({
      numero: i,
      texto,
      imagenDataUrl: canvas.toDataURL("image/jpeg", 0.88),
      ancho: canvas.width,
      alto: canvas.height
    });
  }

  return { nombreArchivo, laminas };
}

export async function cargarPdfDesdeArchivo(
  file: File,
  onProgreso?: (actual: number, total: number) => void
): Promise<PresentacionCargada> {
  const buf = await file.arrayBuffer();
  return procesarDocumentoPdf(buf, file.name, onProgreso);
}

/**
 * Intenta cargar automáticamente `defensa-3d/public/presentacion.pdf` si existe.
 */
export async function intentarCargarPdfPublico(
  onProgreso?: (actual: number, total: number) => void
): Promise<PresentacionCargada | null> {
  try {
    const res = await fetch("/presentacion.pdf", { cache: "no-store" });
    if (!res.ok) return null;
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("pdf") && !ct.includes("octet-stream")) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 100) return null;
    return await procesarDocumentoPdf(buf, "presentacion.pdf", onProgreso);
  } catch {
    return null;
  }
}

/**
 * Genera una lámina de respaldo si el usuario quiere ensayar antes de subir su PDF.
 */
export function crearPresentacionDemo(): PresentacionCargada {
  const titulos = [
    {
      titulo: "Sistema de Gestión — Pensión Señora Miriam",
      sub: "Proyecto de Título TIHI84 · Paposo, Región de Antofagasta",
      texto:
        "Portada: Sistema de Gestión para Pensión Señora Miriam en Paposo. Microempresa familiar de 12 habitaciones para turistas y empresas contratistas mineras."
    },
    {
      titulo: "Problema y Reglas de Negocio",
      sub: "Descuadres entre cuaderno y nómina contratista · Conectividad intermitente",
      texto:
        "Dolor central: descuadre entre cuaderno de consumos y nómina minera. Facturación por contrato completo, aseo diario obligatorio, sin pasarelas de pago ni firma digital, cumplimiento Ley 21.719."
    },
    {
      titulo: "Arquitectura Offline-First",
      sub: "PWA React + PowerSync (SQLite WASM) + PostgreSQL + GoTrue + PostgREST + Caddy",
      texto:
        "Arquitectura: PWA React Vite TS con PowerSync Web SDK y SQLite local WASM, sincronización a PostgreSQL en Droplet 1 vCPU / 1 GiB RAM, RLS por rol, Ledger inmutable RNF-03 y uuid_idempotente RNF-06."
    }
  ];

  const laminas: LaminaPdf[] = titulos.map((t, idx) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = "#B45309";
      ctx.fillRect(0, 0, 1280, 14);
      ctx.fillStyle = "#F8FAFC";
      ctx.font = "bold 48px Segoe UI, sans-serif";
      ctx.fillText(t.titulo, 72, 260);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "28px Segoe UI, sans-serif";
      ctx.fillText(t.sub, 72, 330);
      ctx.fillStyle = "#CBD5E1";
      ctx.font = "22px Segoe UI, sans-serif";
      ctx.fillText(`Lámina demo ${idx + 1} — Sube tu PDF para proyectar tu presentación real`, 72, 640);
    }
    return {
      numero: idx + 1,
      texto: t.texto,
      imagenDataUrl: canvas.toDataURL("image/jpeg", 0.85),
      ancho: 1280,
      alto: 720
    };
  });

  return {
    nombreArchivo: "Modo Demo (sin PDF cargado)",
    laminas
  };
}
