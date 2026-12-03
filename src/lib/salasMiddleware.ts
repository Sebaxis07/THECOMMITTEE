import type { IncomingMessage, ServerResponse } from "node:http";
import { generarAvatarAleatorio, sanearAvatar } from "./avatarConfig";
import { aplicarRolesManuales, sortearRolesPvp } from "./pvpLogica";

const NOMBRES_NPC = [
  "NPC Camila",
  "NPC Matías",
  "NPC Diego",
  "NPC Sofía",
  "NPC Lucas",
  "NPC Valentina",
  "NPC Tomás"
];
import {
  asignarPortadorLaser,
  puedeIniciarSala,
  puedeUnirseASala,
  resolverReglasSala,
  retirarJugadorDeSala,
  sanearConfigPersonalizada,
  sanearConfigPitch,
  type ConfigPersonalizadaSala,
  type ConfigPitchSala,
  type EtapaIntroCompartida,
  type LaminaCompartida,
  type ModoJuegoSala,
  type ResumenSalaLista,
  type RolPvp,
  type SalaDefensa,
  type VisibilidadSala
} from "./salasTipos";

const salas = new Map<string, SalaDefensa>();
const laminasPorSala = new Map<string, LaminaCompartida[]>();
const clientesSse = new Map<string, Set<ServerResponse>>();

/**
 * Autoriza a una cuenta social invitada a entrar en una sala privada.
 */
export function autorizarInvitadoEnSala(salaId: string, usuarioSocialId: string): boolean {
  const sala = salas.get(salaId.trim().toUpperCase());
  const socialId = usuarioSocialId.trim();
  if (!sala || !socialId) return false;
  if (!sala.invitadosSocialIds) sala.invitadosSocialIds = [];
  if (!sala.invitadosSocialIds.includes(socialId)) {
    sala.invitadosSocialIds.push(socialId);
    difundirSala(sala.id);
  }
  return true;
}

/**
 * Devuelve la visibilidad actual de una sala activa (para presencia de amigos).
 */
export function obtenerVisibilidadSala(salaId: string | null): VisibilidadSala | null {
  if (!salaId) return null;
  const sala = salas.get(salaId.trim().toUpperCase());
  return sala?.visibilidad ?? null;
}

async function leerBodyJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

