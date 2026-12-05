// audio.js — every sound is a small WebAudio tone, generated live.
// No audio files are loaded, no network is touched: a beep is an oscillator
// that starts, slides a little, and stops. The garden stays silent until the
// player first interacts, as browsers require.

let ctx = null;
let muted = false;

/** Create the audio context on the first user gesture. */
export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

/** Mute or unmute every sound. */
export function setMuted(value) {
  muted = value;
}

/** True when sounds are muted. */
export function isMuted() {
  return muted;
}

/** One tone: frequency in Hz, length in seconds, and a wave shape. */
export function playTone(freq, seconds = 0.12, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    gain.gain.setValueAtTime(volume, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch {
    // A browser that refuses sound never breaks the game.
  }
}

/** Two quick tones, rising: a correct letter. */
export function playCorrect() {
  playTone(660, 0.09, 'sine', 0.12);
  setTimeout(() => playTone(880, 0.12, 'sine', 0.12), 70);
}

/** A low buzz: a wrong or venom bite. */
export function playWrong() {
  playTone(160, 0.22, 'sawtooth', 0.09);
}

/** A bright arpeggio: a word is complete. */
export function playWordComplete() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.14, 'triangle', 0.13), i * 80);
  });
}

/** A shimmering chime: a golden letter. */
export function playGolden() {
  [1047, 1319, 1568].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.16, 'sine', 0.12), i * 60);
  });
}

/** A soft sparkle: a power-up is eaten. */
export function playPower() {
  playTone(784, 0.1, 'triangle', 0.11);
  setTimeout(() => playTone(1175, 0.16, 'triangle', 0.11), 90);
}

/** A sad descending pair: the run is over. */
export function playGameOver() {
  playTone(392, 0.25, 'triangle', 0.12);
  setTimeout(() => playTone(262, 0.4, 'triangle', 0.12), 220);
}
