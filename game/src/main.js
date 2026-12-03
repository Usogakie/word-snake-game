// Word Serpent — state machine and wiring. No network, no build step.
import { createGrid, refillCells, cellIndex } from './grid.js';
import { createSnake, tryMove, undoLetter, clearTrail, trailWord, headPos } from './snake.js';
import {
  createScore, recordWord, recordMiss, createTimer, tickTimer, addTime,
  scoreWord, ROUND_SECONDS, TIME_BONUS_SECONDS, MIN_WORD_LENGTH,
} from './score.js';
import { isValidWord } from './words.js';
import {
  buildGridElement, renderGrid, renderHud, renderWordBar, showFeedback,
  shakeWordBar, bumpCell, renderFoundList, renderEndScreen, showScreen,
} from './render.js';
import { bindKeyboard, directionToCell } from './input.js';
import { sfx, toggleSound } from './audio.js';

const $ = (id) => document.getElementById(id);

/** Round length in seconds. `?time=10` shortens a round (demo / screenshot mode). */
function roundSeconds() {
  const param = Number(new URLSearchParams(location.search).get('time'));
  return Number.isFinite(param) && param >= 5 && param <= 600 ? param : ROUND_SECONDS;
}

const game = {
  screen: 'start',
  cells: null,
  snake: null,
  score: null,
  timer: null,
  cellEls: [],
  tickId: null,
};

function refresh(freshIndexes = []) {
  renderGrid(game.cellEls, game.cells, game.snake, freshIndexes);
  renderHud(game.score, game.timer);
  const word = trailWord(game.snake, game.cells);
  const preview = word.length >= MIN_WORD_LENGTH && isValidWord(word)
    ? scoreWord(word, game.score.comboStreak).points
    : 0;
  renderWordBar(game.snake, game.cells, preview);
}

function startRound() {
  game.cells = createGrid();
  game.snake = createSnake();
  game.score = createScore();
  game.timer = createTimer(roundSeconds());
  game.cellEls = buildGridElement(onCellClick);
  game.screen = 'play';
  showScreen('play');
  showFeedback('Slither onto letters to spell a word!');
  refresh();
  clearInterval(game.tickId);
  game.tickId = setInterval(() => {
    if (tickTimer(game.timer, 0.25)) endRound();
    else renderHud(game.score, game.timer);
  }, 250);
}

function endRound() {
  clearInterval(game.tickId);
  game.screen = 'end';
  sfx.end();
  renderEndScreen(game.score);
  showScreen('end');
}

function moveSnake(dRow, dCol) {
  if (game.screen !== 'play') return;
  const result = tryMove(game.snake, dRow, dCol);
  if (!result.ok) {
    sfx.bump();
    const head = headPos(game.snake);
    bumpCell(game.cellEls, cellIndex(head.row, head.col));
    showFeedback(result.reason === 'wall' ? 'Bump! The wall stops the serpent.' : 'Bump! That is your own tail.');
    return;
  }
  sfx.move();
  refresh();
}

function submitWord() {
  if (game.screen !== 'play') return;
  const word = trailWord(game.snake, game.cells);
  if (word.length < MIN_WORD_LENGTH) {
    showFeedback(`"${word}" is too short — words need at least ${MIN_WORD_LENGTH} letters.`, 'bad');
    shakeWordBar();
    sfx.invalid();
    return;
  }
  if (!isValidWord(word)) {
    recordMiss(game.score);
    showFeedback(`"${word}" is not in the dictionary — keep slithering or press Backspace.`, 'bad');
    shakeWordBar();
    sfx.invalid();
    refresh();
    return;
  }
  const breakdown = recordWord(game.score, word);
  addTime(game.timer, TIME_BONUS_SECONDS);
  const trail = [...game.snake.trail];
  clearTrail(game.snake);
  const fresh = refillCells(game.cells, trail);
  sfx.score();
  showFeedback(
    `+${breakdown.points} for "${word}"! ×${breakdown.multiplier} combo, +${TIME_BONUS_SECONDS}s.`,
    'good'
  );
  renderFoundList(game.score);
  refresh(fresh);
}

function undoLastLetter() {
  if (game.screen !== 'play') return;
  if (game.snake.trail.length <= 1) return;
  undoLetter(game.snake);
  sfx.undo();
  refresh();
}

function clearWord() {
  if (game.screen !== 'play') return;
  if (game.snake.trail.length <= 1) return;
  clearTrail(game.snake);
  sfx.undo();
  showFeedback('Word cleared — start a fresh trail.');
  refresh();
}

function onCellClick(row, col) {
  if (game.screen !== 'play') return;
  const dir = directionToCell(game.snake, row, col);
  if (dir) moveSnake(dir[0], dir[1]);
}

function wireButtons() {
  $('btn-start').addEventListener('click', startRound);
  $('btn-again').addEventListener('click', startRound);
  $('btn-submit').addEventListener('click', submitWord);
  $('btn-undo').addEventListener('click', undoLastLetter);
  $('btn-clear').addEventListener('click', clearWord);
  $('btn-sound').addEventListener('click', () => {
    const on = toggleSound();
    $('btn-sound').textContent = on ? '🔊 Sound: On' : '🔇 Sound: Off';
  });
}

bindKeyboard({
  move: moveSnake,
  submit: submitWord,
  undo: undoLastLetter,
  clear: clearWord,
  start: startRound,
  again: startRound,
});
wireButtons();
showScreen('start');