function responderJson(res: ServerResponse, status: number, data: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

function difundirEventoRaw(salaId: string, evento: Record<string, unknown>): void {
  const subs = clientesSse.get(salaId);
  if (!subs || subs.size === 0) return;
  const payload = `data: ${JSON.stringify(evento)}\n\n`;
  for (const res of subs) {
    try {
      res.write(payload);
    } catch {
      subs.delete(res);
    }
  }
}

function difundirSala(salaId: string): void {
  const sala = salas.get(salaId);
  const subs = clientesSse.get(salaId);
  if (!subs || subs.size === 0) return;

  const payload = sala
    ? `data: ${JSON.stringify({ tipo: "estado", sala })}\n\n`
    : `data: ${JSON.stringify({ tipo: "cerrada" })}\n\n`;

  for (const res of subs) {
    try {
      res.write(payload);
    } catch {
      subs.delete(res);
    }
  }
}

function generarIdSala(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export async function manejarPeticionSalas(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const urlObj = new URL(req.url || "/", "http://localhost");
  const pathname = urlObj.pathname.replace(/^\/api\/salas/, "") || "/";
  const method = req.method || "GET";

  try {
    // GET /api/salas -> lista de salas PÚBLICAS activas (las privadas nunca se exponen aquí)
    if (method === "GET" && (pathname === "/" || pathname === "")) {
      const lista: ResumenSalaLista[] = Array.from(salas.values())
        .filter((s) => s.visibilidad === "publica")
        .map((s) => {
          const anf = s.jugadores.find((j) => j.id === s.anfitrionId);
          const reglas = resolverReglasSala(s.modoJuego, s.configPersonalizada);
          return {
            id: s.id,
            nombreSala: s.nombreSala,
            modoJuego: s.modoJuego,
            visibilidad: s.visibilidad,
            anfitrionNombre: anf?.nombre ?? "Anfitrión",
            estado: s.estado,
            cantidadJugadores: s.jugadores.length,
            maxJugadores: reglas.maxJugadores,
            nombrePdf: s.nombrePdf,
            totalLaminas: s.totalLaminas,
            creadaEn: s.creadaEn
          };
        });
      return responderJson(res, 200, { salas: lista });
    }

    // POST /api/salas -> crear nueva partida
    if (method === "POST" && (pathname === "/" || pathname === "")) {
      const body = await leerBodyJson(req);
      const nombreSala = String(body.nombreSala || "Defensa Pensión Señora Miriam").trim();
      const modoJuego: ModoJuegoSala =
        body.modoJuego === "sandbox"
          ? "sandbox"
          : body.modoJuego === "pvp"
            ? "pvp"
            : body.modoJuego === "personalizada"
              ? "personalizada"
              : body.modoJuego === "pitch"
                ? "pitch"
                : "practica";
      const configPersonalizada =
        modoJuego === "personalizada"
          ? sanearConfigPersonalizada(body.configPersonalizada as Partial<ConfigPersonalizadaSala>)
          : undefined;
      const configPitch =
        modoJuego === "pitch"
          ? sanearConfigPitch(body.configPitch as Partial<ConfigPitchSala>)
          : undefined;
      const visibilidad: VisibilidadSala = body.visibilidad === "privada" ? "privada" : "publica";
      const jugadorId = String(body.jugadorId || "").trim();
      const jugadorNombre = String(body.jugadorNombre || "").trim();
      const usuarioSocialId = String(body.usuarioSocialId || "").trim();
      const nombrePdf = String(body.nombrePdf || "Presentación").trim();
      const totalLaminas = Math.max(1, Number(body.totalLaminas || 1));

      if (!jugadorId || !jugadorNombre) {
        return responderJson(res, 400, { error: "Falta nombre o ID del jugador." });
      }

      const id = generarIdSala();
      const sala: SalaDefensa = {
        id,
        nombreSala,
        modoJuego,
        configPersonalizada,
        configPitch,
        visibilidad,
        invitadosSocialIds: usuarioSocialId ? [usuarioSocialId] : [],
        anfitrionId: jugadorId,
        estado: "lobby",
        etapaIntro: "pasillo",
        portadorLaserId: jugadorId, // El creador inicia portando el láser
        laminaIdx: 0,
        totalLaminas,
        nombrePdf,
        tieneLaminasServidor: false,
        jugadores: [
          {
            id: jugadorId,
            nombre: jugadorNombre,
            avatar: sanearAvatar(body.avatar),
            listo: false,
            esAnfitrion: true,
            rolPvp: "expositor",
            x: -0.45,
            z: 11.6,
            yaw: 0
          }
        ],
        laser: { activo: false, x: 0, y: 0, z: 0 },
        creadaEn: new Date().toISOString()
      };
      salas.set(id, sala);
      return responderJson(res, 201, { sala });
    }

    // Rutas con :id -> /:id[/accion]
    const match = pathname.match(/^\/([A-Za-z0-9_-]+)(?:\/([a-z-]+))?$/);
    if (!match) {
      return responderJson(res, 404, { error: "Ruta de sala no encontrada." });
    }

    const salaId = match[1].toUpperCase();
    const accion = match[2] || "";
    const sala = salas.get(salaId);

    if (!sala) {
      return responderJson(res, 404, { error: "La partida no existe o ya se cerró." });
    }

    // GET /api/salas/:id/eventos -> SSE en tiempo real (sin buffering para Cloudflare Tunnel)
    if (method === "GET" && accion === "eventos") {
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no"
      });
      res.flushHeaders?.();
      res.write(`data: ${JSON.stringify({ tipo: "estado", sala })}\n\n`);

      let subs = clientesSse.get(salaId);
      if (!subs) {
        subs = new Set();
        clientesSse.set(salaId, subs);
      }
      subs.add(res);

      const pingId = setInterval(() => {
        try {
          res.write(": ping\n\n");
        } catch {
          clearInterval(pingId);
          subs?.delete(res);
        }
      }, 10000);

      req.on("close", () => {
        clearInterval(pingId);
        subs?.delete(res);
      });
      return;
    }

    if (method === "GET" && !accion) {
      return responderJson(res, 200, { sala });
    }

    // GET /api/salas/:id/laminas -> descarga las diapositivas PDF del anfitrión
    if (method === "GET" && accion === "laminas") {
      return responderJson(res, 200, {
        nombrePdf: sala.nombrePdf,
        laminas: laminasPorSala.get(salaId) ?? []
      });
    }

    const body = await leerBodyJson(req);

    // POST /api/salas/:id/laminas -> el anfitrión sube las diapositivas renderizadas para el equipo
    if (method === "POST" && accion === "laminas") {
      const lista = Array.isArray(body.laminas) ? (body.laminas as LaminaCompartida[]) : [];
      if (lista.length > 0) {
        laminasPorSala.set(salaId, lista);
        sala.totalLaminas = lista.length;
        sala.tieneLaminasServidor = true;
        difundirSala(salaId);
      }
      return responderJson(res, 200, { ok: true, totalLaminas: sala.totalLaminas });
    }

    // POST /api/salas/:id/unirse
    if (method === "POST" && accion === "unirse") {
      const jugadorId = String(body.jugadorId || "").trim();
      const jugadorNombre = String(body.jugadorNombre || "").trim();
      const usuarioSocialId = String(body.usuarioSocialId || "").trim() || null;
      if (!jugadorId || !jugadorNombre) {
        return responderJson(res, 400, { error: "Falta nombre o ID del jugador." });
      }
      const reglasSala = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
      const acceso = puedeUnirseASala(sala, {
        jugadorId,
        usuarioSocialId,
        maxJugadores: reglasSala.maxJugadores
      });
      if (!acceso.ok) {
        return responderJson(res, acceso.codigo === "privada" ? 403 : 400, {
          error: acceso.motivo || "No puedes unirte a esta sala."
        });
      }
      const yaEsta = sala.jugadores.find((j) => j.id === jugadorId);
      if (!yaEsta) {
        const idx = sala.jugadores.length;
        sala.jugadores.push({
          id: jugadorId,
          nombre: jugadorNombre,
          avatar: sanearAvatar(body.avatar),
          listo: false,
          esAnfitrion: false,
          x: -0.45 + (idx % 3) * 0.65,
          z: 11.6 + Math.floor(idx / 3) * 0.65,
          yaw: 0
        });
      } else {
        yaEsta.nombre = jugadorNombre;
        if (body.avatar) yaEsta.avatar = sanearAvatar(body.avatar);
      }
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/visibilidad -> solo el LÍDER puede alternar entre pública y privada
    if (method === "POST" && accion === "visibilidad") {
      const solicitanteId = String(body.solicitanteId || "").trim();
      if (solicitanteId && solicitanteId !== sala.anfitrionId) {
        return responderJson(res, 403, {
          error: "Solo el líder de la sala puede cambiar la privacidad."
        });
      }
      const nuevaVisibilidad: VisibilidadSala =
        body.visibilidad === "privada" ? "privada" : "publica";
      sala.visibilidad = nuevaVisibilidad;
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/avatar -> actualizar personalización en vivo
    if (method === "POST" && accion === "avatar") {
      const jugadorId = String(body.jugadorId || "").trim();
      const jug = sala.jugadores.find((j) => j.id === jugadorId);
      if (!jug) return responderJson(res, 404, { error: "Jugador no encontrado en la sala." });
      jug.avatar = sanearAvatar(body.avatar);
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/npc-agregar -> solo el LÍDER agrega un NPC de prueba al Lobby
    if (method === "POST" && accion === "npc-agregar") {
      const solicitanteId = String(body.solicitanteId || "").trim();
      if (solicitanteId && solicitanteId !== sala.anfitrionId) {
        return responderJson(res, 403, {
          error: "Solo el líder de la sala puede agregar NPCs."
        });
      }
      if (sala.estado !== "lobby") {
        return responderJson(res, 400, {
          error: "Solo se pueden agregar NPCs antes de iniciar la defensa."
        });
      }
      const reglasNpc = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
      if (sala.jugadores.length >= reglasNpc.maxJugadores) {
        return responderJson(res, 400, {
          error: `La sala alcanzó el máximo de ${reglasNpc.maxJugadores} jugadores.`
        });
      }
      const nombresUsados = new Set(sala.jugadores.map((j) => j.nombre));
      const nombreDisponible =
        NOMBRES_NPC.find((n) => !nombresUsados.has(n)) ??
        `NPC #${sala.jugadores.filter((j) => j.esNpc).length + 1}`;
      const idx = sala.jugadores.length;
      sala.jugadores.push({
        id: `npc-${Math.random().toString(36).slice(2, 8)}`,
        nombre: nombreDisponible,
        avatar: generarAvatarAleatorio(),
        listo: true,
        esAnfitrion: false,
        esNpc: true,
        x: -0.45 + (idx % 3) * 0.65,
        z: 11.6 + Math.floor(idx / 3) * 0.65,
        yaw: 0
      });
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/npc-quitar -> solo el LÍDER quita un NPC del Lobby
    if (method === "POST" && accion === "npc-quitar") {
      const solicitanteId = String(body.solicitanteId || "").trim();
      const npcId = String(body.npcId || "").trim();
      if (solicitanteId && solicitanteId !== sala.anfitrionId) {
        return responderJson(res, 403, {
          error: "Solo el líder de la sala puede quitar NPCs."
        });
      }
      const objetivo = sala.jugadores.find((j) => j.id === npcId && j.esNpc);
      if (!objetivo) {
        return responderJson(res, 404, { error: "NPC no encontrado en la sala." });
      }
      const actualizada = retirarJugadorDeSala(sala, npcId);
      salas.set(salaId, actualizada);
      difundirSala(salaId);
      return responderJson(res, 200, { sala: actualizada });
    }

    // POST /api/salas/:id/salir
    if (method === "POST" && accion === "salir") {
      const jugadorId = String(body.jugadorId || "").trim();
      const actualizada = retirarJugadorDeSala(sala, jugadorId);
      const soloQuedanNpcs =
        actualizada.jugadores.length === 0 || actualizada.jugadores.every((j) => j.esNpc);
      if (soloQuedanNpcs) {
        salas.delete(salaId);
        laminasPorSala.delete(salaId);
      } else {
        salas.set(salaId, actualizada);
      }
      difundirSala(salaId);
      return responderJson(res, 200, { ok: true });
    }

    // POST /api/salas/:id/listo
    if (method === "POST" && accion === "listo") {
      const jugadorId = String(body.jugadorId || "").trim();
      const listo = Boolean(body.listo);
      const jug = sala.jugadores.find((j) => j.id === jugadorId);
      if (!jug) return responderJson(res, 404, { error: "Jugador no encontrado en la sala." });
      jug.listo = listo;
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/laser -> solo el LÍDER (anfitrión) decide quién lleva el láser
    if (method === "POST" && accion === "laser") {
      const solicitanteId = String(body.solicitanteId || "").trim();
      const jugadorId = String(body.jugadorId || "").trim();
      if (solicitanteId && solicitanteId !== sala.anfitrionId) {
        return responderJson(res, 403, {
          error: "Solo el líder de la sala puede elegir quién lleva el láser."
        });
      }
      const actualizada = asignarPortadorLaser(sala, jugadorId);
      salas.set(salaId, actualizada);
      difundirSala(salaId);
      return responderJson(res, 200, { sala: actualizada });
    }

    // POST /api/salas/:id/rol -> en Personalizada (manual), el LÍDER asigna Expositor o Jurado
    if (method === "POST" && accion === "rol") {
      const solicitanteId = String(body.solicitanteId || "").trim();
      const jugadorId = String(body.jugadorId || "").trim();
      const rol: RolPvp = body.rol === "juez" ? "juez" : "expositor";
      if (solicitanteId && solicitanteId !== sala.anfitrionId) {
        return responderJson(res, 403, {
          error: "Solo el líder de la sala puede asignar roles."
        });
      }
      if (sala.estado !== "lobby") {
        return responderJson(res, 400, {
          error: "Solo se pueden cambiar roles antes de iniciar la defensa."
        });
      }
      const reglasRol = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
      if (reglasRol.modoRoles !== "manual") {
        return responderJson(res, 400, {
          error: "Esta sala no usa asignación manual de roles."
        });
      }
      const objetivo = sala.jugadores.find((j) => j.id === jugadorId);
      if (!objetivo) {
        return responderJson(res, 404, { error: "Jugador no encontrado en la sala." });
      }
      if (rol === "juez") {
        const juradosActuales = sala.jugadores.filter(
          (j) => j.id !== jugadorId && j.rolPvp === "juez"
        ).length;
        const expositoresRestantes = sala.jugadores.filter(
          (j) => j.id !== jugadorId && j.rolPvp !== "juez"
        ).length;
        if (juradosActuales >= 3) {
          return responderJson(res, 400, {
            error: "La comisión evaluadora tiene un máximo de 3 jurados."
          });
        }
        if (expositoresRestantes < 1) {
          return responderJson(res, 400, {
            error: "Debe quedar al menos 1 expositor en la sala."
          });
        }
      }
      objetivo.rolPvp = rol;
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/iniciar -> solo el LÍDER inicia cuando todos están listos
    if (method === "POST" && accion === "iniciar") {
      const solicitanteId = String(body.solicitanteId || "").trim();
      if (solicitanteId && solicitanteId !== sala.anfitrionId) {
        return responderJson(res, 403, {
          error: "Solo el líder de la sala puede iniciar la defensa."
        });
      }
      const check = puedeIniciarSala(sala);
      if (!check.ok) {
        return responderJson(res, 400, { error: check.motivo });
      }
      const reglasInicio = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
      if (reglasInicio.usaRolesComision) {
        const resultadoRoles =
          reglasInicio.modoRoles === "manual"
            ? aplicarRolesManuales(sala.jugadores)
            : { ...sortearRolesPvp(sala.jugadores), tieneJuecesHumanos: true };

        sala.jugadores = resultadoRoles.jugadoresActualizados;
        const portadorEsExpositor = resultadoRoles.jugadoresActualizados.some(
          (j) => j.id === sala.portadorLaserId && j.rolPvp === "expositor"
        );
        if (!portadorEsExpositor && resultadoRoles.primerExpositorId) {
          sala.portadorLaserId = resultadoRoles.primerExpositorId;
        }
        if (sala.modoJuego === "pvp" || resultadoRoles.tieneJuecesHumanos) {
          const participacionInicial: NonNullable<SalaDefensa["estadoPvp"]>["participacion"] = {};
          for (const j of resultadoRoles.jugadoresActualizados) {
            if (j.rolPvp === "expositor") {
              participacionInicial[j.id] = {
                segundosHabla: 0,
                palabras: 0,
                laminas: [],
                fragmentos: [],
                incoherencias: []
              };
            }
          }
          sala.estadoPvp = {
            fasePvp: "exposicion",
            asientosComision: resultadoRoles.asientosComision,
            participacion: participacionInicial,
            turnoComisionIdx: 0,
            interrogacionActiva: null,
            historialNotas: []
          };
        }
      }
      sala.estado = "en_curso";
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // --- Endpoints PvP ---
    if (method === "POST" && accion === "pvp-participacion" && sala.estadoPvp) {
      const jugadorId = String(body.jugadorId || "").trim();
      const reg = sala.estadoPvp.participacion[jugadorId];
      if (reg) {
        const deltaSeg = Math.max(0, Math.min(30, Number(body.deltaSegundos || 0)));
        reg.segundosHabla += deltaSeg;
        const texto = String(body.texto || "").trim();
        if (texto) {
          reg.palabras += texto.split(/\s+/).filter(Boolean).length;
          reg.fragmentos.push(texto.slice(0, 240));
          if (reg.fragmentos.length > 12) reg.fragmentos.shift();
        }
        const lamina = Number(body.laminaNumero || 0);
        if (lamina > 0 && !reg.laminas.includes(lamina)) {
          reg.laminas.push(lamina);
        }
        const incoh = String(body.incoherencia || "").trim();
        if (incoh && !reg.incoherencias.includes(incoh)) {
          reg.incoherencias.push(incoh.slice(0, 160));
        }
        difundirSala(salaId);
      }
      return responderJson(res, 200, { ok: true });
    }

    if (method === "POST" && accion === "pvp-terminar-exposicion" && sala.estadoPvp) {
      sala.estadoPvp.fasePvp = "seleccion_expositor";
      sala.estadoPvp.interrogacionActiva = null;
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    if (method === "POST" && accion === "pvp-interrogar" && sala.estadoPvp) {
      const expositorId = String(body.expositorId || "").trim();
      const exp = sala.jugadores.find((j) => j.id === expositorId && j.rolPvp === "expositor");
      if (!exp) {
        return responderJson(res, 400, { error: "Expositor inválido para interrogación." });
      }
      const asiento =
        sala.estadoPvp.asientosComision[
          sala.estadoPvp.turnoComisionIdx % sala.estadoPvp.asientosComision.length
        ];
      if (!asiento) {
        return responderJson(res, 400, { error: "No hay asiento de comisión activo." });
      }
      const preguntaInicial = String(body.preguntaInicial || "").trim();
      sala.estadoPvp.fasePvp = "interrogacion";
      sala.estadoPvp.interrogacionActiva = {
        juezAsientoIdx: asiento.puesto,
        juezJugadorId: asiento.jugadorId,
        juezNombre: asiento.nombre,
        juezEsIa: asiento.tipo === "ia",
        expositorId: exp.id,
        expositorNombre: exp.nombre,
        mensajes: preguntaInicial
          ? [
              {
                id: `${Date.now()}`,
                autorNombre: asiento.nombre,
                rol: "juez",
                texto: preguntaInicial,
                creadoEn: new Date().toISOString()
              }
            ]
          : []
      };
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    if (method === "POST" && accion === "pvp-mensaje" && sala.estadoPvp?.interrogacionActiva) {
      const autorNombre = String(body.autorNombre || "Participante").trim();
      const rol = body.rol === "juez" ? "juez" : "expositor";
      const texto = String(body.texto || "").trim();
      if (texto) {
        sala.estadoPvp.interrogacionActiva.mensajes.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          autorNombre,
          rol,
          texto: texto.slice(0, 500),
          creadoEn: new Date().toISOString()
        });
        difundirSala(salaId);
      }
      return responderJson(res, 200, { sala });
    }

    if (method === "POST" && accion === "pvp-cerrar-turno" && sala.estadoPvp) {
      const act = sala.estadoPvp.interrogacionActiva;
      if (act) {
        const nota = Math.min(7, Math.max(1, Number(body.nota || 5.5)));
        const comentario = String(body.comentario || "").trim();
        sala.estadoPvp.historialNotas.push({
          juezNombre: act.juezNombre,
          expositorNombre: act.expositorNombre,
          nota,
          comentario
        });
      }
      sala.estadoPvp.interrogacionActiva = null;
      sala.estadoPvp.turnoComisionIdx = (sala.estadoPvp.turnoComisionIdx + 1) % 3;
      sala.estadoPvp.fasePvp = body.finalizarDefensa ? "finalizada" : "seleccion_expositor";
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/secreto -> desbloquea el evento secreto PIN 6767
    if (method === "POST" && accion === "secreto") {
      const reglasSec = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
      if (!reglasSec.permiteEasterEgg) {
        return responderJson(res, 403, {
          error: "El Easter Egg secreto está desactivado en esta sala."
        });
      }
      const pin = String(body.pin || "").trim();
      if (pin !== "6767") {
        return responderJson(res, 403, { error: "PIN incorrecto." });
      }
      sala.profeSebaDesbloqueado = true;
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/sandbox -> proyectiles 3D, golpes y emotes en vivo
    if (method === "POST" && accion === "sandbox") {
      const subtipo =
        body.subtipo === "golpe_profesor"
          ? "golpe_profesor"
          : body.subtipo === "emote"
            ? "emote"
            : "lanzar";
      const reglasSb = resolverReglasSala(sala.modoJuego, sala.configPersonalizada);
      const permitido =
        subtipo === "emote"
          ? sala.estado === "lobby" || reglasSb.permiteEmotes
          : reglasSb.permiteObjetosSandbox;
      if (!permitido) {
        return responderJson(res, 403, {
          error: "Esta función de Sandbox está desactivada en esta sala."
        });
      }
      difundirEventoRaw(salaId, {
        tipo: "sandbox",
        de: String(body.de || ""),
        autorNombre: String(body.autorNombre || "Expositor"),
        subtipo,
        objeto: String(body.objeto || "tomate"),
        emote: body.emote ? String(body.emote) : undefined,
        origen: Array.isArray(body.origen) ? body.origen : undefined,
        velocidad: Array.isArray(body.velocidad) ? body.velocidad : undefined,
        profesorId: body.profesorId ? String(body.profesorId) : undefined
      });
      return responderJson(res, 200, { ok: true });
    }

    // POST /api/salas/:id/senal -> señalización WebRTC para chat de voz entre compañeros
    if (method === "POST" && accion === "senal") {
      const de = String(body.de || "").trim();
      const para = body.para ? String(body.para).trim() : null;
      const subtipo = String(body.subtipo || "").trim();
      if (!de || !subtipo) {
        return responderJson(res, 400, { error: "Señal WebRTC incompleta." });
      }
      difundirEventoRaw(salaId, {
        tipo: "senal",
        de,
        para,
        subtipo,
        datos: body.datos ?? null
      });
      return responderJson(res, 200, { ok: true });
    }

    // POST /api/salas/:id/etapa -> sincroniza puerta/cinemática/inicio de Diapositiva 1 para todos
    if (method === "POST" && accion === "etapa") {
      const etapa = String(body.etapaIntro || "") as EtapaIntroCompartida;
      const validas: EtapaIntroCompartida[] = [
        "pasillo",
        "tocando_puerta",
        "bienvenida_marcelo",
        "marcelo_caminando",
        "esperando_diapo",
        "protocolo_marcelo",
        "activando_cronometro",
        "exposicion"
      ];
      if (!validas.includes(etapa)) {
        return responderJson(res, 400, { error: "Etapa de escena inválida." });
      }
      sala.etapaIntro = etapa;
      if (etapa === "exposicion" && typeof body.laminaIdx === "number") {
        sala.laminaIdx = Math.max(0, Math.min(sala.totalLaminas - 1, body.laminaIdx));
      }
      difundirSala(salaId);
      return responderJson(res, 200, { sala });
    }

    // POST /api/salas/:id/sync -> posición, lámina y láser en vivo
    if (method === "POST" && accion === "sync") {
      const jugadorId = String(body.jugadorId || "").trim();
      const jug = sala.jugadores.find((j) => j.id === jugadorId);
      if (jug) {
        if (typeof body.x === "number") jug.x = body.x;
        if (typeof body.z === "number") jug.z = body.z;
        if (typeof body.yaw === "number") jug.yaw = body.yaw;
      }
      if (jugadorId === sala.portadorLaserId) {
        if (typeof body.laminaIdx === "number") {
          sala.laminaIdx = Math.max(0, Math.min(sala.totalLaminas - 1, body.laminaIdx));
        }
        if (body.laser && typeof body.laser === "object") {
          const l = body.laser as Record<string, unknown>;
          sala.laser = {
            activo: Boolean(l.activo),
            x: Number(l.x || 0),
            y: Number(l.y || 0),
            z: Number(l.z || 0)
          };
        }
      }
      difundirSala(salaId);
      return responderJson(res, 200, { ok: true });
    }

    return responderJson(res, 404, { error: "Acción de sala desconocida." });
  } catch (err) {
    return responderJson(res, 500, {
      error: err instanceof Error ? err.message : String(err)
    });
  }
}
