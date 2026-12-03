import crypto from "node:crypto";
import fs from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import {
  autorizarInvitadoEnSala,
  obtenerVisibilidadSala
} from "./salasMiddleware";
import {
  formatearCodigoId,
  generarTag4Unico,
  normalizarCodigoId,
  type EstadoSocialCliente,
  type NotificacionSalaSocial,
  type SolicitudAmistad,
  type UsuarioSocialPublico
} from "./socialTipos";

interface CuentaSocialInterna {
  id: string;
  correo: string;
  alias: string;
  tag4: string;
  codigoId: string;
  passwordHash: string;
  passwordSalt: string;
  amigosIds: string[];
  bloqueadosIds: string[];
  creadoEn: string;
}

interface BaseDatosSocial {
  cuentas: CuentaSocialInterna[];
  solicitudes: SolicitudAmistad[];
  notificacionesSala: NotificacionSalaSocial[];
}

interface PresenciaEnVivo {
  ultimoPingMs: number;
  salaActualId: string | null;
  salaActualNombre: string | null;
}

const ARCHIVO_DB = path.resolve(process.cwd(), ".social-data.json");
const sesionesTokens = new Map<string, string>(); // token -> usuarioId
const presencia = new Map<string, PresenciaEnVivo>();

let db: BaseDatosSocial = cargarDb();

function cargarDb(): BaseDatosSocial {
  try {
    if (fs.existsSync(ARCHIVO_DB)) {
      const parsed = JSON.parse(fs.readFileSync(ARCHIVO_DB, "utf8")) as Partial<BaseDatosSocial>;
      return {
        cuentas: Array.isArray(parsed.cuentas) ? parsed.cuentas : [],
        solicitudes: Array.isArray(parsed.solicitudes) ? parsed.solicitudes : [],
        notificacionesSala: Array.isArray(parsed.notificacionesSala)
          ? parsed.notificacionesSala
          : []
      };
    }
  } catch {
    // noop
  }
  return { cuentas: [], solicitudes: [], notificacionesSala: [] };
}

function guardarDb(): void {
  try {
    fs.writeFileSync(ARCHIVO_DB, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // noop
  }
}

function hashearPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 32).toString("hex");
}

function aPublico(c: CuentaSocialInterna): UsuarioSocialPublico {
  const p = presencia.get(c.id);
  const enLinea = Boolean(p && Date.now() - p.ultimoPingMs < 25_000);
  const salaActualId = enLinea ? (p?.salaActualId ?? null) : null;
  return {
    id: c.id,
    correo: c.correo,
    alias: c.alias,
    tag4: c.tag4,
    codigoId: c.codigoId,
    enLinea,
    salaActualId,
    salaActualNombre: enLinea ? (p?.salaActualNombre ?? null) : null,
    salaActualVisibilidad: salaActualId ? obtenerVisibilidadSala(salaActualId) : null
  };
}

