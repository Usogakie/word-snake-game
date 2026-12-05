// score.js — points, combo, lives, and the run's tallies.
// Score = word length x 10 x combo multiplier, plus bonuses.
// Every finished word raises the combo multiplier; one wrong bite resets it.

export const MAX_LIVES = 3;
export const WORD_BASE_POINTS = 10;
export const CHAIN_BONUS = 50;
export const GOLDEN_BONUS = 40;

/** A fresh scoreboard for a new run. */
export function createScore() {
  return {
    points: 0,
    combo: 1,
    bestCombo: 1,
    streak: 0,
    bestStreak: 0,
    lives: MAX_LIVES,
    wordsDone: 0,
    lettersEaten: 0,
    goldenEaten: 0,
    venomEaten: 0,
    chains: 0,
    longestWord: 0,
    perfectRealms: 0,
    flawlessWords: 0,
    realmsVisited: 0,
  };
}

/** Points for eating one correct letter. Golden letters pay double. */
export function letterPoints(score, golden) {
  const base = 5 * score.combo;
  return golden ? base * 2 + GOLDEN_BONUS : base;
}

/** Points for finishing a word: length x 10 x combo, plus a chain bonus. */
export function wordPoints(score, wordLength, chained) {
  let points = wordLength * WORD_BASE_POINTS * score.combo;
  if (chained) points += CHAIN_BONUS;
  return points;
}

/** Award points for a correct letter; returns the points gained. */
export function awardLetter(score, golden) {
  const gained = letterPoints(score, golden);
  score.points += gained;
  score.lettersEaten += 1;
  if (golden) score.goldenEaten += 1;
  return gained;
}

/** Award points for a finished word and raise the combo. */
export function awardWord(score, wordLength, chained) {
  const gained = wordPoints(score, wordLength, chained);
  score.points += gained;
  score.wordsDone += 1;
  score.streak += 1;
  score.bestStreak = Math.max(score.bestStreak, score.streak);
  score.combo = Math.min(1 + score.streak, 8);
  score.bestCombo = Math.max(score.bestCombo, score.combo);
  score.longestWord = Math.max(score.longestWord, wordLength);
  if (chained) score.chains += 1;
  return gained;
}

/** A wrong bite: the combo breaks. Returns true when a life is also lost. */
export function punishWrong(score, shielded) {
  score.combo = 1;
  score.streak = 0;
  if (shielded) return false;
  score.lives -= 1;
  return true;
}

/** A venom bite: combo breaks and a life is lost, unless shielded. */
export function punishVenom(score, shielded) {
  score.venomEaten += 1;
  return punishWrong(score, shielded);
}

/** True when the run is over (no lives left). */
export function isGameOver(score) {
  return score.lives <= 0;
}

/** Hearts as a string, for the end screen. */
export function heartsLeft(score) {
  return '♥'.repeat(Math.max(0, score.lives)) + '♡'.repeat(Math.max(0, MAX_LIVES - score.lives));
}
