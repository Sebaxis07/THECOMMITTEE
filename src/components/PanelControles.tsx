import { useEffect, useState } from "react";
import { Keyboard, Mouse, RotateCcw, Volume2, Crosshair, Move } from "lucide-react";
import {
  CONTROLES_DEFECTO,
  formatearTecla,
  type AccionTecla,
  type ConfigControles
} from "../lib/controlesConfig";

interface Props {
  controles: ConfigControles;
  onCambiarControles: (nuevo: ConfigControles) => void;
  compacto?: boolean;
}

interface ItemTecla {
  accion: AccionTecla;
  etiqueta: string;
  nota?: string;
}

const GRUPOS: {
  titulo: string;
  icono: typeof Move;
  color: string;
  items: ItemTecla[];
}[] = [
  {
    titulo: "Movimiento y Escenario",
    icono: Move,
    color: "text-amber-400",
    items: [
      { accion: "avanzar", etiqueta: "Caminar adelante" },
      { accion: "retroceder", etiqueta: "Caminar atrás" },
      { accion: "izquierda", etiqueta: "Paso izquierda" },
      { accion: "derecha", etiqueta: "Paso derecha" },
      { accion: "interactuarPuerta", etiqueta: "Tocar puerta (mantener)" }
    ]
  },
  {
    titulo: "Presentador y Láser",
    icono: Crosshair,
    color: "text-red-400",
    items: [
      { accion: "laser", etiqueta: "Alternar láser rojo", nota: "También Clic Izq." },
      { accion: "laminaAnterior", etiqueta: "Lámina anterior", nota: "También ← o Rueda ↑" },
      { accion: "laminaSiguiente", etiqueta: "Lámina siguiente / Iniciar #1", nota: "También → o Clic Der." },
      { accion: "ruedaObjetos", etiqueta: "Rueda de objetos (Sandbox)", nota: "Mantener presionada" },
      { accion: "ruedaEmotes", etiqueta: "Rueda de emotes (Sandbox)", nota: "Mantener presionada" }
    ]
  },
  {
    titulo: "Audio y Micrófono",
    icono: Volume2,
    color: "text-emerald-400",
    items: [
      { accion: "muteMicrofono", etiqueta: "Alternar Micrófono (Mute / ON)" },
      { accion: "muteProfesores", etiqueta: "Silenciar voz de profesores" }
    ]
  }
];

export function PanelControles({ controles, onCambiarControles, compacto = false }: Props) {
  const [escuchandoAccion, setEscuchandoAccion] = useState<AccionTecla | null>(null);

  useEffect(() => {
    if (!escuchandoAccion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === "Escape") {
        setEscuchandoAccion(null);
        return;
      }
      onCambiarControles({
        ...controles,
        teclas: {
          ...controles.teclas,
          [escuchandoAccion]: e.code
        }
      });
      setEscuchandoAccion(null);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [escuchandoAccion, controles, onCambiarControles]);

  return (
    <div className={compacto ? "space-y-4" : "space-y-6"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Keyboard className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-300">
            Asignación de Teclas y Cámara
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setEscuchandoAccion(null);
            onCambiarControles({
              ...CONTROLES_DEFECTO,
              teclas: { ...CONTROLES_DEFECTO.teclas }
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700/80 bg-stone-900/90 px-3 py-1.5 text-[11px] font-semibold text-stone-300 transition hover:border-amber-500/50 hover:text-amber-200"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restablecer por defecto
        </button>
      </div>

      {/* Teclas remapeables */}
      <div className={`grid grid-cols-1 gap-4 ${compacto ? "md:grid-cols-2" : "lg:grid-cols-2"}`}>
        {GRUPOS.map((grupo) => {
          const Icono = grupo.icono;
          return (
            <div
              key={grupo.titulo}
              className="rounded-xl border border-stone-800/90 bg-[#0D0C12]/90 p-4"
            >
              <div className="mb-3 flex items-center gap-2 border-b border-stone-800/80 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-stone-300">
                <Icono className={`h-3.5 w-3.5 ${grupo.color}`} />
                <span>{grupo.titulo}</span>
              </div>

              <div className="space-y-2">
                {grupo.items.map((item) => {
                  const capturando = escuchandoAccion === item.accion;
                  return (
                    <div
                      key={item.accion}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-800/60 bg-black/30 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-stone-200">{item.etiqueta}</div>
                        {item.nota && (
                          <div className="text-[10px] text-stone-500">{item.nota}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEscuchandoAccion(capturando ? null : item.accion)
                        }
                        className={`min-w-[84px] shrink-0 rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                          capturando
                            ? "animate-pulse border-red-500 bg-red-500/20 text-red-200"
                            : "border-stone-700 bg-stone-900 text-amber-300 hover:border-amber-500/60 hover:bg-stone-800"
                        }`}
                      >
                        {capturando ? "Pulsa tecla…" : formatearTecla(controles.teclas[item.accion])}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Cámara y Mouse */}
        <div className="rounded-xl border border-stone-800/90 bg-[#0D0C12]/90 p-4">
          <div className="mb-3 flex items-center gap-2 border-b border-stone-800/80 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-stone-300">
            <Mouse className="h-3.5 w-3.5 text-amber-400" />
            <span>Mouse y Desplazamiento</span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-stone-300">Sensibilidad del mouse</span>
                <span className="num-tabular font-mono font-bold text-amber-300">
                  {controles.sensibilidadMouse.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.1}
                value={controles.sensibilidadMouse}
                onChange={(e) =>
                  onCambiarControles({
                    ...controles,
                    sensibilidadMouse: Number(e.target.value)
                  })
                }
                className="w-full accent-amber-500"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-stone-300">Velocidad al caminar</span>
                <span className="num-tabular font-mono font-bold text-amber-300">
                  {controles.velocidadCaminar.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.1}
                value={controles.velocidadCaminar}
                onChange={(e) =>
                  onCambiarControles({
                    ...controles,
                    velocidadCaminar: Number(e.target.value)
                  })
                }
                className="w-full accent-amber-500"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-stone-800/70 bg-black/30 px-3 py-2.5 text-xs text-stone-200">
              <span>Invertir eje vertical del mouse (Y)</span>
              <input
                type="checkbox"
                checked={controles.invertirEjeY}
                onChange={(e) =>
                  onCambiarControles({
                    ...controles,
                    invertirEjeY: e.target.checked
                  })
                }
                className="h-4 w-4 accent-amber-500"
              />
            </label>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-stone-500">
        Haz clic en cualquier tecla para reasignarla (presiona <kbd className="rounded bg-stone-800 px-1 py-0.5 font-mono text-[10px] text-stone-300">ESC</kbd> para cancelar). Los cambios se guardan automáticamente en este navegador.
      </p>
    </div>
  );
}
