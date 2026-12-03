import type { ProfesorComision } from "./contextoProyecto";

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function soportaReconocimientoVoz(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export class ControladorMicrofono {
  private rec: SpeechRecognitionLike | null = null;
  private activo = false;

  iniciar(callbacks: {
    onFinal: (texto: string) => void;
    onParcial: (texto: string) => void;
    onError: (mensaje: string) => void;
    onEstado: (escuchando: boolean) => void;
  }): void {
    if (!soportaReconocimientoVoz()) {
      callbacks.onError(
        "Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge, o escribe tu respuesta."
      );
      return;
    }

    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;

    this.detener();
    const rec = new Ctor();
    rec.lang = "es-CL";
    rec.continuous = true;
    rec.interimResults = true;

    this.activo = true;
    this.rec = rec;

    rec.onresult = (ev) => {
      let parcial = "";
      for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
        const res = ev.results[i];
        const txt = res[0]?.transcript ?? "";
        if (res.isFinal) {
          if (txt.trim()) callbacks.onFinal(txt.trim());
        } else {
          parcial += txt;
        }
      }
      callbacks.onParcial(parcial.trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === "no-speech" || ev.error === "aborted") return;
      this.activo = false;
      callbacks.onEstado(false);
      if (ev.error === "not-allowed") {
        callbacks.onError(
          "Permiso de micrófono denegado. Habilita el micrófono en el ícono de la barra de direcciones."
        );
      } else if (ev.error === "audio-capture") {
        callbacks.onError(
          "No se detectó ningún micrófono conectado o está ocupado por otra aplicación."
        );
      } else if (ev.error === "network" || ev.error === "service-not-allowed") {
        callbacks.onError(
          "Este navegador bloqueó el reconocimiento de voz (Brave lo bloquea por defecto). Usa Chrome o Edge para activar el micrófono, o escribe abajo."
        );
      } else {
        callbacks.onError(
          `No se pudo activar el micrófono (${ev.error}). Prueba en Chrome o Edge.`
        );
      }
    };

    rec.onend = () => {
      // Chrome corta cada ~60s: si el usuario sigue grabando, reiniciamos automáticamente
      if (this.activo) {
        try {
          rec.start();
        } catch {
          this.activo = false;
          callbacks.onEstado(false);
        }
      } else {
        callbacks.onEstado(false);
      }
    };

    try {
      rec.start();
      callbacks.onEstado(true);
    } catch {
      this.activo = false;
      callbacks.onEstado(false);
      callbacks.onError("No se pudo iniciar el micrófono. Revisa los permisos del navegador.");
    }
  }

  estaActivo(): boolean {
    return this.activo;
  }

  detener(): void {
    this.activo = false;
    if (this.rec) {
      this.rec.onend = null;
      this.rec.onerror = null;
      try {
        this.rec.stop();
      } catch {
        // noop
      }
      this.rec = null;
    }
  }
}

export function hablarComoProfesor(
  texto: string,
  profesor: ProfesorComision,
  silenciado: boolean,
  onFin?: () => void
): void {
  if (silenciado || typeof window === "undefined" || !("speechSynthesis" in window)) {
    onFin?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(texto);
  utter.lang = "es-CL";
  utter.pitch = profesor.pitchVoz;
  utter.rate = profesor.rateVoz;

  const voces = window.speechSynthesis.getVoices();
  const vozEs =
    voces.find((v) => v.lang.toLowerCase().startsWith("es-cl")) ??
    voces.find((v) => v.lang.toLowerCase().startsWith("es-")) ??
    null;
  if (vozEs) utter.voice = vozEs;

  utter.onend = () => onFin?.();
  utter.onerror = () => onFin?.();
  window.speechSynthesis.speak(utter);
}

export function detenerVoz(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
