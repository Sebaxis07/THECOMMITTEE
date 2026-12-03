import { enviarSenalWebRtc, type SenalWebRtc } from "./salasCliente";

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" }
];

/**
 * Gestor de Chat de Voz P2P (WebRTC) entre los expositores de una sala.
 * Funciona en Chrome, Edge, Brave y Firefox sin dependencias ni costo adicional.
 */
export class ControladorVozEquipo {
  private salaId: string;
  private miId: string;
  private streamLocal: MediaStream | null = null;
  private peers = new Map<string, RTCPeerConnection>();
  private audios = new Map<string, HTMLAudioElement>();
  private silenciado = false;
  private conectado = false;
  private politicaPuedeHablar = true;
  private politicaIdsEscuchables: Set<string> | null = null;
  private onCambioPeers?: (cantidad: number) => void;

  constructor(
    salaId: string,
    miId: string,
    onCambioPeers?: (cantidad: number) => void
  ) {
    this.salaId = salaId;
    this.miId = miId;
    this.onCambioPeers = onCambioPeers;
  }

  async conectar(): Promise<void> {
    if (this.conectado) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        "Tu navegador no permite acceso al micrófono (requiere HTTPS o localhost)."
      );
    }

    this.streamLocal = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      },
      video: false
    });
    this.conectado = true;
    this.silenciado = false;

    // Avisar a los compañeros conectados que entramos al chat de voz
    await enviarSenalWebRtc(this.salaId, {
      de: this.miId,
      para: null,
      subtipo: "solicitar"
    });
  }

  setSilenciado(mute: boolean): void {
    this.silenciado = mute;
    this.sincronizarAudioLocal();
  }

  private sincronizarAudioLocal(): void {
    if (!this.streamLocal) return;
    const permitir = !this.silenciado && this.politicaPuedeHablar;
    for (const track of this.streamLocal.getAudioTracks()) {
      track.enabled = permitir;
    }
  }

  /**
   * Política de aislamiento de voz anti-soplo (Defensa PvP):
   * - `puedeHablar=false`: silencia el micrófono saliente de espectadores (otros expositores/jueces).
   * - `idsEscuchables`: si no es null, el expositor interrogado SOLO escucha al juez interrogador.
   */
  aplicarPoliticaAislamiento(politica: {
    puedeHablar: boolean;
    idsEscuchables: Set<string> | null;
  }): void {
    this.politicaPuedeHablar = politica.puedeHablar;
    this.politicaIdsEscuchables = politica.idsEscuchables;
    this.sincronizarAudioLocal();

    for (const [otroId, audio] of this.audios.entries()) {
      if (this.politicaIdsEscuchables === null) {
        audio.muted = false;
      } else {
        audio.muted = !this.politicaIdsEscuchables.has(otroId);
      }
    }
  }

  estaConectado(): boolean {
    return this.conectado;
  }

  estaSilenciado(): boolean {
    return this.silenciado;
  }

  private notificarPeers(): void {
    this.onCambioPeers?.(this.peers.size);
  }

  private crearPeer(otroId: string): RTCPeerConnection {
    const existente = this.peers.get(otroId);
    if (existente) return existente;

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    this.peers.set(otroId, pc);
    this.notificarPeers();

    if (this.streamLocal) {
      for (const track of this.streamLocal.getTracks()) {
        pc.addTrack(track, this.streamLocal);
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        void enviarSenalWebRtc(this.salaId, {
          de: this.miId,
          para: otroId,
          subtipo: "ice",
          datos: ev.candidate.toJSON()
        });
      }
    };

    pc.ontrack = (ev) => {
      const stream = ev.streams[0];
      if (!stream) return;
      let audio = this.audios.get(otroId);
      if (!audio) {
        audio = document.createElement("audio");
        audio.autoplay = true;
        audio.setAttribute("playsinline", "true");
        audio.style.display = "none";
        document.body.appendChild(audio);
        this.audios.set(otroId, audio);
      }
      audio.srcObject = stream;
      audio.muted =
        this.politicaIdsEscuchables !== null && !this.politicaIdsEscuchables.has(otroId);
      void audio.play().catch(() => {});
    };

    pc.onconnectionstatechange = () => {
      if (
        pc.connectionState === "failed" ||
        pc.connectionState === "closed" ||
        pc.connectionState === "disconnected"
      ) {
        this.cerrarPeer(otroId);
      }
    };

    return pc;
  }

  private cerrarPeer(otroId: string): void {
    const pc = this.peers.get(otroId);
    if (pc) {
      try {
        pc.close();
      } catch {
        // noop
      }
      this.peers.delete(otroId);
    }
    const audio = this.audios.get(otroId);
    if (audio) {
      audio.srcObject = null;
      audio.remove();
      this.audios.delete(otroId);
    }
    this.notificarPeers();
  }

  async procesarSenal(senal: SenalWebRtc): Promise<void> {
    if (!this.conectado) return;
    if (senal.de === this.miId) return;
    if (senal.para && senal.para !== this.miId) return;

    const otroId = senal.de;

    if (senal.subtipo === "solicitar") {
      // El par existente inicia la oferta hacia el nuevo participante
      const pc = this.crearPeer(otroId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await enviarSenalWebRtc(this.salaId, {
        de: this.miId,
        para: otroId,
        subtipo: "offer",
        datos: offer
      });
      return;
    }

    if (senal.subtipo === "offer" && senal.datos) {
      const pc = this.crearPeer(otroId);
      await pc.setRemoteDescription(new RTCSessionDescription(senal.datos as RTCSessionDescriptionInit));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await enviarSenalWebRtc(this.salaId, {
        de: this.miId,
        para: otroId,
        subtipo: "answer",
        datos: answer
      });
      return;
    }

    if (senal.subtipo === "answer" && senal.datos) {
      const pc = this.peers.get(otroId);
      if (pc && pc.signalingState !== "stable") {
        await pc.setRemoteDescription(new RTCSessionDescription(senal.datos as RTCSessionDescriptionInit));
      }
      return;
    }

    if (senal.subtipo === "ice" && senal.datos) {
      const pc = this.peers.get(otroId);
      if (pc) {
        await pc.addIceCandidate(new RTCIceCandidate(senal.datos as RTCIceCandidateInit)).catch(() => {});
      }
    }
  }

  desconectar(): void {
    this.conectado = false;
    for (const id of Array.from(this.peers.keys())) {
      this.cerrarPeer(id);
    }
    if (this.streamLocal) {
      for (const track of this.streamLocal.getTracks()) {
        track.stop();
      }
      this.streamLocal = null;
    }
    this.notificarPeers();
  }
}
