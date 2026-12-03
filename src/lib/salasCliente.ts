import type { ConfigAvatar } from "./avatarConfig";
import type {
  ConfigPersonalizadaSala,
  ConfigPitchSala,
  EstadoLaserCompartido,
  EtapaIntroCompartida,
  EventoSandboxRed,
  LaminaCompartida,
  ModoJuegoSala,
  ResumenSalaLista,
  RolPvp,
  SalaDefensa,
  VisibilidadSala
} from "./salasTipos";

async function jsonRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

export async function listarSalas(): Promise<ResumenSalaLista[]> {
  const data = await jsonRequest<{ salas: ResumenSalaLista[] }>("/api/salas");
  return data.salas;
}

export async function crearSala(params: {
  nombreSala: string;
  modoJuego: ModoJuegoSala;
  configPersonalizada?: ConfigPersonalizadaSala;
  configPitch?: ConfigPitchSala;
  visibilidad: VisibilidadSala;
  jugadorId: string;
  jugadorNombre: string;
  usuarioSocialId?: string | null;
  avatar: ConfigAvatar;
  nombrePdf: string;
  totalLaminas: number;
}): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>("/api/salas", {
    method: "POST",
    body: JSON.stringify(params)
  });
  return data.sala;
}

export async function asignarRolJugadorSala(
  salaId: string,
  solicitanteId: string,
  jugadorId: string,
  rol: RolPvp
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/rol`, {
    method: "POST",
    body: JSON.stringify({ solicitanteId, jugadorId, rol })
  });
  return data.sala;
}

export async function unirseASala(
  salaId: string,
  jugadorId: string,
  jugadorNombre: string,
  avatar: ConfigAvatar,
  usuarioSocialId?: string | null
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/unirse`, {
    method: "POST",
    body: JSON.stringify({ jugadorId, jugadorNombre, avatar, usuarioSocialId })
  });
  return data.sala;
}

export async function cambiarVisibilidadSala(
  salaId: string,
  solicitanteId: string,
  visibilidad: VisibilidadSala
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/visibilidad`, {
    method: "POST",
    body: JSON.stringify({ solicitanteId, visibilidad })
  });
  return data.sala;
}

export async function actualizarAvatarSala(
  salaId: string,
  jugadorId: string,
  avatar: ConfigAvatar
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/avatar`, {
    method: "POST",
    body: JSON.stringify({ jugadorId, avatar })
  });
  return data.sala;
}

export async function salirDeSala(salaId: string, jugadorId: string): Promise<void> {
  await jsonRequest(`/api/salas/${salaId}/salir`, {
    method: "POST",
    body: JSON.stringify({ jugadorId })
  }).catch(() => {});
}

export async function agregarNpcSala(
  salaId: string,
  solicitanteId: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/npc-agregar`, {
    method: "POST",
    body: JSON.stringify({ solicitanteId })
  });
  return data.sala;
}

export async function quitarNpcSala(
  salaId: string,
  solicitanteId: string,
  npcId: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/npc-quitar`, {
    method: "POST",
    body: JSON.stringify({ solicitanteId, npcId })
  });
  return data.sala;
}

export async function cambiarListoSala(
  salaId: string,
  jugadorId: string,
  listo: boolean
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/listo`, {
    method: "POST",
    body: JSON.stringify({ jugadorId, listo })
  });
  return data.sala;
}

export async function asignarLaserSala(
  salaId: string,
  solicitanteId: string,
  jugadorId: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/laser`, {
    method: "POST",
    body: JSON.stringify({ solicitanteId, jugadorId })
  });
  return data.sala;
}

export async function iniciarSalaDefensa(
  salaId: string,
  solicitanteId: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/iniciar`, {
    method: "POST",
    body: JSON.stringify({ solicitanteId })
  });
  return data.sala;
}

export async function subirLaminasSala(
  salaId: string,
  laminas: LaminaCompartida[]
): Promise<void> {
  await jsonRequest(`/api/salas/${salaId}/laminas`, {
    method: "POST",
    body: JSON.stringify({ laminas })
  });
}

export async function obtenerLaminasSala(
  salaId: string
): Promise<{ nombrePdf: string; laminas: LaminaCompartida[] }> {
  return jsonRequest<{ nombrePdf: string; laminas: LaminaCompartida[] }>(
    `/api/salas/${salaId}/laminas`
  );
}

export async function activarSecretoSala(
  salaId: string,
  pin: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/secreto`, {
    method: "POST",
    body: JSON.stringify({ pin })
  });
  return data.sala;
}

