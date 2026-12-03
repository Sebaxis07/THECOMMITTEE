import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Laptop,
  Loader2,
  Lock,
  NotebookPen,
  Plus,
  Radio,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
  VolumeX
} from "lucide-react";
import type {
  ResultadoCopilotoJuezPvp,
  ResultadoRepreguntaPvp
} from "../lib/fireworksCliente";
import type { LaminaPdf } from "../lib/pdfLector";
import type { MetricaExpositorPvp } from "../lib/pvpLogica";
import type { EstadoSalaPvp } from "../lib/salasTipos";

export type TabNotebookJuez = "ia" | "laminas" | "notas" | "evaluar";

interface NotaPersonalJuez {
  id: string;
  lamina: number;
  texto: string;
  hora: string;
}

function fmtTiempo(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

interface PropsNotebook {
  abierto: boolean;
  onToggleAbierto: () => void;
  tabActiva?: TabNotebookJuez;
  onCambiarTab?: (tab: TabNotebookJuez) => void;
  miJugadorId: string;
  miNombre: string;
  laminaActualNum: number;
  laminasDisponibles?: LaminaPdf[];
  laminasVistasIndices?: number[];
  estadoPvp: EstadoSalaPvp;
  metricas: MetricaExpositorPvp[];
  recomendacionIa: string;
  copiloto: ResultadoCopilotoJuezPvp | null;
  cargandoCopiloto: boolean;
  onAnalizarAhora: () => void;
  repreguntaIa: ResultadoRepreguntaPvp | null;
  cargandoRepregunta: boolean;
  onPedirSugerenciaFocalizada: () => void;
  onSeleccionarExpositor: (expositorId: string) => void;
  onEjecutarTurnoBotIa: () => void;
  onEnviarPreguntaJuez: (texto: string) => void;
  onCerrarInterrogacion: (nota: number, comentario: string, finalizarDefensa: boolean) => void;
  hayNpcsExpositores?: boolean;
  npcExpositorHablando?: string | null;
  onFinalizarExposicionNpcs?: () => void;
  turnoActualEsJuezNpc?: boolean;
}

export function NotebookJuezPvp({
  abierto,
  onToggleAbierto,
  tabActiva,
  onCambiarTab,
  miJugadorId,
  laminaActualNum,
  laminasDisponibles = [],
  laminasVistasIndices = [0],
  estadoPvp,
  metricas,
  recomendacionIa,
  copiloto,
  cargandoCopiloto,
  onAnalizarAhora,
  repreguntaIa,
  cargandoRepregunta,
  onPedirSugerenciaFocalizada,
  onSeleccionarExpositor,
  onEjecutarTurnoBotIa,
  onEnviarPreguntaJuez,
  onCerrarInterrogacion,
  hayNpcsExpositores = false,
  npcExpositorHablando = null,
  onFinalizarExposicionNpcs,
  turnoActualEsJuezNpc = false
}: PropsNotebook) {
  const [tabLocal, setTabLocal] = useState<TabNotebookJuez>("ia");
  const tab = tabActiva ?? tabLocal;
  const setTab = (t: TabNotebookJuez) => {
    setTabLocal(t);
    onCambiarTab?.(t);
  };
  const [textoPregunta, setTextoPregunta] = useState("");
  const [nota, setNota] = useState(5.8);
  const [comentario, setComentario] = useState("");
  const [notasPersonales, setNotasPersonales] = useState<NotaPersonalJuez[]>([]);
  const [borradorNota, setBorradorNota] = useState("");
  const [indiceLaminaConsulta, setIndiceLaminaConsulta] = useState(0);

  const laminasConsultables = laminasDisponibles.filter((_, idx) =>
    laminasVistasIndices.includes(idx) || idx < laminaActualNum
  );
  const laminaConsultada =
    laminasConsultables[Math.min(indiceLaminaConsulta, Math.max(0, laminasConsultables.length - 1))] ??
    laminasDisponibles[0] ??
    null;

  const fragmentosEnVivo = Object.entries(estadoPvp.participacion).flatMap(([id, reg]) => {
    const met = metricas.find((m) => m.jugadorId === id);
    return reg.fragmentos.map((texto, idx) => ({
      key: `${id}-${idx}`,
      autor: met?.nombre || "Expositor",
      texto
    }));
  });

  const agregarNotaPersonal = () => {
    const limpio = borradorNota.trim();
    if (!limpio) return;
    setNotasPersonales((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        lamina: laminaActualNum,
        texto: limpio,
        hora: new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })
      },
      ...prev
    ]);
    setBorradorNota("");
  };

  const asientoTurno =
    estadoPvp.asientosComision[estadoPvp.turnoComisionIdx % estadoPvp.asientosComision.length];
  const esMiTurno = asientoTurno?.tipo === "humano" && asientoTurno.jugadorId === miJugadorId;
  const interrogacion = estadoPvp.interrogacionActiva;

  if (!abierto) {
    return null;
  }

  return (
    <div className="game-cut pointer-events-auto fixed bottom-20 right-4 z-30 flex max-h-[76vh] w-[470px] max-w-[94vw] flex-col overflow-hidden border border-amber-500/45 bg-[#09080F]/96 shadow-[0_24px_80px_rgba(0,0,0,0.92)] backdrop-blur-md">
      {/* Barra superior Notebook */}
      <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-500/15 via-[#12101B] to-transparent px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Laptop className="h-4 w-4 text-amber-400" />
          <div>
            <div className="font-game text-lg font-extrabold uppercase leading-none text-white">
              NOTEBOOK PRIVADO · COMISIÓN IA
            </div>
            <div className="mt-0.5 font-mono text-[10px] uppercase text-amber-300/85">
              Lámina #{laminaActualNum} ·{" "}
              {estadoPvp.fasePvp === "exposicion"
                ? "Exposición en curso"
                : estadoPvp.fasePvp === "seleccion_expositor"
                  ? "Selección de expositor"
                  : "Interrogación individual"}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleAbierto}
          className="hud-glass game-cut-sm inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-stone-300 hover:border-amber-400 hover:text-amber-200"
        >
          CERRAR <span className="hud-keycap">E</span>
        </button>
      </div>

      {/* Pestañas del Notebook Privado */}
      <div className="grid grid-cols-4 border-b border-white/10 bg-black/50 font-mono text-[9px] font-extrabold uppercase">
        {(
          [
            { id: "ia", label: "IA EN VIVO", icono: Sparkles },
            { id: "laminas", label: `LÁMINAS (${laminasConsultables.length})`, icono: FileText },
            { id: "notas", label: `NOTAS (${notasPersonales.length})`, icono: NotebookPen },
            { id: "evaluar", label: "EVALUAR", icono: ClipboardList }
          ] as const
        ).map((item) => {
          const Icono = item.icono;
          const activa = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center justify-center gap-1 py-2.5 transition ${
                activa
                  ? "border-b-2 border-amber-400 bg-amber-500/15 text-amber-300"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <Icono className="h-3 w-3" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Cuerpo scrollable */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
        {/* ==================== PESTAÑA 2: CONSULTA DE DIAPOSITIVAS ANTERIORES ==================== */}
        {tab === "laminas" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase text-cyan-300">
                CONSULTA PRIVADA DE LÁMINAS VISTAS
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={indiceLaminaConsulta <= 0}
                  onClick={() => setIndiceLaminaConsulta((i) => Math.max(0, i - 1))}
                  className="border border-white/15 bg-black/60 p-1 text-stone-300 hover:border-amber-400 disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="font-mono text-[10px] font-bold text-white">
                  {laminasConsultables.length > 0
                    ? `${Math.min(indiceLaminaConsulta + 1, laminasConsultables.length)} / ${laminasConsultables.length}`
                    : "0 / 0"}
                </span>
                <button
                  type="button"
                  disabled={indiceLaminaConsulta >= laminasConsultables.length - 1}
                  onClick={() =>
                    setIndiceLaminaConsulta((i) =>
                      Math.min(Math.max(0, laminasConsultables.length - 1), i + 1)
                    )
                  }
                  className="border border-white/15 bg-black/60 p-1 text-stone-300 hover:border-amber-400 disabled:opacity-35"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {laminaConsultada ? (
              <>
                <div className="overflow-hidden border border-white/15 bg-black">
                  <img
                    src={laminaConsultada.imagenDataUrl}
                    alt={`Lámina ${laminaConsultada.numero}`}
                    className="aspect-video w-full object-contain"
                  />
                </div>
                <div className="rounded-xl border border-stone-800 bg-black/50 p-3">
                  <div className="font-mono text-[9px] font-bold uppercase text-amber-400">
                    TEXTO EXTRAÍDO · LÁMINA #{laminaConsultada.numero}
                  </div>
                  <p className="mt-1 max-h-28 overflow-y-auto whitespace-pre-wrap text-[11px] leading-relaxed text-stone-300">
                    {laminaConsultada.texto || "Sin texto extraído en esta lámina."}
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-xl border border-stone-800 bg-black/30 p-6 text-center text-[11px] text-stone-500">
                Aún no hay diapositivas cargadas para consultar.
              </div>
            )}
          </div>
        )}

        {/* ==================== PESTAÑA 3: OBSERVACIONES PERSONALES DEL JUEZ ==================== */}
        {tab === "notas" && (
          <div className="space-y-3">
            <div className="font-mono text-[10px] font-bold uppercase text-amber-400">
              OBSERVACIONES PERSONALES (PRIVADAS)
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={borradorNota}
                onChange={(e) => setBorradorNota(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    agregarNotaPersonal();
                  }
                }}
                placeholder={`Anotar observación sobre Lámina #${laminaActualNum}...`}
                className="flex-1 border border-white/15 bg-black/70 px-3 py-2 text-xs text-white placeholder-stone-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={!borradorNota.trim()}
                onClick={agregarNotaPersonal}
                className="game-cut-sm inline-flex items-center gap-1 bg-amber-500 px-3 py-2 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-amber-400 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" /> ANOTAR
              </button>
            </div>

            {notasPersonales.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-800 bg-black/30 p-6 text-center text-[11px] text-stone-500">
                Anota aquí detalles técnicos, dudas o contradicciones para tu turno de preguntas.
              </div>
            ) : (
              <div className="space-y-2">
                {notasPersonales.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-black/55 p-3"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[9px] font-bold uppercase text-amber-300">
                        LÁMINA #{n.lamina} · {n.hora}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-stone-200">{n.texto}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setNotasPersonales((prev) => prev.filter((item) => item.id !== n.id))
                      }
                      className="p-1 text-stone-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== PESTAÑA 1: IA EN VIVO (TRANSCRIPCIÓN + CONTRADICCIONES + PREGUNTAS) ==================== */}
        {tab === "ia" && (() => {
          const incoherenciasReportadas = Object.values(estadoPvp.participacion).flatMap((p) =>
            p.incoherencias.map((detalle) => ({
              titulo: "Contradicción detectada en vivo",
              detalle
            }))
          );
          const listaIncoherencias = [
            ...(copiloto?.incoherencias ?? []),
            ...incoherenciasReportadas.filter(
              (rep) => !(copiloto?.incoherencias ?? []).some((c) => c.detalle === rep.detalle)
            )
          ];
          return (
          <>
            <div className="flex items-center justify-between rounded-xl border border-stone-800 bg-black/40 px-3 py-2">
              <span className="text-[11px] text-stone-300">
                Asistente IA privado (invisible para los expositores).
              </span>
              <button
                type="button"
                disabled={cargandoCopiloto}
                onClick={onAnalizarAhora}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-500/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-amber-300 hover:bg-amber-500/30 disabled:opacity-40"
              >
                {cargandoCopiloto ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                Analizar
              </button>
            </div>

            {/* Transcripción en tiempo real */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <Radio className="h-3 w-3 animate-pulse" /> Transcripción en tiempo real
              </div>
              <div className="max-h-28 space-y-1.5 overflow-y-auto rounded-xl border border-emerald-500/25 bg-black/50 p-2.5">
                {fragmentosEnVivo.length > 0 ? (
                  fragmentosEnVivo.slice(-6).map((f) => (
                    <div key={f.key} className="text-[11px] leading-snug text-stone-200">
                      <span className="font-mono text-[9px] font-bold uppercase text-emerald-300">
                        {f.autor}:{" "}
                      </span>
                      {f.texto}
                    </div>
                  ))
                ) : (
                  <div className="text-[11px] text-stone-500">
                    Escuchando explicación de los expositores en vivo…
                  </div>
                )}
              </div>
            </div>

            {hayNpcsExpositores && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-3 py-2">
                <span className="font-mono text-[10px] text-cyan-200">
                  {npcExpositorHablando
                    ? `🎙️ ${npcExpositorHablando} está exponiendo…`
                    : "🤖 Expositores NPC en curso"}
                </span>
                {onFinalizarExposicionNpcs && (
                  <button
                    type="button"
                    onClick={onFinalizarExposicionNpcs}
                    className="rounded-lg bg-cyan-500/25 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-cyan-200 hover:bg-cyan-500/40"
                  >
                    Finalizar exposición de NPCs
                  </button>
                )}
              </div>
            )}

            {/* Incoherencias */}
            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-rose-400">
                Posibles incoherencias detectadas
              </div>
              {listaIncoherencias.length > 0 ? (
                listaIncoherencias.map((inc, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-rose-500/35 bg-rose-950/35 p-3"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-rose-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> {inc.titulo}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone-200">{inc.detalle}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-stone-800 bg-black/30 p-3 text-[11px] text-stone-500">
                  Sin incoherencias detectadas por ahora. Haz clic en “Analizar” tras una lámina.
                </div>
              )}
            </div>

            {/* Preguntas sugeridas */}
            <div className="space-y-2">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Preguntas sugeridas por IA (conocimiento progresivo)
              </div>
              {copiloto && copiloto.preguntasSugeridas.length > 0 ? (
                copiloto.preguntasSugeridas.map((ps, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-stone-800 bg-stone-900/70 p-3"
                  >
                    <div className="text-[11px] font-semibold text-white">{ps.pregunta}</div>
                    <div className="mt-1 font-mono text-[10px] text-amber-400">{ps.categoria}</div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-stone-800 bg-black/30 p-3 text-[11px] text-stone-500">
                  Escuchando exposición y analizando diapositivas vistas…
                </div>
              )}
            </div>
          </>
          );
        })()}

        {/* ==================== PESTAÑA 4: INTERROGACIÓN ANTI-SOPLO Y EVALUACIÓN ==================== */}
        {tab === "evaluar" && estadoPvp.fasePvp === "exposicion" && (
          <div className="space-y-3">
            <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/30 p-3">
              <div className="font-mono text-[10px] font-bold uppercase text-cyan-300">
                SOLICITAR TURNO DE INTERROGACIÓN ANTI-SOPLO
              </div>
              <p className="mt-1 text-[11px] text-stone-200">
                Cuando termine la exposición (o cuando decidas iniciar las preguntas), podrás elegir
                a un expositor específico con aislamiento de audio para evitar soplos.
              </p>
              {onFinalizarExposicionNpcs && (
                <button
                  type="button"
                  onClick={onFinalizarExposicionNpcs}
                  className="game-cut-sm mt-2.5 inline-flex items-center gap-1.5 bg-amber-500 px-4 py-2 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-amber-400"
                >
                  PASAR A SELECCIÓN DE EXPOSITOR →
                </button>
              )}
            </div>
          </div>
        )}

        {/* FASE 2: SELECCIÓN DEL EXPOSITOR */}
        {tab === "evaluar" && estadoPvp.fasePvp === "seleccion_expositor" && (
          <>
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3">
              <div className="font-mono text-[10px] font-bold uppercase text-amber-300">
                Turno actual de comisión: {asientoTurno?.nombre}
              </div>
              <p className="mt-1 text-[11px] text-stone-200">{recomendacionIa}</p>
            </div>

            <div className="space-y-2.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Análisis individual de participación
              </div>
              {metricas.map((m) => (
                <div
                  key={m.jugadorId}
                  className={`rounded-xl border p-3 ${
                    m.recomendadoPorIa
                      ? "border-amber-500/50 bg-amber-500/10"
                      : "border-stone-800 bg-stone-900/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-white">
                        <span>{m.nombre}</span>
                        {m.recomendadoPorIa && (
                          <span className="rounded bg-amber-500/25 px-1.5 py-0.5 font-mono text-[9px] text-amber-300">
                            SUGERIDO IA
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-stone-400">
                        {fmtTiempo(m.segundosHabla)} · {m.porcentaje}% · Dominio:{" "}
                        <strong
                          className={
                            m.dominio === "Alto"
                              ? "text-emerald-300"
                              : m.dominio === "Medio"
                                ? "text-amber-300"
                                : "text-rose-300"
                          }
                        >
                          {m.dominio}
                        </strong>
                      </div>
                    </div>

                    {esMiTurno && (
                      <button
                        type="button"
                        onClick={() => onSeleccionarExpositor(m.jugadorId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 font-mono text-[10px] font-extrabold uppercase text-stone-950 hover:bg-amber-400"
                      >
                        <UserCheck className="h-3.5 w-3.5" /> Interrogar
                      </button>
                    )}
                  </div>

                  {/* Barra de participación */}
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${Math.max(4, m.porcentaje)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {(asientoTurno?.tipo === "ia" || turnoActualEsJuezNpc) && (
              <button
                type="button"
                onClick={onEjecutarTurnoBotIa}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
              >
                <Bot className="h-4 w-4" /> Dejar que {asientoTurno?.nombre} (
                {turnoActualEsJuezNpc ? "NPC" : "IA"}) elija y pregunte
              </button>
            )}
          </>
        )}

        {/* FASE 3: INTERROGACIÓN INDIVIDUAL FOCALIZADA */}
        {tab === "evaluar" && estadoPvp.fasePvp === "interrogacion" && interrogacion && (
          <>
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-[11px] font-semibold text-rose-200">
              <Lock className="h-4 w-4 shrink-0 text-rose-400" />
              <span>
                Aislamiento anti-soplo activo · Interrogando a{" "}
                <strong className="text-white">{interrogacion.expositorNombre}</strong>
              </span>
            </div>

            {/* Historial de la interrogación */}
            <div className="max-h-40 space-y-2 overflow-y-auto rounded-xl border border-stone-800 bg-black/40 p-3">
              {interrogacion.mensajes.length === 0 ? (
                <p className="text-[11px] text-stone-500">
                  Formula tu primera pregunta por voz o escríbela abajo (puedes usar sugerencias de
                  la IA).
                </p>
              ) : (
                interrogacion.mensajes.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg px-2.5 py-1.5 text-[11px] ${
                      msg.rol === "juez"
                        ? "bg-amber-500/15 text-amber-100"
                        : "bg-blue-500/15 text-blue-100"
                    }`}
                  >
                    <strong className="mr-1">{msg.autorNombre}:</strong>
                    {msg.texto}
                  </div>
                ))
              )}
            </div>

            {/* Copiloto focalizado para este estudiante */}
            {esMiTurno && (
              <div className="space-y-2 rounded-xl border border-stone-800 bg-stone-900/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold uppercase text-amber-400">
                    Copiloto IA focalizado
                  </span>
                  <button
                    type="button"
                    disabled={cargandoRepregunta}
                    onClick={onPedirSugerenciaFocalizada}
                    className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300 hover:bg-amber-500/30"
                  >
                    {cargandoRepregunta ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Sparkles className="h-3 w-3" />
                    )}
                    Sugerir repregunta
                  </button>
                </div>

                {repreguntaIa?.advertencia && (
                  <div className="rounded-lg border border-rose-500/35 bg-rose-950/40 px-2.5 py-1.5 text-[11px] text-rose-200">
                    ⚠ {repreguntaIa.advertencia}
                  </div>
                )}

                {repreguntaIa?.sugerencias.map((sug, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTextoPregunta(sug)}
                    className="block w-full rounded-lg border border-stone-800 bg-black/40 px-2.5 py-1.5 text-left text-[11px] text-stone-200 hover:border-amber-500/50"
                  >
                    “{sug}”
                  </button>
                ))}

                {/* Enviar pregunta */}
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={textoPregunta}
                    onChange={(e) => setTextoPregunta(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && textoPregunta.trim()) {
                        onEnviarPreguntaJuez(textoPregunta.trim());
                        setTextoPregunta("");
                      }
                    }}
                    placeholder="Escribe o edita tu pregunta..."
                    className="flex-1 rounded-lg border border-stone-700 bg-black px-2.5 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!textoPregunta.trim()}
                    onClick={() => {
                      onEnviarPreguntaJuez(textoPregunta.trim());
                      setTextoPregunta("");
                    }}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 font-bold text-stone-950 hover:bg-amber-400 disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Calificación y cierre */}
                <div className="space-y-2 border-t border-stone-800 pt-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-stone-400">Nota al expositor (1.0 – 7.0)</span>
                    <strong className="font-mono text-sm text-emerald-300">
                      {nota.toFixed(1)}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    step={0.1}
                    value={nota}
                    onChange={(e) => setNota(Number(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                  <input
                    type="text"
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    placeholder="Comentario breve (opcional)..."
                    className="w-full rounded-lg border border-stone-800 bg-black px-2.5 py-1 text-[11px] text-stone-200"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onCerrarInterrogacion(nota, comentario, false);
                        setComentario("");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 py-2 font-bold text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Siguiente Juez
                    </button>
                    <button
                      type="button"
                      onClick={() => onCerrarInterrogacion(nota, comentario, true)}
                      className="rounded-lg border border-stone-700 px-3 py-2 text-[11px] text-stone-300 hover:bg-stone-800"
                    >
                      Terminar
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Overlay de interrogación individual para los EXPOSITORES en Modo PvP
 * (muestra si fuiste elegido para responder o si estás silenciado por aislamiento anti-soplo).
 */
export function PanelInterrogacionExpositorPvp({
  miJugadorId,
  estadoPvp,
  onEnviarRespuesta
}: {
  miJugadorId: string;
  estadoPvp: EstadoSalaPvp;
  onEnviarRespuesta: (texto: string) => void;
}) {
  const [resp, setResp] = useState("");
  const inter = estadoPvp.interrogacionActiva;
  if (estadoPvp.fasePvp !== "interrogacion" || !inter) return null;

  const soyInterrogado = inter.expositorId === miJugadorId;

  return (
    <div className="pointer-events-auto fixed bottom-5 left-1/2 z-30 w-full max-w-2xl -translate-x-1/2 px-4">
      <div className="hud-glass game-cut border-l-4 border-amber-400 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.9)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="font-game text-lg font-extrabold uppercase tracking-wider text-amber-400">
            INTERROGACIÓN INDIVIDUAL · JUEZ: {inter.juezNombre}
          </div>
          {soyInterrogado ? (
            <span className="game-cut-sm inline-flex items-center gap-1 bg-rose-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-300">
              <Lock className="h-3 w-3" /> SOLO ESCUCHAS AL JUEZ (ANTI-SOPLO)
            </span>
          ) : (
            <span className="game-cut-sm inline-flex items-center gap-1 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-stone-300">
              <VolumeX className="h-3 w-3 text-rose-400" /> MICRÓFONO BLOQUEADO (ESPECTADOR)
            </span>
          )}
        </div>

        <div className="mt-2.5 max-h-32 space-y-1.5 overflow-y-auto">
          {inter.mensajes.length === 0 ? (
            <p className="text-xs text-stone-400">
              {soyInterrogado
                ? `Has sido seleccionado. Escucha la pregunta de ${inter.juezNombre}…`
                : `${inter.juezNombre} está interrogando a ${inter.expositorNombre}…`}
            </p>
          ) : (
            inter.mensajes.map((m) => (
              <div
                key={m.id}
                className={`rounded-lg px-3 py-1.5 text-xs ${
                  m.rol === "juez"
                    ? "bg-amber-500/15 text-amber-100"
                    : "bg-blue-500/15 text-blue-100"
                }`}
              >
                <strong className="mr-1">{m.autorNombre}:</strong>
                {m.texto}
              </div>
            ))
          )}
        </div>

        {soyInterrogado && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={resp}
              onChange={(e) => setResp(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && resp.trim()) {
                  onEnviarRespuesta(resp.trim());
                  setResp("");
                }
              }}
              placeholder="Responde por voz o escribe tu respuesta aquí..."
              className="flex-1 rounded-xl border border-stone-700 bg-black px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={!resp.trim()}
              onClick={() => {
                onEnviarRespuesta(resp.trim());
                setResp("");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" /> Enviar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
