// main.js — boots Sable the Word Serpent: the run state machine, the game loop,
// eating and scoring, the three modes, and the screenshot poses (?shot=play etc).
// Everything on screen comes from the modules beside this file.

import { REALMS } from './realms.js';
import { pickNextWord, wordLetters } from './words.js';
import { createSnake, steerSnake, stepSnake, growSnake, snakeHead, snakeCells } from './snake.js';
import { spawnWordTiles, tileAt, removeTile, refreshAfterCorrect } from './letters.js';
import { GRID_COLS, GRID_ROWS, cellKey } from './grid.js';
import {
  createScore, awardLetter, awardWord, punishWrong, punishVenom,
  isGameOver,
} from './score.js';
import { createFeatTracker, checkFeats, unlockedFeats } from './feats.js';
import {
  createPowers, activatePower, slowActive, spendShield, spendGolden,
  randomPower, POWERS,
} from './powers.js';
import {
  ensureAudio, setMuted, isMuted, playCorrect, playWrong,
  playWordComplete, playGolden, playPower, playGameOver,
} from './audio.js';
import { bindKeyboard, bindDPad, bindButton } from './input.js';
import { drawGame, drawBackdrop, VIEW_W, VIEW_H, cellToPx } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const menuEl = document.getElementById('menu');
const endEl = document.getElementById('end');
const dpadEl = document.getElementById('dpad');
const shot = new URLSearchParams(window.location.search).get('shot');

const state = {
  screen: 'menu',
  mode: 'story',
  realmIndex: 0,
  realm: REALMS[0],
  snake: createSnake(),
  tiles: [],
  target: { word: 'CAT', clue: 'A small pet that purrs', realm: 'meadow', chained: false },
  eaten: 0,
  usedWords: new Set(),
  score: createScore(),
  powers: createPowers(),
  feats: createFeatTracker(),
  message: null,
  particles: [],
  shakeUntil: 0,
  now: 0,
  timeLeft: 60000,
  tickMs: 200,
  lastTick: 0,
  wordsDone: 0,
  wordsCompleted: [],
  flawless: true,
  realmVenom: 0,
  realmsVisited: new Set(['meadow']),
  frozen: false,
  endStats: null,
};

function showMessage(text, kind = 'good', ms = 1600) {
  state.message = { text, kind, until: state.now + ms };
}

function burstAt(x, y, color, count = 14) {
  const { px, py } = cellToPx(x, y);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 90;
    state.particles.push({
      x: px + 22, y: py + 22,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 500 + Math.random() * 300, maxLife: 800, size: 2 + Math.random() * 3, color,
    });
  }
}

function updateParticles(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += (p.vx * dt) / 1000;
    p.y += (p.vy * dt) / 1000;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

/** Lay the tiles for the current word, plus maybe a power tile. */
function layTiles() {
  const occupied = snakeCells(state.snake);
  const decoys = 2 + Math.min(2, Math.floor(state.wordsDone / 3));
  const venom = 1 + (state.wordsDone >= 4 ? 1 : 0);
  state.tiles = spawnWordTiles({
    word: state.target.word, eaten: state.eaten,
    occupied, decoys, venom,
  });
  maybeSpawnPower();
}

/** Every few words a power-up tile drifts into the garden. */
function maybeSpawnPower() {
  if (state.wordsDone > 0 && state.wordsDone % 2 === 0 && Math.random() < 0.7) {
    const occupied = new Set([...snakeCells(state.snake), ...state.tiles.map((t) => cellKey(t.x, t.y))]);
    const free = [];
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (!occupied.has(cellKey(x, y))) free.push({ x, y });
      }
    }
    if (free.length === 0) return;
    const cell = free[Math.floor(Math.random() * free.length)];
    const kind = randomPower();
    state.tiles.push({
      kind: 'power', letter: POWERS[kind].symbol, powerKind: kind,
      powerName: POWERS[kind].name.toUpperCase(), color: POWERS[kind].color,
      x: cell.x, y: cell.y,
    });
  }
}

