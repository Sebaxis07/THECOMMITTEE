import { describe, expect, it } from "vitest";
import { COMISION_EVALUADORA, generarDialogoMarceloLeiva } from "./contextoProyecto";
import {
  asignarPortadorLaser,
  filtrarSalasPublicas,
  puedeIniciarSala,
  puedeUnirseASala,
  resolverReglasSala,
  retirarJugadorDeSala,
  sanearConfigPersonalizada,
  type ResumenSalaLista,
  type SalaDefensa
} from "./salasTipos";

function crearSalaBase(overrides: Partial<SalaDefensa> = {}): SalaDefensa {
  return {
    id: "ABC123",
    nombreSala: "Ensayo TIHI84",
    modoJuego: "practica",
    visibilidad: "publica",
    invitadosSocialIds: [],
    anfitrionId: "j1",
    estado: "lobby",
    etapaIntro: "pasillo",
    portadorLaserId: "j1",
    laminaIdx: 0,
    totalLaminas: 13,
    nombrePdf: "presentacion.pdf",
    jugadores: [
      { id: "j1", nombre: "Sebastián", listo: false, esAnfitrion: true, x: 0, z: 0, yaw: 0 }
    ],
    laser: { activo: false, x: 0, y: 0, z: 0 },
    creadaEn: "2026-12-01T00:00:00Z",
    ...overrides
  };
}

