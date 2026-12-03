import { useRef, useState } from "react";
import {
  CheckCircle2,
  Cpu,
  FileUp,
  KeyRound,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Upload
} from "lucide-react";
import {
  MODELOS_FIREWORKS,
  type ModeloFireworksId
} from "../lib/fireworksCliente";
import {
  cargarPdfDesdeArchivo,
  crearPresentacionDemo,
  type PresentacionCargada
} from "../lib/pdfLector";

interface Props {
  presentacion: PresentacionCargada | null;
  onPresentacionCargada: (p: PresentacionCargada) => void;
  modelo: ModeloFireworksId;
  onCambiarModelo: (m: ModeloFireworksId) => void;
  apiKeyOpcional: string;
  onCambiarApiKey: (k: string) => void;
  topeUsd: number;
  onCambiarTopeUsd: (v: number) => void;
  monitorAutomatico: boolean;
  onCambiarMonitorAutomatico: (v: boolean) => void;
  onIniciarDefensa: () => void;
}

export function PantallaInicio({
  presentacion,
  onPresentacionCargada,
  modelo,
  onCambiarModelo,
  apiKeyOpcional,
  onCambiarApiKey,
  topeUsd,
  onCambiarTopeUsd,
  monitorAutomatico,
  onCambiarMonitorAutomatico,
  onIniciarDefensa
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [cargandoPdf, setCargandoPdf] = useState(false);
  const [progresoPdf, setProgresoPdf] = useState("");
  const [errorPdf, setErrorPdf] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);

  async function procesarArchivo(file: File | undefined) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorPdf("Por favor selecciona un archivo .pdf de tu presentación.");
      return;
    }
    setErrorPdf(null);
    setCargandoPdf(true);
    setProgresoPdf("Leyendo PDF...");
    try {
      const cargada = await cargarPdfDesdeArchivo(file, (actual, total) => {
        setProgresoPdf(`Procesando lámina ${actual} de ${total}...`);
      });
      onPresentacionCargada(cargada);
    } catch (err) {
      setErrorPdf(
        `No se pudo leer el PDF: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setCargandoPdf(false);
      setProgresoPdf("");
    }
  }

  return (
    <div className="flex h-full w-full items-center justify-center overflow-y-auto bg-gradient-to-br from-[#070B14] via-[#0D1424] to-[#111827] p-6">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-800 bg-[#0F172A]/95 p-8 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              <Sparkles className="h-3.5 w-3.5" /> Simulador 3D de Defensa · TIHI84
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
              Auditorio Virtual — Pensión Señora Miriam
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Expón tus láminas reales en 3D frente a una comisión evaluadora de 3 profesores con
              detección de errores en vivo y preguntas generadas con Fireworks AI.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Columna 1: Carga de PDF */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Tu Presentación (PDF)
            </h2>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setArrastrando(true);
              }}
              onDragLeave={() => setArrastrando(false)}
              onDrop={(e) => {
                e.preventDefault();
                setArrastrando(false);
                procesarArchivo(e.dataTransfer.files?.[0]);
              }}
              onClick={() => inputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                arrastrando
                  ? "border-blue-400 bg-blue-500/10"
                  : presentacion
                    ? "border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-400"
                    : "border-slate-700 bg-slate-900/60 hover:border-blue-500/60"
              }`}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => procesarArchivo(e.target.files?.[0])}
              />

              {cargandoPdf ? (
                <>
                  <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                  <p className="mt-2 text-xs font-semibold text-blue-300">{progresoPdf}</p>
                </>
              ) : presentacion ? (
                <>
                  <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                  <p className="mt-2 text-sm font-semibold text-emerald-300">
                    {presentacion.nombreArchivo}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {presentacion.laminas.length} láminas listas para proyectar en 3D
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-blue-400">
                    <Upload className="h-3 w-3" /> Cambiar archivo PDF
                  </span>
                </>
              ) : (
                <>
                  <FileUp className="h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-sm font-semibold text-slate-200">
                    Arrastra tu PDF aquí o haz clic
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    También puedes dejarlo como <code>defensa-3d/public/presentacion.pdf</code>
                  </p>
                </>
              )}
            </div>

            {errorPdf && (
              <p className="text-xs font-medium text-rose-400">{errorPdf}</p>
            )}

            {!presentacion && (
              <button
                type="button"
                onClick={() => onPresentacionCargada(crearPresentacionDemo())}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/70 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Usar 3 láminas demo de Pensión Miriam (mientras subes tu PDF)
              </button>
            )}
          </div>

          {/* Columna 2: Fireworks AI y control de presupuesto */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              2. Comisión IA (Fireworks · Ahorro de Saldo)
            </h2>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Cpu className="h-3.5 w-3.5 text-blue-400" /> Modelo de IA
              </label>
              <select
                value={modelo}
                onChange={(e) => onCambiarModelo(e.target.value as ModeloFireworksId)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              >
                {Object.values(MODELOS_FIREWORKS).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                {MODELOS_FIREWORKS[modelo].descripcion}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-300">
                  <KeyRound className="h-3.5 w-3.5 text-amber-400" /> API Key (opcional)
                </label>
                <input
                  type="password"
                  value={apiKeyOpcional}
                  onChange={(e) => onCambiarApiKey(e.target.value)}
                  placeholder="Usa .env o pégala aquí"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-[11px] text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Tope sesión (USD)
                </label>
                <input
                  type="number"
                  min={0.02}
                  max={3}
                  step={0.05}
                  value={topeUsd}
                  onChange={(e) => onCambiarTopeUsd(Math.max(0.02, Number(e.target.value) || 0.15))}
                  className="num-tabular w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-emerald-300 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={monitorAutomatico}
                onChange={(e) => onCambiarMonitorAutomatico(e.target.checked)}
                className="mt-0.5 accent-blue-500"
              />
              <span>
                <strong className="text-slate-100">Monitor de errores al cambiar lámina:</strong>{" "}
                cuando avanzas a la siguiente diapositiva, la IA revisa brevemente si dijiste algo
                incorrecto (~5 tokens si está todo bien).
              </span>
            </label>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
          <div className="text-[11px] text-slate-500">
            Voz (escuchar + voces de profesores): <strong className="text-emerald-400">$0.00</strong>{" "}
            vía Web Speech API (recomendado Chrome/Edge).
          </div>
          <button
            type="button"
            disabled={!presentacion}
            onClick={onIniciarDefensa}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-950/50 transition hover:bg-blue-500 disabled:opacity-40"
          >
            <Play className="h-4 w-4" /> Entrar al Auditorio 3D
          </button>
        </div>
      </div>
    </div>
  );
}
