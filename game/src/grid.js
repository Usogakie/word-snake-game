// grid.js — the garden board: a fixed grid of cells, and the helpers that
// find free cells for the snake, the letters and the power-ups.

export const GRID_COLS = 16;
export const GRID_ROWS = 12;

/** A cell key, so sets of occupied cells stay cheap to compare. */
export function cellKey(x, y) {
  return `${x},${y}`;
}

/** True when a cell sits inside the board. */
export function insideGrid(x, y) {
  return x >= 0 && x < GRID_COLS && y >= 0 && y < GRID_ROWS;
}

/** The centre cell, where Sable starts each word. */
export function centreCell() {
  return { x: Math.floor(GRID_COLS / 2), y: Math.floor(GRID_ROWS / 2) };
}

/** All cells not taken by the snake or by a placed tile. */
export function freeCells(occupied) {
  const out = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      if (!occupied.has(cellKey(x, y))) out.push({ x, y });
    }
  }
  return out;
}

/** One random free cell, or null when the board is full. */
export function randomFreeCell(occupied) {
  const free = freeCells(occupied);
  if (free.length === 0) return null;
  return free[Math.floor(Math.random() * free.length)];
}

/** Cells along the board edge — the risky spots where golden letters hide. */
export function edgeCells(occupied) {
  const out = [];
  for (let y = 0; y < GRID_ROWS; y++) {
    for (let x = 0; x < GRID_COLS; x++) {
      const onEdge = x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1;
      if (onEdge && !occupied.has(cellKey(x, y))) out.push({ x, y });
    }
  }
  return out;
}

/** A random edge cell, or null when no edge cell is free. */
export function randomEdgeCell(occupied) {
  const edges = edgeCells(occupied);
  if (edges.length === 0) return null;
  return edges[Math.floor(Math.random() * edges.length)];
}

/** Manhattan distance between two cells. */
export function cellDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
