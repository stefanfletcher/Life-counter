// App shell: home, table setup, the game, leaderboard and game history.
import { AVATARS, CLASSES, avatarUrl, getAvatar } from './avatars.js';
import * as store from './store.js';
import { createGame, rematch, save, isOut } from './game.js';
import { mountBoard, layoutFor, isLandscape, rotFor, esc } from './board.js';
import { setSoundEnabled, unlockAudio } from './audio.js';
import { ICONS } from './icons.js';

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
let settings = store.getSettings();
setSoundEnabled(settings.sound);
let boardCtl = null;
let game = null;

// ---------- keep the screen awake, always ----------
let wakeLock = null;
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => (wakeLock = null));
    }
  } catch {
    /* not allowed yet (needs a tap first on some browsers) */
  }
}
document.addEventListener('visibilitychange', keepAwake);
document.addEventListener('pointerdown', keepAwake, { capture: true });
keepAwake();

// ---------- tiny helpers ----------
function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function teardownBoard() {
  if (boardCtl) boardCtl.destroy();
  boardCtl = null;
}

export function modal(content, { onClose, dismissable = true } = {}) {
  const back = h(`<div class="modal-back"><div class="modal" role="dialog" aria-modal="true"></div></div>`);
  const box = back.firstElementChild;
  if (typeof content === 'string') box.innerHTML = content;
  else box.appendChild(content);
  modalRoot.appendChild(back);
  const close = () => {
    back.remove();
    onClose && onClose();
  };
  back.addEventListener('click', (e) => {
    if (e.target === back && dismissable) close();
  });
  return { box, close };
}

function confirmBox(title, text, yes = 'Yes', danger = false) {
  return new Promise((resolve) => {
    const m = modal(`<h3>${title}</h3><p>${text}</p><div class="actions"><button class="btn ghost" data-a="no">Cancel</button><button class="btn ${danger ? 'primary' : 'primary'}" data-a="yes">${yes}</button></div>`, {
      onClose: () => resolve(false),
    });
    m.box.querySelector('[data-a=no]').onclick = () => {
      m.close();
    };
    m.box.querySelector('[data-a=yes]').onclick = () => {
      resolve(true);
      m.box.parentElement.remove();
    };
  });
}

