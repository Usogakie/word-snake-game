// letters.js — the letter tiles scattered across the garden.
// Four kinds of tile:
//   next   — the next letter of the target word (glows softly, the one to chase)
//   decoy  — a wrong letter that only breaks the combo
//   venom  — a poison letter that looks like the right one but costs a life
//   golden — a rare second copy of the next letter, worth double points
// Venom letters are the twist: they sit near the true letter and share its look,
// so the player must READ the word, not just chase the nearest tile.

import { randomFreeCell, randomEdgeCell, cellKey } from './grid.js';

const DECOY_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** A random letter that is not the given one. */
export function randomOtherLetter(notThis) {
  let letter = notThis;
  while (letter === notThis) {
    letter = DECOY_LETTERS[Math.floor(Math.random() * DECOY_LETTERS.length)];
  }
  return letter;
}

/**
 * Lay out the tiles for a fresh word.
 * @param {object} opts
 * @param {string} opts.word - the target word
 * @param {number} opts.eaten - letters already eaten (0 at the start of a word)
 * @param {Set<string>} opts.occupied - cells already taken (snake + tiles)
 * @param {number} opts.decoys - how many decoy tiles to scatter
 * @param {number} opts.venom - how many venom tiles to scatter
 * @returns {Array} the tiles on the board
 */
export function spawnWordTiles({ word, eaten, occupied, decoys, venom }) {
  const tiles = [];
  const taken = new Set(occupied);

  const place = (tile) => {
    const cell = randomFreeCell(taken);
    if (!cell) return null;
    taken.add(cellKey(cell.x, cell.y));
    const placed = { ...tile, x: cell.x, y: cell.y };
    tiles.push(placed);
    return placed;
  };

  // The next correct letter, glowing.
  place({ kind: 'next', letter: word[eaten], glow: true });

  // A golden copy of the next letter, hiding near the edge, worth double.
  if (Math.random() < 0.45) {
    const edge = randomEdgeCell(taken);
    if (edge) {
      taken.add(cellKey(edge.x, edge.y));
      tiles.push({ kind: 'golden', letter: word[eaten], x: edge.x, y: edge.y, glow: true });
    }
  }

  // Venom: letters that look tempting — the next letter's neighbours in the
  // alphabet, or the following letter of the word, placed close to the truth.
  for (let i = 0; i < venom; i++) {
    const poison = Math.random() < 0.5
      ? randomOtherLetter(word[eaten])
      : (word[eaten + 1] ?? randomOtherLetter(word[eaten]));
    place({ kind: 'venom', letter: poison });
  }

  // Plain decoys: random wrong letters.
  for (let i = 0; i < decoys; i++) {
    place({ kind: 'decoy', letter: randomOtherLetter(word[eaten]) });
  }

  return tiles;
}

/** The tile on a cell, if any. */
export function tileAt(tiles, x, y) {
  return tiles.find((tile) => tile.x === x && tile.y === y) ?? null;
}

/** Remove a tile from the board. */
export function removeTile(tiles, tile) {
  const i = tiles.indexOf(tile);
  if (i >= 0) tiles.splice(i, 1);
}

/** Remove every tile of the given kinds (used when the word changes). */
export function clearTiles(tiles, kinds) {
  for (let i = tiles.length - 1; i >= 0; i--) {
    if (kinds.includes(tiles[i].kind)) tiles.splice(i, 1);
  }
}

/** Refresh the board after one correct letter: the old 'next' tile is gone,
 *  a fresh one appears for the following letter, and decoys reshuffle. */
export function refreshAfterCorrect(tiles, word, eaten, occupied, decoys, venom) {
  clearTiles(tiles, ['next', 'decoy', 'venom', 'golden']);
  const fresh = spawnWordTiles({ word, eaten, occupied, decoys, venom });
  tiles.push(...fresh);
}
