import { useEffect, useState } from "react";
import {
  KeyRound,
  Loader2,
  LogIn,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  User,
  UserPlus
} from "lucide-react";
import logoTheCommittee from "../img/logo-the-committee.png";
import {
  iniciarSesionSocial,
  registrarCuentaSocial
} from "../lib/socialCliente";
import type { UsuarioSocialPublico } from "../lib/socialTipos";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

interface Props {
  onAutenticado: (usuario: UsuarioSocialPublico) => void;
  onAbrirControles: () => void;
}

/**
 * Pantalla de Título de Videojuego con Registro (alias#XXXX y contraseña)
 * e Inicio de Sesión, flotando sobre el escenario 3D vivo con tu avatar iluminado.
 */
export function PantallaBienvenida({ onAutenticado, onAbrirControles }: Props) {
  const [modo, setModo] = useState<"registro" | "login">("registro");
  const [password, setPassword] = useState("");
  const [alias, setAlias] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enPantallaCompleta, setEnPantallaCompleta] = useState(
    Boolean(document.fullscreenElement)
  );

  useEffect(() => {
    const onFsChange = () => setEnPantallaCompleta(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  async function togglePantallaCompleta() {
    reproducirClickMenu();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // noop
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    reproducirClickMenu();
    setError(null);
    setCargando(true);
    try {
      const usuario =
        modo === "registro"
          ? await registrarCuentaSocial({ alias, password })
          : await iniciarSesionSocial({ alias, password });
      onAutenticado(usuario);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setCargando(false);
    }
  }

  const aliasPreview = alias.trim().replace(/#/g, "").toUpperCase() || "TU_ALIAS";

  return (
    <div className="pointer-events-none relative z-10 flex h-full w-full flex-col justify-between">
      {/* Viñeta lateral izquierda para legibilidad sobre el 3D */}
      <div className="game-vignette-left pointer-events-none fixed inset-0 z-0" />

      {/* HUD Superior estilo consola */}
      <div className="pointer-events-auto relative z-10 flex items-center justify-between px-7 py-6 md:px-12">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500 shadow-[0_0_12px_#ef4444]" />
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.26em] text-stone-400">
            TIHI84 · BUILD 3D ONLINE
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={() => {
              reproducirClickMenu();
              onAbrirControles();
            }}
            className="game-cut-sm inline-flex items-center gap-1.5 border border-white/10 bg-black/55 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-stone-200 backdrop-blur-sm transition hover:bg-amber-500/20 hover:text-amber-300"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" /> Controles
          </button>

          <button
            type="button"
            onMouseEnter={reproducirHoverMenu}
            onClick={togglePantallaCompleta}
            className={`game-cut-sm inline-flex items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-wider backdrop-blur-sm transition ${
              enPantallaCompleta
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500 text-stone-950 hover:bg-amber-400"
            }`}
          >
            {enPantallaCompleta ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" /> Pantalla Completa ON
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" /> Pantalla Completa
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bloque Título + Registro / Login estilo AAA izquierda */}
      <div className="pointer-events-auto relative z-10 px-7 pb-10 md:px-14 md:pb-14">
        <div className="max-w-md">
          <div className="inline-flex items-center gap-2 border-l-4 border-amber-400 pl-3 font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-amber-400">
            SIMULADOR DE DEFENSA DE TÍTULO
          </div>

          <div className="mt-2 select-none">
            <img
              src={logoTheCommittee}
              alt="THE COMMITTEE"
              className="w-72 max-w-full object-contain drop-shadow-[0_10px_28px_rgba(245,158,11,0.25)] sm:w-80"
              style={{
                maskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 100%)"
              }}
            />
          </div>
          <h1 className="sr-only">THE COMMITTEE</h1>
          <div className="font-game -mt-1 text-lg font-bold uppercase tracking-[0.16em] text-stone-300">
            PENSIÓN SEÑORA MIRIAM · PAPOSO
          </div>

          {/* Selector Registro / Iniciar Sesión */}
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                setModo("registro");
                setError(null);
              }}
              className={`game-cut-sm py-2.5 font-game text-lg font-extrabold uppercase tracking-wider transition ${
                modo === "registro"
                  ? "bg-amber-500 text-stone-950"
                  : "border border-white/10 bg-black/60 text-stone-300 hover:border-amber-400/50"
              }`}
            >
              CREAR CUENTA
            </button>
            <button
              type="button"
              onMouseEnter={reproducirHoverMenu}
              onClick={() => {
                reproducirClickMenu();
                setModo("login");
                setError(null);
              }}
              className={`game-cut-sm py-2.5 font-game text-lg font-extrabold uppercase tracking-wider transition ${
                modo === "login"
                  ? "bg-amber-500 text-stone-950"
                  : "border border-white/10 bg-black/60 text-stone-300 hover:border-amber-400/50"
              }`}
            >
              INICIAR SESIÓN
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            {error && (
              <div className="border-l-4 border-red-500 bg-red-950/85 px-3.5 py-2 text-xs font-medium text-red-200 backdrop-blur-md">
                {error}
              </div>
            )}

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                  <User className="h-3 w-3 text-amber-400" />{" "}
                  {modo === "registro" ? "ALIAS DE JUGADOR" : "ALIAS O ALIAS#ID"}
                </label>
                {modo === "registro" && (
                  <span className="font-mono text-[10px] font-bold text-amber-300">
                    ID: {aliasPreview}#????
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                minLength={2}
                maxLength={modo === "registro" ? 20 : 26}
                value={alias}
                onChange={(e) =>
                  setAlias(modo === "registro" ? e.target.value.replace(/#/g, "") : e.target.value)
                }
                placeholder={modo === "registro" ? "SEBASTIAN" : "SEBASTIAN o SEBASTIAN#4821"}
                className="w-full border-b-2 border-stone-600 bg-black/55 px-3.5 py-2.5 font-mono text-sm font-bold uppercase tracking-wider text-white placeholder-stone-600 backdrop-blur-sm transition focus:border-amber-400 focus:bg-black/75 focus:outline-none"
              />
              {modo === "registro" && (
                <div className="mt-1 font-mono text-[9px] text-stone-400">
                  Se generará un #tag de 4 dígitos único para agregarte como amigo.
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400">
                <KeyRound className="h-3 w-3 text-amber-400" /> CONTRASEÑA
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border-b-2 border-stone-600 bg-black/55 px-3.5 py-2.5 font-mono text-sm text-white placeholder-stone-600 backdrop-blur-sm transition focus:border-amber-400 focus:bg-black/75 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              onMouseEnter={reproducirHoverMenu}
              className="game-cut mt-2 inline-flex w-full items-center justify-center gap-2.5 bg-amber-500 px-8 py-3.5 font-game text-2xl font-extrabold uppercase tracking-[0.12em] text-stone-950 shadow-[0_0_36px_rgba(245,158,11,0.35)] transition hover:bg-amber-400 disabled:opacity-45"
            >
              {cargando ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : modo === "registro" ? (
                <UserPlus className="h-5 w-5" />
              ) : (
                <LogIn className="h-5 w-5" />
              )}
              {modo === "registro" ? "REGISTRARSE Y ENTRAR" : "ENTRAR AL MENÚ"}
            </button>
          </form>
        </div>
      </div>

      {/* Pie discreto de juego */}
      <div className="pointer-events-none relative z-10 flex items-center justify-between px-7 pb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500 md:px-14">
        <span>ARRASTRA TU AVATAR EN 3D →</span>
        <span>VER 2.5 · CUENTAS + AMISTADES ONLINE</span>
      </div>
    </div>
  );
}