function toast(text, ms = 1800) {
  const t = h(`<div class="toast">${text}</div>`);
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

// ---------- home ----------
function showHome() {
  teardownBoard();
  const current = store.getCurrentGame();
  const last = store.getLastSetup();
  const resumable = current && current.players && current.players.length;
  app.innerHTML = '';
  const el = h(`<div class="screen"><div class="wrap">
      <img class="home-crest" src="icons/icon.svg" alt="">
      <h1 class="title">Who's Life<br>Is It Anyway<span class="q">?</span></h1>
      <p class="subtitle">A life counter for the table</p>
      <div class="menu-stack">
        ${resumable ? `<button class="btn primary" data-a="resume">Continue game</button>` : ''}
        ${last ? `<button class="btn ${resumable ? '' : 'primary'}" data-a="quick">Same table again</button>` : ''}
        <button class="btn ${!resumable && !last ? 'primary' : ''}" data-a="new">New game</button>
        <button class="btn" data-a="board">Leaderboard and history</button>
        <button class="btn ghost" data-a="settings">Settings</button>
        <button class="btn ghost" data-a="install" hidden>Install on this device</button>
      </div>
      <p class="home-foot">Everything stays on this device. No account, no tracking.</p>
    </div></div>`);
  app.appendChild(el);
  const on = (a, fn) => {
    const b = el.querySelector(`[data-a=${a}]`);
    if (b) b.onclick = fn;
  };
  on('resume', () => startGame(current));
  on('quick', () => {
    const setup = refreshSetup(last);
    const g = newGameFromSetup(setup);
    if (g) startGame(g);
  });
  on('new', () => showSetup());
  on('board', () => showLeaderboard());
  on('settings', () => openSettings());
  const inst = el.querySelector('[data-a=install]');
  if (installPrompt) {
    inst.hidden = false;
    inst.onclick = async () => {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      inst.hidden = true;
    };
  }
}

// ---------- setup ----------
// setup = { count, seats: [{ pid, name, avatar, partner, rotOffset }] }
function defaultSetup() {
  return {
    count: 4,
    seats: Array.from({ length: 5 }, (_, i) => ({ pid: null, name: '', avatar: AVATARS[i].id, partner: false, rotOffset: 0 })),
  };
}

// keep saved names/avatars in step with the profile store
function refreshSetup(setup) {
  const profiles = store.getProfiles();
  setup.seats.forEach((s) => {
    if (s.pid) {
      const p = profiles.find((x) => x.id === s.pid);
      if (p) {
        s.name = p.name;
        s.avatar = p.avatar;
      } else s.pid = null;
    }
  });
  return setup;
}

function showSetup() {
  teardownBoard();
  const setup = refreshSetup(store.getLastSetup() || defaultSetup());
  while (setup.seats.length < 5) setup.seats.push({ pid: null, name: '', avatar: AVATARS[setup.seats.length].id, partner: false, rotOffset: 0 });

  app.innerHTML = '';
  const el = h(`<div class="screen"><div class="wrap">
    <div class="topbar"><button class="icon-btn" data-a="back" aria-label="Back">${ICONS.back}</button><h2>New game</h2><span style="width:48px"></span></div>
    <div class="panel-card">
      <span class="label">How many players?</span>
      <div class="count-row">${[1, 2, 3, 4, 5].map((k) => `<button class="btn" data-count="${k}">${k}</button>`).join('')}</div>
    </div>
    <div class="panel-card">
      <span class="label">Where everyone sits (phone flat in the middle of the table)</span>
      <div class="table-preview"><div class="mini-board"></div></div>
      <p class="hint">Each panel faces its player. Use the arrow on a seat to turn its panel.</p>
    </div>
    <div class="panel-card">
      <span class="label">Players, starting at 40 life</span>
      <div class="seat-list"></div>
    </div>
    <div class="start-row"><button class="btn primary" data-a="start">Start the game</button></div>
  </div></div>`);
  app.appendChild(el);
  el.querySelector('[data-a=back]').onclick = showHome;

  const draw = () => {
    el.querySelectorAll('[data-count]').forEach((b) => b.classList.toggle('on', +b.dataset.count === setup.count));
    drawPreview();
    drawSeats();
  };
  el.querySelectorAll('[data-count]').forEach((b) => {
    b.onclick = () => {
      setup.count = +b.dataset.count;
      draw();
    };
  });

  function drawPreview() {
    const land = isLandscape();
    const L = layoutFor(setup.count, land);
    const prev = el.querySelector('.table-preview');
    prev.classList.toggle('landscape', land);
    const mb = prev.querySelector('.mini-board');
    mb.style.gridTemplateAreas = L.areas.map((a) => `"${a}"`).join(' ');
    mb.style.gridTemplateRows = L.rows;
    mb.style.gridTemplateColumns = L.cols;
    mb.innerHTML = '<div class="mini-bar" style="grid-area:bar"></div>';
    for (let i = 0; i < setup.count; i++) {
      const s = setup.seats[i];
      const rot = rotFor(setup.count, i, s.rotOffset, land);
      mb.appendChild(h(`<div class="mini-seat r${rot}" style="grid-area:s${i};--rot:${rot}deg"><div class="mf"><span><img src="${avatarUrl(s.avatar)}" alt="">${i + 1}</span></div></div>`));
    }
  }

  function drawSeats() {
    const list = el.querySelector('.seat-list');
    list.innerHTML = '';
    for (let i = 0; i < setup.count; i++) {
      const s = setup.seats[i];
      const rot = rotFor(setup.count, i, s.rotOffset);
      const row = h(`<div class="seat-row">
        <span class="seat-no">${i + 1}</span>
        <button class="avatar-btn" aria-label="Choose character"><img src="${avatarUrl(s.avatar)}" alt=""></button>
        <button class="name-btn ${s.name ? '' : 'empty'}"><span class="n">${s.name ? esc(s.name) : 'Tap to pick a player'}</span><span class="s">${getAvatar(s.avatar).name}${s.pid ? '' : s.name ? ' · new player' : ''}</span></button>
        <div class="seat-tools">
          <button class="icon-btn ${s.partner ? 'on' : ''}" data-t="partner" aria-label="Partner commanders" title="Partner commanders">${ICONS.partner}</button>
          <button class="icon-btn" data-t="rot" aria-label="Turn this panel" title="Turn this panel"><span class="rot-arrow" style="display:grid;transform:rotate(${rot}deg)">${ICONS.rotate}</span></button>
        </div>
      </div>`);
      row.querySelector('.avatar-btn').onclick = () => pickAvatar(i);
      row.querySelector('.name-btn').onclick = () => pickPlayer(i);
      row.querySelector('[data-t=partner]').onclick = () => {
        s.partner = !s.partner;
        drawSeats();
      };
      row.querySelector('[data-t=rot]').onclick = () => {
        s.rotOffset = ((s.rotOffset || 0) + 90) % 360;
        draw();
      };
      list.appendChild(row);
    }
  }

  function pickAvatar(i) {
    const used = setup.seats.slice(0, setup.count).map((s, k) => (k === i ? null : s.avatar));
    const m = modal(`<h3>Choose a character</h3><div class="avatar-grid">${AVATARS.map(
      (a) => `<button class="avatar-choice ${a.id === setup.seats[i].avatar ? 'on' : ''} ${used.includes(a.id) ? 'taken' : ''}" data-id="${a.id}"><img src="${avatarUrl(a.id)}" alt=""><b>${a.name.replace('The ', '')}</b>${CLASSES[a.cls].label}</button>`
    ).join('')}</div><p class="hint">Each character has its own attacks.</p>`);
    m.box.querySelectorAll('.avatar-choice').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.id;
        // swap with whoever had it
        const other = setup.seats.slice(0, setup.count).findIndex((s, k) => k !== i && s.avatar === id);
        if (other >= 0) setup.seats[other].avatar = setup.seats[i].avatar;
        setup.seats[i].avatar = id;
        m.close();
        draw();
      };
    });
  }

  function pickPlayer(i) {
    const profiles = store.getProfiles().sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name));
    const takenIds = setup.seats.slice(0, setup.count).map((s, k) => (k === i ? null : s.pid));
    const box = h(`<div><h3>Who sits here?</h3>
      ${profiles.length ? `<span class="label">Saved players</span><div class="player-list">${profiles.map(
        (p) => `<button class="player-pick ${takenIds.includes(p.id) ? 'taken' : ''}" data-id="${p.id}"><img src="${avatarUrl(p.avatar)}" alt=""><span class="grow"><b>${esc(p.name)}</b><small>${p.wins} wins · ${p.games} games</small></span></button>`
      ).join('')}</div>` : ''}
      <span class="label">New player</span>
      <input class="text-input" maxlength="18" placeholder="Name" autocomplete="off" enterkeyhint="done">
      <div class="actions"><button class="btn ghost" data-a="clear">Guest</button><button class="btn primary" data-a="ok">Add</button></div>
    </div>`);
    const m = modal(box);
    const input = box.querySelector('input');
    box.querySelectorAll('.player-pick').forEach((b) => {
      b.onclick = () => {
        const p = profiles.find((x) => x.id === b.dataset.id);
        const s = setup.seats[i];
        // a player can only sit in one seat: swap if needed
        const other = setup.seats.slice(0, setup.count).findIndex((x, k) => k !== i && x.pid === p.id);
        if (other >= 0) Object.assign(setup.seats[other], { pid: s.pid, name: s.name, avatar: s.avatar });
        Object.assign(s, { pid: p.id, name: p.name, avatar: p.avatar });
        // keep characters unique around the table
        const clash = setup.seats.slice(0, setup.count).findIndex((x, k) => k !== i && x.avatar === p.avatar);
        if (clash >= 0) setup.seats[clash].avatar = freeAvatar(setup, i);
        m.close();
        draw();
      };
    });
    const add = () => {
      const name = input.value.trim();
      if (!name) return input.focus();
      const existing = store.findProfileByName(name);
      const s = setup.seats[i];
      if (existing) Object.assign(s, { pid: existing.id, name: existing.name, avatar: existing.avatar });
      else Object.assign(s, { pid: null, name });
      m.close();
      draw();
    };
    box.querySelector('[data-a=ok]').onclick = add;
    input.addEventListener('keydown', (e) => e.key === 'Enter' && add());
    box.querySelector('[data-a=clear]').onclick = () => {
      Object.assign(setup.seats[i], { pid: null, name: '' });
      m.close();
      draw();
    };
  }

  el.querySelector('[data-a=start]').onclick = () => {
    const g = newGameFromSetup(setup);
    if (g) startGame(g);
  };
  draw();
}

