// Letter values (Scrabble-style) and weighted random letter generation.

/** Scrabble-style point value of one letter. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

/** How often each letter appears, roughly matching English text. Vowels are plentiful. */
export const LETTER_WEIGHTS = {
  A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2, K: 8,
  L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91, U: 28, V: 10,
  W: 24, X: 2, Y: 20, Z: 1,
};

const BAG = Object.entries(LETTER_WEIGHTS).flatMap(([letter, weight]) =>
  Array(weight).fill(letter)
);

/** One random letter, weighted by English frequency. */
export function randomLetter() {
  return BAG[Math.floor(Math.random() * BAG.length)];
}

/** Point value of a letter (case-insensitive). */
export function letterValue(letter) {
  return LETTER_VALUES[String(letter).toUpperCase()] ?? 1;
}

/** Point value of a whole word, before length bonus and combo. */
export function wordBaseValue(word) {
  let total = 0;
  for (const ch of String(word).toUpperCase()) total += letterValue(ch);
  return total;
}
