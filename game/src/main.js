// Twinlight Atelier — game logic.
// Two twin pictures hang side by side; the player clicks a difference on
// either one. Found differences are ringed in gold on both copies, the
// counter of differences left ticks down, and the clock, lives and hints
// keep the pressure on. Four scenes, three difficulties, keyboard lens,
// synthesized sound, and a gallery that remembers your best scores.

import { SCENES } from './scenes.js';
import { sfx } from './audio.js';

const W = 600, H = 450;
const $ = (id) => document.getElementById(id);
const els = {
  hud: $('hud'), playfield: $('playfield'), overlay: $('overlay'),
  scene: $('hud-scene'), remain: $('hud-remain'), pips: $('hud-pips'),
  time: $('hud-time'), chipTime: $('chip-time'), lives: $('hud-lives'),
  score: $('hud-score'), toast: $('toast'), status: $('status-line'),
  versus: $('versus-ring'), versusText: $('versus-text'),
  btnHint: $('btn-hint'), hintCount: $('hint-count'),
  btnPause: $('btn-pause'), btnSound: $('btn-sound'), btnMenu: $('btn-menu'),
  frameA: $('frame-a'), frameB: $('frame-b'),
};
const picA = $('canvas-a').getContext('2d');
const picB = $('canvas-b').getContext('2d');
const marksA = $('marks-a'), marksB = $('marks-b');
const mgA = marksA.getContext('2d'), mgB = marksB.getContext('2d');

const DIFFICULTIES = {
  relaxed: { label: 'Relaxed', timeMul: 1.6, lives: 5, hints: 5, scoreMul: 1, note: 'Generous clock, five lives, five hints. For a slow look around the gallery.' },
  standard: { label: 'Standard', timeMul: 1, lives: 3, hints: 3, scoreMul: 1.25, note: 'The house rules: three lives, three hints, score ×1.25.' },
  expert: { label: 'Expert', timeMul: 0.65, lives: 2, hints: 1, scoreMul: 1.75, note: 'A short clock, two lives, one hint, score ×1.75. Sharp eyes only.' },
};

const game = {
  screen: 'title',           // title | playing | paused | won | lost
  difficulty: 'standard',
  sceneIndex: 0,
  scene: null,
  found: new Set(),
  lives: 3, hints: 3, score: 0, streak: 0, mistakes: 0, hintsUsed: 0,
  timeLeft: 0, timeTotal: 0,
  hintPulse: null,           // {x, y, until}
  wrongMarks: [],            // {side, x, y, until}
  particles: [],             // {side, x, y, vx, vy, born, life, col}
  lens: { side: 'a', x: W / 2, y: H / 2, visible: false },
  lastTickSecond: -1,
  frozen: false,             // screenshot mode: clock held still
};