function freeAvatar(setup, except) {
  const used = setup.seats.slice(0, setup.count).map((s) => s.avatar);
  return (AVATARS.find((a) => !used.includes(a.id)) || AVATARS[except % AVATARS.length]).id;
}

function newGameFromSetup(setup) {
  const seats = setup.seats.slice(0, setup.count);
  // named players become saved profiles; unnamed seats play as guests
  const players = seats.map((s, i) => {
    let pid = null;
    let name = s.name && s.name.trim();
    if (name) {
      const p = store.upsertProfile({ id: s.pid, name, avatar: s.avatar });
      pid = p.id;
      s.pid = p.id;
    } else {
      name = getAvatar(s.avatar).name.replace('The ', '');
    }
    return { pid, name, avatar: s.avatar, partner: !!s.partner, rotOffset: s.rotOffset || 0 };
  });
  const pids = players.map((p) => p.pid).filter(Boolean);
  if (new Set(pids).size !== pids.length) {
    toast('Each player can only sit in one seat.');
    return null;
  }
  store.saveLastSetup(setup);
  store.requestPersistence();
  return createGame(players);
}

// ---------- game ----------
function startGame(g) {
  unlockAudio();
  teardownBoard();
  game = g;
  save(game);
  keepAwake();
  boardCtl = mountBoard(app, game, {
    settings,
    onMenu: openGameMenu,
    onDice: openDice,
    onFinished: (kind) => {
      // Let the last blow and the victory moment play, then end the game.
      const g = game;
      setTimeout(() => {
        if (game === g && g.result) endGame(g);
      }, kind === 'win' ? 2200 : 1600);
    },
  });
}

