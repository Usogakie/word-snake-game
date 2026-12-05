// render.js — everything the player sees, drawn on one canvas.
// The garden board, Sable, the letter tiles, the particles, the shake, and the
// HUD: target word, clue, word progress, score, combo, lives, realm and message.
// Fonts stay big and high-contrast so a shrunken screenshot still reads.

import { GRID_COLS, GRID_ROWS } from './grid.js';
import { heartsLeft } from './score.js';
import { activePowerLabels } from './powers.js';

export const VIEW_W = 960;
export const VIEW_H = 640;
const CELL = 44;
const BOARD_X = (VIEW_W - GRID_COLS * CELL) / 2;
const BOARD_Y = 104;
const BOARD_W = GRID_COLS * CELL;
const BOARD_H = GRID_ROWS * CELL;

/** Where a cell sits on the canvas, in pixels. */
export function cellToPx(x, y) {
  return { px: BOARD_X + x * CELL, py: BOARD_Y + y * CELL };
}

/** A soft rounded rectangle, the shape of every tile and panel. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, palette, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, palette.sky);
  grad.addColorStop(1, palette.grass);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Drifting petals / stars / bubbles, one per realm mood.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 14; i++) {
    const px = ((i * 137 + time * 0.02) % (VIEW_W + 40)) - 20;
    const py = (i * 89) % VIEW_H;
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBoard(ctx, palette) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  roundRect(ctx, BOARD_X - 8, BOARD_Y - 8, BOARD_W + 16, BOARD_H + 16, 14);
  ctx.fill();
  ctx.fillStyle = palette.board;
  roundRect(ctx, BOARD_X, BOARD_Y, BOARD_W, BOARD_H, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  for (let x = 1; x < GRID_COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(BOARD_X + x * CELL, BOARD_Y);
    ctx.lineTo(BOARD_X + x * CELL, BOARD_Y + BOARD_H);
    ctx.stroke();
  }
  for (let y = 1; y < GRID_ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(BOARD_X, BOARD_Y + y * CELL);
    ctx.lineTo(BOARD_X + BOARD_W, BOARD_Y + y * CELL);
    ctx.stroke();
  }
}

function drawTile(ctx, tile, palette, time) {
  const { px, py } = cellToPx(tile.x, tile.y);
  const cx = px + CELL / 2;
  const cy = py + CELL / 2;
  let fill = palette.tile;
  let edge = palette.tileEdge;
  let textColor = palette.text;
  // The next letter glows lime so the snake's goal is unmistakable; venom is
  // near-black with a red edge; gold is solid amber, unlike any other tile.
  if (tile.kind === 'next') {
    fill = '#a3e635';
    edge = '#fde047';
    textColor = '#1a2e05';
  } else if (tile.kind === 'venom') {
    fill = '#160a2e';
    edge = '#f43f5e';
    textColor = '#f5d0fe';
  } else if (tile.kind === 'golden') {
    fill = '#fbbf24';
    edge = '#ffffff';
    textColor = '#451a03';
  } else if (tile.kind === 'power') {
    fill = tile.color || '#38bdf8';
    edge = '#ffffff';
    textColor = '#ffffff';
  }
  const pulse = tile.glow ? 2 + Math.sin(time / 180) * 2 : 0;
  if (tile.glow) {
    ctx.save();
    ctx.shadowColor = tile.kind === 'golden' ? '#fde68a' : tile.kind === 'next' ? '#fde047' : palette.glow;
    ctx.shadowBlur = tile.kind === 'next' ? 22 + pulse * 3 : 14 + pulse * 2;
    ctx.fillStyle = fill;
    roundRect(ctx, px + 3, py + 3, CELL - 6, CELL - 6, 9);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = fill;
    roundRect(ctx, px + 3, py + 3, CELL - 6, CELL - 6, 9);
    ctx.fill();
  }
  ctx.strokeStyle = edge;
  ctx.lineWidth = tile.kind === 'next' ? 4 : tile.kind === 'golden' ? 3 : 2;
  roundRect(ctx, px + 3, py + 3, CELL - 6, CELL - 6, 9);
  ctx.stroke();
  // The next letter gets a pulsing gold halo on top of its glow.
  if (tile.kind === 'next') {
    ctx.save();
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time / 180);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    roundRect(ctx, px - 1, py - 1, CELL + 2, CELL + 2, 11);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = textColor;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const labelShift = tile.kind === 'next' || tile.kind === 'decoy' ? 0 : -4;
  ctx.fillText(tile.letter, cx, cy + 1 + labelShift);
  if (tile.kind === 'venom') {
    // A big red ✕ under the letter: venom must be impossible to miss.
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillStyle = '#fb7185';
    ctx.fillText('✕', cx, py + CELL - 9);
  }
  if (tile.kind === 'golden') {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = '#451a03';
    ctx.fillText('★ x2', cx, py + CELL - 8);
  }
  if (tile.kind === 'power') {
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(tile.powerName || 'POWER', cx, py + CELL - 8);
  }
}

function drawSnake(ctx, snake, palette, time) {
  const segs = snake.segments;
  for (let i = segs.length - 1; i >= 0; i--) {
    const part = segs[i];
    const { px, py } = cellToPx(part.x, part.y);
    const isHead = i === 0;
    const t = segs.length <= 1 ? 0 : i / (segs.length - 1);
    const green = Math.round(34 + (1 - t) * 40);
    ctx.fillStyle = isHead ? '#166534' : `rgb(22, ${green + 90}, 52)`;
    const r = isHead ? CELL / 2 - 2 : CELL / 2 - 5;
    ctx.beginPath();
    ctx.arc(px + CELL / 2, py + CELL / 2, r, 0, Math.PI * 2);
    ctx.fill();
    if (isHead) {
      // Eyes look where Sable is heading.
      const d = snake.direction;
      const ex = px + CELL / 2 + d.x * 7;
      const ey = py + CELL / 2 + d.y * 7;
      const perp = { x: -d.y, y: d.x };
      for (const side of [-1, 1]) {
        const cxp = ex + perp.x * 8 * side;
        const cyp = ey + perp.y * 8 * side;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cxp, cyp, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(cxp + d.x * 2.5, cyp + d.y * 2.5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // A flicking tongue.
      const wobble = Math.sin(time / 120) * 3;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + CELL / 2 + d.x * (CELL / 2 - 2), py + CELL / 2 + d.y * (CELL / 2 - 2));
      ctx.lineTo(px + CELL / 2 + d.x * (CELL / 2 + 8), py + CELL / 2 + d.y * (CELL / 2 + 8) + wobble);
      ctx.stroke();
    }
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state, palette) {
  const s = state.score;
  // Top strip.
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  roundRect(ctx, 12, 8, VIEW_W - 24, 88, 12);
  ctx.fill();
  ctx.textBaseline = 'alphabetic';

  // Score (left): label above the big number, combo beneath it.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('SCORE', 28, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`${s.points}`, 28, 66);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = s.combo > 1 ? '#fde047' : '#e5e7eb';
  ctx.fillText(`COMBO x${s.combo}`, 28, 90);

  // Target word as big tiles, centred: green = eaten, outline = still to go.
  const word = state.target.word;
  const tile = 40;
  const gap = 4;
  const totalW = word.length * tile + (word.length - 1) * gap;
  let tx = (VIEW_W - totalW) / 2;
  const ty = 12;
  for (let i = 0; i < word.length; i++) {
    const done = i < state.eaten;
    ctx.fillStyle = done ? '#4ade80' : 'rgba(255,255,255,0.10)';
    roundRect(ctx, tx, ty, tile, tile, 8);
    ctx.fill();
    ctx.strokeStyle = done ? '#bbf7d0' : '#ffffff';
    ctx.lineWidth = 2;
    roundRect(ctx, tx, ty, tile, tile, 8);
    ctx.stroke();
    ctx.fillStyle = done ? '#052e16' : '#ffffff';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word[i], tx + tile / 2, ty + tile / 2 + 1);
    tx += tile + gap;
  }
  ctx.textBaseline = 'alphabetic';

  // Clue: one big line under the word tiles.
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#fef9c3';
  ctx.fillText(state.target.clue, VIEW_W / 2, 80);

  // Lives (right): three big hearts, word count + realm beneath.
  ctx.textAlign = 'right';
  ctx.font = '30px system-ui, sans-serif';
  ctx.fillStyle = '#f87171';
  ctx.fillText(heartsLeft(s), VIEW_W - 28, 46);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#e0e7ff';
  ctx.fillText(`WORD ${state.wordsDone + 1} · ${state.realm.name.toUpperCase()}`, VIEW_W - 28, 84);

  // One feedback message at a time, big and centred on the board.
  if (state.message && state.now < state.message.until) {
    const m = state.message;
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px system-ui, sans-serif';
    const w = ctx.measureText(m.text).width + 44;
    ctx.fillStyle = m.kind === 'bad' ? 'rgba(127,29,29,0.92)' : m.kind === 'gold' ? 'rgba(146,64,14,0.92)' : 'rgba(20,83,45,0.92)';
    roundRect(ctx, (VIEW_W - w) / 2, BOARD_Y + BOARD_H - 58, w, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.text, VIEW_W / 2, BOARD_Y + BOARD_H - 26);
  }

  // Active powers + blitz clock: only when no message is showing, so the
  // board never carries two banners at once.
  const labels = activePowerLabels(state.powers, state.now);
  if (state.mode === 'blitz') labels.unshift(`${Math.max(0, Math.ceil(state.timeLeft / 1000))}s left`);
  if (labels.length > 0 && !(state.message && state.now < state.message.until)) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(labels.join('   ·   '), VIEW_W / 2, BOARD_Y + BOARD_H - 26);
  }
}

/** Draw one frame of the garden while a run is in progress. */
export function drawGame(ctx, state, time) {
  const palette = state.realm.palette;
  ctx.save();
  if (state.now < state.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
  }
  drawSky(ctx, palette, time);
  drawBoard(ctx, palette);
  for (const tile of state.tiles) drawTile(ctx, tile, palette, time);
  drawSnake(ctx, state.snake, palette, time);
  drawParticles(ctx, state.particles);
  ctx.restore();
  drawHud(ctx, state, palette);
}

/** The calm garden behind the menu and end overlays. */
export function drawBackdrop(ctx, realm, time) {
  drawSky(ctx, realm.palette, time);
  drawBoard(ctx, realm.palette);
}