describe("salasTipos (reglas de lobby, Listo y láser exclusivo)", () => {
  it("permite iniciar con 1 solo jugador en cuanto marca Listo", () => {
    const sala = crearSalaBase();
    expect(puedeIniciarSala(sala).ok).toBe(false);

    sala.jugadores[0].listo = true;
    expect(puedeIniciarSala(sala).ok).toBe(true);
  });

  it("exige que TODOS los jugadores en la sala estén Listos para iniciar", () => {
    const sala = crearSalaBase();
    sala.jugadores[0].listo = true;
    sala.jugadores.push({
      id: "j2",
      nombre: "Paolo",
      listo: false,
      esAnfitrion: false,
      x: 1,
      z: 0,
      yaw: 0
    });

    const checkPendiente = puedeIniciarSala(sala);
    expect(checkPendiente.ok).toBe(false);
    expect(checkPendiente.motivo).toContain("Paolo");

    sala.jugadores[1].listo = true;
    expect(puedeIniciarSala(sala).ok).toBe(true);
  });

  it("asigna el láser exclusivamente a 1 persona y lo reasigna si el portador sale", () => {
    const sala = crearSalaBase();
    sala.jugadores.push({
      id: "j2",
      nombre: "Benjamín",
      listo: true,
      esAnfitrion: false,
      x: 1,
      z: 0,
      yaw: 0
    });

    const conLaserJ2 = asignarPortadorLaser(sala, "j2");
    expect(conLaserJ2.portadorLaserId).toBe("j2");

    // Si j2 sale de la sala, el láser pasa automáticamente a j1
    const trasSalida = retirarJugadorDeSala(conLaserJ2, "j2");
    expect(trasSalida.jugadores).toHaveLength(1);
    expect(trasSalida.portadorLaserId).toBe("j1");
  });

  it("incluye a Prof. Marcelo Leiva y personaliza su bienvenida según si viene solo o en grupo", () => {
    const marcelo = COMISION_EVALUADORA.find((p) => p.id === "presidente");
    expect(marcelo?.nombre).toContain("Marcelo Leiva");
    expect(marcelo?.cargo).toContain("Jefe de Carrera");

    expect(generarDialogoMarceloLeiva(1)).toContain("viene usted solo, qué valiente");
    expect(generarDialogoMarceloLeiva(2)).toContain("están los siguientes, pasen");
    expect(generarDialogoMarceloLeiva(3)).toContain("están los siguientes, pasen");
  });

  it("permite unirse libremente a salas públicas y exige invitación en salas privadas", () => {
    const publica = crearSalaBase({ visibilidad: "publica" });
    expect(puedeUnirseASala(publica, { jugadorId: "j2" }).ok).toBe(true);

    const privada = crearSalaBase({
      visibilidad: "privada",
      invitadosSocialIds: ["social-amigo-1"]
    });
    const sinInvitacion = puedeUnirseASala(privada, {
      jugadorId: "j2",
      usuarioSocialId: "social-otro"
    });
    expect(sinInvitacion.ok).toBe(false);
    expect(sinInvitacion.codigo).toBe("privada");

    const conInvitacion = puedeUnirseASala(privada, {
      jugadorId: "j2",
      usuarioSocialId: "social-amigo-1"
    });
    expect(conInvitacion.ok).toBe(true);

    // El jugador ya presente siempre puede reconectarse aunque sea privada
    expect(puedeUnirseASala(privada, { jugadorId: "j1" }).ok).toBe(true);

    // Respeta cupo máximo
    const llena = crearSalaBase({ visibilidad: "publica" });
    expect(puedeUnirseASala(llena, { jugadorId: "j2", maxJugadores: 1 })).toMatchObject({
      ok: false,
      codigo: "llena"
    });
  });

  it("filtra salas públicas por texto, modo, estado lobby y cupo, excluyendo siempre privadas", () => {
    const lista: ResumenSalaLista[] = [
      {
        id: "PUB001",
        nombreSala: "Defensa Pensión Miriam",
        modoJuego: "practica",
        visibilidad: "publica",
        anfitrionNombre: "Sebastián",
        estado: "lobby",
        cantidadJugadores: 2,
        maxJugadores: 8,
        nombrePdf: "miriam.pdf",
        totalLaminas: 12,
        creadaEn: "2026-12-02T10:00:00Z"
      },
      {
        id: "PUB002",
        nombreSala: "Caos en el Auditorio",
        modoJuego: "sandbox",
        visibilidad: "publica",
        anfitrionNombre: "Paolo",
        estado: "en_curso",
        cantidadJugadores: 8,
        maxJugadores: 8,
        nombrePdf: "demo.pdf",
        totalLaminas: 5,
        creadaEn: "2026-12-02T11:00:00Z"
      },
      {
        id: "PRIV99",
        nombreSala: "Sala Secreta Solo Invitación",
        modoJuego: "practica",
        visibilidad: "privada",
        anfitrionNombre: "Benjamín",
        estado: "lobby",
        cantidadJugadores: 1,
        maxJugadores: 8,
        nombrePdf: "secreto.pdf",
        totalLaminas: 10,
        creadaEn: "2026-12-02T12:00:00Z"
      }
    ];

    // Nunca devuelve salas privadas
    const todasPublicas = filtrarSalasPublicas(lista);
    expect(todasPublicas.map((s) => s.id)).toEqual(["PUB001", "PUB002"]);

    // Filtro por modo sandbox
    expect(filtrarSalasPublicas(lista, { modo: "sandbox" }).map((s) => s.id)).toEqual(["PUB002"]);

    // Filtro por solo en lobby y con cupo
    expect(
      filtrarSalasPublicas(lista, { soloEnLobby: true, ocultarLlenas: true }).map((s) => s.id)
    ).toEqual(["PUB001"]);

    // Búsqueda por código #PUB002
    expect(filtrarSalasPublicas(lista, { texto: "#pub002" }).map((s) => s.id)).toEqual(["PUB002"]);
  });

  it("sanea config personalizada y resuelve reglas efectivas para cada modo", () => {
    const saneada = sanearConfigPersonalizada({
      maxJugadores: 99,
      duracionObjetivoSeg: 420,
      permitirObjetosSandbox: true,
      permitirEmotes: false,
      permitirEasterEgg: true,
      habilitarRondaPreguntas: false,
      modoRoles: "manual"
    });
    expect(saneada.maxJugadores).toBe(8);
    expect(saneada.duracionObjetivoSeg).toBe(420);

    const reglasPers = resolverReglasSala("personalizada", saneada);
    expect(reglasPers.permiteObjetosSandbox).toBe(true);
    expect(reglasPers.permiteEmotes).toBe(false);
    expect(reglasPers.permiteEasterEgg).toBe(true);
    expect(reglasPers.habilitaRondaPreguntas).toBe(false);
    expect(reglasPers.usaRolesComision).toBe(true);
    expect(reglasPers.modoRoles).toBe("manual");

    const reglasPractica = resolverReglasSala("practica");
    expect(reglasPractica.permiteObjetosSandbox).toBe(false);
    expect(reglasPractica.permiteEasterEgg).toBe(false);
  });
});