// The game is over: the result is already on the leaderboard. Close the game
// so it no longer resumes, and offer what to do next.
function endGame(g) {
  if (g.ended) return;
  g.ended = true;
  store.saveCurrentGame(null);
  const r = g.result;
  const profiles = store.getProfiles();
  const order = g.players.map((p, i) => i).sort((a, b) => (r.winners.includes(b) ? 1 : 0) - (r.winners.includes(a) ? 1 : 0) || g.life[b] - g.life[a]);
  const winnerHtml = r.draw
    ? `<p class="go-sub">Nobody survives. No win recorded.</p>`
    : r.winners
        .map((i) => {
          const p = g.players[i];
          const prof = p.pid && profiles.find((x) => x.id === p.pid);
          return `<div class="go-winner"><img src="${avatarUrl(p.avatar)}" alt=""><b>${esc(p.name)}</b><span>${prof ? `Win recorded. ${prof.wins} ${prof.wins === 1 ? 'win' : 'wins'} in total.` : 'Playing as a guest, so no win is saved.'}</span></div>`;
        })
        .join('');
  const m = modal(
    `<h3>${r.draw ? 'Everyone has fallen' : 'Last one standing'}</h3>
    ${winnerHtml}
    <div class="go-list">${order
      .map((i) => `<div class="go-row ${r.winners.includes(i) ? 'w' : ''}"><img src="${avatarUrl(g.players[i].avatar)}" alt=""><span>${esc(g.players[i].name)}</span><b>${g.life[i]}</b></div>`)
      .join('')}</div>
    <div class="menu-grid" style="margin-top:14px">
      <button class="btn primary wide" data-a="rematch">Rematch</button>
      <button class="btn" data-a="new">New table</button>
      <button class="btn" data-a="board">Leaderboard</button>
      <button class="btn ghost wide" data-a="home">Home</button>
    </div>`,
    { dismissable: false }
  );
  const on = (a, fn) => (m.box.querySelector(`[data-a=${a}]`).onclick = () => {
    m.close();
    fn();
  });
  on('rematch', () => startGame(rematch(g)));
  on('new', showSetup);
  on('board', () => showLeaderboard(showHome));
  on('home', showHome);
}

