const $ = (id) => document.getElementById(id);

const screens = {
  setup: $('screen-setup'),
  loading: $('screen-loading'),
  scenario: $('screen-scenario'),
  twists: $('screen-twists'),
  score: $('screen-score'),
  end: $('screen-end'),
};

const state = {
  players: [],
  scores: {},
  mode: 'history',
  hint: '',
  language: 'English',
  roundNum: 0,
  defenderIdx: 0,
  currentRound: null,
};

function show(name) {
  for (const [k, el] of Object.entries(screens)) {
    el.classList.toggle('hidden', k !== name);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), 4000);
}

function renderScoreboard() {
  const sb = $('scoreboard');
  sb.innerHTML = '';
  for (const name of state.players) {
    const div = document.createElement('div');
    div.className = 'player';
    div.innerHTML = `<span>${escape(name)}</span><span class="score">${state.scores[name] || 0}</span>`;
    sb.appendChild(div);
  }
}

function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function defenderName() {
  return state.players[state.defenderIdx % state.players.length];
}

async function startGame(e) {
  e.preventDefault();
  const playerLines = $('players').value.split('\n').map((s) => s.trim()).filter(Boolean);
  if (playerLines.length < 3) {
    toast('Need at least 3 players.');
    return;
  }
  if (playerLines.length > 8) {
    toast('Max 8 players.');
    return;
  }
  state.players = playerLines;
  state.scores = Object.fromEntries(playerLines.map((p) => [p, 0]));
  state.mode = $('mode').value;
  state.hint = $('hint').value.trim();
  state.language = $('language').value;
  state.roundNum = 0;
  state.defenderIdx = 0;
  await nextRound();
}

async function nextRound() {
  state.roundNum += 1;
  // defender rotates from round 2 onward (idx already at 0 for round 1)
  if (state.roundNum > 1) {
    state.defenderIdx = (state.defenderIdx + 1) % state.players.length;
  }
  show('loading');
  try {
    const res = await fetch('/api/round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: state.mode,
        hint: state.hint,
        language: state.language,
      }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `HTTP ${res.status}`);
    }
    state.currentRound = await res.json();
    renderScenario();
  } catch (err) {
    toast(`Generation failed: ${err.message}`);
    show('setup');
  }
}

function renderScenario() {
  const r = state.currentRound;
  $('round-num').textContent = state.roundNum;
  $('defender-name').textContent = defenderName();
  $('scenario-title').textContent = r.scenario.title;
  $('scenario-year').textContent = r.scenario.year || '';
  const facts = $('scenario-facts');
  facts.innerHTML = '';
  for (const f of r.scenario.facts || []) {
    const li = document.createElement('li');
    li.textContent = f;
    facts.appendChild(li);
  }
  renderScoreboard();
  show('scenario');
}

function renderTwists() {
  const r = state.currentRound;
  $('defender-name-2').textContent = defenderName();
  const list = $('twists-list');
  list.innerHTML = '';
  for (const t of r.twists || []) {
    const li = document.createElement('li');
    li.textContent = t;
    list.appendChild(li);
  }
  show('twists');
}

function renderScoreScreen() {
  const buttons = $('score-buttons');
  buttons.innerHTML = '';
  for (const name of state.players) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'score-btn' + (name === defenderName() ? ' is-defender' : '');
    btn.innerHTML = `<span class="name">${escape(name)}</span><span class="delta">+1</span>`;
    btn.addEventListener('click', () => {
      state.scores[name] = (state.scores[name] || 0) + 1;
      btn.classList.add('flash');
      setTimeout(() => btn.classList.remove('flash'), 200);
    });
    buttons.appendChild(btn);
  }
  show('score');
}

function endGame() {
  const list = $('final-scores');
  list.innerHTML = '';
  const sorted = [...state.players].sort((a, b) => (state.scores[b] || 0) - (state.scores[a] || 0));
  const topScore = state.scores[sorted[0]] || 0;
  for (const name of sorted) {
    const li = document.createElement('li');
    if ((state.scores[name] || 0) === topScore && topScore > 0) li.classList.add('winner');
    li.innerHTML = `<span>${escape(name)}</span><span>${state.scores[name] || 0}</span>`;
    list.appendChild(li);
  }
  show('end');
}

// ===== wiring =====
$('setup-form').addEventListener('submit', startGame);
$('btn-reveal-twists').addEventListener('click', renderTwists);
$('btn-improv-done').addEventListener('click', renderScoreScreen);
$('btn-skip-twists').addEventListener('click', () => {
  // regenerate same defender
  state.roundNum -= 1;
  state.defenderIdx = (state.defenderIdx - 1 + state.players.length) % state.players.length;
  nextRound();
});
$('btn-next-round').addEventListener('click', nextRound);
$('btn-end-game').addEventListener('click', endGame);
$('btn-new-game').addEventListener('click', () => show('setup'));

show('setup');
