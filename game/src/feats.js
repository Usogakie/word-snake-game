// feats.js — the 20 feats of the Lexicon Garden.
// A feat unlocks the moment its condition is met; the end screen shows which
// ones the player earned, and the run's best feats are remembered per mode.

export const FEATS = [
  { id: 'first-word', name: 'First Bloom', text: 'Spell your first word', check: (s) => s.wordsDone >= 1 },
  { id: 'five-words', name: 'Word Gardener', text: 'Spell 5 words in one run', check: (s) => s.wordsDone >= 5 },
  { id: 'ten-words', name: 'Garden Keeper', text: 'Spell 10 words in one run', check: (s) => s.wordsDone >= 10 },
  { id: 'long-word', name: 'Long Vine', text: 'Spell a 10-letter word', check: (s) => s.longestWord >= 10 },
  { id: 'streak-3', name: 'Triple Bloom', text: 'Spell 3 words in a row without a mistake', check: (s) => s.bestStreak >= 3 },
  { id: 'streak-5', name: 'Unbroken Vine', text: 'Spell 5 words in a row without a mistake', check: (s) => s.bestStreak >= 5 },
  { id: 'combo-3', name: 'Combo Sprout', text: 'Reach combo x3', check: (s) => s.bestCombo >= 3 },
  { id: 'combo-5', name: 'Combo Storm', text: 'Reach combo x5', check: (s) => s.bestCombo >= 5 },
  { id: 'score-500', name: 'Half Thousand', text: 'Score 500 points in one run', check: (s) => s.points >= 500 },
  { id: 'score-1000', name: 'Thousand Petals', text: 'Score 1,000 points in one run', check: (s) => s.points >= 1000 },
  { id: 'score-2500', name: 'Garden Legend', text: 'Score 2,500 points in one run', check: (s) => s.points >= 2500 },
  { id: 'chain-1', name: 'First Link', text: 'Complete a word chain', check: (s) => s.chains >= 1 },
  { id: 'chain-3', name: 'Chain Weaver', text: 'Complete 3 word chains', check: (s) => s.chains >= 3 },
  { id: 'golden-1', name: 'Gold Rush', text: 'Eat a golden letter', check: (s) => s.goldenEaten >= 1 },
  { id: 'golden-3', name: 'Gold Hoarder', text: 'Eat 3 golden letters', check: (s) => s.goldenEaten >= 3 },
  { id: 'letters-25', name: 'Letter Feast', text: 'Eat 25 letters in one run', check: (s) => s.lettersEaten >= 25 },
  { id: 'letters-50', name: 'Letter Banquet', text: 'Eat 50 letters in one run', check: (s) => s.lettersEaten >= 50 },
  { id: 'venom-dodge', name: 'Venom Dodger', text: 'Finish a realm without tasting venom', check: (s) => s.perfectRealms >= 1 },
  { id: 'no-mistake-word', name: 'Flawless Word', text: 'Spell a word with no wrong bite', check: (s) => s.flawlessWords >= 1 },
  { id: 'all-realms', name: 'Master of the Garden', text: 'Visit all 6 realms in one Story run', check: (s) => s.realmsVisited >= 6 },
];

/** A fresh feat tracker for a new run. */
export function createFeatTracker() {
  return { unlocked: new Set(), justUnlocked: [] };
}

/** Check every feat against the score; returns the newly unlocked ones. */
export function checkFeats(tracker, score) {
  const newly = [];
  for (const feat of FEATS) {
    if (!tracker.unlocked.has(feat.id) && feat.check(score)) {
      tracker.unlocked.add(feat.id);
      newly.push(feat);
    }
  }
  tracker.justUnlocked = newly;
  return newly;
}

/** The feats this run unlocked, in definition order. */
export function unlockedFeats(tracker) {
  return FEATS.filter((feat) => tracker.unlocked.has(feat.id));
}
