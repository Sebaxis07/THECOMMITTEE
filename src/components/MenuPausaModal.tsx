import { useState } from "react";
import {
  Camera,
  LogOut,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX
} from "lucide-react";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

interface Props {
  nombreSala?: string;
  etiquetaModo: string;
  tiempoTexto: string;
  silenciado: boolean;
  microfonoActivo: boolean;
  modoCamara?: "primera_persona" | "expositor" | string;
  puedeCambiarCamara?: boolean;
  onReanudar: () => void;
  onAbrirControles: () => void;
  onToggleSilenciado: () => void;
  onToggleMicrofono: () => void;
  onCambiarCamara?: () => void;
  onSalirPartida: () => void;
}

/**
 * Menú de Pausa táctico in-game activado con [ESC] en todos los modos de THE COMMITTEE.
 */
export function MenuPausaModal({
  nombreSala,
  etiquetaModo,
  tiempoTexto,
  silenciado,
  microfonoActivo,
  modoCamara = "primera_persona",
  puedeCambiarCamara = true,
  onReanudar,
  onAbrirControles,
  onToggleSilenciado,
  onToggleMicrofono,
  onCambiarCamara,
  onSalirPartida
}: Props) {
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);
  const [enPantallaCompleta, setEnPantallaCompleta] = useState(
    typeof document !== "undefined" && Boolean(document.fullscreenElement)
  );

  async function toggleFullscreen() {
    reproducirClickMenu();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setEnPantallaCompleta(true);
      } else {
        await document.exitFullscreen();
        setEnPantallaCompleta(false);
      }
    } catch {
      // noop
    }
  }

  return (
    <div
      onClick={onReanudar}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="game-cut w-full max-w-md overflow-hidden border border-amber-400/45 bg-[#090810]/96 shadow-[0_30px_110px_rgba(0,0,0,0.95)]"
      >
        {/* Cabecera */}
        <div className="border-b border-white/10 bg-gradient-to-r from-amber-500/20 via-[#12101B] to-transparent px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] font-extrabold uppercase tracking-[0.26em] text-amber-400">
              THE COMMITTEE // PAUSA
            </span>
            <span className="border border-white/15 bg-black/60 px-2 py-0.5 font-mono text-[10px] font-bold text-stone-300">
              {tiempoTexto}
            </span>
          </div>
          <h2 className="font-game mt-1 text-4xl font-extrabold uppercase leading-none text-white">
            MENÚ DE PAUSA
          </h2>
          <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] uppercase text-stone-400">
            <span className="text-amber-300">{etiquetaModo}</span>
            {nombreSala && (
              <>
                <span>·</span>
                <span className="truncate">{nombreSala}</span>
              </>
            )}
          </div>
        </div>

        {/* Botones principales */}
        <div className="space-y-2.5 p-6">
          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onReanudar();
            }}
            className="game-cut-sm flex w-full items-center justify-between bg-amber-500 px-5 py-3 font-game text-2xl font-extrabold uppercase tracking-wider text-stone-950 shadow-[0_0_28px_rgba(245,158,11,0.35)] transition hover:bg-amber-400"
          >
            <span className="inline-flex items-center gap-2.5">
              <Play className="h-5 w-5 fill-current" /> REANUDAR PARTIDA
            </span>
            <span className="font-mono text-[10px] font-extrabold text-stone-900">[ESC]</span>
          </button>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onAbrirControles();
            }}
            className="game-cut-sm flex w-full items-center justify-between border border-white/12 bg-black/60 px-4 py-2.5 text-left font-mono text-xs font-bold uppercase text-stone-200 transition hover:border-amber-400/60 hover:text-amber-300"
          >
            <span className="inline-flex items-center gap-2.5">
              <SlidersHorizontal className="h-4 w-4 text-amber-400" /> CONTROLES Y TECLADO
            </span>
            <span className="text-[10px] text-stone-500">CONFIGURAR</span>
          </button>

          {/* Ajustes rápidos en 2 columnas */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onToggleSilenciado();
              }}
              className={`game-cut-sm flex items-center justify-center gap-2 border px-3 py-2.5 font-mono text-[10px] font-bold uppercase transition ${
                silenciado
                  ? "border-red-500/45 bg-red-950/50 text-red-200"
                  : "border-white/12 bg-black/60 text-stone-200 hover:border-amber-400/50"
              }`}
            >
              {silenciado ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-red-400" /> VOZ IA OFF
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> VOZ IA ON
                </>
              )}
            </button>

            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                onToggleMicrofono();
              }}
              className={`game-cut-sm flex items-center justify-center gap-2 border px-3 py-2.5 font-mono text-[10px] font-bold uppercase transition ${
                microfonoActivo
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-white/12 bg-black/60 text-stone-300 hover:border-amber-400/50"
              }`}
            >
              {microfonoActivo ? (
                <>
                  <Mic className="h-3.5 w-3.5 text-emerald-400" /> MICRÓFONO ON
                </>
              ) : (
                <>
                  <MicOff className="h-3.5 w-3.5 text-stone-400" /> MICRÓFONO OFF
                </>
              )}
            </button>

            {puedeCambiarCamara && onCambiarCamara && (
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  onCambiarCamara();
                }}
                className="game-cut-sm flex items-center justify-center gap-2 border border-white/12 bg-black/60 px-3 py-2.5 font-mono text-[10px] font-bold uppercase text-stone-200 transition hover:border-amber-400/50"
              >
                <Camera className="h-3.5 w-3.5 text-amber-400" />
                {modoCamara === "primera_persona" ? "1ª PERSONA" : "CÁMARA SALA"}
              </button>
            )}

            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => void toggleFullscreen()}
              className={`game-cut-sm flex items-center justify-center gap-2 border border-white/12 bg-black/60 px-3 py-2.5 font-mono text-[10px] font-bold uppercase text-stone-200 transition hover:border-amber-400/50 ${
                !(puedeCambiarCamara && onCambiarCamara) ? "col-span-2" : ""
              }`}
            >
              {enPantallaCompleta ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5 text-emerald-400" /> VENTANA
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-amber-400" /> PANTALLA FULL
                </>
              )}
            </button>
          </div>

          {/* Salir de la partida con confirmación segura */}
          <div className="border-t border-white/10 pt-3">
            {!confirmandoSalida ? (
              <button
                type="button"
                onMouseEnter={reproducirHoverMenu}
                onClick={() => {
                  reproducirClickMenu();
                  setConfirmandoSalida(true);
                }}
                className="game-cut-sm flex w-full items-center justify-center gap-2 border border-red-500/40 bg-red-950/45 px-4 py-2.5 font-mono text-xs font-extrabold uppercase text-red-200 transition hover:border-red-400 hover:bg-red-900/55"
              >
                <LogOut className="h-4 w-4" /> SALIR AL MENÚ PRINCIPAL
              </button>
            ) : (
              <div className="space-y-2 border border-red-500/50 bg-red-950/60 p-3">
                <div className="text-center font-mono text-[10px] font-bold uppercase text-red-200">
                  ¿Salir de la partida actual y volver al menú?
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      reproducirClickMenu();
                      setConfirmandoSalida(false);
                    }}
                    className="game-cut-sm border border-white/15 bg-black/60 py-1.5 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-white/40"
                  >
                    CANCELAR
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reproducirClickMenu();
                      onSalirPartida();
                    }}
                    className="game-cut-sm bg-red-600 py-1.5 font-mono text-[10px] font-extrabold uppercase text-white hover:bg-red-500"
                  >
                    SÍ, SALIR
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
