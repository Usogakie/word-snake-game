// words.js — picking the next word to spell.
// Story mode walks the six realms in order. Blitz and Zen draw from all realms.
// The chain twist lives here: after a word is finished, the next word is chosen
// so its FIRST letter is the LAST letter of the word just spelled, when one exists.

import { REALMS, realmAt } from './realms.js';

/** All 120 words flattened, each tagged with its realm. */
export function allWords() {
  const out = [];
  for (const realm of REALMS) {
    for (const entry of realm.words) out.push({ ...entry, realm: realm.id });
  }
  return out;
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function unusedIn(list, used) {
  const fresh = list.filter((entry) => !used.has(entry.word));
  return fresh.length > 0 ? fresh : list;
}

/**
 * Pick the next word.
 * @param {object} opts
 * @param {number} opts.realmIndex - story realm position (0-5)
 * @param {string} opts.mode - 'story' | 'blitz' | 'zen'
 * @param {string|null} opts.chainFrom - last letter of the previous word, or null
 * @param {Set<string>} opts.used - words already spelled this run
 * @returns {{word: string, clue: string, realm: string, chained: boolean}}
 */
export function pickNextWord({ realmIndex, mode, chainFrom, used }) {
  let pool;
  if (mode === 'story') {
    pool = realmAt(realmIndex).words.map((entry) => ({ ...entry, realm: realmAt(realmIndex).id }));
  } else {
    pool = allWords();
  }
  pool = unusedIn(pool, used);

  if (chainFrom) {
    const chained = pool.filter((entry) => entry.word.startsWith(chainFrom));
    if (chained.length > 0) {
      const pick = randomFrom(chained);
      return { ...pick, chained: true };
    }
    // No chain in this realm: borrow one from any realm so the chain stays alive.
    const anywhere = unusedIn(allWords(), used).filter((entry) => entry.word.startsWith(chainFrom));
    if (anywhere.length > 0) {
      const pick = randomFrom(anywhere);
      return { ...pick, chained: true };
    }
  }
  const pick = randomFrom(pool);
  return { ...pick, chained: false };
}

/** The letters of a word, as an array of single characters. */
export function wordLetters(word) {
  return word.split('');
}

/** True when the eaten prefix spells the start of the target word. */
export function eatenSoFar(word, eatenCount) {
  return word.slice(0, eatenCount);
}

/** A masked view of the word: eaten letters shown, the rest as blanks. */
export function wordProgress(word, eatenCount) {
  return word
    .split('')
    .map((letter, i) => (i < eatenCount ? letter : '_'))
    .join(' ');
}
