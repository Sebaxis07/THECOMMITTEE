/**
 * Efectos de sonido sintetizados con Web Audio API (cero archivos externos).
 */

function obtenerAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}

function tocarUnGolpeMadera(ctx: AudioContext, inicioSeg: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filtro = ctx.createBiquadFilter();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(165, inicioSeg);
  osc.frequency.exponentialRampToValueAtTime(58, inicioSeg + 0.085);

  filtro.type = "lowpass";
  filtro.frequency.setValueAtTime(520, inicioSeg);

  gain.gain.setValueAtTime(0.001, inicioSeg);
  gain.gain.linearRampToValueAtTime(0.55, inicioSeg + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, inicioSeg + 0.11);

  osc.connect(filtro);
  filtro.connect(gain);
  gain.connect(ctx.destination);

  osc.start(inicioSeg);
  osc.stop(inicioSeg + 0.12);
}

/**
 * Reproduce 3 golpes realistas en puerta de madera ("toc, toc, toc").
 */
export function reproducirGolpesPuerta(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.03;
  tocarUnGolpeMadera(ctx, ahora);
  tocarUnGolpeMadera(ctx, ahora + 0.28);
  tocarUnGolpeMadera(ctx, ahora + 0.56);
  setTimeout(() => {
    void ctx.close().catch(() => {});
  }, 1200);
}

/**
 * Reproduce un clic limpio cuando el control láser enciende la Diapositiva #1.
 */
export function reproducirClickPresentador(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.01;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, ahora);
  osc.frequency.exponentialRampToValueAtTime(1320, ahora + 0.05);
  gain.gain.setValueAtTime(0.18, ahora);
  gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ahora);
  osc.stop(ahora + 0.07);
  setTimeout(() => {
    void ctx.close().catch(() => {});
  }, 300);
}

/**
 * Reproduce un doble bip electrónico nítido cuando Marcelo Leiva activa el cronómetro de 05:00.
 */
export function reproducirBipCronometro(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.02;
  [0, 0.14].forEach((offset, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(idx === 0 ? 1046 : 1568, ahora + offset);
    gain.gain.setValueAtTime(0.001, ahora + offset);
    gain.gain.linearRampToValueAtTime(0.22, ahora + offset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + offset + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ahora + offset);
    osc.stop(ahora + offset + 0.12);
  });
  setTimeout(() => void ctx.close().catch(() => {}), 500);
}

/**
 * Notificación institucional suave ("ding-dong") cuando el anfitrión inicia la defensa en el Lobby.
 */
export function reproducirNotificacionSala(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.02;
  const notas = [
    { f: 659.25, t: 0, d: 0.28 },
    { f: 523.25, t: 0.24, d: 0.45 }
  ];
  notas.forEach(({ f, t, d }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, ahora + t);
    gain.gain.setValueAtTime(0.001, ahora + t);
    gain.gain.linearRampToValueAtTime(0.24, ahora + t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + t + d);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ahora + t);
    osc.stop(ahora + t + d + 0.02);
  });
  setTimeout(() => void ctx.close().catch(() => {}), 900);
}

/**
 * Efecto sonoro al sacar y beber una lata/bebida de la máquina expendedora del Hall.
 */
export function reproducirSonidoBebida(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.01;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(520, ahora);
  osc.frequency.exponentialRampToValueAtTime(980, ahora + 0.14);
  gain.gain.setValueAtTime(0.18, ahora);
  gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ahora);
  osc.stop(ahora + 0.19);
  setTimeout(() => void ctx.close().catch(() => {}), 400);
}

/**
 * Efecto festivo al encestar en el minijuego de básquetbol del Hall.
 */
export function reproducirCanastaBasquet(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.01;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(f, ahora + idx * 0.075);
    gain.gain.setValueAtTime(0.18, ahora + idx * 0.075);
    gain.gain.exponentialRampToValueAtTime(0.001, ahora + idx * 0.075 + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ahora + idx * 0.075);
    osc.stop(ahora + idx * 0.075 + 0.17);
  });
  setTimeout(() => void ctx.close().catch(() => {}), 700);
}

export function reproducirLanzamiento(silenciado: boolean): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.01;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(420, ahora);
  osc.frequency.exponentialRampToValueAtTime(140, ahora + 0.14);
  gain.gain.setValueAtTime(0.16, ahora);
  gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.15);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ahora);
  osc.stop(ahora + 0.16);
  setTimeout(() => void ctx.close().catch(() => {}), 320);
}

export function reproducirGolpeProfesor(silenciado: boolean, esSplat = false): void {
  if (silenciado) return;
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.01;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = esSplat ? "sawtooth" : "triangle";
  osc.frequency.setValueAtTime(esSplat ? 240 : 190, ahora);
  osc.frequency.exponentialRampToValueAtTime(esSplat ? 62 : 75, ahora + 0.16);
  gain.gain.setValueAtTime(0.35, ahora);
  gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ahora);
  osc.stop(ahora + 0.2);
  setTimeout(() => void ctx.close().catch(() => {}), 350);
}

export function reproducirHoverMenu(): void {
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.005;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(620, ahora);
  osc.frequency.exponentialRampToValueAtTime(840, ahora + 0.025);
  gain.gain.setValueAtTime(0.035, ahora);
  gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.028);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ahora);
  osc.stop(ahora + 0.03);
  setTimeout(() => void ctx.close().catch(() => {}), 100);
}

export function reproducirClickMenu(): void {
  const ctx = obtenerAudioContext();
  if (!ctx) return;
  const ahora = ctx.currentTime + 0.005;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(480, ahora);
  osc.frequency.exponentialRampToValueAtTime(190, ahora + 0.055);
  gain.gain.setValueAtTime(0.11, ahora);
  gain.gain.exponentialRampToValueAtTime(0.001, ahora + 0.06);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ahora);
  osc.stop(ahora + 0.065);
  setTimeout(() => void ctx.close().catch(() => {}), 150);
}
