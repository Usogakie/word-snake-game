// snake.js — Sable herself: her body, her direction, and how she moves and grows.
// The head is segments[0]; every tick the head steps one cell and the tail follows,
// unless she just ate, in which case she grows by one segment instead.

import { centreCell, insideGrid } from './grid.js';

/** A fresh Sable, three segments long, heading right from the centre. */
export function createSnake() {
  const c = centreCell();
  return {
    segments: [
      { x: c.x, y: c.y },
      { x: c.x - 1, y: c.y },
      { x: c.x - 2, y: c.y },
    ],
    direction: { x: 1, y: 0 },
    queuedDirection: { x: 1, y: 0 },
    growBy: 0,
  };
}

/** Queue a turn. Reversing straight back into her own neck is refused. */
export function steerSnake(snake, dx, dy) {
  const d = snake.direction;
  if (dx === -d.x && dy === -d.y) return;
  if (dx === d.x && dy === d.y) return;
  snake.queuedDirection = { x: dx, y: dy };
}

/**
 * Step Sable one cell forward.
 * @returns {'ok'|'wall'|'self'} — wall when she leaves the board, self when she bites herself.
 */
export function stepSnake(snake) {
  snake.direction = snake.queuedDirection;
  const head = snake.segments[0];
  const next = { x: head.x + snake.direction.x, y: head.y + snake.direction.y };
  if (!insideGrid(next.x, next.y)) return 'wall';
  const body = snake.growBy > 0 ? snake.segments : snake.segments.slice(0, -1);
  for (const part of body) {
    if (part.x === next.x && part.y === next.y) return 'self';
  }
  snake.segments.unshift(next);
  if (snake.growBy > 0) {
    snake.growBy -= 1;
  } else {
    snake.segments.pop();
  }
  return 'ok';
}

/** Sable grows by one segment on her next step. */
export function growSnake(snake, amount = 1) {
  snake.growBy += amount;
}

/** The cell Sable's head is on. */
export function snakeHead(snake) {
  return snake.segments[0];
}

/** A set of "x,y" keys for every cell Sable occupies. */
export function snakeCells(snake) {
  return new Set(snake.segments.map((part) => `${part.x},${part.y}`));
}

/** How long Sable is, in segments. */
export function snakeLength(snake) {
  return snake.segments.length;
}