/** Start a fresh run in the chosen mode. */
function startRun(mode) {
  state.mode = mode;
  state.screen = 'playing';
  state.realmIndex = 0;
  state.realm = REALMS[0];
  state.snake = createSnake();
  state.tiles = [];
  state.usedWords = new Set();
  state.score = createScore();
  state.powers = createPowers();
  state.feats = createFeatTracker();
  state.particles = [];
  state.wordsDone = 0;
  state.wordsCompleted = [];
  state.flawless = true;
  state.realmVenom = 0;
  state.realmsVisited = new Set(['meadow']);
  state.timeLeft = 60000;
  state.tickMs = 200;
  state.lastTick = state.now;
  state.endStats = null;
  pickWord(null);
  menuEl.classList.add('hidden');
  endEl.classList.add('hidden');
  dpadEl.classList.remove('hidden');
  ensureAudio();
  showMessage(`${state.realm.name} — ${state.realm.tagline}`, 'good', 2200);
}

/** Choose the next word (chained when the last letter allows it) and lay tiles. */
function pickWord(chainFrom) {
  const pick = pickNextWord({
    realmIndex: state.realmIndex, mode: state.mode,
    chainFrom, used: state.usedWords,
  });
  state.target = pick;
  state.usedWords.add(pick.word);
  state.eaten = 0;
  state.flawless = true;
  const realm = REALMS.find((r) => r.id === pick.realm) || REALMS[0];
  if (realm.id !== state.realm.id) {
    if (state.realmVenom === 0 && state.wordsDone > 0) state.score.perfectRealms += 1;
    state.realmVenom = 0;
    state.realm = realm;
    state.realmsVisited.add(realm.id);
    state.score.realmsVisited = state.realmsVisited.size;
  }
  state.realm = realm;
  layTiles();
}

/** The realm for story mode advances every two words. */
function advanceRealm() {
  if (state.mode !== 'story') return;
  state.realmIndex = Math.min(REALMS.length - 1, Math.floor(state.wordsDone / 2));
}

/** One step of the game: move Sable and resolve whatever she lands on. */
function tick() {
  const result = stepSnake(state.snake);
  if (result === 'wall' || result === 'self') {
    biteWallOrSelf(result);
    return;
  }
  const head = snakeHead(state.snake);
  const tile = tileAt(state.tiles, head.x, head.y);
  if (!tile) return;
  if (tile.kind === 'power') {
    eatPower(tile);
    return;
  }
  if (tile.kind === 'next' || tile.kind === 'golden') {
    eatCorrect(tile);
    return;
  }
  if (tile.kind === 'venom') {
    eatVenom(tile);
    return;
  }
  eatDecoy(tile);
}

function biteWallOrSelf(kind) {
  const saved = spendShield(state.powers);
  const lostLife = state.mode === 'zen' ? false : punishWrong(state.score, saved);
  state.flawless = false;
  state.shakeUntil = state.now + 250;
  playWrong();
  if (saved) {
    showMessage('Shield saved you!', 'gold');
  } else if (state.mode === 'zen') {
    showMessage(kind === 'wall' ? 'The wall! Combo lost' : 'Ouch! You bit yourself', 'bad');
  } else {
    showMessage(kind === 'wall' ? 'Into the wall! -1 life' : 'You bit yourself! -1 life', 'bad');
  }
  state.snake = createSnake();
  if (state.mode !== 'zen' && isGameOver(state.score)) endRun();
}

function eatCorrect(tile) {
  const golden = tile.kind === 'golden';
  if (golden) playGolden();
  else playCorrect();
  const paid = spendGolden(state.powers);
  const gained = awardLetter(state.score, golden || paid);
  growSnake(state.snake);
  burstAt(tile.x, tile.y, golden ? '#fbbf24' : '#4ade80');
  removeTile(state.tiles, tile);
  state.eaten += 1;
  const letters = wordLetters(state.target.word);
  if (state.eaten >= letters.length) {
    finishWord();
    return;
  }
  showMessage(golden ? `Golden! +${gained}` : `Correct! +${gained}`, golden ? 'gold' : 'good');
  const occupied = new Set([...snakeCells(state.snake), ...state.tiles.map((t) => cellKey(t.x, t.y))]);
  refreshAfterCorrect(state.tiles, state.target.word, state.eaten, occupied, 2, 1);
  checkFeats(state.feats, state.score);
}

