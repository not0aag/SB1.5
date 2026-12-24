let audioCtx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  audioCtx ??= new Ctor();
  return audioCtx;
}

function tone(
  frequency: number,
  duration: number,
  type: OscillatorType,
  gainValue: number,
) {
  const ctx = context();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.value = gainValue;
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(gainValue, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

export function playCorrectSound() {
  tone(523.25, 0.12, 'sine', 0.08);
  window.setTimeout(() => tone(659.25, 0.16, 'sine', 0.08), 90);
}

export function playIncorrectSound() {
  tone(196, 0.22, 'triangle', 0.07);
}

export function playCompleteSound() {
  tone(392, 0.12, 'sine', 0.07);
  window.setTimeout(() => tone(523.25, 0.12, 'sine', 0.07), 110);
  window.setTimeout(() => tone(659.25, 0.2, 'sine', 0.08), 220);
}
