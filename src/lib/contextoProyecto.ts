export type ProfesorId = "jose" | "invitado" | "presidente" | "profeseba";

export interface ProfesorComision {
  id: ProfesorId;
  nombre: string;
  cargo: string;
  foco: string;
  estiloPregunta: string;
  puedeNoTenerDudas?: boolean;
  esMisterioso?: boolean;
  colorHex: string;
  pitchVoz: number;
  rateVoz: number;
}

export const COMISION_EVALUADORA: ProfesorComision[] = [
  {
    id: "jose",
    nombre: "Prof. José",
    cargo: "Profesor Comisión · Escenarios y Contingencias",
    foco: "Escenarios hipotéticos, contingencias en operación real, fallas inesperadas y casos límite sobre lo presentado.",
    estiloPregunta:
      "Formula una pregunta de escenario hipotético del tipo '¿Qué harían si pasa esto...?' basada exclusivamente en algo mencionado en las diapositivas vistas o en lo que dijo el expositor.",
    colorHex: "#3B82F6",
    pitchVoz: 0.94,
    rateVoz: 1.0
  },
  {
    id: "invitado",
    nombre: "Invitado Especial (?)",
    cargo: "Evaluador Externo · Perspectiva Abierta",
    foco: "Mirada externa distinta: impacto real, utilidad para los usuarios, adopción práctica, costos/viabilidad o diferenciación.",
    estiloPregunta:
      "Haz una pregunta distinta al foco puramente de código o contingencias: pregunta desde una mirada externa sobre impacto práctico, usuarios, adopción o valor real de lo que acaban de mostrar o explicar.",
    esMisterioso: true,
    colorHex: "#A855F7",
    pitchVoz: 1.08,
    rateVoz: 1.0
  },
  {
    id: "presidente",
    nombre: "Prof. Marcelo Leiva",
    cargo: "Jefe de Carrera · Presidente de Comisión",
    foco: "Área de ingeniería (arquitectura, decisiones técnicas, diseño, evidencia) y precisión estricta en las palabras y conceptos que usa el expositor.",
    estiloPregunta:
      "Mira la diapositiva mostrada y analiza con mucho cuidado las palabras exactas que dijo el expositor, con foco en el área de ingeniería. Si algo en el PPT o en las palabras usadas genera una duda real de ingeniería o precisión conceptual, pregunta directo sobre eso. Si lo mostrado hasta ahora está claro o es solo portada sin contenido técnico suficiente para dudar, responde con sinDudas:true y un comentario breve natural de visto bueno.",
    puedeNoTenerDudas: true,
    colorHex: "#F59E0B",
    pitchVoz: 0.85,
    rateVoz: 0.96
  }
];

export const PROFE_SEBA: ProfesorComision = {
  id: "profeseba",
  nombre: "Profe Seba",
  cargo: "Cuarto Miembro Especial · Comisión Secreta",
  foco: "Oscila 50/50 entre la pregunta de ingeniería más compleja del mundo sobre el proyecto y la pregunta más absurda y nada que ver.",
  estiloPregunta:
    "Según el modo sorteado (compleja o absurda), formula una pregunta extrema en español chileno formal.",
  colorHex: "#EC4899",
  pitchVoz: 0.9,
  rateVoz: 1.02
};

export function generarDialogoMarceloLeiva(cantidadJugadores: number): string {
  if (cantidadJugadores <= 1) {
    return "Usted es el siguiente... Ah, viene usted solo, qué valiente. Pase adelante, lo estamos esperando.";
  }
  return "Ustedes son los siguientes... Ah, ya están los siguientes, pasen adelante, los estamos esperando.";
}

/**
 * Resumen ultracompacto (~180 tokens) del proyecto Pensión Señora Miriam.
 * Se incluye como contexto base de bajo costo para que la comisión detecte
 * contradicciones incluso si una lámina del PDF tiene poco texto.
 */
export const CONTEXTO_BASE_PROYECTO = `Proyecto de Título TIHI84: Sistema de Gestión para Pensión Señora Miriam (Paposo, Chile). Equipo: Sebastián Vásquez (líder), Paolo Grassi, Benjamín Flores. Metodología Scrum.
Negocio: microempresa familiar (12 habitaciones configurables, 2 celulares, alfabetización digital básica, cortes de señal móvil). Dolor central: descuadre entre cuaderno de consumos y nómina contratista minera.
Stack: PWA React+Vite+TS+Tailwind, PowerSync Web SDK (SQLite WASM offline-first), PostgreSQL (pg_cron), GoTrue, PostgREST+RLS, PowerSync Service, Caddy en Droplet 1 vCPU/1 GiB (+2 GB swap), respaldos rclone+age, pdfmake, ExcelJS, wa.me.
Reglas críticas: SIN abono ni pasarelas de pago (RNF-05); turistas extranjeros sin RUT; 4 estados de pieza (Disponible/Ocupada/En aseo/En mantención), check-out pasa a Aseo obligatorio y aseo diario obligatorio; facturación por CONTRATO COMPLETO (descuadres piden motivo tipificado + supervisor pero no cambian monto); sin firma digital; tabla consumo es Ledger inmutable append-only (prohibido UPDATE/DELETE, RNF-03); idempotencia con uuid_idempotente (RNF-06); Ley 21.719 anonimiza trabajador y supervisor 7 días post-cierre mensual sin tocar consumo; costeo por Promedio Móvil Ponderado; Encargada no ve costos/tarifas (RLS); cortes de día en America/Santiago.`;
