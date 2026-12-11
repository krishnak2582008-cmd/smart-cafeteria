/* =====================================================================
   Smart Cafeteria: script.js
   Everything runs in your browser. Data is saved in localStorage.
   Sections:  1 CONFIG  2 icons  3 state  4 queue logic  5 actions
              6 simulation  7 rendering  8 pages  9 payment  10 admin  11 start
   ===================================================================== */
'use strict';

/* ---------- 1. CONFIG: the values you are most likely to change ---------- */
var CONFIG = {
  ADMIN_DEMO_PIN: '1234',                 // demo-only PIN (NOT real security: anyone can read this file)
  UPI_ID: 'yourname@upi',                 // <-- put your own UPI ID here
  UPI_PAYEE_NAME: 'Smart Cafeteria (Demo)',// name shown in the UPI app
  UPI_NOTE: 'Smart Cafeteria demo',       // note shown in the UPI app
  DEMO_AMOUNT: 50,                        // default amount in rupees
  QR_IMAGE: 'assets/qr-placeholder.png',  // <-- replace this file (or change the path) with your QR image
  SIM_INTERVAL_SEC: 5,                    // simulation: one tick every N seconds (= 1 simulated minute)
  DEFAULT_LAMBDA: 1.5,                    // sample arrivals per minute (demo value)
  DEFAULT_MU: 0.8,                        // sample students served per counter per minute (demo value)
  MAX_TOKENS_STORED: 400
};
var STORE_KEY = 'smartCafeteria.state.v1';
var ME_KEY = 'smartCafeteria.me.v1';
var ADMIN_KEY = 'smartCafeteria.admin';

/* ---------- 2. icons (small inline SVGs, no internet needed) ---------- */
var ICONS = {
  utensils: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z"/><path d="M14 14h3v3h-3zM20 14v3M14 20h3M20 20h1"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 14h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<path d="M6 4l14 8-14 8V4z"/>',
  skip: '<path d="M5 4l10 8-10 8V4z"/><path d="M19 5v14"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'
};
function hydrateIcons(root) {
  var nodes = (root || document).querySelectorAll('i[data-i]');
  for (var k = 0; k < nodes.length; k++) {
    var el = nodes[k];
    if (el.firstChild) continue;
    var p = ICONS[el.getAttribute('data-i')];
    if (p) { el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>'; }
    el.setAttribute('aria-hidden', 'true');
  }
}

/* ---------- small helpers ---------- */
function $(id) { return document.getElementById(id); }
function esc(s) {                       // escape text so a typed name can never run as code
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}
function pad3(n) { return ('000' + n).slice(-3); }
function tokenLabel(t) { return 'T-' + pad3(t.num); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function fmtTime(ts) { var d = new Date(ts); return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function fmtMin(m) {
  if (m <= 0) return 'Now';
  if (m < 1) return '< 1 min';
  return '~' + Math.ceil(m) + ' min';
}
var toastTimer = null;
function toast(msg) {
  var t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
}
function showMsg(id, text, ok) {        // inline form message
  var el = $(id); if (!el) return;
  el.textContent = text || ''; el.hidden = !text;
  el.className = 'form-msg' + (ok ? ' ok' : '');
}

/* ---------- 3. state (saved in localStorage) ---------- */
var SAMPLE_NAMES = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Sneha', 'Vikram', 'Anaya', 'Ishaan', 'Tara', 'Neel', 'Zoya', 'Arjun', 'Kiara'];
var state, me;

function defaultState() {
  return {
    v: 1, nextNum: 1,
    counters: [{ id: 1, name: 'Counter 1', active: true }, { id: 2, name: 'Counter 2', active: true }, { id: 3, name: 'Counter 3', active: false }],
    nextCounterId: 4,
    tokens: [],
    params: { lambda: CONFIG.DEFAULT_LAMBDA, mu: CONFIG.DEFAULT_MU },
    sim: { on: false, last: 0 },
    hist: [],
    seeded: false
  };
}
function loadState() {
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var s = JSON.parse(raw);
      if (s && s.v === 1 && Array.isArray(s.tokens) && Array.isArray(s.counters)) return s;
    }
  } catch (e) { /* storage blocked or corrupt: start fresh */ }
  return defaultState();
}
function loadMe() {
  try { var m = JSON.parse(localStorage.getItem(ME_KEY) || 'null'); if (m && typeof m === 'object') return m; } catch (e) {}
  return { name: '', ids: [] };
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); localStorage.setItem(ME_KEY, JSON.stringify(me)); }
  catch (e) { /* private mode or full storage: the app keeps working until the tab closes */ }
}
function commit() { sampleHistory(); trimTokens(); save(); renderAll(); }
function trimTokens() {
  if (state.tokens.length > CONFIG.MAX_TOKENS_STORED) {
    var active = state.tokens.filter(function (t) { return t.status === 'waiting' || t.status === 'serving'; });
    var done = state.tokens.filter(function (t) { return t.status !== 'waiting' && t.status !== 'serving'; });
    done = done.slice(-(CONFIG.MAX_TOKENS_STORED - active.length > 20 ? CONFIG.MAX_TOKENS_STORED - active.length : 20));
    state.tokens = active.concat(done).sort(function (a, b) { return a.created - b.created; });
  }
}
function sampleHistory() {
  var w = countStatus('waiting'), now = Date.now(), h = state.hist;
  if (h.length && now - h[h.length - 1].t < 1500 && h[h.length - 1].w === w) return;
  h.push({ t: now, w: w }); if (h.length > 40) h.shift();
}

