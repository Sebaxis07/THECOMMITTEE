import type {
  EstadoSocialCliente,
  TipoNotificacionSala,
  UsuarioSocialPublico
} from "./socialTipos";

const TOKEN_STORAGE_KEY = "defensa3d_social_token_v1";

export function obtenerTokenSocial(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function guardarTokenSocial(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // noop
  }
}

async function socialFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const token = obtenerTokenSocial();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  };
  const res = await fetch(url, { ...init, headers });
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

export async function registrarCuentaSocial(params: {
  alias: string;
  password: string;
}): Promise<UsuarioSocialPublico> {
  const res = await socialFetch<{ token: string; usuario: UsuarioSocialPublico }>(
    "/api/social/registro",
    { method: "POST", body: JSON.stringify(params) }
  );
  guardarTokenSocial(res.token);
  return res.usuario;
}

export async function iniciarSesionSocial(params: {
  alias: string;
  password: string;
}): Promise<UsuarioSocialPublico> {
  const res = await socialFetch<{ token: string; usuario: UsuarioSocialPublico }>(
    "/api/social/login",
    { method: "POST", body: JSON.stringify(params) }
  );
  guardarTokenSocial(res.token);
  return res.usuario;
}

export async function validarSesionSocial(): Promise<UsuarioSocialPublico | null> {
  if (!obtenerTokenSocial()) return null;
  try {
    const res = await socialFetch<{ usuario: UsuarioSocialPublico }>("/api/social/me");
    return res.usuario;
  } catch {
    guardarTokenSocial(null);
    return null;
  }
}

export function cerrarSesionSocial(): void {
  guardarTokenSocial(null);
}

export async function obtenerEstadoSocial(): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/estado");
}

export async function reportarPresenciaSocial(
  salaId: string | null,
  salaNombre: string | null
): Promise<void> {
  if (!obtenerTokenSocial()) return;
  await socialFetch("/api/social/presencia", {
    method: "POST",
    body: JSON.stringify({ salaId, salaNombre })
  }).catch(() => {});
}

export async function enviarSolicitudAmistad(codigoId: string): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/amigos/solicitar", {
    method: "POST",
    body: JSON.stringify({ codigoId })
  });
}

export async function responderSolicitudAmistad(
  solicitudId: string,
  accion: "aceptar" | "rechazar" | "bloquear"
): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/amigos/responder", {
    method: "POST",
    body: JSON.stringify({ solicitudId, accion })
  });
}

export async function eliminarAmigoSocial(amigoId: string): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/amigos/eliminar", {
    method: "POST",
    body: JSON.stringify({ amigoId })
  });
}

export async function bloquearUsuarioSocial(objetivoId: string): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/bloquear", {
    method: "POST",
    body: JSON.stringify({ objetivoId })
  });
}

export async function desbloquearUsuarioSocial(objetivoId: string): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/desbloquear", {
    method: "POST",
    body: JSON.stringify({ objetivoId })
  });
}

export async function enviarAccionSalaSocial(params: {
  paraUsuarioId: string;
  tipo: TipoNotificacionSala;
  salaId: string;
  salaNombre: string;
}): Promise<EstadoSocialCliente> {
  return socialFetch<EstadoSocialCliente>("/api/social/sala/accion", {
    method: "POST",
    body: JSON.stringify(params)
  });
}

export async function responderNotificacionSalaSocial(
  invitacionId: string,
  aceptar: boolean
): Promise<{ estado: EstadoSocialCliente; unirseASalaId: string | null }> {
  return socialFetch<{ estado: EstadoSocialCliente; unirseASalaId: string | null }>(
    "/api/social/sala/responder",
    {
      method: "POST",
      body: JSON.stringify({ invitacionId, aceptar })
    }
  );
}
