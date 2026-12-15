// Twin Lanterns — spot the difference, six picture pairs, seven changes
// in each. Click either picture where it differs from its twin. Wrong
// clicks cost points and time; hints cost points but never fail a level.
// Deterministic scenes, synthesised sound, no assets and no network.

import { SCENES } from './scenes.js';

const W = 1280, H = 720;
const PANEL = { y: 118, w: 580, h: 500, left: 40, right: 660 };
const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  mode: 'start',           // start | playing | levelDone | gameDone
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hint: null,              // {diff, until}
  marks: [],               // wrong-click crosses {x,y,side,until}
  pops: [],                // floating score text {x,y,text,until,color}
  startedAt: 0,
  elapsed: 0,              // seconds, includes wrong-click penalties
  penalty: 0,
  levelScore: 0,
  totalTime: 0,
  stars: [],
  message: '',
  muted: false,
  hover: null,
};

let audio = null;
function beep(freq, dur = 0.12, type = 'sine', gain = 0.06) {
  if (state.muted) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}
const chime = () => { beep(880, 0.14); setTimeout(() => beep(1318, 0.2), 90); };
const buzz = () => beep(160, 0.18, 'square', 0.04);
const fanfare = () => [523, 659, 784, 1046].forEach((f, i) =>
  setTimeout(() => beep(f, 0.24), i * 130));

function say(text) { statusEl.textContent = text; }
function scene() { return SCENES[state.level]; }
function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function startLevel(i) {
  state.level = i;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hint = null;
  state.marks = [];
  state.pops = [];
  state.penalty = 0;
  state.elapsed = 0;
  state.levelScore = 0;
  state.startedAt = performance.now();
  state.mode = 'playing';
  state.message = `Level ${i + 1}: ${scene().name} — find 7 differences.`;
  say(state.message);
}

function startGame() {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.totalTime = 0;
  state.stars = [];
  startLevel(0);
}

function finishLevel() {
  const t = state.elapsed;
  const par = scene().par;
  const timeBonus = Math.max(0, Math.round((par * 1.6 - t) * 4));
  state.levelScore += timeBonus;
  state.score += timeBonus;
  const stars = t <= par && state.mistakes <= 2 ? 3 : t <= par * 1.6 ? 2 : 1;
  state.stars[state.level] = stars;
  state.totalTime += t;
  state.mode = state.level === SCENES.length - 1 ? 'gameDone' : 'levelDone';
  fanfare();
  state.message = `${scene().name} complete in ${fmtTime(t)} — ${stars} star${stars > 1 ? 's' : ''}, time bonus ${timeBonus}.`;
  say(state.message);
  try {
    const best = Number(localStorage.getItem('twin-lanterns-best') || 0);
    if (state.mode === 'gameDone' && state.score > best) {
      localStorage.setItem('twin-lanterns-best', String(state.score));
    }
  } catch { /* private mode */ }
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const left = scene().diffs.filter((_, i) => !state.found.has(i));
  if (!left.length) return;
  const diff = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 75);
  state.levelScore -= 75;
  state.streak = 0;
  state.hint = { diff, until: performance.now() + 2600 };
  beep(660, 0.16);
  say(`Hint: look near ${diff.x < 290 ? 'the left half' : 'the right half'} of the picture.`);
}

function clickScene(side, x, y) {
  // x,y in scene coordinates of the clicked panel.
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gain = 150 + (state.streak - 1) * 25;
    state.score += gain;
    state.levelScore += gain;
    const d = diffs[best];
    state.pops.push({ x: d.x, y: d.y - d.r - 8, side, text: `+${gain}`, until: now + 1300, color: '#ffe9a8' });
    state.message = `Found: ${d.label}. ${state.found.size} of 7.`;
    say(state.message);
    chime();
    if (state.found.size === diffs.length) finishLevel();
  } else {
    state.mistakes++;
    state.streak = 0;
    state.penalty += 5;
    const loss = Math.min(40, state.score);
    state.score -= loss;
    state.levelScore -= loss;
    state.marks.push({ x, y, side, until: now + 1100 });
    state.pops.push({ x, y: y - 22, side, text: '-40 · +5s', until: now + 1300, color: '#ff9d9d' });
    state.message = 'No difference there — 5 seconds added.';
    say(state.message);
    buzz();
  }
}

// ---- layout / input --------------------------------------------------------
function fit() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}
window.addEventListener('resize', fit);

function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (ev.clientX - r.left - ox) / scale, y: (ev.clientY - r.top - oy) / scale };
}

