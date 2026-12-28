/** Tiny synthesised sound effects. No audio files, so the offline export needs no assets. Off unless the teacher enables sound. */
let ac: AudioContext | null = null;
type Kind = "correct" | "retry" | "reveal" | "flip" | "done";
const SEQ: Record<Kind, [number, number][]> = {
  correct: [[523, 0.1], [784, 0.16]],
  retry: [[392, 0.18]],
  reveal: [[440, 0.12], [392, 0.18]],
  flip: [[660, 0.05]],
  done: [[523, 0.1], [659, 0.1], [784, 0.22]],
};
export function playSound(kind: Kind, enabled: boolean): void {
  if (!enabled) return;
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    ac = ac ?? new Ctor();
    let t = ac.currentTime;
    for (const [freq, dur] of SEQ[kind]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
      t += dur;
    }
  } catch { /* sound is optional */ }
}

export const speechSupported = (): boolean => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
export function speak(text: string, lang: string): void {
  if (!speechSupported() || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang; u.rate = 0.85;
    window.speechSynthesis.speak(u);
  } catch { /* optional */ }
}
