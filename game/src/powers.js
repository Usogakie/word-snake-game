// powers.js — the four power-ups that drift into the garden.
// Golden Letter doubles the next letter's points, Shield forgives one bad bite,
// Slow-Time freezes Sable's pace for a while, and Magnet pulls the next true
// letter beside Sable's head. A power tile is eaten like any letter tile.

export const POWERS = {
  golden: { name: 'Golden Letter', text: 'Next letter pays DOUBLE', symbol: '★', color: '#f59e0b' },
  shield: { name: 'Shield', text: 'One bad bite forgiven', symbol: '⛨', color: '#38bdf8' },
  slow: { name: 'Slow-Time', text: 'Sable crawls slowly for 8 seconds', symbol: '◷', color: '#a78bfa' },
  magnet: { name: 'Magnet', text: 'The next true letter jumps closer', symbol: '◉', color: '#f472b6' },
};

/** A fresh power state: nothing active, no shield. */
export function createPowers() {
  return {
    shield: false,
    slowUntil: 0,
    goldenNext: false,
    active: [],
  };
}

/** The power names, in the order they are offered. */
export function powerNames() {
  return Object.keys(POWERS);
}

/** Pick a power at random, weighted so shields stay rare. */
export function randomPower() {
  const bag = ['golden', 'golden', 'shield', 'slow', 'magnet', 'magnet'];
  return bag[Math.floor(Math.random() * bag.length)];
}

/** Switch a power on. `now` is the game's clock in milliseconds. */
export function activatePower(powers, kind, now) {
  if (kind === 'shield') powers.shield = true;
  if (kind === 'slow') powers.slowUntil = now + 8000;
  if (kind === 'golden') powers.goldenNext = true;
  powers.active.push({ kind, at: now });
  return POWERS[kind];
}

/** True while Slow-Time is still running. */
export function slowActive(powers, now) {
  return now < powers.slowUntil;
}

/** Spend the shield on a bad bite; returns true when a shield saved the player. */
export function spendShield(powers) {
  if (!powers.shield) return false;
  powers.shield = false;
  return true;
}

/** Spend the golden bonus on a correct letter; true when it paid out. */
export function spendGolden(powers) {
  if (!powers.goldenNext) return false;
  powers.goldenNext = false;
  return true;
}

/** The small label shown while a power is active. */
export function activePowerLabels(powers, now) {
  const labels = [];
  if (powers.shield) labels.push('Shield ready');
  if (powers.goldenNext) labels.push('Golden x2 ready');
  if (slowActive(powers, now)) labels.push('Slow-Time');
  return labels;
}
