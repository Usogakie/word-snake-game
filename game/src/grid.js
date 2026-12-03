// The 7x7 letter board: state, filling and refilling cells.
import { randomLetter } from './letters.js';

export const GRID_SIZE = 7;

/** A fresh board: every cell holds one random letter. */
export function createGrid() {
  const cells = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      cells.push({ row: r, col: c, letter: randomLetter() });
    }
  }
  return cells;
}

/** Cell index from row/col. */
export function cellIndex(row, col) {
  return row * GRID_SIZE + col;
}

/** True when row/col is on the board. */
export function inBounds(row, col) {
  return row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;
}

/** Give fresh random letters to the cells at the given indexes (with a pop animation flag). */
export function refillCells(cells, indexes) {
  const fresh = [];
  for (const i of indexes) {
    cells[i].letter = randomLetter();
    fresh.push(i);
  }
  return fresh;
}