/* ---------- 4. queue logic ---------- */
function activeCounters() { return state.counters.filter(function (c) { return c.active; }); }
function counterById(id) { for (var i = 0; i < state.counters.length; i++) if (state.counters[i].id === id) return state.counters[i]; return null; }
function tokenById(id) { for (var i = 0; i < state.tokens.length; i++) if (state.tokens[i].id === id) return state.tokens[i]; return null; }
function countStatus(s) { return state.tokens.filter(function (t) { return t.status === s; }).length; }
function waitingAt(cid) { return state.tokens.filter(function (t) { return t.status === 'waiting' && t.counterId === cid; }).sort(function (a, b) { return a.created - b.created; }); }
function servingAt(cid) { for (var i = 0; i < state.tokens.length; i++) { var t = state.tokens[i]; if (t.status === 'serving' && t.counterId === cid) return t; } return null; }
function allServing() { return state.tokens.filter(function (t) { return t.status === 'serving'; }); }
function isActiveToken(t) { return t && (t.status === 'waiting' || t.status === 'serving'); }

/* Q = students ahead in the same counter line (the one being served counts as ahead). */
function studentsAhead(t) {
  if (t.status !== 'waiting') return 0;
  var list = waitingAt(t.counterId), idx = 0;
  for (var i = 0; i < list.length; i++) if (list[i].id === t.id) idx = i;
  return idx + (servingAt(t.counterId) ? 1 : 0);
}
/* The simplified estimate from the project brief:
     capacity = c x mu ;  wait = Q / capacity ;  reliable only if lambda < capacity */
function systemCapacity() { return activeCounters().length * state.params.mu; }
function isStable() { var cap = systemCapacity(); return cap > 0 && state.params.lambda < cap; }
function estimateForQ(Q, c) {                // returns minutes, or null when unreliable
  var cap = c * state.params.mu;
  if (!isStable() || cap <= 0) return null;
  return Q / cap;
}
function estimateForToken(t) {               // a student waits in ONE counter line, so c = 1 here
  return estimateForQ(studentsAhead(t), 1);
}
function systemEstimate() {                  // whole queue shared by all active counters
  return estimateForQ(countStatus('waiting'), activeCounters().length);
}
var UNSTABLE_MSG = 'The queue may continue growing. A reliable waiting-time estimate is unavailable.';

