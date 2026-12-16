// game.js — Mirror & Marigold: state, input, timer, scoring, overlays.
// The painters draw the twins; this file runs the hunt between them.

(() => {
const SCENES = window.MMScenes;
const TOTAL_DIFFS = window.MMTotalDiffs;
const { setSoundEnabled, soundEnabled, playFind, playMiss, playHint, playWin, playTimeUp, playTick } = window.MMAudio;

const PAINTERS = {
  harbor: window.paintHarbor,
  market: window.paintMarket,
  observatory: window.paintObservatory,
  glasshouse: window.paintGlasshouse,
};

const $ = (id) => document.getElementById(id);
const els = {
  tabs: $('sceneTabs'), remain: $('remainCount'), found: $('foundCount'),
  time: $('timeCount'), timeFill: $('timeFill'), score: $('scoreCount'),
  streak: $('streakCount'), mistakes: $('mistakeCount'), hintBtn: $('hintBtn'),
  hintCount: $('hintCount'), pips: $('pips'), message: $('message'),
  panelA: $('panelA'), panelB: $('panelB'),
  sceneNameA: $('sceneNameA'), sceneNameB: $('sceneNameB'),
  soundBtn: $('soundBtn'), pauseBtn: $('pauseBtn'), restartBtn: $('restartBtn'),
  overlay: $('overlay'), overlayKicker: $('overlayKicker'), overlayTitle: $('overlayTitle'),
  overlayStars: $('overlayStars'), overlayBody: $('overlayBody'), overlayStats: $('overlayStats'),
  overlayPrimary: $('overlayPrimary'), overlaySecondary: $('overlaySecondary'),
};

const PRAISE = ['Sharp eyes!', 'There it is!', 'Caught it!', 'Beautifully spotted!', 'The twin blinked first!', 'Keen as a kestrel!'];

const state = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  scoreAtSceneStart: 0,
  streak: 1,
  lastFindAt: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 150,
  paused: false,
  over: false,
  unlocked: 0,
  completed: new Set(),
  miss: null,       // {x, y, panel} temporary red cross
  hintMark: null,   // difference id currently pulsing
  floatMark: null,  // {x, y, panel, text} rising score
  reveal: false,    // show unfound rings after time up
  lens: { x: 400, y: 300, panel: 'A', visible: false },
  shotMode: false,
};

try {
  const saved = JSON.parse(localStorage.getItem('mirror-marigold-progress') || 'null');
  if (saved) {
    state.unlocked = Math.min(saved.unlocked || 0, SCENES.length - 1);
    state.completed = new Set(saved.completed || []);
  }
} catch { /* file:// or private mode: progress simply will not persist */ }

function saveProgress() {
  try {
    localStorage.setItem('mirror-marigold-progress', JSON.stringify({
      unlocked: state.unlocked,
      completed: [...state.completed],
    }));
  } catch { /* ignore */ }
}

const scene = () => SCENES[state.sceneIndex];
const remaining = () => scene().diffs.length - state.found.size;

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function setMessage(text, kind = '') {
  els.message.textContent = text;
  els.message.className = `message ${kind}`;
}

/* ---------------- rendering ---------------- */

function overlayMarks(panel) {
  let out = '';
  scene().diffs.forEach((diff, i) => {
    if (state.found.has(diff.id)) {
      out += `<g class="marker-pop">
        <circle class="marker-ring" cx="${diff.x}" cy="${diff.y}" r="${diff.r}"/>
        <circle class="marker-ring-inner" cx="${diff.x}" cy="${diff.y}" r="${diff.r - 7}"/>
        <circle class="marker-badge" cx="${diff.x + diff.r * 0.72}" cy="${diff.y - diff.r * 0.72}" r="15"/>
        <text class="marker-num" x="${diff.x + diff.r * 0.72}" y="${diff.y - diff.r * 0.72 + 1}">${i + 1}</text>
      </g>`;
    } else if (state.reveal) {
      out += `<circle class="marker-ring" cx="${diff.x}" cy="${diff.y}" r="${diff.r}" opacity="0.75"/>`;
    }
    if (state.hintMark === diff.id) {
      out += `<circle class="hint-pulse" cx="${diff.x}" cy="${diff.y}" r="${diff.r + 22}"/>
              <circle class="hint-pulse" cx="${diff.x}" cy="${diff.y}" r="${diff.r + 4}"/>`;
    }
  });
  if (state.miss && state.miss.panel === panel) {
    const { x, y } = state.miss;
    out += `<g><line class="miss-x" x1="${x - 17}" y1="${y - 17}" x2="${x + 17}" y2="${y + 17}"/>
            <line class="miss-x" x1="${x + 17}" y1="${y - 17}" x2="${x - 17}" y2="${y + 17}"/></g>`;
  }
  if (state.floatMark && state.floatMark.panel === panel) {
    out += `<text class="score-float" x="${state.floatMark.x}" y="${state.floatMark.y - 34}">${state.floatMark.text}</text>`;
  }
  if (state.lens.visible && state.lens.panel === panel) {
    const { x, y } = state.lens;
    out += `<circle class="lens" cx="${x}" cy="${y}" r="34"/>
            <line class="lens-cross" x1="${x - 12}" y1="${y}" x2="${x + 12}" y2="${y}"/>
            <line class="lens-cross" x1="${x}" y1="${y - 12}" x2="${x}" y2="${y + 12}"/>`;
  }
  return out;
}

function renderPanels() {
  const paint = PAINTERS[scene().id];
  const allIds = new Set(scene().diffs.map((d) => d.id));
  els.panelA.innerHTML =
    `<svg viewBox="0 0 800 600" role="img" aria-label="${scene().name}, original">${paint(new Set(), 'a')}${overlayMarks('A')}</svg>`;
  els.panelB.innerHTML =
    `<svg viewBox="0 0 800 600" role="img" aria-label="${scene().name}, altered twin">${paint(allIds, 'b')}${overlayMarks('B')}</svg>`;
  els.sceneNameA.textContent = scene().name;
  els.sceneNameB.textContent = scene().name;
}

function renderTabs() {
  els.tabs.innerHTML = '';
  SCENES.forEach((sc, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const locked = i > state.unlocked && !state.shotMode;
    btn.className = 'scene-tab'
      + (i === state.sceneIndex ? ' active' : '')
      + (state.completed.has(sc.id) ? ' done' : '')
      + (locked ? ' locked' : '');
    btn.disabled = locked;
    btn.innerHTML = `<span class="tab-kicker">${state.completed.has(sc.id) ? '✓ ' : ''}${sc.kicker}</span>
      <span class="tab-name">${sc.name}</span>
      <span class="tab-meta">${locked ? 'Finish the scene before to unlock' : `${sc.diffs.length} differences · ${fmtTime(sc.time)}`}</span>`;
    btn.title = sc.blurb;
    btn.addEventListener('click', () => startScene(i, true));
    els.tabs.appendChild(btn);
  });
}

function renderHud() {
  els.remain.textContent = remaining();
  els.found.textContent = `${state.found.size} of ${scene().diffs.length} found`;
  els.time.textContent = fmtTime(state.timeLeft);
  const ratio = Math.max(0, state.timeLeft / scene().time);
  els.timeFill.style.width = `${ratio * 100}%`;
  els.timeFill.className = state.timeLeft <= 20 ? 'low' : '';
  els.time.closest('.hud-card').classList.toggle('time-low', state.timeLeft <= 20 && !state.over);
  els.score.textContent = state.score.toLocaleString('en-US');
  els.streak.textContent = state.streak > 1 ? `streak ×${state.streak} — keep it alive!` : 'streak ×1';
  els.mistakes.textContent = state.mistakes;
  els.hintCount.textContent = state.hintsLeft > 0
    ? `${state.hintsLeft} left · −150 pts`
    : 'no hints left';
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.over || state.paused;
  els.pips.innerHTML = scene().diffs.map((diff, i) =>
    `<span class="pip${state.found.has(diff.id) ? ' found' : ''}">${state.found.has(diff.id) ? '✓' : i + 1}</span>`,
  ).join('');
  els.pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
}

function renderAll() {
  renderTabs();
  renderPanels();
  renderHud();
}

/* ---------------- scene flow ---------------- */

let timerId = null;
let lastWholeSecond = -1;

function startTimer() {
  stopTimer();
  lastWholeSecond = Math.ceil(state.timeLeft);
  timerId = setInterval(() => {
    if (state.paused || state.over || state.shotMode) return;
    state.timeLeft -= 0.25;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastWholeSecond) {
      lastWholeSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      renderHud();
      timeUp();
      return;
    }
    renderHud();
  }, 250);
}

