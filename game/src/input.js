// Keyboard and mouse input: arrows/WASD, Enter, Backspace, Escape.
import { headPos } from './snake.js';

const KEY_DIRS = {
  ArrowUp: [-1, 0], KeyW: [-1, 0],
  ArrowDown: [1, 0], KeyS: [1, 0],
  ArrowLeft: [0, -1], KeyA: [0, -1],
  ArrowRight: [0, 1], KeyD: [0, 1],
};

/**
 * Wire keyboard input. `handlers` gets: move(dRow, dCol), submit(), undo(),
 * clear(), start(), again(). Returns a detach function.
 */
export function bindKeyboard(handlers) {
  const onKey = (event) => {
    if (event.repeat) return;
    const dir = KEY_DIRS[event.code];
    if (dir) {
      event.preventDefault();
      handlers.move(dir[0], dir[1]);
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      handlers.submit();
    } else if (event.code === 'Backspace') {
      event.preventDefault();
      handlers.undo();
    } else if (event.code === 'Escape') {
      handlers.clear();
    }
  };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}

/** Direction from the snake head toward a clicked cell, or null when not adjacent. */
export function directionToCell(snake, row, col) {
  const head = headPos(snake);
  const dRow = row - head.row;
  const dCol = col - head.col;
  if (Math.abs(dRow) + Math.abs(dCol) !== 1) return null;
  return [dRow, dCol];
}
