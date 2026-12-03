import { useEffect, useState } from "react";
import { Delete, Lock, X } from "lucide-react";
import img1 from "../img/1.png";
import img2 from "../img/2.png";
import img3 from "../img/3.png";
import img4 from "../img/4.png";
import img5 from "../img/5.png";

const IMAGENES_HISTORIA = [img1, img2, img3, img4, img5];
export const PIN_SECRETO_CORRECTO = "6767";

interface PropsModalPin {
  onPinCorrecto: () => void;
  onCerrar: () => void;
}

export function ModalPinSecreto({ onPinCorrecto, onCerrar }: PropsModalPin) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const agregarDigito = (d: string) => {
    setError(false);
    setPin((prev) => {
      if (prev.length >= 4) return prev;
      const next = prev + d;
      if (next.length === 4) {
        if (next === PIN_SECRETO_CORRECTO) {
          window.setTimeout(() => onPinCorrecto(), 180);
        } else {
          window.setTimeout(() => {
            setError(true);
            setPin("");
          }, 220);
        }
      }
      return next;
    });
  };

  const borrar = () => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCerrar();
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        agregarDigito(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        borrar();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-xs rounded-2xl border border-pink-500/40 bg-[#100D16] p-6 shadow-[0_24px_80px_rgba(236,72,153,0.25)]">
        <button
          type="button"
          onClick={onCerrar}
          className="absolute right-4 top-4 rounded-lg border border-stone-800 bg-stone-900 p-1.5 text-stone-400 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-pink-500/40 bg-pink-500/15 text-pink-400">
            <Lock className="h-5 w-5" />
          </div>
          <div className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.25em] text-pink-400">
            ???
          </div>
          <h3 className="mt-1 text-base font-bold text-white">Ingresa el PIN</h3>
        </div>

        {/* 4 casillas de dígitos */}
        <div className="mt-5 flex justify-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border font-mono text-xl font-bold transition ${
                error
                  ? "border-red-500 bg-red-950/50 text-red-300"
                  : pin[i]
                    ? "border-pink-400 bg-pink-500/15 text-white"
                    : "border-stone-700 bg-black/50 text-stone-600"
              }`}
            >
              {pin[i] ? "•" : ""}
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-2.5 text-center font-mono text-[11px] font-bold text-red-400">
            PIN incorrecto
          </p>
        )}

        {/* Teclado numérico */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => agregarDigito(n)}
              className="rounded-xl border border-stone-800 bg-stone-900/90 py-3 font-mono text-base font-bold text-stone-100 transition hover:border-pink-500/50 hover:bg-stone-800 active:scale-95"
            >
              {n}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => agregarDigito("0")}
            className="rounded-xl border border-stone-800 bg-stone-900/90 py-3 font-mono text-base font-bold text-stone-100 transition hover:border-pink-500/50 hover:bg-stone-800 active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={borrar}
            className="flex items-center justify-center rounded-xl border border-stone-800 bg-stone-950 py-3 text-stone-400 transition hover:border-red-500/40 hover:text-red-300"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Reproductor INOMITIBLE de la historia en 5 imágenes (1.png -> 5.png)
 * con transiciones cinematográficas entre cada imagen.
 */
export function HistoriaImagenesInomitible({ onTerminar }: { onTerminar: () => void }) {
  const [indice, setIndice] = useState(0);
  const [visible, setVisible] = useState(false);

  // Bloquea cualquier tecla de escape o salto durante toda la historia
  useEffect(() => {
    const bloquear = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", bloquear, true);
    return () => window.removeEventListener("keydown", bloquear, true);
  }, []);

  useEffect(() => {
    // Fade-in de la imagen actual
    const tIn = window.setTimeout(() => setVisible(true), 80);
    // Fade-out antes de cambiar a la siguiente imagen
    const tOut = window.setTimeout(() => setVisible(false), 3400);
    // Avance a la siguiente imagen o fin de historia
    const tNext = window.setTimeout(() => {
      if (indice + 1 < IMAGENES_HISTORIA.length) {
        setIndice((i) => i + 1);
      } else {
        onTerminar();
      }
    }, 4100);

    return () => {
      window.clearTimeout(tIn);
      window.clearTimeout(tOut);
      window.clearTimeout(tNext);
    };
  }, [indice, onTerminar]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-black select-none">
      {/* Imagen actual con crossfade y zoom cinematográfico */}
      <div
        className={`relative flex h-full w-full items-center justify-center p-4 transition-all duration-700 ease-in-out ${
          visible ? "scale-100 opacity-100" : "scale-105 opacity-0"
        }`}
      >
        <img
          src={IMAGENES_HISTORIA[indice]}
          alt={`Historia ${indice + 1}`}
          draggable={false}
          className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-[0_0_90px_rgba(236,72,153,0.22)]"
        />
      </div>

      {/* Indicador discreto de progreso (sin botón omitir) */}
      <div className="pointer-events-none fixed bottom-6 inset-x-0 flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          {IMAGENES_HISTORIA.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === indice
                  ? "w-10 bg-pink-500 shadow-[0_0_10px_#ec4899]"
                  : i < indice
                    ? "w-4 bg-pink-500/40"
                    : "w-4 bg-stone-800"
              }`}
            />
          ))}
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-stone-500">
          {indice + 1} / {IMAGENES_HISTORIA.length}
        </span>
      </div>
    </div>
  );
}