function openGameMenu() {
  const solo = game.players.length < 2;
  const m = modal(`<h3>Menu</h3>
    <div class="menu-grid">
      <button class="btn primary" data-a="rematch">Rematch</button>
      <button class="btn" data-a="new">New table</button>
      <button class="btn" data-a="first">Who goes first?</button>
      <button class="btn" data-a="dice">Dice and coin</button>
      <button class="btn wide" data-a="board">Leaderboard and history</button>
    </div>
    ${settingsRows()}
    <div class="actions"><button class="btn ghost" data-a="home">Home</button><button class="btn" data-a="close">Back to game</button></div>
    ${solo ? '' : '<p class="hint">Tap a commander badge, or drag your picture onto a player, then use 1 to 5 to deal damage.</p>'}`);
  wireSettings(m.box);
  const on = (a, fn) => (m.box.querySelector(`[data-a=${a}]`).onclick = fn);
  on('close', m.close);
  on('home', () => {
    m.close();
    showHome();
  });
  on('rematch', async () => {
    m.close();
    const done = !!game.result;
    if (done || (await confirmBox('Rematch?', 'Everyone goes back to 40 life with the same seats and characters.', 'Rematch'))) startGame(rematch(game));
  });
  on('new', async () => {
    m.close();
    if (game.result || (await confirmBox('New table?', 'This game ends without a winner.', 'New table'))) showSetup();
  });
  on('first', () => {
    m.close();
    pickFirst();
  });
  on('dice', () => {
    m.close();
    openDice();
  });
  on('board', () => {
    m.close();
    showLeaderboard(() => startGame(game));
  });
}

function settingsRows() {
  return `<div style="margin-top:14px">
    <div class="toggle-row"><span>Sound</span><button class="switch ${settings.sound ? 'on' : ''}" data-s="sound" aria-label="Sound"></button></div>
    <div class="toggle-row"><span>Blood and attack animations</span><button class="switch ${settings.effects ? 'on' : ''}" data-s="effects" aria-label="Animations"></button></div>
  </div>`;
}
function wireSettings(box) {
  box.querySelectorAll('[data-s]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.s;
      settings[k] = !settings[k];
      store.saveSettings(settings);
      setSoundEnabled(settings.sound);
      b.classList.toggle('on', settings[k]);
    };
  });
}
function openSettings() {
  const m = modal(`<h3>Settings</h3>${settingsRows()}<p class="hint">The screen stays awake while the app is open.</p><div class="actions"><button class="btn" data-a="close">Done</button></div>`);
  wireSettings(m.box);
  m.box.querySelector('[data-a=close]').onclick = m.close;
}