const BUTTONS = [
  { id: 'hint', x: 1052, y: 28, w: 88, h: 40, label: 'Hint' },
  { id: 'mute', x: 1152, y: 28, w: 88, h: 40, label: 'Sound' },
];
function onTap(p) {
  if (state.mode === 'start') { startGame(); return; }
  if (state.mode === 'levelDone') { startLevel(state.level + 1); return; }
  if (state.mode === 'gameDone') { startGame(); return; }
  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === 'hint') useHint();
      if (b.id === 'mute') { state.muted = !state.muted; say(state.muted ? 'Sound off.' : 'Sound on.'); }
      return;
    }
  }
  for (const [side, px] of [[0, PANEL.left], [1, PANEL.right]]) {
    if (p.x >= px && p.x <= px + PANEL.w && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.h) {
      clickScene(side, p.x - px, p.y - PANEL.y);
      return;
    }
  }
}
canvas.addEventListener('pointerdown', (ev) => onTap(toLogical(ev)));
canvas.addEventListener('pointermove', (ev) => { state.hover = toLogical(ev); });
window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'm') state.muted = !state.muted;
  else if (k === 'r' && state.mode === 'playing') startLevel(state.level);
  else if (k === ' ' || k === 'enter') {
    ev.preventDefault();
    if (state.mode !== 'playing') onTap({ x: W / 2, y: H / 2 });
  } else if (/^[1-6]$/.test(k) && state.mode === 'start') {
    state.score = 0; state.stars = []; state.totalTime = 0;
    startLevel(Number(k) - 1);
  }
});

// ---- drawing ---------------------------------------------------------------
function rr(x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function text(str, x, y, size, fill, align = 'left', weight = 700) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawPanel(side, px, now) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(px, PANEL.y, PANEL.w, PANEL.h, 18); ctx.clip();
  ctx.translate(px, PANEL.y);
  scene().draw(ctx, side);
  // found rings on both twins
  scene().diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,0,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.72 + 4, 0, Math.PI * 2); ctx.stroke();
  });
  // hint pulse
  if (state.hint && now < state.hint.until) {
    const d = state.hint.diff;
    const pulse = 0.55 + 0.35 * Math.sin(now / 160);
    ctx.strokeStyle = `rgba(255,120,160,${pulse})`; ctx.lineWidth = 6;
    ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 16, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  // wrong marks
  for (const m of state.marks) {
    if (m.side !== side || now > m.until) continue;
    ctx.strokeStyle = '#e64545'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14);
    ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14);
    ctx.stroke();
  }
  // score pops
  for (const p of state.pops) {
    if (p.side !== side || now > p.until) continue;
    const rise = (p.until - now) / 1300;
    ctx.globalAlpha = Math.min(1, rise * 1.6);
    text(p.text, p.x, p.y - (1 - rise) * 34, 26, p.color, 'center', 800);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,233,168,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(px, PANEL.y, PANEL.w, PANEL.h, 18); ctx.stroke();
  text(side === 0 ? 'ORIGINAL' : 'TWIN', px + 18, PANEL.y + 24, 17,
       'rgba(20,16,33,0.72)', 'left', 800);
}

function drawHud(now) {
  text('🏮 Twin Lanterns', 40, 48, 34, '#ffe9a8', 'left', 800);
  text(`Level ${state.level + 1}/6 · ${scene().name}`, 40, 86, 21, '#cfc7ea');
  // found pips
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i < state.found.size ? '#ffd94d' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(470 + i * 34, 48, 12, 0, Math.PI * 2); ctx.fill();
    if (i < state.found.size) text('✓', 470 + i * 34, 49, 15, '#4a3400', 'center', 800);
  }
  text(`${state.found.size}/7 found`, 470, 86, 19, '#cfc7ea');
  text(`⏱ ${fmtTime(state.elapsed)}`, 760, 48, 28, '#ffffff', 'center', 800);
  text(`par ${fmtTime(scene().par)}`, 760, 86, 17, '#9d94c4', 'center');
  text(`Score ${state.score}`, 932, 48, 28, '#ffe9a8', 'center', 800);
  text(state.streak > 1 ? `🔥 streak ×${state.streak}` : `mistakes ${state.mistakes}`,
       932, 86, 17, state.streak > 1 ? '#ffb37a' : '#9d94c4', 'center');
  for (const b of BUTTONS) {
    const label = b.id === 'hint' ? `Hint (${state.hintsLeft})`
      : state.muted ? 'Muted' : 'Sound';
    const dim = b.id === 'hint' && state.hintsLeft <= 0;
    rr(b.x, b.y, b.w, b.h, 12, dim ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.14)');
    text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, dim ? '#7d76a0' : '#ffffff', 'center');
  }
  text(state.message || 'Click either picture where it differs from its twin.',
       W / 2, 652, 21, '#e8e2fa', 'center');
  text('H hint · R restart level · M mute · wrong click +5s',
       W / 2, 686, 16, '#8d84b8', 'center', 500);
  // level dots
  SCENES.forEach((_, i) => {
    const x = W / 2 - 75 + i * 30;
    ctx.fillStyle = i === state.level ? '#ffd94d'
      : state.stars[i] ? '#8bc34a' : 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.arc(x, 626, 7, 0, Math.PI * 2); ctx.fill();
  });
}