function finishWord() {
  const word = state.target.word;
  const gained = awardWord(state.score, word.length, state.target.chained);
  state.wordsDone += 1;
  state.wordsCompleted.push(word);
  if (state.flawless) state.score.flawlessWords += 1;
  playWordComplete();
  burstAt(snakeHead(state.snake).x, snakeHead(state.snake).y, '#fde047', 22);
  const newly = checkFeats(state.feats, state.score);
  if (state.target.chained) {
    showMessage(`CHAIN! ${word} complete! +${gained}`, 'gold', 2000);
  } else {
    showMessage(`Word complete! ${word} +${gained}`, 'good', 2000);
  }
  if (newly.length > 0) {
    setTimeout(() => showMessage(`Feat unlocked: ${newly[0].name}!`, 'gold', 2200), 1400);
  }
  state.tickMs = Math.max(120, 200 - state.wordsDone * 4);
  advanceRealm();
  pickWord(word[word.length - 1]);
}

function eatDecoy(tile) {
  const saved = spendShield(state.powers);
  const lostLife = state.mode === 'zen' ? false : punishWrong(state.score, saved);
  state.flawless = false;
  state.shakeUntil = state.now + 250;
  playWrong();
  removeTile(state.tiles, tile);
  if (saved) showMessage('Shield saved you!', 'gold');
  else if (state.mode === 'zen') showMessage(`Wrong letter! That was "${tile.letter}"`, 'bad');
  else showMessage(`Wrong letter! "${tile.letter}" is not next -1 life`, 'bad');
  if (state.mode !== 'zen' && isGameOver(state.score)) endRun();
}

function eatVenom(tile) {
  const saved = spendShield(state.powers);
  const lostLife = state.mode === 'zen' ? false : punishVenom(state.score, saved);
  state.flawless = false;
  state.realmVenom += 1;
  state.shakeUntil = state.now + 350;
  playWrong();
  burstAt(tile.x, tile.y, '#a78bfa', 16);
  removeTile(state.tiles, tile);
  if (saved) showMessage('Shield swallowed the venom!', 'gold');
  else if (state.mode === 'zen') showMessage('VENOM! That letter was poison', 'bad');
  else showMessage('VENOM! Poison letter -1 life', 'bad');
  if (state.mode !== 'zen' && isGameOver(state.score)) endRun();
}

function eatPower(tile) {
  const info = activatePower(state.powers, tile.powerKind, state.now);
  playPower();
  burstAt(tile.x, tile.y, info.color, 14);
  removeTile(state.tiles, tile);
  if (tile.powerKind === 'magnet') {
    pullNextLetterCloser();
  }
  showMessage(`${info.name}! ${info.text}`, 'gold', 2000);
}

/** Magnet: the next true letter hops to a free cell beside Sable's head. */
function pullNextLetterCloser() {
  const next = state.tiles.find((t) => t.kind === 'next');
  if (!next) return;
  const head = snakeHead(state.snake);
  const spots = [
    { x: head.x + 1, y: head.y }, { x: head.x - 1, y: head.y },
    { x: head.x, y: head.y + 1 }, { x: head.x, y: head.y - 1 },
  ].filter((c) => c.x >= 0 && c.x < GRID_COLS && c.y >= 0 && c.y < GRID_ROWS)
    .filter((c) => !state.tiles.some((t) => t.x === c.x && t.y === c.y))
    .filter((c) => !state.snake.segments.some((s) => s.x === c.x && s.y === c.y));
  if (spots.length === 0) return;
  const spot = spots[Math.floor(Math.random() * spots.length)];
  next.x = spot.x;
  next.y = spot.y;
}