/* ---------- 5. actions (what buttons do) ---------- */
function newToken(name, counterId, demo) {
  var t = { id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), num: state.nextNum++, name: name, counterId: counterId, status: 'waiting', created: Date.now(), started: 0, done: 0, demo: !!demo };
  state.tokens.push(t); return t;
}
function createToken(rawName, counterId) {
  var name = String(rawName || '').replace(/\s+/g, ' ').trim();
  if (!name) return { err: 'Please enter a name or display name.' };
  if (name.length < 2) return { err: 'The name must have at least 2 characters.' };
  if (name.length > 24) return { err: 'The name can have at most 24 characters.' };
  if (!/^[A-Za-z0-9 ._\-À-ɏऀ-ॿ]+$/.test(name)) return { err: 'Use only letters, numbers, spaces, dots, dashes or underscores.' };
  var c = counterById(counterId);
  if (!c || !c.active) return { err: 'Please choose a counter that is open.' };
  var lower = name.toLowerCase();
  for (var i = 0; i < state.tokens.length; i++) {
    var t = state.tokens[i];
    if (isActiveToken(t) && t.name.toLowerCase() === lower) return { err: 'This name already has an active token (' + tokenLabel(t) + '). Finish or cancel it first.' };
  }
  var mine = currentMyToken();
  if (mine && isActiveToken(mine)) return { err: 'You already have an active token (' + tokenLabel(mine) + '). Cancel it to get a new one.' };
  var tk = newToken(name, counterId, false);
  me.name = name; me.ids.push(tk.id); if (me.ids.length > 30) me.ids.shift();
  commit(); return { token: tk };
}
function currentMyToken() {
  for (var i = me.ids.length - 1; i >= 0; i--) { var t = tokenById(me.ids[i]); if (t) return t; }
  return null;
}
function cancelToken(id) {
  var t = tokenById(id); if (!t || !isActiveToken(t)) return false;
  t.status = 'cancelled'; t.done = Date.now(); commit(); return true;
}
function completeToken(id) {
  var t = tokenById(id); if (!t || t.status !== 'serving') return false;
  t.status = 'completed'; t.done = Date.now(); commit(); return true;
}
function startNextAt(cid, silent) {          // finish the current one, call the next one in this line
  var cur = servingAt(cid);
  if (cur) { cur.status = 'completed'; cur.done = Date.now(); }
  var list = waitingAt(cid);
  if (!list.length) { if (!silent) commit(); return null; }
  var nx = list[0]; nx.status = 'serving'; nx.started = Date.now();
  if (!silent) commit();
  return nx;
}
function callNextGlobal() {
  var act = activeCounters(), pick = null, i;
  for (i = 0; i < act.length; i++) if (!servingAt(act[i].id) && waitingAt(act[i].id).length) { pick = act[i]; break; }
  if (!pick) {                                // all free counters are empty: advance the busiest line
    var best = 0;
    for (i = 0; i < act.length; i++) { var n = waitingAt(act[i].id).length; if (n > best) { best = n; pick = act[i]; } }
  }
  if (!pick) return null;
  return startNextAt(pick.id, false);
}
function addCounter(rawName) {
  var name = String(rawName || '').replace(/\s+/g, ' ').trim();
  if (!name) return 'Enter a counter name.';
  if (name.length > 20) return 'The counter name is too long (max 20).';
  if (!/^[A-Za-z0-9 ._\-]+$/.test(name)) return 'Use letters, numbers, spaces, dots or dashes only.';
  if (state.counters.length >= 8) return 'The demo allows at most 8 counters.';
  for (var i = 0; i < state.counters.length; i++) if (state.counters[i].name.toLowerCase() === name.toLowerCase()) return 'A counter with that name already exists.';
  state.counters.push({ id: state.nextCounterId++, name: name, active: true });
  commit(); return '';
}
function toggleCounter(id) {
  var c = counterById(id); if (!c) return '';
  if (c.active && activeCounters().length === 1) return 'At least one counter must stay active.';
  c.active = !c.active;
  if (!c.active) {                            // move its waiting students to the shortest active line
    var target = null, best = 1e9, act = activeCounters();
    for (var i = 0; i < act.length; i++) { var n = waitingAt(act[i].id).length; if (n < best) { best = n; target = act[i]; } }
    if (target) waitingAt(c.id).forEach(function (t) { t.counterId = target.id; });
  }
  commit(); return '';
}
function seedSample(count) {                 // clearly flagged demo students
  var act = activeCounters(); if (!act.length) return 0;
  for (var i = 0; i < count; i++) {
    var c = act[Math.floor(Math.random() * act.length)];
    var nm = SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)] + ' (sample)';
    var t = newToken(nm, c.id, true); t.created = Date.now() - (count - i) * 60000;
  }
  return count;
}
function resetQueue() {                       // clears tokens only, keeps counters and settings
  state.tokens = []; state.nextNum = 1; me.ids = []; state.hist = [];
  commit();
}
function resetAllDemoData() {
  state = defaultState(); me = { name: '', ids: [] };
  seedSample(8); startNextAt(1, true); state.seeded = true;
  try { sessionStorage.removeItem(ADMIN_KEY); } catch (e) {}
  commit();
}

