import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Megaphone, X } from "lucide-react";
import imgNoticiaPitch from "../img/noticias/Modo Pitch_ Presenta y Convence.png";
import imgNoticiaPersonalizado from "../img/noticias/noticia-modo-personalizado.jpg";
import imgNoticiaPvp from "../img/noticias/Defensa PvP_ Competencia Estratégica.png";
import imgNoticiaPrincipal from "../img/noticias/¡Salas públicas ya disponibles!.png";
import { reproducirClickMenu, reproducirHoverMenu } from "../lib/sonidosEfectos";

export interface NoticiaMenu {
  id: string;
  etiqueta: string;
  colorEtiqueta: string;
  titulo: string;
  subtitulo: string;
  resumen: string;
  detalles: string[];
  imagen: string;
  fecha: string;
}

const NOTICIAS_THE_COMMITTEE: NoticiaMenu[] = [
  {
    id: "modo-pitch",
    etiqueta: "PRÓXIMAMENTE",
    colorEtiqueta: "bg-yellow-400 text-stone-950",
    titulo: "MODO PITCH",
    subtitulo: "Presenta · Convence · Impacta",
    resumen:
      "Cinco minutos, cientos de miradas y una idea que debe convencer. Sube al gran auditorio de conferencias con público reactivo, 5 especialistas IA y eventos en vivo.",
    detalles: [
      "Gran Auditorio de Conferencias con 80 a 144 espectadores animados",
      "5 Especialistas IA en primera fila: Inversionista, Técnico, Comercial, Comunicación y Público",
      "4 submodos (Startup, Tech, Public Speaking, Pitch Battle) + eventos dinámicos opcionales",
      "HUD exclusivo de Atención/Comprensión/Interés y Pitch Report final con curva"
    ],
    imagen: imgNoticiaPitch,
    fecha: "PRÓXIMA ACTUALIZACIÓN"
  },
  {
    id: "modo-personalizado",
    etiqueta: "PRÓXIMAMENTE",
    colorEtiqueta: "bg-amber-500 text-stone-950",
    titulo: "MODO PERSONALIZADO",
    subtitulo: "Basado en Defensa de Título",
    resumen:
      "Crea tu propia sesión a partir del modo principal: activa o desactiva funciones del Sandbox, define roles de Jurado y Expositor y ajusta cada regla de tu sala.",
    detalles: [
      "Funciones Sandbox activables (rueda de objetos [B], emotes [G] y Easter Egg)",
      "Asignación de roles: Expositor y Jurado (comisión evaluadora)",
      "Modo de asignación manual en Lobby, automática o al azar",
      "Cantidad de jugadores configurable (1 a 8) y tiempo objetivo ajustable"
    ],
    imagen: imgNoticiaPersonalizado,
    fecha: "PRÓXIMA ACTUALIZACIÓN"
  },
  {
    id: "defensa-pvp",
    etiqueta: "PRÓXIMAMENTE",
    colorEtiqueta: "bg-red-500 text-white",
    titulo: "DEFENSA PVP · 3 VS 5",
    subtitulo: "Expositores contra Comisión Evaluadora",
    resumen:
      "Enfréntate a tus compañeros con 3 jurados sentados en la mesa evaluadora equipados con Notebook privado con IA y sistema de interrogación individual anti-soplo.",
    detalles: [
      "Vista 1ª persona del jurado + acercamiento animado al Notebook privado [E]",
      "Transcripción en vivo, detector de contradicciones y consulta de láminas",
      "Interrogación individual con aislamiento de audio WebRTC anti-soplo",
      "Panel de calificación individual y notas por cada integrante"
    ],
    imagen: imgNoticiaPvp,
    fecha: "EN DESARROLLO"
  },
  {
    id: "salas-y-boletas",
    etiqueta: "NUEVO",
    colorEtiqueta: "bg-emerald-500 text-stone-950",
    titulo: "SALAS PÚBLICAS Y MIS BOLETAS",
    subtitulo: "Ya disponible en THE COMMITTEE",
    resumen:
      "Ahora puedes crear salas públicas o privadas (solo invitación), explorar partidas en el Buscador en vivo y guardar automáticamente cada boleta final.",
    detalles: [
      "Buscador de Partidas Públicas con filtros por modo, cupo y Partida Rápida",
      "Salas Privadas protegidas en servidor: acceso exclusivo por invitación",
      "Historial completo en Mis Boletas con estadísticas y exportación a .TXT",
      "Atajos rápidos en Lobby ([R] Listo, [Enter] Iniciar) y Preguntas ([Enter])"
    ],
    imagen: imgNoticiaPrincipal,
    fecha: "DISPONIBLE AHORA"
  }
];

