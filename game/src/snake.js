// The snake: its trail of cells, movement and collision rules.
import { GRID_SIZE, cellIndex, inBounds } from './grid.js';

const CENTER = Math.floor(GRID_SIZE / 2);

/** A new snake: one cell in the middle of the board. */
export function createSnake() {
  return { trail: [cellIndex(CENTER, CENTER)] };
}

/** The head cell index. */
export function headIndex(snake) {
  return snake.trail[snake.trail.length - 1];
}

/** Row/col of the head. */
export function headPos(snake) {
  const i = headIndex(snake);
  return { row: Math.floor(i / GRID_SIZE), col: i % GRID_SIZE };
}

/**
 * Try to move the head by (dRow, dCol).
 * Returns { ok: true } and extends the trail, or { ok: false, reason }
 * when the move hits a wall or the snake's own body (a bump, not death).
 */
export function tryMove(snake, dRow, dCol) {
  const { row, col } = headPos(snake);
  const nextRow = row + dRow;
  const nextCol = col + dCol;
  if (!inBounds(nextRow, nextCol)) return { ok: false, reason: 'wall' };
  const next = cellIndex(nextRow, nextCol);
  if (snake.trail.includes(next)) return { ok: false, reason: 'body' };
  snake.trail.push(next);
  return { ok: true, index: next };
}

/** Drop the last letter of the trail (Backspace). Keeps at least the head. */
export function undoLetter(snake) {
  if (snake.trail.length > 1) snake.trail.pop();
  return snake.trail.length;
}

/** Clear the trail back to the head cell only (Escape / after a scored word). */
export function clearTrail(snake) {
  snake.trail = [headIndex(snake)];
}

/** The word the trail spells, given the board cells. */
export function trailWord(snake, cells) {
  return snake.trail.map((i) => cells[i].letter).join('');
}

/** True when the cell is part of the trail. */
export function isOnTrail(snake, index) {
  return snake.trail.includes(index);
}