/* ---------- 6. simulation (demo only) ---------- */
function poisson(l) { var L = Math.exp(-l), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L && k < 20); return k - 1; }
function simTick() {
  if (!state.sim.on) return;
  var now = Date.now();
  if (now - state.sim.last < CONFIG.SIM_INTERVAL_SEC * 1000 - 300) return;   // another tab already ticked
  state.sim.last = now;
  var act = activeCounters(); if (!act.length) return;
  act.forEach(function (c) {                  // each counter finishes its student with probability mu
    var cur = servingAt(c.id);
    if (!cur || Math.random() < Math.min(1, state.params.mu)) startNextAt(c.id, true);
  });
  var arrivals = Math.min(poisson(state.params.lambda), 6);   // new simulated students arrive
  for (var i = 0; i < arrivals; i++) {
    var shortest = act[0], best = 1e9;
    act.forEach(function (c) { var n = waitingAt(c.id).length; if (n < best) { best = n; shortest = c; } });
    newToken(SAMPLE_NAMES[Math.floor(Math.random() * SAMPLE_NAMES.length)] + ' (sample)', shortest.id, true);
  }
  commit();
}

/* ---------- 7. rendering ---------- */
function bind(name, value) {
  var nodes = document.querySelectorAll('[data-bind="' + name + '"]');
  for (var i = 0; i < nodes.length; i++) nodes[i].textContent = value;
}
function nextToken() {                        // the first waiting student overall (oldest)
  var w = state.tokens.filter(function (t) { return t.status === 'waiting'; }).sort(function (a, b) { return a.created - b.created; });
  return w[0] || null;
}
function renderStats() {
  var serving = allServing(), est = systemEstimate(), nx = nextToken();
  bind('waiting', countStatus('waiting'));
  bind('counters', activeCounters().length);
  bind('serving-label', serving.length ? serving.map(tokenLabel).join(', ') : 'None');
  bind('next-label', nx ? tokenLabel(nx) : 'None');
  var etaTxt = !isStable() ? 'Unavailable' : (countStatus('waiting') === 0 ? 'No wait' : fmtMin(est));
  bind('eta-long', etaTxt);
  bind('eta-short', !isStable() ? 'N/A' : (countStatus('waiting') === 0 ? '0 min' : fmtMin(est)));
  var msg = $('stabilityMsg');
  if (msg) { msg.hidden = isStable(); msg.innerHTML = '<i data-i="alert"></i><div>' + esc(UNSTABLE_MSG) + '</div>'; hydrateIcons(msg); }
  var p = state.params;
  if ($('paramLine')) $('paramLine').textContent = 'Current demo values: λ = ' + p.lambda + ' per minute, μ = ' + p.mu + ' per counter per minute, c = ' + activeCounters().length + ', capacity = ' + (systemCapacity()).toFixed(2) + ' per minute. ' + (isStable() ? 'λ < capacity, so the estimate is shown.' : 'λ is not below capacity.');
}
function statusBadge(t) { return '<span class="badge ' + t.status + '">' + t.status + '</span>' + (t.demo ? '<span class="badge demo">demo</span>' : ''); }