function overlay(title, lines, cta) {
  ctx.fillStyle = 'rgba(16,12,30,0.78)';
  ctx.fillRect(0, 0, W, H);
  rr(W / 2 - 380, 128, 760, 464, 26, 'rgba(38,30,66,0.96)');
  ctx.strokeStyle = 'rgba(255,217,77,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(W / 2 - 380, 128, 760, 464, 26); ctx.stroke();
  text(title, W / 2, 196, 46, '#ffe9a8', 'center', 800);
  lines.forEach((ln, i) => text(ln, W / 2, 262 + i * 38, 23, '#e8e2fa', 'center', 500));
  rr(W / 2 - 170, 492, 340, 62, 16, '#f2c14e');
  text(cta, W / 2, 524, 25, '#4a3400', 'center', 800);
}

function draw(now) {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale,
    (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241b42'); g.addColorStop(1, '#141021');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (state.mode === 'playing' || state.mode === 'levelDone' || state.mode === 'gameDone') {
    if (state.mode === 'playing') {
      state.elapsed = (now - state.startedAt) / 1000 + state.penalty;
    }
    drawPanel(0, PANEL.left, now);
    drawPanel(1, PANEL.right, now);
    drawHud(now);
  } else {
    // start screen shows the first pair as a living backdrop
    state.level = 0;
    drawPanel(0, PANEL.left, now);
    drawPanel(1, PANEL.right, now);
    drawHud(now);
  }

  if (state.mode === 'start') {
    let best = 0;
    try { best = Number(localStorage.getItem('twin-lanterns-best') || 0); } catch { /* ignore */ }
    overlay('🏮 Twin Lanterns', [
      'Two pictures, lit by the same lantern — almost.',
      'Each of the six pairs hides exactly 7 differences.',
      'Click either picture where it differs from its twin.',
      'Streaks earn bonus points. Wrong clicks add 5 seconds.',
      'Three hints per level, if the light gets tricky.',
      best ? `Your best score: ${best}` : 'Keys 1–6 jump straight to a level.',
    ], '▶  Start spotting');
  } else if (state.mode === 'levelDone') {
    const stars = '★'.repeat(state.stars[state.level]) + '☆'.repeat(3 - state.stars[state.level]);
    overlay(`${scene().name} — clear!`, [
      stars,
      `Time ${fmtTime(state.elapsed)}  ·  par ${fmtTime(scene().par)}  ·  mistakes ${state.mistakes}`,
      `Level score ${state.levelScore}  ·  total ${state.score}`,
      `Next: ${SCENES[state.level + 1].name}`,
    ], '▶  Next picture');
  } else if (state.mode === 'gameDone') {
    const totalStars = state.stars.reduce((a, b) => a + (b || 0), 0);
    overlay('🏮 All lanterns lit!', [
      `Final score ${state.score}`,
      `Stars ${totalStars} of 18  ·  best streak ×${state.bestStreak}`,
      `Total time ${fmtTime(state.totalTime)} across six pairs`,
      'Every twin told apart. The harbour sleeps soundly.',
    ], '▶  Play again');
  }
}

function frame(now) {
  draw(now);
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=start|play|found|done renders a fixed scene.
if (shot) {
  if (shot === 'play') {
    startGame();
    const lv = Number(params.get('level') || 1);
    if (lv >= 1 && lv <= SCENES.length) startLevel(lv - 1);
    state.elapsed = 42;
  }
  else if (shot === 'found') {
    startGame();
    state.level = 3;
    startLevel(3);
    state.score = 1240; state.streak = 4; state.bestStreak = 4;
    [0, 1, 2, 4].forEach((i) => state.found.add(i));
    state.elapsed = 58;
    state.message = 'Found: a window went dark. 4 of 7.';
    state.startedAt = performance.now() - 58000;
  } else if (shot === 'done') {
    startGame();
    state.level = 5;
    startLevel(5);
    scene().diffs.forEach((_, i) => state.found.add(i));
    state.score = 6840; state.levelScore = 1310; state.elapsed = 96;
    state.stars = [3, 3, 2, 3, 2, 3];
    state.bestStreak = 9;
    state.totalTime = 587;
    state.mode = 'gameDone';
    state.message = 'All six pairs complete.';
  }
  // freeze the clock for a stable frame
  if (state.mode === 'playing') {
    const frozen = state.elapsed;
    state.startedAt = performance.now() - (frozen - state.penalty) * 1000;
  }
}

fit();
requestAnimationFrame(frame);

// Small handle for automated smoke tests.
window.__twinLanterns = { state, startGame, startLevel, clickScene, SCENES };
