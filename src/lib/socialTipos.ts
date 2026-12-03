export interface UsuarioSocialPublico {
  id: string;
  correo: string;
  alias: string;
  tag4: string;
  codigoId: string; // Ej: "SEBASTIAN#4821"
  enLinea: boolean;
  salaActualId: string | null;
  salaActualNombre: string | null;
  salaActualVisibilidad?: "publica" | "privada" | null;
}

export interface SolicitudAmistad {
  id: string;
  deUsuarioId: string;
  deCodigoId: string;
  deAlias: string;
  paraUsuarioId: string;
  paraCodigoId: string;
  paraAlias: string;
  creadaEn: string;
}

export type TipoNotificacionSala = "invitacion_sala" | "solicitud_union";

export interface NotificacionSalaSocial {
  id: string;
  tipo: TipoNotificacionSala;
  deUsuarioId: string;
  deCodigoId: string;
  deAlias: string;
  paraUsuarioId: string;
  salaId: string;
  salaNombre: string;
  creadaEn: string;
}

export interface EstadoSocialCliente {
  yo: UsuarioSocialPublico;
  amigos: UsuarioSocialPublico[];
  solicitudesRecibidas: SolicitudAmistad[];
  solicitudesEnviadas: SolicitudAmistad[];
  notificacionesSala: NotificacionSalaSocial[];
  bloqueados: UsuarioSocialPublico[];
}

export function formatearCodigoId(alias: string, tag4: string): string {
  const limpio = alias.trim().replace(/#/g, "").slice(0, 20) || "JUGADOR";
  const digits = tag4.replace(/\D/g, "").padStart(4, "0").slice(0, 4);
  return `${limpio}#${digits}`;
}

export function normalizarCodigoId(raw: string): string {
  return raw.trim().replace(/\s+/g, "").toUpperCase();
}

export function generarTag4Unico(
  alias: string,
  codigosExistentes: Set<string>,
  randomFn: () => number = Math.random
): string {
  for (let intento = 0; intento < 60; intento++) {
    const num = Math.floor(1000 + randomFn() * 9000);
    const tag4 = String(Math.min(9999, Math.max(1000, num)));
    const codigo = normalizarCodigoId(formatearCodigoId(alias, tag4));
    if (!codigosExistentes.has(codigo)) {
      return tag4;
    }
  }
  return String(Math.floor(1000 + Math.random() * 9000));
}