const store = {
  read() { try { return JSON.parse(localStorage.getItem('twinlight-atelier') || '{}'); } catch { return {}; } },
  write(v) { try { localStorage.setItem('twinlight-atelier', JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ------------------------------------------------------------ helpers */

const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const remaining = () => game.scene.diffs.length - game.found.size;

let toastTimer = null;
function toast(text, kind = '') {
  els.toast.textContent = text;
  els.toast.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.className = ''; }, 2600);
}

function paintScene(scene) {
  scene.draw(picA, W, H, {});
  const altered = {};
  for (const d of scene.diffs) altered[d.id] = true;
  scene.draw(picB, W, H, altered);
}

function updateHud() {
  if (!game.scene) return;
  els.scene.textContent = game.scene.title;
  els.remain.textContent = remaining();
  els.pips.innerHTML = game.scene.diffs
    .map((d) => `<span class="${game.found.has(d.id) ? 'pip-found' : ''}">${game.found.has(d.id) ? '●' : '○'}</span>`)
    .join('');
  els.time.textContent = fmtTime(game.timeLeft);
  els.chipTime.classList.toggle('danger', game.screen === 'playing' && game.timeLeft <= 20);
  const diff = DIFFICULTIES[game.difficulty];
  els.lives.innerHTML = Array.from({ length: diff.lives }, (_, i) =>
    i < game.lives ? '♥' : '<span class="life-lost">♥</span>').join('');
  els.score.textContent = game.score.toLocaleString('en-US');
  els.hintCount.textContent = `(${game.hints})`;
  els.versus.textContent = remaining() === 0 ? '✓' : remaining();
  els.versusText.textContent = remaining() === 1 ? 'one to go' : remaining() === 0 ? 'complete' : 'differences left';
}

/* ------------------------------------------------------------ marks layer */

function drawRing(g, x, y, r, now, fresh) {
  const pulse = fresh ? 1 + Math.sin(now / 160) * 0.05 : 1;
  g.save();
  g.beginPath(); g.arc(x, y, r * pulse, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,209,102,0.95)'; g.lineWidth = 4;
  g.shadowColor = 'rgba(255,180,60,0.9)'; g.shadowBlur = 10;
  g.stroke();
  g.beginPath(); g.arc(x, y, r * pulse, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(122,74,10,0.85)'; g.lineWidth = 1.6; g.shadowBlur = 0;
  g.stroke();
  // Check badge at the ring's shoulder.
  const bx = x + r * 0.72, by = y - r * 0.72;
  g.beginPath(); g.arc(bx, by, 11, 0, Math.PI * 2);
  g.fillStyle = '#2a9d8f'; g.fill();
  g.lineWidth = 2.4; g.strokeStyle = '#fff8e8'; g.stroke();
  g.beginPath();
  g.moveTo(bx - 5, by + 0.5); g.lineTo(bx - 1.5, by + 4); g.lineTo(bx + 5.5, by - 4);
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

function drawMarks(now) {
  for (const [g, side] of [[mgA, 'a'], [mgB, 'b']]) {
    g.clearRect(0, 0, W, H);
    if (!game.scene) continue;
    for (const d of game.scene.diffs) {
      if (game.found.has(d.id)) drawRing(g, d.x, d.y, Math.min(d.r, 46), now, game.lastFound === d.id && now - game.lastFoundAt < 1600);
    }
    if (game.hintPulse && now < game.hintPulse.until) {
      const t = 1 - (game.hintPulse.until - now) / 2400;
      for (let i = 0; i < 3; i++) {
        const rr2 = 14 + ((t * 1.4 + i / 3) % 1) * 44;
        g.beginPath(); g.arc(game.hintPulse.x, game.hintPulse.y, rr2, 0, Math.PI * 2);
        g.strokeStyle = `rgba(143,216,207,${0.85 * (1 - rr2 / 62)})`;
        g.lineWidth = 3.4; g.stroke();
      }
    }
    for (const m of game.wrongMarks) {
      if (m.side !== side || now > m.until) continue;
      const a = Math.min(1, (m.until - now) / 500);
      g.save(); g.globalAlpha = a;
      g.strokeStyle = '#e4572e'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(m.x - 11, m.y - 11); g.lineTo(m.x + 11, m.y + 11);
      g.moveTo(m.x + 11, m.y - 11); g.lineTo(m.x - 11, m.y + 11);
      g.stroke(); g.restore();
    }
    for (const p of game.particles) {
      if (p.side !== side) continue;
      const age = (now - p.born) / p.life;
      if (age >= 1) continue;
      g.save(); g.globalAlpha = 1 - age;
      g.fillStyle = p.col;
      g.beginPath(); g.arc(p.x, p.y, 3.4 * (1 - age * 0.6), 0, Math.PI * 2); g.fill();
      g.restore();
    }
    if (game.lens.visible && game.lens.side === side && game.screen === 'playing') {
      const { x, y } = game.lens;
      g.save();
      g.strokeStyle = 'rgba(255,248,232,0.95)'; g.lineWidth = 2.4;
      g.shadowColor = 'rgba(20,12,40,0.8)'; g.shadowBlur = 5;
      g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.stroke();
      g.beginPath();
      g.moveTo(x - 36, y); g.lineTo(x - 14, y); g.moveTo(x + 14, y); g.lineTo(x + 36, y);
      g.moveTo(x, y - 36); g.lineTo(x, y - 14); g.moveTo(x, y + 14); g.lineTo(x, y + 36);
      g.stroke();
      g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2);
      g.fillStyle = '#ffd166'; g.fill();
      g.restore();
    }
  }
}

function burst(side, x, y) {
  const cols = ['#ffd166', '#8fd8cf', '#f28ba8', '#fff3cf', '#f2a65a'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 2.4;
    game.particles.push({
      side, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.1,
      born: performance.now(), life: 620 + Math.random() * 420,
      col: cols[i % cols.length],
    });
  }
}

/* ------------------------------------------------------------ flow */

function showTitle() {
  game.screen = 'title';
  sfx.stopMusic();
  els.hud.hidden = true;
  els.playfield.hidden = true;
  els.btnHint.hidden = els.btnPause.hidden = els.btnMenu.hidden = true;
  els.overlay.className = '';
  const best = store.read();
  const cards = SCENES.map((scene, i) => {
    const rec = best[scene.id];
    const meta = rec
      ? `Best ${rec.score.toLocaleString('en-US')} · ${'★'.repeat(rec.stars)}${'☆'.repeat(3 - rec.stars)}`
      : `${scene.diffs.length} differences · about ${scene.minutes} min`;
    return `<button class="scene-card" data-scene="${i}">
      <canvas width="600" height="450" data-thumb="${i}"></canvas>
      <h3>${i + 1}. ${scene.title}</h3>
      <p>${scene.blurb}</p>
      <p class="meta">${meta}</p>
    </button>`;
  }).join('');
  els.overlay.innerHTML = `<div class="panel">
    <h2>The Gallery of Twins</h2>
    <p class="lede">Each painting in the atelier hangs beside a twin that is <em>almost</em> identical.
    Choose a scene, then click every difference you can find — on either picture — before the clock runs out.</p>
    <div class="scene-grid">${cards}</div>
    <div class="difficulty" role="group" aria-label="Difficulty">
      ${Object.entries(DIFFICULTIES).map(([key, d]) =>
        `<button class="diff-btn ${key === game.difficulty ? 'selected' : ''}" data-diff="${key}">${d.label}</button>`).join('')}
    </div>
    <p class="diff-note" id="diff-note">${DIFFICULTIES[game.difficulty].note}</p>
    <div class="howto">
      <span><b>Click</b> either picture to mark</span>
      <span><b>Wrong clicks</b> cost a life</span>
      <span><b>Hints</b> ripple over a hidden difference</span>
      <span><b>Streaks</b> raise your score</span>
    </div>
  </div>`;
  els.status.textContent = 'Four painted scenes, each with a twin that is not quite identical.';
  document.querySelectorAll('[data-thumb]').forEach((cv) => {
    SCENES[Number(cv.dataset.thumb)].draw(cv.getContext('2d'), W, H, {});
  });
  document.querySelectorAll('.scene-card').forEach((card) =>
    card.addEventListener('click', () => { sfx.unlock(); sfx.click(); startScene(Number(card.dataset.scene)); }));
  document.querySelectorAll('.diff-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      game.difficulty = btn.dataset.diff;
      sfx.unlock(); sfx.click();
      document.querySelectorAll('.diff-btn').forEach((b) => b.classList.toggle('selected', b === btn));
      $('diff-note').textContent = DIFFICULTIES[game.difficulty].note;
    }));
}

function startScene(index) {
  game.sceneIndex = index;
  game.scene = SCENES[index];
  const diff = DIFFICULTIES[game.difficulty];
  game.found = new Set();
  game.lives = diff.lives;
  game.hints = diff.hints;
  game.score = 0; game.streak = 0; game.mistakes = 0; game.hintsUsed = 0;
  game.timeTotal = Math.round(game.scene.minutes * 60 * diff.timeMul);
  game.timeLeft = game.timeTotal;
  game.hintPulse = null; game.wrongMarks = []; game.particles = [];
  game.lastFound = null; game.lastTickSecond = -1;
  game.screen = 'playing';
  paintScene(game.scene);
  els.overlay.innerHTML = '';
  els.overlay.className = '';
  els.hud.hidden = false;
  els.playfield.hidden = false;
  els.btnHint.hidden = els.btnPause.hidden = els.btnMenu.hidden = false;
  els.btnPause.textContent = 'Pause';
  els.status.textContent = `${game.scene.title} — ${game.scene.diffs.length} differences hide between the twins.`;
  updateHud();
  toast(`${game.scene.diffs.length} differences to find`, 'good');
  sfx.startMusic();
}

function endScene(won, reason) {
  game.screen = won ? 'won' : 'lost';
  sfx.stopMusic();
  const diff = DIFFICULTIES[game.difficulty];
  let timeBonus = 0, flawlessBonus = 0;
  if (won) {
    timeBonus = Math.floor(game.timeLeft) * 5;
    flawlessBonus = game.mistakes === 0 ? 300 : 0;
    game.score += Math.round((timeBonus + flawlessBonus) * diff.scoreMul);
    sfx.win();
  } else {
    sfx.lose();
  }
  const stars = won
    ? (game.mistakes === 0 && game.hintsUsed === 0 ? 3 : game.mistakes <= 1 ? 2 : 1)
    : 0;
  if (won) {
    const best = store.read();
    const prev = best[game.scene.id];
    if (!prev || game.score > prev.score) {
      best[game.scene.id] = { score: game.score, stars: Math.max(stars, prev?.stars || 0) };
      store.write(best);
    }
  }
  updateHud();
  const foundList = game.scene.diffs.map((d) =>
    `<li class="${game.found.has(d.id) ? '' : 'missed'}">${game.found.has(d.id) ? '✓' : '✗'} ${d.label}</li>`).join('');
  const next = (game.sceneIndex + 1) % SCENES.length;
  els.overlay.className = 'sheet';
  els.overlay.innerHTML = `<div class="panel">
    <h2>${won ? 'Every difference found' : reason}</h2>
    ${won ? `<div class="stars">${'★'.repeat(stars)}<span class="dim">${'☆'.repeat(3 - stars)}</span></div>` : ''}
    <p class="lede">${won
      ? `The twins of ${game.scene.title} hold no more secrets.`
      : `You found ${game.found.size} of ${game.scene.diffs.length} differences in ${game.scene.title}. The rings show what you caught; the list names the rest.`}</p>
    <div class="score-rows">
      <div><span>Differences found</span><span>${game.found.size} / ${game.scene.diffs.length}</span></div>
      <div><span>Mistakes · hints used</span><span>${game.mistakes} · ${game.hintsUsed}</span></div>
      ${won ? `<div><span>Time bonus (${fmtTime(game.timeLeft)} left)</span><span>+${Math.round(timeBonus * diff.scoreMul)}</span></div>` : ''}
      ${flawlessBonus ? `<div><span>Flawless eye bonus</span><span>+${Math.round(flawlessBonus * diff.scoreMul)}</span></div>` : ''}
      <div class="total"><span>Score</span><span>${game.score.toLocaleString('en-US')}</span></div>
    </div>
    <ul class="found-list">${foundList}</ul>
    <div class="panel-actions">
      <button class="btn btn-secondary" id="ov-gallery">Gallery</button>
      <button class="btn btn-secondary" id="ov-retry">Play again</button>
      ${won ? `<button class="btn btn-primary" id="ov-next">Next: ${SCENES[next].title}</button>` : ''}
    </div>
  </div>`;
  $('ov-gallery').addEventListener('click', () => { sfx.click(); showTitle(); });
  $('ov-retry').addEventListener('click', () => { sfx.click(); startScene(game.sceneIndex); });
  if (won) $('ov-next').addEventListener('click', () => { sfx.click(); startScene(next); });
  els.status.textContent = won ? `${game.scene.title} complete — score ${game.score.toLocaleString('en-US')}.` : `${game.scene.title} unfinished — ${remaining()} difference${remaining() === 1 ? '' : 's'} still hidden.`;
}

function togglePause(force) {
  if (game.screen !== 'playing' && game.screen !== 'paused') return;
  const pause = force !== undefined ? force : game.screen === 'playing';
  game.screen = pause ? 'paused' : 'playing';
  els.btnPause.textContent = pause ? 'Resume' : 'Pause';
  if (pause) {
    sfx.stopMusic();
    els.overlay.className = 'sheet';
    els.overlay.innerHTML = `<div class="panel">
      <h2>Paused</h2>
      <p class="lede">The twins wait patiently. ${remaining()} difference${remaining() === 1 ? '' : 's'} left, ${fmtTime(game.timeLeft)} on the clock.</p>
      <div class="panel-actions">
        <button class="btn btn-secondary" id="ov-gallery2">Gallery</button>
        <button class="btn btn-primary" id="ov-resume">Resume</button>
      </div>
    </div>`;
    $('ov-resume').addEventListener('click', () => togglePause(false));
    $('ov-gallery2').addEventListener('click', () => { sfx.click(); showTitle(); });
  } else {
    els.overlay.innerHTML = '';
    els.overlay.className = '';
    sfx.startMusic();
  }
}

/* ------------------------------------------------------------ marking */

function mark(side, x, y) {
  if (game.screen !== 'playing') return;
  // Nearest unfound difference whose ring contains the click wins, so
  // overlapping rings (a wreath inside a window's ring) resolve sensibly.
  let best = null, bestDist = Infinity;
  for (const d of game.scene.diffs) {
    if (game.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    game.found.add(best.id);
    game.streak++;
    const gained = Math.round((150 + (game.streak - 1) * 25) * DIFFICULTIES[game.difficulty].scoreMul);
    game.score += gained;
    game.lastFound = best.id;
    game.lastFoundAt = performance.now();
    burst('a', best.x, best.y);
    burst('b', best.x, best.y);
    sfx.found(game.streak - 1);
    toast(`Found — ${best.label} (+${gained})`, 'good');
    els.status.textContent = remaining() === 0
      ? 'That was the last one.'
      : `${remaining()} difference${remaining() === 1 ? '' : 's'} still hiding.`;
    updateHud();
    if (remaining() === 0) setTimeout(() => endScene(true), 750);
    return;
  }
  // Clicking an already-found ring is forgiven; anything else costs a life.
  const already = game.scene.diffs.some((d) => game.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
  if (already) { toast('Already found that one'); return; }
  game.mistakes++;
  game.streak = 0;
  game.lives--;
  game.score = Math.max(0, game.score - 50);
  game.wrongMarks.push({ side, x, y, until: performance.now() + 1100 });
  const frame = side === 'a' ? els.frameA : els.frameB;
  frame.classList.remove('shake'); void frame.offsetWidth; frame.classList.add('shake');
  sfx.wrong();
  toast(game.lives > 0 ? `No difference there — ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left` : 'No difference there', 'bad');
  updateHud();
  if (game.lives <= 0) setTimeout(() => endScene(false, 'Out of lives'), 650);
}

function useHint() {
  if (game.screen !== 'playing') return;
  if (game.hints <= 0) { toast('No hints left', 'bad'); return; }
  const hidden = game.scene.diffs.filter((d) => !game.found.has(d.id));
  if (!hidden.length) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  game.hints--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 75);
  game.hintPulse = { x: pick.x, y: pick.y, until: performance.now() + 2400 };
  sfx.hint();
  toast('A ripple marks the neighbourhood…');
  updateHud();
}

/* ------------------------------------------------------------ input */

function canvasPos(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}
marksA.addEventListener('pointerdown', (ev) => { sfx.unlock(); const p = canvasPos(marksA, ev); mark('a', p.x, p.y); });
marksB.addEventListener('pointerdown', (ev) => { sfx.unlock(); const p = canvasPos(marksB, ev); mark('b', p.x, p.y); });

els.btnHint.addEventListener('click', () => { sfx.unlock(); useHint(); });
els.btnPause.addEventListener('click', () => { sfx.unlock(); sfx.click(); togglePause(); });
els.btnMenu.addEventListener('click', () => { sfx.unlock(); sfx.click(); showTitle(); });
els.btnSound.addEventListener('click', () => {
  sfx.unlock();
  els.btnSound.textContent = sfx.toggleMute() ? 'Sound off' : 'Sound on';
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'm') { els.btnSound.click(); return; }
  if (game.screen === 'title') {
    const n = Number(ev.key);
    if (n >= 1 && n <= SCENES.length) { sfx.unlock(); startScene(n - 1); }
    return;
  }
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (game.screen !== 'playing') return;
  if (key === 'h') { useHint(); return; }
  if (ev.key === 'Tab') {
    ev.preventDefault();
    game.lens.visible = true;
    game.lens.side = game.lens.side === 'a' ? 'b' : 'a';
    return;
  }
  const step = ev.shiftKey ? 3 : 15;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    ev.preventDefault();
    game.lens.visible = true;
    game.lens.x = Math.min(W - 4, Math.max(4, game.lens.x + moves[key][0]));
    game.lens.y = Math.min(H - 4, Math.max(4, game.lens.y + moves[key][1]));
    return;
  }
  if (ev.key === 'Enter' || ev.key === ' ') {
    ev.preventDefault();
    game.lens.visible = true;
    sfx.unlock();
    mark(game.lens.side, game.lens.x, game.lens.y);
  }
});