function responderJson(res: ServerResponse, status: number, data: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

async function leerBodyJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

function obtenerUsuarioAutenticado(req: IncomingMessage): CuentaSocialInterna | null {
  const auth = typeof req.headers.authorization === "string" ? req.headers.authorization : "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const userId = sesionesTokens.get(token);
  if (!userId) return null;
  return db.cuentas.find((c) => c.id === userId) ?? null;
}

function construirEstadoCliente(yo: CuentaSocialInterna): EstadoSocialCliente {
  const mapaCuentas = new Map(db.cuentas.map((c) => [c.id, c]));
  const amigos = yo.amigosIds
    .map((id) => mapaCuentas.get(id))
    .filter((c): c is CuentaSocialInterna => Boolean(c))
    .map(aPublico)
    .sort((a, b) => Number(b.enLinea) - Number(a.enLinea));

  const bloqueados = yo.bloqueadosIds
    .map((id) => mapaCuentas.get(id))
    .filter((c): c is CuentaSocialInterna => Boolean(c))
    .map(aPublico);

  const solicitudesRecibidas = db.solicitudes.filter((s) => s.paraUsuarioId === yo.id);
  const solicitudesEnviadas = db.solicitudes.filter((s) => s.deUsuarioId === yo.id);
  const notificacionesSala = db.notificacionesSala.filter((n) => n.paraUsuarioId === yo.id);

  return {
    yo: aPublico(yo),
    amigos,
    solicitudesRecibidas,
    solicitudesEnviadas,
    notificacionesSala,
    bloqueados
  };
}

function bloquearRelacion(yo: CuentaSocialInterna, objetivo: CuentaSocialInterna): void {
  if (!yo.bloqueadosIds.includes(objetivo.id)) {
    yo.bloqueadosIds.push(objetivo.id);
  }
  yo.amigosIds = yo.amigosIds.filter((id) => id !== objetivo.id);
  objetivo.amigosIds = objetivo.amigosIds.filter((id) => id !== yo.id);
  db.solicitudes = db.solicitudes.filter(
    (s) =>
      !(
        (s.deUsuarioId === yo.id && s.paraUsuarioId === objetivo.id) ||
        (s.deUsuarioId === objetivo.id && s.paraUsuarioId === yo.id)
      )
  );
  db.notificacionesSala = db.notificacionesSala.filter(
    (n) =>
      !(
        (n.deUsuarioId === yo.id && n.paraUsuarioId === objetivo.id) ||
        (n.deUsuarioId === objetivo.id && n.paraUsuarioId === yo.id)
      )
  );
}

export async function manejarPeticionSocial(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const urlObj = new URL(req.url || "/", "http://localhost");
  const pathname = urlObj.pathname.replace(/^\/api\/social/, "") || "/";
  const method = req.method || "GET";

  try {
    // POST /api/social/registro (solo alias + contraseña; genera #XXXX único)
    if (method === "POST" && pathname === "/registro") {
      const body = await leerBodyJson(req);
      const password = String(body.password || "");
      const alias = String(body.alias || "").trim().replace(/#/g, "").slice(0, 20);

      if (alias.length < 2) {
        return responderJson(res, 400, { error: "El alias debe tener al menos 2 caracteres." });
      }
      if (password.length < 4) {
        return responderJson(res, 400, {
          error: "La contraseña debe tener al menos 4 caracteres."
        });
      }

      const codigosExistentes = new Set(db.cuentas.map((c) => normalizarCodigoId(c.codigoId)));
      const tag4 = generarTag4Unico(alias, codigosExistentes);
      const codigoId = formatearCodigoId(alias, tag4);
      const salt = crypto.randomBytes(16).toString("hex");
      const nueva: CuentaSocialInterna = {
        id: crypto.randomUUID(),
        correo: "",
        alias,
        tag4,
        codigoId,
        passwordSalt: salt,
        passwordHash: hashearPassword(password, salt),
        amigosIds: [],
        bloqueadosIds: [],
        creadoEn: new Date().toISOString()
      };
      db.cuentas.push(nueva);
      guardarDb();

      const token = crypto.randomBytes(24).toString("hex");
      sesionesTokens.set(token, nueva.id);
      presencia.set(nueva.id, { ultimoPingMs: Date.now(), salaActualId: null, salaActualNombre: null });

      return responderJson(res, 201, { token, usuario: aPublico(nueva) });
    }

    // POST /api/social/login (por alias o Alias#1234 + contraseña)
    if (method === "POST" && pathname === "/login") {
      const body = await leerBodyJson(req);
      const identificador = String(body.alias || "").trim();
      const password = String(body.password || "");

      if (!identificador || !password) {
        return responderJson(res, 400, { error: "Ingresa tu alias y contraseña." });
      }

      let cuenta: CuentaSocialInterna | undefined;
      if (identificador.includes("#")) {
        const codigoBuscado = normalizarCodigoId(identificador);
        cuenta = db.cuentas.find((c) => normalizarCodigoId(c.codigoId) === codigoBuscado);
        if (!cuenta || hashearPassword(password, cuenta.passwordSalt) !== cuenta.passwordHash) {
          return responderJson(res, 401, { error: "Alias o contraseña incorrectos." });
        }
      } else {
        const aliasLower = identificador.toLowerCase();
        const candidatas = db.cuentas.filter((c) => c.alias.trim().toLowerCase() === aliasLower);
        if (candidatas.length === 0) {
          return responderJson(res, 401, { error: "Alias o contraseña incorrectos." });
        }
        cuenta = candidatas.find(
          (c) => hashearPassword(password, c.passwordSalt) === c.passwordHash
        );
        if (!cuenta) {
          return responderJson(res, 401, {
            error:
              candidatas.length > 1
                ? "Contraseña incorrecta o alias repetido. Prueba con tu Alias#1234."
                : "Alias o contraseña incorrectos."
          });
        }
      }

      const token = crypto.randomBytes(24).toString("hex");
      sesionesTokens.set(token, cuenta.id);
      presencia.set(cuenta.id, { ultimoPingMs: Date.now(), salaActualId: null, salaActualNombre: null });

      return responderJson(res, 200, { token, usuario: aPublico(cuenta) });
    }

    // Rutas autenticadas
    const yo = obtenerUsuarioAutenticado(req);
    if (!yo) {
      return responderJson(res, 401, { error: "Sesión no válida o expirada." });
    }

    // Actualizar heartbeat de presencia
    const prevPres = presencia.get(yo.id);
    presencia.set(yo.id, {
      ultimoPingMs: Date.now(),
      salaActualId: prevPres?.salaActualId ?? null,
      salaActualNombre: prevPres?.salaActualNombre ?? null
    });

    if (method === "GET" && pathname === "/me") {
      return responderJson(res, 200, { usuario: aPublico(yo) });
    }

    if (method === "GET" && pathname === "/estado") {
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    const body = await leerBodyJson(req);

    // POST /api/social/presencia
    if (method === "POST" && pathname === "/presencia") {
      presencia.set(yo.id, {
        ultimoPingMs: Date.now(),
        salaActualId: body.salaId ? String(body.salaId) : null,
        salaActualNombre: body.salaNombre ? String(body.salaNombre) : null
      });
      return responderJson(res, 200, { ok: true });
    }

    // POST /api/social/amigos/solicitar (por Alias#1234)
    if (method === "POST" && pathname === "/amigos/solicitar") {
      const codigoBuscado = normalizarCodigoId(String(body.codigoId || ""));
      if (!codigoBuscado.includes("#")) {
        return responderJson(res, 400, { error: "Usa el formato Alias#1234 (ej: SEBASTIAN#4821)." });
      }
      const objetivo = db.cuentas.find((c) => normalizarCodigoId(c.codigoId) === codigoBuscado);
      if (!objetivo) {
        return responderJson(res, 404, { error: "No existe ningún jugador con ese Alias#ID." });
      }
      if (objetivo.id === yo.id) {
        return responderJson(res, 400, { error: "No puedes enviarte solicitud a ti mismo." });
      }
      if (yo.bloqueadosIds.includes(objetivo.id) || objetivo.bloqueadosIds.includes(yo.id)) {
        return responderJson(res, 403, { error: "No es posible enviar solicitud a este usuario." });
      }
      if (yo.amigosIds.includes(objetivo.id)) {
        return responderJson(res, 400, { error: "Ya son amigos." });
      }
      const yaEnviada = db.solicitudes.some(
        (s) => s.deUsuarioId === yo.id && s.paraUsuarioId === objetivo.id
      );
      if (yaEnviada) {
        return responderJson(res, 400, { error: "Ya enviaste una solicitud pendiente a este jugador." });
      }

      // Si el otro ya nos había enviado solicitud, aceptarla automáticamente
      const inversa = db.solicitudes.find(
        (s) => s.deUsuarioId === objetivo.id && s.paraUsuarioId === yo.id
      );
      if (inversa) {
        db.solicitudes = db.solicitudes.filter((s) => s.id !== inversa.id);
        yo.amigosIds.push(objetivo.id);
        objetivo.amigosIds.push(yo.id);
        guardarDb();
        return responderJson(res, 200, construirEstadoCliente(yo));
      }

      db.solicitudes.push({
        id: crypto.randomUUID(),
        deUsuarioId: yo.id,
        deCodigoId: yo.codigoId,
        deAlias: yo.alias,
        paraUsuarioId: objetivo.id,
        paraCodigoId: objetivo.codigoId,
        paraAlias: objetivo.alias,
        creadaEn: new Date().toISOString()
      });
      guardarDb();
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    // POST /api/social/amigos/responder
    if (method === "POST" && pathname === "/amigos/responder") {
      const solicitudId = String(body.solicitudId || "");
      const accion = String(body.accion || "");
      const sol = db.solicitudes.find((s) => s.id === solicitudId && s.paraUsuarioId === yo.id);
      if (!sol) {
        return responderJson(res, 404, { error: "Solicitud no encontrada." });
      }
      const remitente = db.cuentas.find((c) => c.id === sol.deUsuarioId);
      db.solicitudes = db.solicitudes.filter((s) => s.id !== sol.id);

      if (accion === "aceptar" && remitente) {
        if (!yo.amigosIds.includes(remitente.id)) yo.amigosIds.push(remitente.id);
        if (!remitente.amigosIds.includes(yo.id)) remitente.amigosIds.push(yo.id);
      } else if (accion === "bloquear" && remitente) {
        bloquearRelacion(yo, remitente);
      }
      guardarDb();
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    // POST /api/social/amigos/eliminar
    if (method === "POST" && pathname === "/amigos/eliminar") {
      const amigoId = String(body.amigoId || "");
      yo.amigosIds = yo.amigosIds.filter((id) => id !== amigoId);
      const otro = db.cuentas.find((c) => c.id === amigoId);
      if (otro) otro.amigosIds = otro.amigosIds.filter((id) => id !== yo.id);
      guardarDb();
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    // POST /api/social/bloquear
    if (method === "POST" && pathname === "/bloquear") {
      const objetivoId = String(body.objetivoId || "");
      const objetivo = db.cuentas.find((c) => c.id === objetivoId);
      if (!objetivo) return responderJson(res, 404, { error: "Usuario no encontrado." });
      bloquearRelacion(yo, objetivo);
      guardarDb();
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    // POST /api/social/desbloquear
    if (method === "POST" && pathname === "/desbloquear") {
      const objetivoId = String(body.objetivoId || "");
      yo.bloqueadosIds = yo.bloqueadosIds.filter((id) => id !== objetivoId);
      guardarDb();
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    // POST /api/social/sala/accion (invitacion_sala | solicitud_union)
    if (method === "POST" && pathname === "/sala/accion") {
      const paraUsuarioId = String(body.paraUsuarioId || "");
      const tipo = body.tipo === "solicitud_union" ? "solicitud_union" : "invitacion_sala";
      const salaId = String(body.salaId || "").trim().toUpperCase();
      const salaNombre = String(body.salaNombre || "Sala de Defensa").trim();
      const destino = db.cuentas.find((c) => c.id === paraUsuarioId);
      if (!destino || !salaId) {
        return responderJson(res, 400, { error: "Destino o sala inválidos." });
      }
      if (destino.bloqueadosIds.includes(yo.id) || yo.bloqueadosIds.includes(destino.id)) {
        return responderJson(res, 403, { error: "No permitido por bloqueo." });
      }
      // Evitar duplicados
      db.notificacionesSala = db.notificacionesSala.filter(
        (n) => !(n.deUsuarioId === yo.id && n.paraUsuarioId === destino.id && n.salaId === salaId)
      );
      db.notificacionesSala.push({
        id: crypto.randomUUID(),
        tipo,
        deUsuarioId: yo.id,
        deCodigoId: yo.codigoId,
        deAlias: yo.alias,
        paraUsuarioId: destino.id,
        salaId,
        salaNombre,
        creadaEn: new Date().toISOString()
      });
      if (tipo === "invitacion_sala") {
        autorizarInvitadoEnSala(salaId, destino.id);
      }
      guardarDb();
      return responderJson(res, 200, construirEstadoCliente(yo));
    }

    // POST /api/social/sala/responder
    if (method === "POST" && pathname === "/sala/responder") {
      const invitacionId = String(body.invitacionId || "");
      const aceptar = Boolean(body.aceptar);
      const notif = db.notificacionesSala.find(
        (n) => n.id === invitacionId && n.paraUsuarioId === yo.id
      );
      if (!notif) {
        return responderJson(res, 404, { error: "Notificación no encontrada." });
      }
      db.notificacionesSala = db.notificacionesSala.filter((n) => n.id !== notif.id);

      // Si aceptas una solicitud_union, enviar pase/invitación directa al amigo que pidió unirse
      if (aceptar && notif.tipo === "solicitud_union") {
        autorizarInvitadoEnSala(notif.salaId, notif.deUsuarioId);
        db.notificacionesSala.push({
          id: crypto.randomUUID(),
          tipo: "invitacion_sala",
          deUsuarioId: yo.id,
          deCodigoId: yo.codigoId,
          deAlias: yo.alias,
          paraUsuarioId: notif.deUsuarioId,
          salaId: notif.salaId,
          salaNombre: notif.salaNombre,
          creadaEn: new Date().toISOString()
        });
      }
      guardarDb();
      return responderJson(res, 200, {
        estado: construirEstadoCliente(yo),
        unirseASalaId: aceptar && notif.tipo === "invitacion_sala" ? notif.salaId : null
      });
    }

    return responderJson(res, 404, { error: "Ruta social no encontrada." });
  } catch (err) {
    return responderJson(res, 500, {
      error: err instanceof Error ? err.message : String(err)
    });
  }
}
