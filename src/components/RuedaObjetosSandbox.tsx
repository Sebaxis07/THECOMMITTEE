import type { TipoObjetoSandbox } from "../lib/salasTipos";

export interface OpcionRuedaSandbox {
  id: TipoObjetoSandbox;
  emoji: string;
  nombre: string;
  sub: string;
  color: string;
}

export const OPCIONES_RUEDA_SANDBOX: OpcionRuedaSandbox[] = [
  { id: "laser", emoji: "🔴", nombre: "Láser", sub: "Presentar normal", color: "#EF4444" },
  { id: "tomate", emoji: "🍅", nombre: "Tomate", sub: "Splat rojo", color: "#DC2626" },
  { id: "zapato", emoji: "👟", nombre: "Zapato", sub: "Giro veloz", color: "#3B82F6" },
  { id: "avion", emoji: "✈️", nombre: "Avión", sub: "Vuelo rápido", color: "#38BDF8" },
  { id: "cafe", emoji: "☕", nombre: "Café", sub: "Salpicadura", color: "#D97706" },
  { id: "golpe", emoji: "🖐️", nombre: "Golpear", sub: "Cuerpo a cuerpo", color: "#EC4899" }
];

interface Props {
  abierta: boolean;
  seleccionado: TipoObjetoSandbox;
  onSeleccionar: (obj: TipoObjetoSandbox) => void;
  teclaRueda: string;
}

export function RuedaObjetosSandbox({
  abierta,
  seleccionado,
  onSeleccionar,
  teclaRueda
}: Props) {
  if (!abierta) return null;

  const radio = 112;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-[2px]">
      <div className="relative flex h-[320px] w-[320px] items-center justify-center">
        {/* Anillo base */}
        <div className="pointer-events-none absolute inset-4 rounded-full border-2 border-amber-500/35 bg-[#0B0A11]/85 shadow-[0_0_80px_rgba(245,158,11,0.18)]" />

        {/* Centro informativo */}
        <div className="pointer-events-none z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-stone-700 bg-[#12101A] text-center shadow-inner">
          <span className="text-2xl">
            {OPCIONES_RUEDA_SANDBOX.find((o) => o.id === seleccionado)?.emoji ?? "🔴"}
          </span>
          <span className="mt-0.5 text-[11px] font-bold text-white">
            {OPCIONES_RUEDA_SANDBOX.find((o) => o.id === seleccionado)?.nombre}
          </span>
          <span className="font-mono text-[9px] text-amber-400">Suelta {teclaRueda}</span>
        </div>

        {/* 6 sectores radiales */}
        {OPCIONES_RUEDA_SANDBOX.map((op, idx) => {
          const ang = (idx / OPCIONES_RUEDA_SANDBOX.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(ang) * radio;
          const y = Math.sin(ang) * radio;
          const activo = seleccionado === op.id;

          return (
            <button
              key={op.id}
              type="button"
              onMouseEnter={() => onSeleccionar(op.id)}
              onClick={() => onSeleccionar(op.id)}
              style={{
                transform: `translate(${x}px, ${y}px)`
              }}
              className={`absolute flex h-20 w-20 flex-col items-center justify-center rounded-2xl border transition duration-150 ${
                activo
                  ? "scale-110 border-amber-400 bg-amber-500/25 text-white shadow-[0_0_24px_rgba(245,158,11,0.45)]"
                  : "border-stone-700/90 bg-[#151320]/95 text-stone-300 hover:border-amber-400/60"
              }`}
            >
              <span className="text-2xl leading-none">{op.emoji}</span>
              <span className="mt-1 text-[11px] font-bold leading-tight">{op.nombre}</span>
              <span className="font-mono text-[9px] text-stone-400">[{idx + 1}]</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