/** The run is over: show the end screen with score, words and feats. */
function endRun() {
  state.screen = 'end';
  state.message = null;
  playGameOver();
  checkFeats(state.feats, state.score);
  state.endStats = {
    points: state.score.points,
    words: [...state.wordsCompleted],
    feats: unlockedFeats(state.feats),
    bestCombo: state.score.bestCombo,
    chains: state.score.chains,
    golden: state.score.goldenEaten,
    mode: state.mode,
    realm: state.realm.name,
  };
  fillEndScreen();
  dpadEl.classList.add('hidden');
  endEl.classList.remove('hidden');
}

function fillEndScreen() {
  const s = state.endStats;
  document.getElementById('end-title').textContent =
    s.words.length === 0 ? 'The garden stays silent…' : 'The garden blooms again!';
  document.getElementById('end-score').textContent = `${s.points}`;
  document.getElementById('end-detail').textContent =
    `${s.words.length} word${s.words.length === 1 ? '' : 's'} spelled · Best combo x${s.bestCombo} · ${s.chains} chain${s.chains === 1 ? '' : 's'} · ${s.golden} golden`;
  document.getElementById('end-words').textContent =
    s.words.length > 0 ? s.words.join('  ·  ') : 'No words spelled yet — Sable is hungry. Try again!';
  const featEl = document.getElementById('end-feats');
  featEl.innerHTML = '';
  if (s.feats.length === 0) {
    featEl.textContent = 'No feats this time — the garden keeps its secrets.';
  } else {
    for (const feat of s.feats) {
      const chip = document.createElement('span');
      chip.className = 'feat-chip';
      chip.textContent = `★ ${feat.name}`;
      featEl.appendChild(chip);
    }
  }
}

/** The main loop: advance the clock, step Sable on her timer, draw. */
let lastFrame = 0;
function loop(timestamp) {
  const dt = Math.min(100, timestamp - (lastFrame || timestamp));
  lastFrame = timestamp;
  state.now = timestamp;
  if (state.screen === 'playing' && !state.frozen) {
    if (state.mode === 'blitz') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        endRun();
      }
    }
    const pace = slowActive(state.powers, state.now) ? state.tickMs * 1.8 : state.tickMs;
    if (timestamp - state.lastTick >= pace) {
      state.lastTick = timestamp;
      tick();
    }
  }
  updateParticles(dt);
  if (state.screen === 'playing' || state.screen === 'end' || state.screen === 'paused') {
    drawGame(ctx, state, timestamp);
  } else {
    drawBackdrop(ctx, state.realm, timestamp);
  }
  requestAnimationFrame(loop);
}