function renderTrack() {
  var total = state.tokens.length, finished = countStatus('completed'), cancelled = countStatus('cancelled');
  var pct = total ? Math.round((finished / total) * 100) : 0;
  $('progressFill').style.width = pct + '%'; $('progressBar').setAttribute('aria-valuenow', pct);
  $('progressText').textContent = total ? (finished + ' of ' + total + ' tokens completed (' + pct + '%), ' + countStatus('waiting') + ' waiting, ' + countStatus('serving') + ' being served, ' + cancelled + ' cancelled.') : 'No tokens yet. Get a token or turn on the simulation.';
  var mine = currentMyToken(), html = '';
  state.counters.forEach(function (c) {
    var cur = servingAt(c.id), w = waitingAt(c.id), chips = '';
    if (cur) chips += '<span class="tchip now' + (mine && mine.id === cur.id ? ' mine' : '') + '">' + tokenLabel(cur) + ' serving</span>';
    w.slice(0, 12).forEach(function (t) { chips += '<span class="tchip' + (mine && mine.id === t.id ? ' mine' : '') + '">' + tokenLabel(t) + '</span>'; });
    if (w.length > 12) chips += '<span class="tchip">+' + (w.length - 12) + ' more</span>';
    if (!chips) chips = '<span class="muted small">' + (c.active ? 'Empty line' : 'Closed') + '</span>';
    html += '<div class="lane' + (c.active ? '' : ' off') + '"><div class="lane-top"><span>' + esc(c.name) + (c.active ? '' : ' (closed)') + '</span><span class="muted">' + w.length + ' waiting</span></div><div class="lane-chips">' + chips + '</div></div>';
  });
  $('lanes').innerHTML = html;
  renderSpark();
  $('simToggle').checked = !!state.sim.on;
}
function renderSpark() {
  var h = state.hist, W = 520, H = 170, pad = 24, el = $('spark');
  if (h.length < 2) { el.innerHTML = '<p class="muted small">The chart appears after a few changes. Turn on the simulation to see it move.</p>'; return; }
  var max = Math.max(4, Math.max.apply(null, h.map(function (p) { return p.w; })));
  var pts = h.map(function (p, i) { return [pad + (W - 2 * pad) * i / (h.length - 1), H - pad - (H - 2 * pad) * p.w / max]; });
  var line = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  var area = pad + ',' + (H - pad) + ' ' + line + ' ' + pts[pts.length - 1][0].toFixed(1) + ',' + (H - pad);
  var last = pts[pts.length - 1];
  el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Waiting students over time">' +
    '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) + '" stroke="#d5deea"/>' +
    '<text x="4" y="' + (pad + 4) + '" font-size="11" fill="#5b6b80">' + max + '</text><text x="4" y="' + (H - pad) + '" font-size="11" fill="#5b6b80">0</text>' +
    '<polygon points="' + area + '" fill="rgba(34,197,94,.15)"/><polyline points="' + line + '" fill="none" stroke="#16A34A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="5" fill="#0B1F3A"/></svg>';
}

function renderTokenPage() {
  var sel = $('counterSelect'), keep = sel.value, html = '';
  activeCounters().forEach(function (c) { html += '<option value="' + c.id + '">' + esc(c.name) + ' (' + waitingAt(c.id).length + ' waiting)</option>'; });
  sel.innerHTML = html || '<option value="">No counter is open</option>';
  if (keep && sel.querySelector('option[value="' + keep + '"]')) sel.value = keep;
  if (document.activeElement !== $('studentName') && !$('studentName').value && me.name) $('studentName').value = me.name;

  var t = currentMyToken(), body = $('myTokenBody');
  if (!t) {
    body.innerHTML = '<div class="empty"><span class="logo"><i data-i="ticket"></i></span><p>You have no token yet.<br>Fill in the form to get one.</p></div>';
  } else {
    var c = counterById(t.counterId), ahead = studentsAhead(t), est = estimateForToken(t), h = '';
    h += '<div class="token-big">' + tokenLabel(t) + '</div><p>' + statusBadge(t) + ' &nbsp; for <strong>' + esc(t.name) + '</strong> at <strong>' + esc(c ? c.name : 'a counter') + '</strong></p>';
    if (t.status === 'waiting') {
      h += '<div class="token-meta"><div><span class="lbl">Your position</span><span class="v">' + (waitingAt(t.counterId).findIndex(function (x) { return x.id === t.id; }) + 1) + '</span></div>' +
        '<div><span class="lbl">People ahead</span><span class="v">' + ahead + '</span></div>' +
        '<div style="grid-column:1/-1"><span class="lbl">Estimated waiting time</span><span class="v">' + (est === null ? 'Unavailable' : fmtMin(est)) + '</span>' +
        (est === null ? '<span class="muted small">' + esc(UNSTABLE_MSG) + '</span>' : '<span class="muted small">Demo estimate: Q ÷ (c × μ) with sample values.</span>') + '</div></div>' +
        '<button class="btn danger block" type="button" data-cancel="' + t.id + '"><i data-i="x"></i> Cancel my token</button>';
    } else if (t.status === 'serving') {
      h += '<div class="turn-banner">It is your turn! Please go to ' + esc(c ? c.name : 'your counter') + ' now.</div>' +
        '<button class="btn danger block" type="button" data-cancel="' + t.id + '"><i data-i="x"></i> Cancel my token</button>';
    } else if (t.status === 'completed') {
      h += '<p class="muted">This token is completed. Enjoy your lunch! You can get a new token any time.</p>';
    } else {
      h += '<p class="muted">This token was cancelled. You can get a new token any time.</p>';
    }
    body.innerHTML = h;
  }
  $('tokenFormCard').classList.toggle('hidden', false);
  var rows = '', mineTokens = me.ids.map(tokenById).filter(Boolean).reverse().slice(0, 8);
  mineTokens.forEach(function (x) { var cc = counterById(x.counterId); rows += '<tr><td><strong>' + tokenLabel(x) + '</strong></td><td>' + esc(cc ? cc.name : '-') + '</td><td>' + statusBadge(x) + '</td><td>' + fmtTime(x.created) + '</td></tr>'; });
  $('historyTable').querySelector('tbody').innerHTML = rows;
  $('historyEmpty').hidden = !!mineTokens.length;
  $('historyTable').parentNode.hidden = !mineTokens.length;
}