function openDice() {
  const m = modal(`<h3>Dice and coin</h3>
    <div class="dice-result"><small>Tap a die</small></div>
    <div class="dice-grid">
      ${[4, 6, 8, 10, 12, 20].map((d) => `<button class="btn" data-d="${d}">d${d}</button>`).join('')}
      <button class="btn" data-coin>Coin</button>
      <button class="btn" data-close>Done</button>
    </div>`);
  const out = m.box.querySelector('.dice-result');
  const show = (html) => {
    out.classList.remove('roll');
    void out.offsetWidth;
    out.innerHTML = html;
    out.classList.add('roll');
    if (navigator.vibrate) navigator.vibrate(20);
  };
  m.box.querySelectorAll('[data-d]').forEach((b) => {
    b.onclick = () => {
      const d = +b.dataset.d;
      show(`${1 + Math.floor(Math.random() * d)}<small>d${d}</small>`);
    };
  });
  m.box.querySelector('[data-coin]').onclick = () => show(`${Math.random() < 0.5 ? 'Heads' : 'Tails'}<small>coin</small>`.replace(/^(\w+)/, '<span style="font-size:.6em">$1</span>'));
  m.box.querySelector('[data-close]').onclick = m.close;
}

function pickFirst() {
  const alive = game.players.map((_, i) => i).filter((i) => !isOut(game, i));
  const i = alive[Math.floor(Math.random() * alive.length)];
  const p = game.players[i];
  const m = modal(`<h3>Goes first</h3><div class="dice-result roll"><img src="${avatarUrl(p.avatar)}" alt=""><small style="font-size:1.6rem;color:var(--bone);font-weight:800">${esc(p.name)}</small></div><div class="actions"><button class="btn" data-a="ok">Let's go</button></div>`);
  m.box.querySelector('[data-a=ok]').onclick = m.close;
  boardCtl && boardCtl.highlight(i);
}