/** Wire the menu buttons, the end buttons and the controls. */
function wireUi() {
  bindButton(document.getElementById('mode-story'), () => startRun('story'));
  bindButton(document.getElementById('mode-blitz'), () => startRun('blitz'));
  bindButton(document.getElementById('mode-zen'), () => startRun('zen'));
  bindButton(document.getElementById('again'), () => startRun(state.mode));
  bindButton(document.getElementById('menu-again'), () => {
    state.screen = 'menu';
    endEl.classList.add('hidden');
    menuEl.classList.remove('hidden');
  });
  bindButton(document.getElementById('mute'), () => {
    setMuted(!isMuted());
    document.getElementById('mute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
  });
  bindKeyboard({
    steer: (dx, dy) => {
      ensureAudio();
      if (state.screen === 'playing') steerSnake(state.snake, dx, dy);
    },
    confirm: () => {
      ensureAudio();
      if (state.screen === 'menu') startRun('story');
      else if (state.screen === 'end') startRun(state.mode);
    },
    pause: () => {
      if (state.screen === 'playing') {
        state.screen = 'paused';
        showMessage('Paused — press P to keep playing', 'good', 60000);
      } else if (state.screen === 'paused') {
        state.screen = 'playing';
        state.lastTick = state.now;
      }
    },
    mute: () => {
      setMuted(!isMuted());
      document.getElementById('mute').textContent = isMuted() ? 'Sound: off' : 'Sound: on';
    },
  });
  bindDPad({
    steer: (dx, dy) => {
      ensureAudio();
      if (state.screen === 'playing') steerSnake(state.snake, dx, dy);
    },
  });
  canvas.addEventListener('pointerdown', () => ensureAudio());
}

/** A frozen mid-run pose for the play screenshot: a real render, no stepping. */
function seedPlayShot() {
  startRun('story');
  state.frozen = true;
  state.score.points = 240;
  state.score.combo = 3;
  state.score.streak = 2;
  state.score.bestCombo = 3;
  state.score.wordsDone = 2;
  state.score.lettersEaten = 9;
  state.wordsDone = 2;
  state.wordsCompleted = ['CAT', 'DOG'];
  state.target = { word: 'HONEY', clue: 'Golden sweetness from bees', realm: 'kitchen', chained: true };
  state.eaten = 2;
  state.realm = REALMS[1];
  state.snake.segments = [
    { x: 7, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 6 },
    { x: 5, y: 5 }, { x: 5, y: 4 }, { x: 4, y: 4 },
  ];
  state.snake.direction = { x: 1, y: 0 };
  state.snake.queuedDirection = { x: 1, y: 0 };
  state.tiles = [
    { kind: 'next', letter: 'N', x: 10, y: 6, glow: true },
    { kind: 'golden', letter: 'N', x: 15, y: 11, glow: true },
    { kind: 'venom', letter: 'M', x: 9, y: 4 },
    { kind: 'decoy', letter: 'A', x: 3, y: 8 },
    { kind: 'decoy', letter: 'R', x: 12, y: 9 },
    { kind: 'power', letter: '⛨', powerKind: 'shield', powerName: 'SHIELD', color: '#38bdf8', x: 2, y: 2 },
  ];
  state.message = { text: 'Correct! +40  ·  CHAIN x3', kind: 'good', until: 9e15 };
}

/** A frozen end pose for the end screenshot. */
function seedEndShot() {
  startRun('story');
  state.frozen = true;
  state.score.points = 1240;
  state.score.wordsDone = 6;
  state.score.bestCombo = 4;
  state.score.chains = 2;
  state.score.goldenEaten = 3;
  state.score.lives = 0;
  state.wordsDone = 6;
  state.wordsCompleted = ['CAT', 'TIGER', 'ROSE', 'EGG', 'GALAXY', 'YAK'];
  state.feats.unlocked = new Set(['first-word', 'five-words', 'chain-1', 'golden-1', 'combo-3', 'score-1000']);
  endRun();
}

/** A frozen Cosmos pose for the realm screenshot. */
function seedRealmShot() {
  startRun('story');
  state.frozen = true;
  state.realmIndex = 2;
  state.realm = REALMS[2];
  state.score.points = 580;
  state.score.combo = 2;
  state.score.wordsDone = 4;
  state.wordsDone = 4;
  state.wordsCompleted = ['CAT', 'TIGER', 'ROSE', 'EGG'];
  state.target = { word: 'GALAXY', clue: 'A city of billions of stars', realm: 'cosmos', chained: false };
  state.eaten = 3;
  state.snake.segments = [
    { x: 8, y: 6 }, { x: 7, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 },
  ];
  state.snake.direction = { x: 1, y: 0 };
  state.snake.queuedDirection = { x: 1, y: 0 };
  state.tiles = [
    { kind: 'next', letter: 'A', x: 11, y: 6, glow: true },
    { kind: 'venom', letter: 'X', x: 10, y: 3 },
    { kind: 'golden', letter: 'A', x: 0, y: 11, glow: true },
    { kind: 'decoy', letter: 'Z', x: 4, y: 9 },
    { kind: 'decoy', letter: 'Q', x: 13, y: 2 },
  ];
  showMessage('Correct! +30', 'good', 60000);
  state.message = { text: 'Correct! +30', kind: 'good', until: 9e15 };
}

wireUi();
if (shot === 'play') seedPlayShot();
else if (shot === 'end') seedEndShot();
else if (shot === 'realm') seedRealmShot();
requestAnimationFrame(loop);