/**
 * Carrusel compacto de noticias ubicado arriba a la derecha del Menú Principal,
 * con modal expandible para leer cada anuncio y ver su arte en tamaño completo.
 */
export function CarruselNoticias() {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  const total = NOTICIAS_THE_COMMITTEE.length;
  const actual = NOTICIAS_THE_COMMITTEE[indice % total];

  const anterior = () => {
    reproducirClickMenu();
    setIndice((prev) => (prev - 1 + total) % total);
  };

  const siguiente = () => {
    reproducirClickMenu();
    setIndice((prev) => (prev + 1) % total);
  };

  // Auto-avance suave cada 6 segundos cuando no está pausado ni en modal
  useEffect(() => {
    if (pausado || modalAbierto) return;
    const id = window.setInterval(() => {
      setIndice((prev) => (prev + 1) % total);
    }, 6000);
    return () => window.clearInterval(id);
  }, [pausado, modalAbierto, total]);

  // Navegación con teclado dentro del modal de noticias
  useEffect(() => {
    if (!modalAbierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalAbierto(false);
      else if (e.key === "ArrowRight") setIndice((prev) => (prev + 1) % total);
      else if (e.key === "ArrowLeft") setIndice((prev) => (prev - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalAbierto, total]);

  return (
    <>
      {/* WIDGET COMPACTO ARRIBA A LA DERECHA */}
      <div
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        className="pointer-events-auto fixed right-7 top-20 z-20 hidden w-72 flex-col overflow-hidden border border-amber-400/35 bg-[#0A0912]/90 shadow-[0_18px_55px_rgba(0,0,0,0.82)] backdrop-blur-md transition hover:border-amber-400/75 md:flex lg:right-12 lg:w-80"
      >
        {/* Barra superior del widget */}
        <div className="flex items-center justify-between border-b border-white/10 bg-black/60 px-3 py-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-extrabold uppercase tracking-[0.2em] text-amber-400">
            <Megaphone className="h-3 w-3" /> NOTICIAS
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={anterior}
              title="Noticia anterior"
              className="p-0.5 text-stone-400 hover:text-amber-300"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[9px] font-bold text-stone-400">
              {indice + 1}/{total}
            </span>
            <button
              type="button"
              onClick={siguiente}
              title="Siguiente noticia"
              className="p-0.5 text-stone-400 hover:text-amber-300"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Tarjeta clickeable para abrir la noticia completa */}
        <button
          type="button"
          onMouseEnter={reproducirHoverMenu}
          onClick={() => {
            reproducirClickMenu();
            setModalAbierto(true);
          }}
          className="group relative text-left"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-black">
            <img
              src={actual.imagen}
              alt={actual.titulo}
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0912] via-[#0A0912]/35 to-transparent" />
            <span
              className={`absolute left-2.5 top-2.5 px-2 py-0.5 font-mono text-[8px] font-extrabold uppercase tracking-wider shadow ${actual.colorEtiqueta}`}
            >
              {actual.etiqueta}
            </span>
            <span className="absolute right-2.5 top-2.5 flex items-center gap-1 bg-black/75 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase text-stone-200 opacity-0 transition group-hover:opacity-100">
              <Maximize2 className="h-2.5 w-2.5 text-amber-400" /> VER
            </span>
          </div>

          <div className="space-y-1 px-3.5 pb-3 pt-2">
            <div className="font-game text-xl font-extrabold uppercase leading-tight text-white group-hover:text-amber-300">
              {actual.titulo}
            </div>
            <p className="line-clamp-2 text-[11px] leading-snug text-stone-300">
              {actual.resumen}
            </p>
          </div>
        </button>

        {/* Indicadores de slide */}
        <div className="flex items-center gap-1.5 border-t border-white/10 bg-black/50 px-3 py-2">
          {NOTICIAS_THE_COMMITTEE.map((n, i) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                reproducirClickMenu();
                setIndice(i);
              }}
              aria-label={`Ver noticia ${n.titulo}`}
              className={`h-1.5 flex-1 transition-all ${
                i === indice ? "bg-amber-400" : "bg-white/15 hover:bg-white/35"
              }`}
            />
          ))}
        </div>
      </div>

      {/* ==================== MODAL COMPLETO DE NOTICIAS ==================== */}
      {modalAbierto && (
        <div
          onClick={() => setModalAbierto(false)}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="game-cut flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden border border-amber-400/45 bg-[#09080F] shadow-[0_30px_120px_rgba(0,0,0,0.95)]"
          >
            {/* Cabecera del modal */}
            <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-[#12101B] to-transparent px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Megaphone className="h-4 w-4 text-amber-400" />
                <span className="font-mono text-[11px] font-extrabold uppercase tracking-[0.22em] text-amber-400">
                  CENTRAL DE NOTICIAS · THE COMMITTEE
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  reproducirClickMenu();
                  setModalAbierto(false);
                }}
                className="p-1.5 text-stone-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Contenido principal scrollable */}
            <div className="flex-1 overflow-y-auto">
              {/* Imagen hero 16:9 completa */}
              <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-black">
                <img
                  src={actual.imagen}
                  alt={actual.titulo}
                  className="h-full w-full object-contain"
                />
                <button
                  type="button"
                  onClick={anterior}
                  className="absolute left-3 top-1/2 -translate-y-1/2 border border-white/20 bg-black/70 p-2 text-white transition hover:border-amber-400 hover:text-amber-300"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={siguiente}
                  className="absolute right-3 top-1/2 -translate-y-1/2 border border-white/20 bg-black/70 p-2 text-white transition hover:border-amber-400 hover:text-amber-300"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              {/* Texto y detalles */}
              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider ${actual.colorEtiqueta}`}
                    >
                      {actual.etiqueta}
                    </span>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-stone-400">
                      {actual.fecha}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-stone-500">
                    NOTICIA {indice + 1} DE {total}
                  </span>
                </div>

                <div>
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">
                    {actual.subtitulo}
                  </div>
                  <h2 className="font-game mt-0.5 text-4xl font-extrabold uppercase leading-none text-white">
                    {actual.titulo}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-stone-200">{actual.resumen}</p>
                </div>

                <ul className="grid grid-cols-1 gap-2 border-t border-white/10 pt-4 sm:grid-cols-2">
                  {actual.detalles.map((det, idx) => (
                    <li
                      key={idx}
                      className="border-l-2 border-amber-400/70 bg-black/45 px-3 py-2 font-mono text-[11px] text-stone-200"
                    >
                      ▸ {det}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Selector rápido de noticias al pie */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0D0B14] px-5 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {NOTICIAS_THE_COMMITTEE.map((n, i) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      reproducirClickMenu();
                      setIndice(i);
                    }}
                    className={`game-cut-sm px-3 py-1.5 font-mono text-[10px] font-bold uppercase transition ${
                      i === indice
                        ? "bg-amber-500 text-stone-950"
                        : "border border-white/15 bg-black/55 text-stone-300 hover:border-amber-400/60"
                    }`}
                  >
                    0{i + 1} · {n.titulo}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  reproducirClickMenu();
                  setModalAbierto(false);
                }}
                className="hud-glass game-cut-sm px-4 py-1.5 font-mono text-[10px] font-bold uppercase text-stone-200 hover:border-amber-400"
              >
                CERRAR [ESC]
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
