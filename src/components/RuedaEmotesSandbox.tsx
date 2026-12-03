import type { TipoEmoteSandbox } from "../lib/salasTipos";

export interface OpcionEmoteSandbox {
  id: TipoEmoteSandbox;
  emoji: string;
  nombre: string;
}

export const OPCIONES_EMOTES_SANDBOX: OpcionEmoteSandbox[] = [
  { id: "pulgar", emoji: "👍", nombre: "Pulgar Arriba" },
  { id: "dedo_medio", emoji: "🖕", nombre: "Dedo Medio" },
  { id: "saludar", emoji: "👋", nombre: "Saludar" },
  { id: "aplaudir", emoji: "👏", nombre: "Aplaudir" },
  { id: "bailar", emoji: "💃", nombre: "Bailar" },
  { id: "saludo_militar", emoji: "🫡", nombre: "Saludo" }
];

interface Props {
  abierta: boolean;
  seleccionado: TipoEmoteSandbox | null;
  onSeleccionar: (emote: TipoEmoteSandbox) => void;
  onDisparar: (emote: TipoEmoteSandbox) => void;
  teclaRueda: string;
}

export function RuedaEmotesSandbox({
  abierta,
  seleccionado,
  onSeleccionar,
  onDisparar,
  teclaRueda
}: Props) {
  if (!abierta) return null;

  const radio = 112;
  const infoActual = OPCIONES_EMOTES_SANDBOX.find((e) => e.id === seleccionado);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
      <div className="relative flex h-[320px] w-[320px] items-center justify-center">
        <div className="pointer-events-none absolute inset-4 rounded-full border-2 border-pink-500/40 bg-[#0B0A11]/88 shadow-[0_0_80px_rgba(236,72,153,0.22)]" />

        <div className="pointer-events-none z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-stone-700 bg-[#12101A] text-center">
          <span className="text-2xl">{infoActual?.emoji ?? "✨"}</span>
          <span className="mt-0.5 text-[10px] font-bold text-white">
            {infoActual?.nombre ?? "Emotes"}
          </span>
          <span className="font-mono text-[9px] text-pink-400">Suelta {teclaRueda}</span>
        </div>

        {OPCIONES_EMOTES_SANDBOX.map((op, idx) => {
          const ang = (idx / OPCIONES_EMOTES_SANDBOX.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(ang) * radio;
          const y = Math.sin(ang) * radio;
          const activo = seleccionado === op.id;

          return (
            <button
              key={op.id}
              type="button"
              onMouseEnter={() => onSeleccionar(op.id)}
              onClick={() => onDisparar(op.id)}
              style={{ transform: `translate(${x}px, ${y}px)` }}
              className={`absolute flex h-20 w-20 flex-col items-center justify-center rounded-2xl border transition duration-150 ${
                activo
                  ? "scale-110 border-pink-400 bg-pink-500/25 text-white shadow-[0_0_24px_rgba(236,72,153,0.45)]"
                  : "border-stone-700/90 bg-[#151320]/95 text-stone-300 hover:border-pink-400/60"
              }`}
            >
              <span className="text-2xl leading-none">{op.emoji}</span>
              <span className="mt-1 text-[10px] font-bold leading-tight">{op.nombre}</span>
              <span className="font-mono text-[9px] text-stone-400">[{idx + 1}]</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