var adminFilter = 'all';
function renderAdmin() {
  var unlocked = isAdmin();
  $('adminLock').hidden = unlocked; $('adminPanel').hidden = !unlocked;
  $('pinHint').textContent = CONFIG.ADMIN_DEMO_PIN;
  if (!unlocked) return;
  var waiting = state.tokens.filter(function (t) { return t.status === 'waiting'; });
  var ests = waiting.map(estimateForToken).filter(function (x) { return x !== null; });
  var avg = !isStable() ? 'Unavailable' : (waiting.length ? fmtMin(ests.reduce(function (a, b) { return a + b; }, 0) / (ests.length || 1)) : 'No wait');
  bind('a-total', state.tokens.length); bind('a-waiting', countStatus('waiting')); bind('a-serving', countStatus('serving')); bind('a-completed', countStatus('completed')); bind('a-avg', avg);

  var cnt = { waiting: countStatus('waiting'), serving: countStatus('serving'), completed: countStatus('completed'), cancelled: countStatus('cancelled') };
  var colors = { waiting: '#f5b83d', serving: '#22C55E', completed: '#2f5aa8', cancelled: '#e25555' }, total = state.tokens.length, acc = 0, stops = [], legend = '';
  Object.keys(cnt).forEach(function (k) {
    if (total && cnt[k]) { var from = acc / total * 360; acc += cnt[k]; stops.push(colors[k] + ' ' + from.toFixed(1) + 'deg ' + (acc / total * 360).toFixed(1) + 'deg'); }
    legend += '<li><i style="background:' + colors[k] + '"></i>' + k.charAt(0).toUpperCase() + k.slice(1) + ': <strong>' + cnt[k] + '</strong></li>';
  });
  $('donut').style.background = stops.length ? 'conic-gradient(' + stops.join(',') + ')' : '#e7edf5';
  $('donutCenter').textContent = total; $('legend').innerHTML = legend;

  var ch = '';
  state.counters.forEach(function (c) {
    var cur = servingAt(c.id), w = waitingAt(c.id).length;
    ch += '<div class="counter-row"><div class="cinfo"><strong>' + esc(c.name) + '</strong><span class="muted small">' + (c.active ? 'Open' : 'Closed') + ' · ' + w + ' waiting · ' + (cur ? 'serving ' + tokenLabel(cur) : 'idle') + '</span></div><div class="cbtns">' +
      (c.active ? '<button class="btn sm primary" type="button" data-next="' + c.id + '">Call next</button>' : '') +
      '<button class="btn sm" type="button" data-toggle="' + c.id + '">' + (c.active ? 'Deactivate' : 'Activate') + '</button></div></div>';
  });
  $('counterList').innerHTML = ch;
  if (document.activeElement !== $('lambdaIn') && document.activeElement !== $('muIn')) { $('lambdaIn').value = state.params.lambda; $('muIn').value = state.params.mu; }

  var rows = '', list = state.tokens.filter(function (t) { return adminFilter === 'all' || t.status === adminFilter; }).slice().reverse().slice(0, 120);
  list.forEach(function (t) {
    var c = counterById(t.counterId), e = t.status === 'waiting' ? estimateForToken(t) : null, acts = '';
    if (t.status === 'serving') acts += '<button class="btn sm primary" type="button" data-complete="' + t.id + '">Complete</button>';
    if (isActiveToken(t)) acts += '<button class="btn sm danger" type="button" data-cancel-admin="' + t.id + '">Cancel</button>';
    rows += '<tr><td><strong>' + tokenLabel(t) + '</strong></td><td>' + esc(t.name) + '</td><td>' + esc(c ? c.name : '-') + '</td><td>' + statusBadge(t) + '</td><td>' + (t.status === 'waiting' ? (e === null ? 'N/A' : fmtMin(e)) : '-') + '</td><td><div class="act">' + (acts || '<span class="muted small">-</span>') + '</div></td></tr>';
  });
  $('adminTable').querySelector('tbody').innerHTML = rows;
  $('adminEmpty').hidden = !!list.length;
  $('adminTable').parentNode.hidden = !list.length;
  var chips = document.querySelectorAll('#filterChips .chip');
  for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i].getAttribute('data-filter') === adminFilter);
}
function renderAll() {
  renderStats(); renderTokenPage(); renderTrack(); renderAdmin(); hydrateIcons();
}

