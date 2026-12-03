// Scoring, combos and the round timer.
import { wordBaseValue } from './letters.js';

export const ROUND_SECONDS = 120;
export const TIME_BONUS_SECONDS = 3;
export const MIN_WORD_LENGTH = 3;

/**
 * Points for a word: letter values + length bonus, times the combo multiplier.
 * Length bonus: +2 per letter beyond 3. Combo: x1, x2, x3... capped at x5.
 */
export function scoreWord(word, comboStreak) {
  const base = wordBaseValue(word);
  const lengthBonus = Math.max(0, word.length - MIN_WORD_LENGTH) * 2;
  const multiplier = Math.min(1 + comboStreak, 5);
  return { points: (base + lengthBonus) * multiplier, multiplier, base, lengthBonus };
}

/** A fresh score state. */
export function createScore() {
  return {
    total: 0,
    comboStreak: 0,
    bestCombo: 0,
    wordsFound: [],
    attempts: 0,
    hits: 0,
    lettersSpelled: 0,
  };
}

/** Record a scored word; returns its point breakdown. */
export function recordWord(score, word) {
  const breakdown = scoreWord(word, score.comboStreak);
  score.total += breakdown.points;
  score.comboStreak += 1;
  score.bestCombo = Math.max(score.bestCombo, score.comboStreak);
  score.wordsFound.push({ word, points: breakdown.points });
  score.attempts += 1;
  score.hits += 1;
  score.lettersSpelled += word.length;
  return breakdown;
}

/** Record a failed submit: combo resets. */
export function recordMiss(score) {
  score.attempts += 1;
  score.comboStreak = 0;
}

/** Accuracy as a whole percent (0 when nothing attempted). */
export function accuracy(score) {
  if (score.attempts === 0) return 0;
  return Math.round((score.hits / score.attempts) * 100);
}

/** The longest word found, or null. */
export function longestWord(score) {
  if (score.wordsFound.length === 0) return null;
  return score.wordsFound.reduce((a, b) => (b.word.length > a.word.length ? b : a));
}

/** The highest-scoring word found, or null. */
export function bestWord(score) {
  if (score.wordsFound.length === 0) return null;
  return score.wordsFound.reduce((a, b) => (b.points > a.points ? b : a));
}

/** A fresh timer. `seconds` may be overridden (demo mode via ?time=). */
export function createTimer(seconds = ROUND_SECONDS) {
  return { remaining: seconds, total: seconds };
}

/** Tick the timer down by dt seconds; returns true when it just hit zero. */
export function tickTimer(timer, dt) {
  timer.remaining = Math.max(0, timer.remaining - dt);
  return timer.remaining <= 0;
}

/** Add bonus seconds (capped at the round length + 30). */
export function addTime(timer, seconds) {
  timer.remaining = Math.min(timer.total + 30, timer.remaining + seconds);
}
