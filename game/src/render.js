// DOM rendering: grid cells, HUD, word bar, found words and end screen.
import { GRID_SIZE, cellIndex } from './grid.js';
import { letterValue } from './letters.js';
import { accuracy, longestWord, bestWord } from './score.js';
import { headIndex, isOnTrail, trailWord } from './snake.js';

const $ = (id) => document.getElementById(id);

/** Build the 49 cell elements once; returns the element list. */
export function buildGridElement(onCellClick) {
  const grid = $('grid');
  grid.innerHTML = '';
  const els = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.index = String(cellIndex(r, c));
      cell.setAttribute('role', 'gridcell');
      cell.addEventListener('click', () => onCellClick(r, c));
      grid.appendChild(cell);
      els.push(cell);
    }
  }
  return els;
}

/** Paint letters and snake highlighting onto the cell elements. */
export function renderGrid(cellEls, cells, snake, freshIndexes = []) {
  const head = headIndex(snake);
  for (let i = 0; i < cellEls.length; i++) {
    const el = cellEls[i];
    const onTrail = isOnTrail(snake, i);
    el.textContent = cells[i].letter;
    const val = document.createElement('span');
    val.className = 'val';
    val.textContent = letterValue(cells[i].letter);
    el.appendChild(val);
    el.classList.toggle('snake', onTrail);
    el.classList.toggle('head', i === head);
    el.classList.toggle('flash-new', freshIndexes.includes(i));
  }
}

/** Refresh score / time / combo / words in the HUD. */
export function renderHud(score, timer) {
  $('hud-score').textContent = String(score.total);
  const timeEl = $('hud-time');
  timeEl.textContent = String(Math.ceil(timer.remaining));
  timeEl.classList.toggle('low', timer.remaining <= 10);
  $('hud-combo').textContent = '×' + Math.min(1 + score.comboStreak, 5);
  $('hud-words').textContent = String(score.wordsFound.length);
}

/** Show the current trail word and its preview points. */
export function renderWordBar(snake, cells, previewPoints) {
  const word = trailWord(snake, cells);
  $('word-current').textContent = word.length > 0 ? word : '—';
  $('word-points').textContent = previewPoints ? `≈ ${previewPoints} pts` : '';
}

/** Flash a message under the grid (good = green, bad = red). */
export function showFeedback(text, kind = '') {
  const el = $('feedback');
  el.textContent = text;
  el.className = 'feedback' + (kind ? ' ' + kind : '');
}

/** Shake the word bar (invalid word). */
export function shakeWordBar() {
  const bar = $('word-bar');
  bar.classList.remove('shake');
  void bar.offsetWidth; // restart the animation
  bar.classList.add('shake');
}

/** Wiggle one cell (bump into wall/body). */
export function bumpCell(cellEls, index) {
  const el = cellEls[index];
  if (!el) return;
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

/** The running list of found words on the play screen. */
export function renderFoundList(score) {
  const list = $('found-list');
  list.innerHTML = '';
  if (score.wordsFound.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'None yet — go spell something!';
    list.appendChild(li);
    return;
  }
  for (const entry of [...score.wordsFound].reverse()) {
    const li = document.createElement('li');
    li.textContent = entry.word + ' ';
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = `+${entry.points}`;
    li.appendChild(pts);
    list.appendChild(li);
  }
}

/** Fill the end screen with final stats. */
export function renderEndScreen(score) {
  $('end-score').textContent = String(score.total);
  $('end-count').textContent = String(score.wordsFound.length);
  const longest = longestWord(score);
  $('end-longest').textContent = longest ? `${longest.word} (${longest.word.length})` : '—';
  const best = bestWord(score);
  $('end-best').textContent = best ? `${best.word} (+${best.points})` : '—';
  $('end-combo').textContent = '×' + Math.max(1, score.bestCombo);
  $('end-accuracy').textContent = score.attempts === 0 ? '—' : `${accuracy(score)}% (${score.hits}/${score.attempts})`;
  $('end-letters').textContent = String(score.lettersSpelled);

  const list = $('end-list');
  list.innerHTML = '';
  if (score.wordsFound.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No words this time — the serpent believes in you. Try again!';
    list.appendChild(li);
    return;
  }
  for (const entry of score.wordsFound) {
    const li = document.createElement('li');
    li.textContent = entry.word + ' ';
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = `+${entry.points}`;
    li.appendChild(pts);
    list.appendChild(li);
  }
}

/** Show one screen, hide the others. */
export function showScreen(name) {
  for (const screen of ['start', 'play', 'end']) {
    $(`screen-${screen}`).classList.toggle('hidden', screen !== name);
  }
}
