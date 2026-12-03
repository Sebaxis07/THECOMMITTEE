import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

/**
 * Fondo arquitectónico y teatral compartido por las pantallas de menú:
 * foco cenital cálido de auditorio, retícula fina y haz láser rojo sutil.
 */
export function FondoEscenarioMenu({ children }: Props) {
  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[#08070B] text-stone-100">
      {/* Foco cenital ámbar de escenario */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 50% -8%, rgba(245, 158, 11, 0.16), transparent 68%), radial-gradient(circle at 86% 84%, rgba(239, 68, 68, 0.09), transparent 45%)"
        }}
      />

      {/* Retícula arquitectónica sutil */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f5f5f4 1px, transparent 1px), linear-gradient(to bottom, #f5f5f4 1px, transparent 1px)",
          backgroundSize: "48px 48px"
        }}
      />

      {/* Línea láser horizontal sutil */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/70 to-transparent"
      />

      {/* Contenido */}
      <div className="relative z-10 flex h-full w-full flex-col overflow-y-auto">{children}</div>
    </div>
  );
}
