import {
  Award,
  Calendar,
  Clock,
  Download,
  Eye,
  FileText,
  MessageSquare,
  Trash2
} from "lucide-react";
import {
  calcularRangoBoleta,
  descargarBoletaArchivo,
  type BoletaGuardada
} from "../lib/boletasStorage";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";
import { formatearMMSS } from "../lib/tiemposDefensa";

interface Props {
  boletas: BoletaGuardada[];
  onVerBoleta: (boleta: BoletaGuardada) => void;
  onEliminarBoleta: (id: string) => void;
}

export function PanelBoletas({ boletas, onVerBoleta, onEliminarBoleta }: Props) {
  const conNota = boletas.filter((b) => b.historial.length > 0);
  const mejorNota =
    conNota.length > 0 ? Math.max(...conNota.map((b) => b.promedioNota)) : null;
  const promedioHistorico =
    conNota.length > 0
      ? conNota.reduce((acc, b) => acc + b.promedioNota, 0) / conNota.length
      : null;

  return (
    <div className="space-y-4">
      <div className="border-b border-white/10 pb-3">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400">
          HISTORIAL DE EVALUACIONES · LOCAL
        </div>
        <h2 className="font-game text-3xl font-extrabold uppercase text-white">
          MIS BOLETAS ({boletas.length})
        </h2>
      </div>

      {/* Resumen estadístico */}
      {boletas.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          <div className="border border-white/10 bg-black/55 px-3 py-2 text-center">
            <div className="font-mono text-[9px] uppercase text-stone-400">ENSAYOS</div>
            <div className="font-game num-tabular text-2xl font-extrabold text-white">
              {boletas.length}
            </div>
          </div>
          <div className="border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-center">
            <div className="font-mono text-[9px] uppercase text-amber-300">MEJOR NOTA</div>
            <div className="font-game num-tabular text-2xl font-extrabold text-amber-300">
              {mejorNota !== null ? mejorNota.toFixed(1) : "—"}
            </div>
          </div>
          <div className="border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-center">
            <div className="font-mono text-[9px] uppercase text-emerald-300">PROMEDIO</div>
            <div className="font-game num-tabular text-2xl font-extrabold text-emerald-300">
              {promedioHistorico !== null ? promedioHistorico.toFixed(1) : "—"}
            </div>
          </div>
        </div>
      )}

      {boletas.length === 0 ? (
        <div className="border border-dashed border-stone-800 bg-black/35 p-8 text-center">
          <Award className="mx-auto mb-2 h-8 w-8 text-stone-600" />
          <div className="font-mono text-xs font-bold uppercase text-stone-400">
            AÚN NO TIENES BOLETAS GUARDADAS
          </div>
          <p className="mt-1 font-mono text-[10px] text-stone-500">
            Al finalizar cualquier defensa, tu boleta se guardará automáticamente aquí para que
            puedas revisar tu progreso o exportarla.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {boletas.map((b) => {
            const rango = calcularRangoBoleta(b.promedioNota, b.historial.length > 0);
            const fechaTexto = new Date(b.creadaEn).toLocaleString("es-CL", {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit"
            });

            return (
              <div
                key={b.id}
                className="game-cut-sm flex flex-col gap-3 border border-white/10 bg-black/60 p-3.5 transition hover:border-amber-400/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`game-cut-sm flex h-12 w-12 shrink-0 flex-col items-center justify-center border ${rango.colorBorde}`}
                    >
                      <span className="font-mono text-[7px] uppercase text-stone-400">RANGO</span>
                      <span
                        className={`font-game text-2xl font-extrabold leading-none ${rango.colorTexto}`}
                      >
                        {b.rangoLetra}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-white">{b.nombreSala}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[10px] text-stone-400">
                        <span className="inline-flex items-center gap-1 truncate">
                          <FileText className="h-3 w-3 text-amber-400" />
                          <span className="max-w-[160px] truncate">{b.nombrePdf}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {fechaTexto}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px]">
                        <span className="inline-flex items-center gap-1 text-cyan-300">
                          <Clock className="h-3 w-3" /> {formatearMMSS(b.resumenTemporal.tiempoTotalSeg)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-stone-300">
                          <MessageSquare className="h-3 w-3" /> {b.historial.length} preg.
                        </span>
                        <span className={`font-bold ${rango.colorTexto}`}>{b.rangoEtiqueta}</span>
                      </div>
                    </div>
                  </div>

                  {b.historial.length > 0 && (
                    <div className="num-tabular shrink-0 border border-amber-500/35 bg-black/75 px-2.5 py-1 text-center">
                      <div className="font-mono text-[8px] uppercase text-amber-400">NOTA</div>
                      <div className="font-game text-2xl font-extrabold leading-none text-white">
                        {b.promedioNota.toFixed(1)}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-white/10 pt-2.5">
                  <button
                    type="button"
                    onMouseEnter={reproducirHoverMenu}
                    onClick={() => {
                      reproducirClickMenu();
                      onVerBoleta(b);
                    }}
                    className="game-cut-sm inline-flex items-center gap-1.5 bg-amber-500 px-3.5 py-1.5 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-amber-400"
                  >
                    <Eye className="h-3.5 w-3.5" /> VER BOLETA
                  </button>

                  <button
                    type="button"
                    onMouseEnter={reproducirHoverMenu}
                    onClick={() => {
                      reproducirClickMenu();
                      descargarBoletaArchivo(b);
                    }}
                    title="Descargar boleta en archivo .txt"
                    className="hud-glass game-cut-sm inline-flex items-center gap-1 px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-emerald-400 hover:text-emerald-300"
                  >
                    <Download className="h-3.5 w-3.5" /> .TXT
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      reproducirClickMenu();
                      onEliminarBoleta(b.id);
                    }}
                    title="Eliminar boleta del historial"
                    className="border border-rose-500/30 bg-rose-950/50 p-1.5 text-rose-300 hover:bg-rose-900/70"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