export async function cambiarEtapaSala(
  salaId: string,
  etapaIntro: EtapaIntroCompartida,
  laminaIdx?: number
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/etapa`, {
    method: "POST",
    body: JSON.stringify({ etapaIntro, laminaIdx })
  });
  return data.sala;
}

export async function sincronizarEstadoSala(
  salaId: string,
  payload: {
    jugadorId: string;
    x?: number;
    z?: number;
    yaw?: number;
    laminaIdx?: number;
    laser?: EstadoLaserCompartido;
  }
): Promise<void> {
  await fetch(`/api/salas/${salaId}/sync`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

export interface SenalWebRtc {
  de: string;
  para: string | null;
  subtipo: "solicitar" | "offer" | "answer" | "ice";
  datos?: unknown;
}

export async function enviarSenalWebRtc(
  salaId: string,
  senal: SenalWebRtc
): Promise<void> {
  await fetch(`/api/salas/${salaId}/senal`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(senal)
  }).catch(() => {});
}

export async function reportarParticipacionPvp(
  salaId: string,
  payload: {
    jugadorId: string;
    deltaSegundos?: number;
    texto?: string;
    laminaNumero?: number;
    incoherencia?: string;
  }
): Promise<void> {
  await fetch(`/api/salas/${salaId}/pvp-participacion`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  }).catch(() => {});
}

export async function terminarExposicionPvp(salaId: string): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(
    `/api/salas/${salaId}/pvp-terminar-exposicion`,
    { method: "POST", body: JSON.stringify({}) }
  );
  return data.sala;
}

export async function iniciarInterrogacionPvp(
  salaId: string,
  expositorId: string,
  preguntaInicial?: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/pvp-interrogar`, {
    method: "POST",
    body: JSON.stringify({ expositorId, preguntaInicial })
  });
  return data.sala;
}

export async function enviarMensajeInterrogacionPvp(
  salaId: string,
  autorNombre: string,
  rol: "juez" | "expositor",
  texto: string
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(`/api/salas/${salaId}/pvp-mensaje`, {
    method: "POST",
    body: JSON.stringify({ autorNombre, rol, texto })
  });
  return data.sala;
}

export async function cerrarTurnoInterrogacionPvp(
  salaId: string,
  nota: number,
  comentario: string,
  finalizarDefensa = false
): Promise<SalaDefensa> {
  const data = await jsonRequest<{ sala: SalaDefensa }>(
    `/api/salas/${salaId}/pvp-cerrar-turno`,
    {
      method: "POST",
      body: JSON.stringify({ nota, comentario, finalizarDefensa })
    }
  );
  return data.sala;
}

export async function enviarEventoSandbox(
  salaId: string,
  evento: EventoSandboxRed
): Promise<void> {
  await fetch(`/api/salas/${salaId}/sandbox`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(evento)
  }).catch(() => {});
}

export function suscribirEventosSala(
  salaId: string,
  onSala: (sala: SalaDefensa) => void,
  onCerrada?: () => void,
  onSenal?: (senal: SenalWebRtc) => void,
  onSandbox?: (ev: EventoSandboxRed) => void
): () => void {
  let activo = true;
  let ultimoSseMs = 0;
  const es = new EventSource(`/api/salas/${salaId}/eventos`);
  es.onmessage = (ev) => {
    try {
      const msg = JSON.parse(ev.data) as
        | { tipo: "estado"; sala: SalaDefensa }
        | { tipo: "cerrada" }
        | ({ tipo: "senal" } & SenalWebRtc)
        | ({ tipo: "sandbox" } & EventoSandboxRed);
      ultimoSseMs = Date.now();
      if (msg.tipo === "estado") {
        onSala(msg.sala);
      } else if (msg.tipo === "cerrada") {
        onCerrada?.();
      } else if (msg.tipo === "senal") {
        onSenal?.(msg);
      } else if (msg.tipo === "sandbox") {
        onSandbox?.(msg);
      }
    } catch {
      // noop
    }
  };

  // Respaldo por polling SOLO si SSE lleva > 2.2s sin entregar eventos (evita rubber-banding)
  const pollId = window.setInterval(async () => {
    if (!activo) return;
    if (Date.now() - ultimoSseMs < 2200) return;
    try {
      const res = await fetch(`/api/salas/${salaId}`, { cache: "no-store" });
      if (res.status === 404) {
        onCerrada?.();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { sala?: SalaDefensa };
      if (data.sala && activo) {
        onSala(data.sala);
      }
    } catch {
      // noop
    }
  }, 1000);

  return () => {
    activo = false;
    window.clearInterval(pollId);
    es.close();
  };
}
