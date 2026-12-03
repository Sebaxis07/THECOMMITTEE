import { useRef, useState } from "react";
import {
  Check,
  FileUp,
  FolderOpen,
  Loader2,
  Pencil,
  Star,
  Trash2,
  X
} from "lucide-react";
import {
  cargarPdfDesdeArchivo,
  crearPresentacionDemo,
  type PresentacionCargada
} from "../lib/pdfLector";
import type { ProyectoGuardado } from "../lib/proyectosStorage";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

interface Props {
  proyectos: ProyectoGuardado[];
  proyectoActivoId: string | null;
  onGuardarNuevoProyecto: (presentacion: PresentacionCargada, titulo?: string) => Promise<void>;
  onSeleccionarProyecto: (proyecto: ProyectoGuardado) => Promise<void>;
  onRenombrarProyecto: (id: string, nuevoTitulo: string) => Promise<void>;
  onEliminarProyecto: (id: string) => Promise<void>;
}

function formatearFecha(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("es-CL", {
      day: "2-digit",
      month: "short"
    });
  } catch {
    return "";
  }
}

export function PanelProyectos({
  proyectos,
  proyectoActivoId,
  onGuardarNuevoProyecto,
  onSeleccionarProyecto,
  onRenombrarProyecto,
  onEliminarProyecto
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [cargando, setCargando] = useState(false);
  const [progreso, setProgreso] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [tituloTemp, setTituloTemp] = useState("");

  async function handleArchivo(file: File | undefined) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Sube un archivo .pdf (en PowerPoint o Canva: Exportar → PDF).");
      return;
    }
    setError(null);
    setCargando(true);
    setProgreso("Leyendo PDF…");
    try {
      const cargada = await cargarPdfDesdeArchivo(file, (a, t) =>
        setProgreso(`Procesando lámina ${a} / ${t}…`)
      );
      await onGuardarNuevoProyecto(cargada);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setCargando(false);
      setProgreso("");
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function guardarRenombre(id: string) {
    if (tituloTemp.trim()) {
      await onRenombrarProyecto(id, tituloTemp.trim());
    }
    setEditandoId(null);
    setTituloTemp("");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 pr-8">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">
            BIBLIOTECA LOCAL · GUARDADO AUTOMÁTICO
          </div>
          <h2 className="font-game text-3xl font-extrabold uppercase text-white">
            MIS PRESENTACIONES ({proyectos.length})
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => void handleArchivo(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={cargando}
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              inputRef.current?.click();
            }}
            className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-3.5 py-2 font-game text-base font-extrabold uppercase tracking-wider text-stone-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {cargando ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileUp className="h-4 w-4" />
            )}
            {cargando ? progreso : "+ SUBIR PDF"}
          </button>
        </div>
      </div>

      <p className="font-mono text-[10px] text-stone-400">
        Sube tu presentación una sola vez y quedará guardada en este navegador. Para PowerPoint o
        Canva, expórtala a <strong className="text-stone-200">.PDF</strong> para mantener tus
        fuentes intactas.
      </p>

      {error && (
        <div className="border-l-4 border-red-500 bg-red-950/75 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      )}

      {proyectos.length === 0 ? (
        <div className="game-cut-sm flex flex-col items-center justify-center gap-3 border border-dashed border-stone-700 bg-black/40 p-8 text-center">
          <FolderOpen className="h-9 w-9 text-stone-500" />
          <div>
            <div className="font-game text-xl font-extrabold uppercase text-stone-200">
              AÚN NO TIENES PRESENTACIONES GUARDADAS
            </div>
            <p className="mt-1 text-xs text-stone-400">
              Sube tu archivo PDF y quedará listo para todas tus defensas sin volver a cargarlo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              reproducirClickMenu();
              void onGuardarNuevoProyecto(crearPresentacionDemo(), "Demo Pensión Señora Miriam");
            }}
            className="hud-glass game-cut-sm px-4 py-2 font-mono text-[11px] font-bold uppercase text-amber-300 hover:border-amber-400"
          >
            + GUARDAR PRESENTACIÓN DEMO (3 LÁMINAS)
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {proyectos.map((p) => {
            const esActiva = p.id === proyectoActivoId || p.esPredeterminado;
            const editando = editandoId === p.id;
            return (
              <div
                key={p.id}
                className={`game-cut-sm flex flex-col overflow-hidden border transition ${
                  esActiva
                    ? "border-amber-400 bg-amber-500/10 shadow-[0_0_24px_rgba(245,158,11,0.16)]"
                    : "border-white/10 bg-black/55 hover:border-white/25"
                }`}
              >
                {/* Miniatura de la Diapositiva 1 */}
                <button
                  type="button"
                  onClick={() => {
                    reproducirClickMenu();
                    void onSeleccionarProyecto(p);
                  }}
                  className="relative aspect-video w-full overflow-hidden bg-stone-950 text-left"
                >
                  {p.miniaturaDataUrl ? (
                    <img
                      src={p.miniaturaDataUrl}
                      alt={p.titulo}
                      className="h-full w-full object-cover transition duration-200 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-stone-500">
                      SIN VISTA PREVIA
                    </div>
                  )}
                  <span className="absolute bottom-1.5 right-1.5 bg-black/80 px-1.5 py-0.5 font-mono text-[9px] font-bold text-stone-200">
                    {p.totalLaminas} LÁMINAS
                  </span>
                  {esActiva && (
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 bg-amber-500 px-2 py-0.5 font-mono text-[9px] font-extrabold uppercase text-stone-950">
                      <Star className="h-2.5 w-2.5 fill-current" /> ACTIVA
                    </span>
                  )}
                </button>

                {/* Información y acciones */}
                <div className="flex flex-1 flex-col justify-between gap-2 p-3">
                  {editando ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        autoFocus
                        value={tituloTemp}
                        onChange={(e) => setTituloTemp(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void guardarRenombre(p.id);
                          if (e.key === "Escape") setEditandoId(null);
                        }}
                        className="flex-1 border border-amber-400 bg-black px-2 py-1 text-xs text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void guardarRenombre(p.id)}
                        className="bg-emerald-500 p-1 text-stone-950"
                        title="Guardar nombre"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditandoId(null)}
                        className="bg-white/10 p-1 text-stone-300"
                        title="Cancelar"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="truncate font-game text-lg font-extrabold uppercase leading-tight text-white">
                        {p.titulo}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between font-mono text-[9px] text-stone-400">
                        <span className="truncate">{p.nombreArchivo}</span>
                        <span className="shrink-0 pl-2">{formatearFecha(p.actualizadoEn)}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-1.5 border-t border-white/10 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        reproducirClickMenu();
                        void onSeleccionarProyecto(p);
                      }}
                      className={`flex-1 py-1 font-mono text-[10px] font-bold uppercase transition ${
                        esActiva
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/10 text-stone-200 hover:bg-amber-500 hover:text-stone-950"
                      }`}
                    >
                      {esActiva ? "★ PREDETERMINADA" : "USAR PROYECTO"}
                    </button>

                    <button
                      type="button"
                      title="Renombrar proyecto"
                      onClick={() => {
                        reproducirClickMenu();
                        setEditandoId(p.id);
                        setTituloTemp(p.titulo);
                      }}
                      className="bg-white/5 p-1.5 text-stone-300 hover:bg-white/15 hover:text-amber-300"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      title="Eliminar proyecto"
                      onClick={() => {
                        reproducirClickMenu();
                        void onEliminarProyecto(p.id);
                      }}
                      className="bg-white/5 p-1.5 text-stone-400 hover:bg-red-500/25 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