// ---------- leaderboard and history ----------
function showLeaderboard(onBack = showHome, tab = 'board') {
  teardownBoard();
  app.innerHTML = '';
  const el = h(`<div class="screen"><div class="wrap">
    <div class="topbar"><button class="icon-btn" data-a="back" aria-label="Back">${ICONS.back}</button><h2>Hall of the Fallen</h2><span style="width:48px"></span></div>
    <div class="tabs"><button class="btn small" data-tab="board">Leaderboard</button><button class="btn small" data-tab="history">Game history</button></div>
    <div class="panel-card body"></div>
    <div class="backup-row"><button class="btn small ghost" data-a="edit">Fix wins</button><button class="btn small ghost" data-a="export">Back up</button><button class="btn small ghost" data-a="import">Restore</button></div>
    <input type="file" accept="application/json,.json" hidden>
  </div></div>`);
  app.appendChild(el);
  let editing = false;
  el.querySelector('[data-a=back]').onclick = onBack;
  el.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => ((tab = b.dataset.tab), draw())));
  el.querySelector('[data-a=edit]').onclick = () => {
    editing = !editing;
    tab = 'board';
    draw();
  };
  el.querySelector('[data-a=export]').onclick = () => {
    const blob = new Blob([store.exportAll()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `whos-life-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const file = el.querySelector('input[type=file]');
  el.querySelector('[data-a=import]').onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    if (!(await confirmBox('Restore backup?', 'This replaces the saved players, wins and game history on this device.', 'Restore'))) return;
    try {
      store.importAll(await f.text());
      toast('Backup restored');
      draw();
    } catch (e) {
      toast(e.message || 'That file could not be read.');
    }
  };

  function draw() {
    el.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    el.querySelector('[data-a=edit]').textContent = editing ? 'Done fixing' : 'Fix wins';
    const body = el.querySelector('.body');
    if (tab === 'board') {
      const list = store.getProfiles().sort((a, b) => b.wins - a.wins || a.games - b.games || a.name.localeCompare(b.name));
      if (!list.length) {
        body.innerHTML = `<p class="empty">No players yet. Name players when you start a game and their wins land here.</p>`;
        return;
      }
      body.innerHTML = list
        .map((p, k) => {
          const pct = p.games ? Math.round((p.wins / p.games) * 100) : 0;
          return `<div class="lb-row ${k === 0 && p.wins ? 'first' : ''}" data-id="${p.id}">
          <span class="lb-rank">${k + 1}</span><img src="${avatarUrl(p.avatar)}" alt="">
          <span class="lb-name">${esc(p.name)}<small>${p.games} games · ${pct}% won</small></span>
          ${editing ? `<span class="lb-edit"><button class="icon-btn" data-d="-1" aria-label="One less win">&minus;</button><b>${p.wins}</b><button class="icon-btn" data-d="1" aria-label="One more win">+</button><button class="icon-btn" data-del aria-label="Delete player">${ICONS.close}</button></span>` : `<span class="lb-wins">${p.wins}<small>wins</small></span>`}
        </div>`;
        })
        .join('');
      body.querySelectorAll('[data-d]').forEach((b) => {
        b.onclick = () => {
          const id = b.closest('.lb-row').dataset.id;
          store.updateProfile(id, (p) => (p.wins = Math.max(0, p.wins + +b.dataset.d)));
          draw();
        };
      });
      body.querySelectorAll('[data-del]').forEach((b) => {
        b.onclick = async () => {
          const id = b.closest('.lb-row').dataset.id;
          const p = store.getProfiles().find((x) => x.id === id);
          if (await confirmBox('Delete player?', `${esc(p.name)} and their wins are removed from this device. Past games stay in the history.`, 'Delete', true)) {
            store.deleteProfile(id);
            draw();
          }
        };
      });
    } else {
      const games = store.getGames();
      if (!games.length) {
        body.innerHTML = `<p class="empty">Finished games show up here.</p>`;
        return;
      }
      body.innerHTML = games
        .map((g) => {
          const when = new Date(g.endedAt);
          const mins = Math.max(1, Math.round((g.endedAt - g.startedAt) / 60000));
          return `<div class="game-row" data-id="${g.id}">
          <div class="when"><span>${when.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}, ${when.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })} · ${mins} min${g.draw ? ' · draw' : ''}</span><button class="del" aria-label="Delete this game">${ICONS.close}</button></div>
          <div class="who">${g.players
            .map((p, idx) => {
              const w = g.winnerSeats ? g.winnerSeats.includes(idx) : p.pid && g.winners.includes(p.pid);
              return `<span class="p ${w ? 'w' : ''}"><img src="${avatarUrl(p.avatar)}" alt="">${w ? ICONS.crown.replace('<svg', '<svg style="width:16px;height:16px"') : ''}${esc(p.name)} <small>(${p.life})</small></span>`;
            })
            .join('')}</div></div>`;
        })
        .join('');
      body.querySelectorAll('.del').forEach((b) => {
        b.onclick = async () => {
          const id = b.closest('.game-row').dataset.id;
          if (!(await confirmBox('Delete this game?', 'Its win and games played are taken off the leaderboard too.', 'Delete', true))) return;
          const g = store.getGames().find((x) => x.id === id);
          if (g) {
            g.players.forEach((p) => {
              if (!p.pid) return;
              store.updateProfile(p.pid, (prof) => {
                prof.games = Math.max(0, prof.games - 1);
                if (g.winners.includes(p.pid)) prof.wins = Math.max(0, prof.wins - 1);
              });
            });
            store.saveGames(store.getGames().filter((x) => x.id !== id));
            // if this was the current game's result, forget it there too
            const cur = store.getCurrentGame();
            if (cur && cur.result && cur.result.recordId === id) {
              cur.result = null;
              store.saveCurrentGame(cur);
            }
          }
          draw();
        };
      });
    }
  }
  draw();
}

// ---------- install and offline ----------
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  const b = document.querySelector('[data-a=install]');
  if (b) b.hidden = false;
});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Start where the player left off.
const current = store.getCurrentGame();
if (current && current.players && current.players.length && !current.result) startGame(current);
else showHome();

// debug/preview hook
window.__wlia = { store, startGame, createGame, showHome, showSetup, showLeaderboard };
