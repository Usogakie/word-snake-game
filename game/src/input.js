// input.js — keyboard and on-screen controls.
// Arrow keys and WASD steer Sable. Enter or Space starts a run and plays again.
// The D-pad buttons in the page call the same steer function, so touch and
// mouse players get exactly the same game as keyboard players.

/** The keys that steer Sable, mapped to a step. */
export const STEER_KEYS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
  W: { x: 0, y: -1 },
  S: { x: 0, y: 1 },
  A: { x: -1, y: 0 },
  D: { x: 1, y: 0 },
};

/**
 * Wire the keyboard. `handlers` receives:
 *   steer(dx, dy) — a direction key was pressed
 *   confirm()     — Enter or Space was pressed
 *   pause()       — P or Escape was pressed
 *   mute()        — M was pressed
 */
export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handlers.confirm();
      return;
    }
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      handlers.pause();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      handlers.mute();
      return;
    }
    const step = STEER_KEYS[event.key];
    if (step) {
      event.preventDefault();
      handlers.steer(step.x, step.y);
    }
  });
}

/**
 * Wire one on-screen button (D-pad or action) to a handler.
 * Both click and touch work; the button never steals keyboard focus.
 */
export function bindButton(element, handler) {
  if (!element) return;
  element.addEventListener('click', (event) => {
    event.preventDefault();
    handler();
    element.blur();
  });
}

/** The four D-pad buttons, by their element ids. */
export function bindDPad(handlers) {
  bindButton(document.getElementById('pad-up'), () => handlers.steer(0, -1));
  bindButton(document.getElementById('pad-down'), () => handlers.steer(0, 1));
  bindButton(document.getElementById('pad-left'), () => handlers.steer(-1, 0));
  bindButton(document.getElementById('pad-right'), () => handlers.steer(1, 0));
}