/* ------------------------------------------------------------ main loop */

let lastFrame = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.screen === 'playing' && !game.frozen) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec !== game.lastTickSecond) {
      game.lastTickSecond = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
      updateHud();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      updateHud();
      endScene(false, 'Time ran out');
    }
  }
  for (const p of game.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.045; }
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  game.wrongMarks = game.wrongMarks.filter((m) => now < m.until + 100);
  drawMarks(now);
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------ boot + screenshot states */

// ?shot=cover|title|alpine|win stages a deterministic tableau (clock frozen)
// so the entry screenshots are real renders of real game states.
function stageShot(name) {
  game.frozen = true;
  if (name === 'title') { showTitle(); return; }
  if (name === 'cover') {
    startScene(0);
    ['lamp', 'flag', 'window'].forEach((id) => game.found.add(id));
    game.score = 1450; game.timeLeft = 107; game.streak = 3;
    game.lastFound = 'flag'; game.lastFoundAt = performance.now();
    els.status.textContent = 'Harbor at Dusk — 4 differences still hiding.';
    toast('Found — The boat lost its pennant (+200)', 'good');
    updateHud();
    return;
  }
  if (name === 'alpine') {
    startScene(1);
    ['moon', 'owl', 'scarf', 'sled'].forEach((id) => game.found.add(id));
    game.score = 1875; game.timeLeft = 128; game.streak = 2;
    game.lastFound = 'scarf'; game.lastFoundAt = performance.now();
    game.hintPulse = { x: 312, y: 205, until: performance.now() + 2400 };
    els.status.textContent = 'Alpine Cabin — 4 differences still hiding.';
    toast('Found — The snowman swapped scarves (+175)', 'good');
    updateHud();
    return;
  }
  if (name === 'win') {
    startScene(2);
    game.scene.diffs.forEach((d) => game.found.add(d.id));
    game.score = 2310; game.timeLeft = 74; game.mistakes = 1; game.hintsUsed = 1;
    endScene(true);
    return;
  }
  showTitle();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else showTitle();
requestAnimationFrame(loop);
