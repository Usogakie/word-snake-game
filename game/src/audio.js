// Tiny synthesized sound effects via WebAudio. No audio files.
let audioCtx = null;
let enabled = true;

/** True when sound is on. */
export function soundEnabled() {
  return enabled;
}

/** Toggle sound on/off; returns the new state. */
export function toggleSound() {
  enabled = !enabled;
  return enabled;
}

function ctx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

/** Play one short beep. */
export function beep(freq = 440, ms = 90, type = 'sine', gain = 0.12) {
  if (!enabled) return;
  try {
    const ac = ctx();
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + ms / 1000);
  } catch {
    // Audio unavailable (headless, no device) — the game plays on silently.
  }
}

export const sfx = {
  move() { beep(520, 50, 'triangle', 0.06); },
  bump() { beep(140, 90, 'square', 0.08); },
  invalid() { beep(180, 160, 'sawtooth', 0.07); beep(140, 180, 'sawtooth', 0.06); },
  undo() { beep(320, 60, 'sine', 0.07); },
  score() { beep(660, 90, 'sine', 0.12); setTimeout(() => beep(880, 120, 'sine', 0.12), 90); },
  end() { beep(523, 120, 'sine', 0.1); setTimeout(() => beep(392, 120, 'sine', 0.1), 130); setTimeout(() => beep(330, 220, 'sine', 0.1), 270); },
};