/* ---------- 8. pages (simple hash router) ---------- */
var PAGES = ['home', 'token', 'track', 'payment', 'about', 'admin'];
function showPage() {
  var id = (location.hash || '#home').replace('#', '');
  if (PAGES.indexOf(id) < 0) id = 'home';
  PAGES.forEach(function (p) {
    var sec = $('page-' + p); if (sec) sec.hidden = (p !== id);
    var link = document.querySelector('[data-nav="' + p + '"]');
    if (link) { link.classList.toggle('active', p === id); if (p === id) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); }
  });
  var sec2 = $('page-' + id);
  document.title = sec2.getAttribute('data-title') + ' | Smart Cafeteria';
  $('nav').classList.remove('open'); $('menuBtn').setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
  var h = sec2.querySelector('h1'); if (h) { try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); } }
  renderAll();
}

/* ---------- 9. payment page (DEMO ONLY: never confirms a payment) ---------- */
function buildUpiLink(amount) {
  return 'upi://pay?pa=' + encodeURIComponent(CONFIG.UPI_ID) + '&pn=' + encodeURIComponent(CONFIG.UPI_PAYEE_NAME) +
    '&am=' + encodeURIComponent(Number(amount).toFixed(2)) + '&cu=INR&tn=' + encodeURIComponent(CONFIG.UPI_NOTE);
}
function isPlaceholderUpi() { return CONFIG.UPI_ID === 'yourname@upi'; }
function validUpiId(s) { return /^[A-Za-z0-9._\-]{2,}@[A-Za-z][A-Za-z0-9]{1,}$/.test(s); }
function isMobile() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform)); }
function initPayment() {
  var img = $('qrImg'); img.src = CONFIG.QR_IMAGE;
  img.onerror = function () { img.onerror = null; img.alt = 'QR image not found. Check the QR_IMAGE path in script.js.'; showMsg('payMsg', 'The QR image file was not found. Check CONFIG.QR_IMAGE in script.js.'); };
  $('upiIdBox').value = CONFIG.UPI_ID; $('payPayee').textContent = CONFIG.UPI_PAYEE_NAME; $('payAmount').value = CONFIG.DEMO_AMOUNT;
  $('copyUpi').addEventListener('click', function () {
    var text = CONFIG.UPI_ID;
    function ok() { toast('UPI ID copied' + (isPlaceholderUpi() ? ' (this is still the placeholder ID)' : '')); }
    function fallback() {
      var box = $('upiIdBox'); box.removeAttribute('readonly'); box.focus(); box.select();
      try { document.execCommand('copy'); ok(); } catch (e) { toast('Copy failed. Select the ID and copy it manually.'); }
      box.setAttribute('readonly', 'readonly');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
  });
  $('payBtn').addEventListener('click', function () {
    var amt = parseFloat($('payAmount').value);
    if (!isFinite(amt) || amt <= 0) return showMsg('payMsg', 'Enter an amount greater than 0.');
    if (amt > 100000) return showMsg('payMsg', 'The amount is too large for this demo.');
    if (isPlaceholderUpi()) return showMsg('payMsg', 'Demo mode: the UPI ID is still the placeholder. Put your own UPI ID in script.js first (see README).');
    if (!validUpiId(CONFIG.UPI_ID)) return showMsg('payMsg', 'The UPI ID in script.js does not look valid.');
    if (!isMobile()) return showMsg('payMsg', 'UPI apps open only on phones. Scan the QR code with your phone instead. Payment is not verified by this website.');
    showMsg('payMsg', 'Opening your UPI app. If nothing opens, no UPI app is installed. This website cannot confirm any payment.', true);
    window.location.href = buildUpiLink(amt);
  });
}

/* ---------- 10. admin access + event wiring ---------- */
function isAdmin() { try { return sessionStorage.getItem(ADMIN_KEY) === '1'; } catch (e) { return false; } }
function setAdmin(on) { try { if (on) sessionStorage.setItem(ADMIN_KEY, '1'); else sessionStorage.removeItem(ADMIN_KEY); } catch (e) {} }

function wire() {
  $('menuBtn').addEventListener('click', function () {
    var open = $('nav').classList.toggle('open'); this.setAttribute('aria-expanded', open ? 'true' : 'false');
    this.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  window.addEventListener('hashchange', showPage);

  $('tokenForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var r = createToken($('studentName').value, parseInt($('counterSelect').value, 10));
    if (r.err) { showMsg('tokenMsg', r.err); return; }
    showMsg('tokenMsg', ''); toast('Your token is ' + tokenLabel(r.token));
  });
  $('myTokenBody').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-cancel]') : null; if (!b) return;
    if (cancelToken(b.getAttribute('data-cancel'))) toast('Token cancelled');
  });

  $('simToggle').addEventListener('change', function () {
    state.sim.on = this.checked; state.sim.last = 0; save();
    toast(this.checked ? 'Simulation on (demo data)' : 'Simulation off');
    if (this.checked) simTick();
  });

  $('adminForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('adminPin').value === CONFIG.ADMIN_DEMO_PIN) { setAdmin(true); $('adminPin').value = ''; showMsg('adminMsg', ''); renderAdmin(); }
    else showMsg('adminMsg', 'Wrong PIN. (Demo PIN is shown above.)');
  });
  $('btnLogout').addEventListener('click', function () { setAdmin(false); renderAdmin(); });
  $('btnCallNext').addEventListener('click', function () {
    var t = callNextGlobal();
    showMsg('adminToast', t ? 'Now serving ' + tokenLabel(t) + ' (' + t.name + ').' : 'The queue is empty. Nobody is waiting.', !!t);
  });
  $('btnSample').addEventListener('click', function () { seedSample(6); commit(); showMsg('adminToast', 'Added 6 sample students (labelled demo).', true); });
  $('btnResetQueue').addEventListener('click', function () {
    if (confirm('Reset the demo queue? All tokens will be deleted.')) { resetQueue(); showMsg('adminToast', 'Demo queue reset.', true); }
  });
  $('btnResetAll').addEventListener('click', function () {
    if (confirm('Reset ALL demo data (tokens, counters, settings, your name)?')) { resetAllDemoData(); toast('All demo data reset'); }
  });
  $('addCounterForm').addEventListener('submit', function (e) {
    e.preventDefault(); var err = addCounter($('newCounterName').value);
    showMsg('counterMsg', err); if (!err) $('newCounterName').value = '';
  });
  $('counterList').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
    if (b.hasAttribute('data-next')) {
      var t = startNextAt(parseInt(b.getAttribute('data-next'), 10), false);
      showMsg('adminToast', t ? 'Now serving ' + tokenLabel(t) + '.' : 'That counter has nobody waiting.', !!t);
    } else if (b.hasAttribute('data-toggle')) { showMsg('counterMsg', toggleCounter(parseInt(b.getAttribute('data-toggle'), 10))); }
  });
  $('paramForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var l = parseFloat($('lambdaIn').value), m = parseFloat($('muIn').value);
    if (!isFinite(l) || !isFinite(m) || l <= 0 || m <= 0 || l > 20 || m > 20) return showMsg('paramMsg', 'Enter numbers between 0.05 and 20.');
    state.params.lambda = l; state.params.mu = m; commit(); showMsg('paramMsg', 'Saved. Estimates updated.', true);
  });
  $('filterChips').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.chip') : null; if (!b) return;
    adminFilter = b.getAttribute('data-filter'); renderAdmin();
  });
  $('adminTable').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
    if (b.hasAttribute('data-complete')) completeToken(b.getAttribute('data-complete'));
    else if (b.hasAttribute('data-cancel-admin')) cancelToken(b.getAttribute('data-cancel-admin'));
  });

  // another tab of this same browser changed the data
  window.addEventListener('storage', function (e) {
    if (e.key === STORE_KEY) { state = loadState(); me = loadMe(); renderAll(); }
  });
}

/* ---------- 11. start ---------- */
function start() {
  state = loadState(); me = loadMe();
  if (!state.seeded) {                       // first visit: a few clearly labelled demo students
    seedSample(8); startNextAt(1, true); state.seeded = true; sampleHistory(); save();
  }
  hydrateIcons(); initPayment(); wire(); showPage();
  setInterval(simTick, 1000);
  setInterval(function () { if (document.visibilityState === 'visible') renderStats(); }, 4000);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