function stopTimer() {
  if (timerId) clearInterval(timerId);
  timerId = null;
}

function startScene(index, resetScore) {
  state.sceneIndex = index;
  state.found = new Set();
  state.streak = 1;
  state.lastFindAt = 0;
  state.mistakes = 0;
  state.hintsLeft = scene().hints;
  state.hintsUsed = 0;
  state.timeLeft = scene().time;
  state.paused = false;
  state.over = false;
  state.miss = null;
  state.hintMark = null;
  state.floatMark = null;
  state.reveal = false;
  if (resetScore) state.scoreAtSceneStart = state.score;
  hideOverlay();
  setMessage(`${scene().name}: ${scene().blurb} Find ${scene().diffs.length} differences.`);
  renderAll();
  startTimer();
}

function starsForScene() {
  let stars = 3;
  if (state.mistakes >= 3 || state.hintsUsed >= 2) stars -= 1;
  if (state.mistakes >= 6 || state.timeLeft < scene().time * 0.15) stars -= 1;
  return Math.max(1, stars);
}

function showOverlay({ kicker, title, stars, body, stats, primary, secondary, onPrimary, onSecondary }) {
  els.overlayKicker.textContent = kicker;
  els.overlayTitle.textContent = title;
  els.overlayStars.innerHTML = stars
    ? [1, 2, 3].map((i) => `<span class="${i <= stars ? 'lit' : ''}">★</span>`).join('')
    : '';
  els.overlayBody.textContent = body;
  els.overlayStats.innerHTML = (stats || [])
    .map(([value, label]) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`).join('');
  els.overlayPrimary.textContent = primary;
  els.overlaySecondary.textContent = secondary;
  els.overlayPrimary.onclick = onPrimary;
  els.overlaySecondary.onclick = onSecondary;
  els.overlay.classList.remove('hidden');
  els.overlayPrimary.focus();
}

function hideOverlay() {
  els.overlay.classList.add('hidden');
}

function sceneComplete() {
  state.over = true;
  stopTimer();
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  state.completed.add(scene().id);
  const isLast = state.sceneIndex === SCENES.length - 1;
  if (!isLast) state.unlocked = Math.max(state.unlocked, state.sceneIndex + 1);
  saveProgress();
  playWin();
  renderAll();
  const stars = starsForScene();
  if (isLast) {
    showOverlay({
      kicker: 'The whole gallery, cleared',
      title: 'Master of the twin pictures',
      stars,
      body: `All ${TOTAL_DIFFS} differences across four scenes, found. The marigolds bow to you.`,
      stats: [
        [state.score.toLocaleString('en-US'), 'final score'],
        [`+${timeBonus}`, 'time bonus'],
        [state.mistakes, 'mistakes'],
      ],
      primary: 'Play again from Dawn Harbor',
      secondary: 'Replay The Glasshouse',
      onPrimary: () => { state.score = 0; state.scoreAtSceneStart = 0; startScene(0, true); },
      onSecondary: () => { state.score = state.scoreAtSceneStart; startScene(state.sceneIndex, false); },
    });
  } else {
    showOverlay({
      kicker: `${scene().name} complete`,
      title: 'Every betrayal found',
      stars,
      body: `${scene().diffs.length} differences, ${fmtTime(state.timeLeft)} to spare. Next: ${SCENES[state.sceneIndex + 1].name}.`,
      stats: [
        [state.score.toLocaleString('en-US'), 'score'],
        [`+${timeBonus}`, 'time bonus'],
        [state.mistakes, 'mistakes'],
      ],
      primary: `Next: ${SCENES[state.sceneIndex + 1].name}`,
      secondary: 'Replay scene',
      onPrimary: () => startScene(state.sceneIndex + 1, true),
      onSecondary: () => { state.score = state.scoreAtSceneStart; startScene(state.sceneIndex, false); },
    });
  }
}

function timeUp() {
  state.over = true;
  state.reveal = true;
  stopTimer();
  playTimeUp();
  renderAll();
  setMessage('Time up — the remaining differences are ringed for study.', 'bad');
  showOverlay({
    kicker: `${scene().name}`,
    title: 'The light ran out',
    stars: 0,
    body: `You found ${state.found.size} of ${scene().diffs.length}. The rings on the pictures show what was hiding.`,
    stats: [
      [`${state.found.size}/${scene().diffs.length}`, 'found'],
      [state.mistakes, 'mistakes'],
      [state.score.toLocaleString('en-US'), 'score'],
    ],
    primary: 'Try the scene again',
    secondary: 'Back to Dawn Harbor',
    onPrimary: () => { state.score = state.scoreAtSceneStart; startScene(state.sceneIndex, false); },
    onSecondary: () => { state.score = 0; state.scoreAtSceneStart = 0; startScene(0, true); },
  });
}

/* ---------------- guessing ---------------- */

function guess(x, y, panel) {
  if (state.paused || state.over) return;
  const diffs = scene().diffs;
  // Nearest unfound difference within its fair radius wins.
  let best = null;
  let bestDist = Infinity;
  for (const diff of diffs) {
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (!state.found.has(diff.id) && d <= diff.r + 10 && d < bestDist) {
      best = diff;
      bestDist = d;
    }
  }
  if (best) {
    const now = performance.now();
    state.streak = now - state.lastFindAt < 12000 && state.lastFindAt > 0
      ? Math.min(state.streak + 1, 5)
      : 1;
    state.lastFindAt = now;
    const points = 100 * state.streak;
    state.score += points;
    state.found.add(best.id);
    state.floatMark = { x: best.x, y: best.y, panel, text: `+${points}` };
    if (state.hintMark === best.id) state.hintMark = null;
    playFind(state.streak);
    setMessage(`${PRAISE[Math.floor(Math.random() * PRAISE.length)]} ${cap(best.label)}. ${remaining()} to go.`, 'good');
    renderAll();
    setTimeout(() => { state.floatMark = null; renderPanels(); }, 1150);
    if (remaining() === 0) setTimeout(sceneComplete, 650);
    return;
  }
  // Clicking an already-found ring is free.
  const already = diffs.find((diff) => state.found.has(diff.id) && Math.hypot(x - diff.x, y - diff.y) <= diff.r + 6);
  if (already) {
    setMessage(`Already found: ${already.label}.`);
    return;
  }
  state.mistakes += 1;
  state.streak = 1;
  state.lastFindAt = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(state.scoreAtSceneStart, state.score - 25);
  state.miss = { x, y, panel };
  playMiss();
  const panelEl = panel === 'A' ? els.panelA : els.panelB;
  panelEl.classList.remove('shake');
  void panelEl.offsetWidth;
  panelEl.classList.add('shake');
  setMessage('The twins agree there. −5 seconds, −25 points.', 'bad');
  renderAll();
  setTimeout(() => { state.miss = null; renderPanels(); }, 900);
  if (state.timeLeft <= 0) timeUp();
}

function cap(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function panelPoint(event, panelEl) {
  const rect = panelEl.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 800,
    y: ((event.clientY - rect.top) / rect.height) * 600,
  };
}

for (const [panelEl, panel] of [[els.panelA, 'A'], [els.panelB, 'B']]) {
  panelEl.addEventListener('pointerdown', (event) => {
    const { x, y } = panelPoint(event, panelEl);
    state.lens = { x, y, panel, visible: state.lens.visible };
    guess(x, y, panel);
  });
  panelEl.addEventListener('focus', () => {
    state.lens.panel = panel;
  });
}

/* ---------------- hint, pause, buttons ---------------- */

function useHint() {
  if (state.over || state.paused || state.hintsLeft <= 0) return;
  const unfound = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(state.scoreAtSceneStart, state.score - 150);
  state.hintMark = diff.id;
  playHint();
  const where = `${diff.y < 300 ? 'upper' : 'lower'} ${diff.x < 400 ? 'left' : 'right'}`;
  setMessage(`Hint: something in the ${where} of the picture is lying. Watch for the pulse.`);
  renderAll();
  setTimeout(() => {
    if (state.hintMark === diff.id) {
      state.hintMark = null;
      renderPanels();
    }
  }, 2600);
}

function togglePause() {
  if (state.over) return;
  state.paused = !state.paused;
  if (state.paused) {
    showOverlay({
      kicker: scene().name,
      title: 'Paused',
      stars: 0,
      body: `${remaining()} differences still hiding, ${fmtTime(state.timeLeft)} on the clock. The twins wait, smugly.`,
      stats: [[state.score.toLocaleString('en-US'), 'score'], [state.mistakes, 'mistakes']],
      primary: 'Keep hunting',
      secondary: 'Restart scene',
      onPrimary: togglePause,
      onSecondary: () => { state.score = state.scoreAtSceneStart; startScene(state.sceneIndex, false); },
    });
  } else {
    hideOverlay();
  }
  renderHud();
}

els.hintBtn.addEventListener('click', useHint);
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => {
  state.score = state.scoreAtSceneStart;
  startScene(state.sceneIndex, false);
});
els.soundBtn.addEventListener('click', () => {
  const on = !soundEnabled();
  setSoundEnabled(on);
  els.soundBtn.textContent = on ? 'Sound on' : 'Sound off';
  els.soundBtn.setAttribute('aria-pressed', String(on));
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p' || key === 'escape') { togglePause(); return; }
  if (key === 'r') { state.score = state.scoreAtSceneStart; startScene(state.sceneIndex, false); return; }
  const step = event.shiftKey ? 48 : 18;
  const moves = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
  if (moves[key]) {
    event.preventDefault();
    state.lens.visible = true;
    state.lens.x = Math.min(790, Math.max(10, state.lens.x + moves[key][0]));
    state.lens.y = Math.min(590, Math.max(10, state.lens.y + moves[key][1]));
    renderPanels();
  } else if (key === 'enter' || key === ' ') {
    if (document.activeElement === els.panelA || document.activeElement === els.panelB) {
      event.preventDefault();
      state.lens.visible = true;
      guess(state.lens.x, state.lens.y, state.lens.panel);
    }
  }
});

/* ---------------- boot (and screenshot staging) ---------------- */

function boot() {
  const params = new URLSearchParams(location.search);
  if (params.has('shot')) {
    // Deterministic staging for the maker's screenshots: a scene mid-hunt,
    // some differences already ringed, the clock held still.
    state.shotMode = true;
    const sceneIndex = Math.min(SCENES.length - 1, Math.max(0, Number(params.get('scene') || 0)));
    startScene(sceneIndex, true);
    const foundCount = Math.min(scene().diffs.length - 2, Math.max(0, Number(params.get('found') || 3)));
    scene().diffs.slice(0, foundCount).forEach((d, i) => {
      state.found.add(d.id);
      state.score += 100 * Math.min(i + 1, 5);
    });
    state.streak = Math.min(foundCount, 5);
    state.timeLeft = Math.max(25, scene().time - foundCount * 21);
    state.mistakes = Number(params.get('mistakes') || 1);
    setMessage(`${PRAISE[foundCount % PRAISE.length]} ${remaining()} differences still hiding in ${scene().name}.`, 'good');
    renderAll();
    return;
  }
  startScene(Math.min(state.unlocked, SCENES.length - 1), true);
}

boot();

// A small handle for automated play-testing in a headless browser.
window.MirrorMarigold = {
  state: () => ({
    scene: scene().id,
    found: [...state.found],
    remaining: remaining(),
    score: state.score,
    mistakes: state.mistakes,
    timeLeft: Math.round(state.timeLeft),
    over: state.over,
    completed: [...state.completed],
  }),
  diffs: () => scene().diffs.map(({ id, x, y, r }) => ({ id, x, y, r })),
};
})();
