// The game board: one rotated panel per seat, plus the small hub in the middle.
import { AVATARS, avatarUrl, getAvatar } from './avatars.js';
import { CMD_LETHAL, START_LIFE, changeLife, commanderHit, cmdFrom, isOut, save, settle } from './game.js';
import { bloodSplash, heartFloat, playAttack, toLocal } from './fx.js';
import { attackSound, potionSound, heartSound, victorySound, fallSound, unlockAudio } from './audio.js';
import { ICONS } from './icons.js';

const HOLD_MS = 450;
const REPEAT_MS = 550;
const DELTA_MS = 2000;
const ARM_MS = 12000;

// Seat layouts. Rotation is the way each panel faces: 0 = bottom edge,
// 90 = left edge, 180 = top edge, 270 = right edge of the screen.
export function layoutFor(n, landscape) {
  const P = {
    1: { areas: ['s0', 'bar'], rows: '1fr auto', cols: '1fr', rot: [0] },
    2: { areas: ['s0', 'bar', 's1'], rows: '1fr auto 1fr', cols: '1fr', rot: [180, 0] },
    3: { areas: ['s0 s0', 'bar bar', 's1 s2'], rows: '1fr auto 1.3fr', cols: '1fr 1fr', rot: [180, 90, 270] },
    4: { areas: ['s0 s1', 'bar bar', 's2 s3'], rows: '1fr auto 1fr', cols: '1fr 1fr', rot: [90, 270, 90, 270] },
    5: { areas: ['s0 s0', 'bar bar', 's1 s2', 's3 s4'], rows: '0.9fr auto 1fr 1fr', cols: '1fr 1fr', rot: [180, 90, 270, 90, 270] },
  };
  const L = {
    1: { areas: ['s0', 'bar'], rows: '1fr auto', cols: '1fr', rot: [0] },
    2: { areas: ['s0 bar s1'], rows: '1fr', cols: '1fr auto 1fr', rot: [90, 270], vertical: true },
    3: { areas: ['s0 s0', 'bar bar', 's1 s2'], rows: '1fr auto 1fr', cols: '1fr 1fr', rot: [180, 0, 0] },
    4: { areas: ['s0 s1', 'bar bar', 's2 s3'], rows: '1fr auto 1fr', cols: '1fr 1fr', rot: [180, 180, 0, 0] },
    5: { areas: ['s0 s0 s0 s1 s1 s1', 'bar bar bar bar bar bar', 's2 s2 s3 s3 s4 s4'], rows: '1fr auto 1fr', cols: 'repeat(6, 1fr)', rot: [180, 180, 0, 0, 0] },
  };
  return (landscape ? L : P)[n];
}

export const isLandscape = () => window.innerWidth > window.innerHeight * 1.1;
export const rotFor = (n, i, offset = 0, landscape = isLandscape()) => (((layoutFor(n, landscape).rot[i] + offset) % 360) + 360) % 360;

export function mountBoard(root, game, { settings, onMenu, onDice, onFinished }) {
  root.innerHTML = '';
  const n = game.players.length;
  const board = document.createElement('div');
  board.className = 'board';
  root.appendChild(board);

  const views = [];
  let landscape = isLandscape();

  // hub
  const hub = document.createElement('div');
  hub.className = 'hub';
  hub.innerHTML = `
    <button class="hub-btn" data-act="dice" aria-label="Dice and coin">${ICONS.dice}</button>
    <button class="hub-btn main" data-act="menu" aria-label="Menu">${ICONS.menu}</button>`;
  hub.querySelector('[data-act=menu]').onclick = () => onMenu();
  hub.querySelector('[data-act=dice]').onclick = () => onDice();

  game.players.forEach((p, i) => views.push(buildSeat(i)));
  board.appendChild(hub);
  applyLayout();

  function applyLayout() {
    landscape = isLandscape();
    const L = layoutFor(n, landscape);
    board.style.gridTemplateAreas = L.areas.map((a) => `"${a}"`).join(' ');
    board.style.gridTemplateRows = L.rows;
    board.style.gridTemplateColumns = L.cols;
    hub.classList.toggle('vertical', !!L.vertical);
    views.forEach((v, i) => {
      const rot = rotFor(n, i, game.players[i].rotOffset || 0, landscape);
      v.rot = rot;
      v.seat.style.gridArea = `s${i}`;
      v.seat.classList.remove('r0', 'r90', 'r180', 'r270');
      v.seat.classList.add('r' + rot);
      v.seat.style.setProperty('--rot', rot + 'deg');
    });
  }
  const onResize = () => {
    if (isLandscape() !== landscape) applyLayout();
  };
  window.addEventListener('resize', onResize);

  function buildSeat(i) {
    const p = game.players[i];
    const av = getAvatar(p.avatar);
    const seat = document.createElement('section');
    seat.className = 'seat';
    seat.dataset.seat = i;
    seat.style.setProperty('--accent', av.accent);
    seat.setAttribute('aria-label', `${p.name}'s seat`);
    seat.innerHTML = `
      <div class="frame">
        <div class="seat-head">
          <button class="me-avatar" aria-label="${esc(p.name)}: drag onto a player to attack them"><img src="${avatarUrl(p.avatar)}" alt=""></button>
          <button class="me-name">${esc(p.name)}</button>
          <div class="badges"></div>
        </div>
        <div class="life-zone">
          <button class="tap minus" aria-label="Lose 1 life"><span class="glyph">&minus;</span></button>
          <button class="tap plus" aria-label="Gain 1 life"><span class="glyph">+</span></button>
          <div class="life">
            <div class="orb" aria-hidden="true">
              <div class="orb-liquid"></div>
              <div class="orb-surface"><div class="orb-mask"></div><div class="orb-mask back"></div></div>
              <div class="orb-glass"></div>
            </div>
            <span class="orb-num" aria-live="polite"></span>
          </div>
          <div class="delta"></div>
          <button class="armed-pill"><img alt=""><span></span></button>
        </div>
        <div class="seat-foot">
          ${[1, 2, 3, 4, 5].map((k) => `<button class="quick" data-amt="${k}" aria-label="${k} damage">${k}</button>`).join('')}
        </div>
        <div class="out-mark">Fallen</div>
        <div class="win-mark">Last one standing</div>
      </div>`;
    board.appendChild(seat);

    const v = {
      i,
      seat,
      frame: seat.querySelector('.frame'),
      lifeZone: seat.querySelector('.life-zone'),
      lifeNum: seat.querySelector('.life'),
      orbNum: seat.querySelector('.orb-num'),
      deltaEl: seat.querySelector('.delta'),
      pill: seat.querySelector('.armed-pill'),
      badges: seat.querySelector('.badges'),
      rot: 0,
      delta: 0,
      deltaTimer: null,
      hold: false,
      attack: null,
      armed: null, // { src, slot, commander }
      armTimer: null,
      badgeEls: [],
      wasOut: false,
    };

    // opponents' commander badges (two for partners)
    game.players.forEach((q, j) => {
      if (j === i) return;
      const slots = q.partner ? [0, 1] : [0];
      slots.forEach((slot) => {
        const b = document.createElement('button');
        b.className = 'badge';
        b.setAttribute('aria-label', `Commander damage from ${q.name}${q.partner ? ' partner ' + (slot + 1) : ''}`);
        const C = 2 * Math.PI * 45;
        b.innerHTML = `<svg class="ring" viewBox="0 0 100 100"><circle class="ring-bg" cx="50" cy="50" r="45" fill="none" stroke-width="8"/><circle class="ring-fg" cx="50" cy="50" r="45" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><img src="${avatarUrl(q.avatar)}" alt="">${q.partner ? `<span class="pn">${slot + 1}</span>` : ''}<span class="num"></span>`;
        b.onclick = () => toggleArm(v, j, slot);
        v.badges.appendChild(b);
        v.badgeEls.push({ el: b, src: j, slot, C });
      });
    });

    // life tap zones: tap = 1, hold = 10 and repeat
    setupTap(v, seat.querySelector('.tap.minus'), -1);
    setupTap(v, seat.querySelector('.tap.plus'), +1);

    // quick damage
    seat.querySelectorAll('.quick').forEach((btn) => {
      btn.onclick = (e) => quickDamage(v, +btn.dataset.amt);
    });

    // armed pill: tap to switch between commander damage and plain damage
    v.pill.onclick = () => {
      if (!v.armed) return;
      v.armed.commander = !v.armed.commander;
      renderArm(v);
      rearm(v);
    };

    // tapping during an animation skips it
    v.frame.addEventListener('pointerdown', () => {
      if (v.attack && !v.attack.done()) v.attack.skip();
    }, true);

    // name opens the commander damage editor
    seat.querySelector('.me-name').onclick = () => openCmdEditor(i);

    setupDrag(v, seat.querySelector('.me-avatar'));
    return v;
  }

  // ---------- interactions ----------
  function setupTap(v, el, sign) {
    let holdTimer = null;
    let repeatTimer = null;
    let held = false;
    let start = null;
    const clear = () => {
      clearTimeout(holdTimer);
      clearInterval(repeatTimer);
      holdTimer = repeatTimer = null;
    };
    el.addEventListener('pointerdown', (e) => {
      unlockAudio();
      held = false;
      start = { x: e.clientX, y: e.clientY };
      clear();
      holdTimer = setTimeout(() => {
        held = true;
        applyTap(v, sign * 10, start);
        repeatTimer = setInterval(() => applyTap(v, sign * 10, start), REPEAT_MS);
      }, HOLD_MS);
    });
    el.addEventListener('pointerup', (e) => {
      if (!holdTimer && !repeatTimer) return;
      clear();
      if (!held) applyTap(v, sign, { x: e.clientX, y: e.clientY });
    });
    el.addEventListener('pointercancel', clear);
    el.addEventListener('pointerleave', clear);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  function applyTap(v, delta, pt) {
    changeLife(game, v.i, delta);
    afterChange(v, delta);
    if (navigator.vibrate) navigator.vibrate(delta < 0 ? 12 : 8);
    if (!settings.effects) return;
    const local = toLocal(v.frame, v.rot, pt.x, pt.y);
    if (delta < 0) {
      bloodSplash(v.frame, local.x, local.y, Math.abs(delta) >= 10 ? 1.8 : 1);
      potionSound(Math.abs(delta) >= 10 ? 5 : 1);
    } else {
      heartFloat(v.frame, local.x, local.y);
      heartSound();
    }
  }

  function quickDamage(v, amount) {
    unlockAudio();
    if (v.attack && !v.attack.done()) v.attack.skip();
    const armed = v.armed;
    if (armed && armed.commander) commanderHit(game, v.i, armed.src, armed.slot, amount);
    else changeLife(game, v.i, -amount);
    if (navigator.vibrate) navigator.vibrate([15, 30, 10 + amount * 8]);
    if (armed) rearm(v);

    // Every quick hit plays a character attack. With no attacker picked, the
    // character is whoever last hit this player, or else a random opponent.
    let attackerAvatar = null;
    if (armed) {
      v.lastAttacker = armed.src;
      attackerAvatar = game.players[armed.src].avatar;
    } else {
      attackerAvatar = defaultAttacker(v);
    }
    if (settings.effects && attackerAvatar) {
      const cls = getAvatar(attackerAvatar).cls;
      v.hold = true;
      attackSound(cls, amount, cls === 'mage' || cls === 'sleeper' ? 0.52 : 0.56);
      v.attack = playAttack(v, attackerAvatar, amount, () => {
        v.hold = false;
        potionSound(amount);
        afterChange(v, -amount);
      });
      saveAndSettle(); // stats and save happen at once; only the display waits
      return;
    }
    afterChange(v, -amount);
  }

  function defaultAttacker(v) {
    if (v.lastAttacker !== undefined && !isOut(game, v.lastAttacker)) return game.players[v.lastAttacker].avatar;
    const foes = game.players.map((_, j) => j).filter((j) => j !== v.i && !isOut(game, j));
    if (foes.length) return game.players[foes[Math.floor(Math.random() * foes.length)]].avatar;
    // solo practice: a random character from the roster
    return AVATARS[Math.floor(Math.random() * AVATARS.length)].id;
  }

  function toggleArm(v, src, slot) {
    unlockAudio();
    if (v.armed && v.armed.src === src && v.armed.slot === slot) {
      disarm(v);
      return;
    }
    v.armed = { src, slot, commander: true };
    renderArm(v);
    rearm(v);
  }
  function rearm(v) {
    clearTimeout(v.armTimer);
    v.armTimer = setTimeout(() => disarm(v), ARM_MS);
  }
  function disarm(v) {
    clearTimeout(v.armTimer);
    v.armed = null;
    renderArm(v);
  }
  function renderArm(v) {
    v.seat.classList.toggle('is-armed', !!v.armed);
    v.badgeEls.forEach((b) => b.el.classList.toggle('armed', !!v.armed && b.src === v.armed.src && b.slot === v.armed.slot));
    if (v.armed) {
      const q = game.players[v.armed.src];
      v.pill.querySelector('img').src = avatarUrl(q.avatar);
      v.pill.querySelector('span').textContent = v.armed.commander ? `${q.name}: commander damage` : `${q.name}: other damage`;
      v.pill.classList.toggle('plain', !v.armed.commander);
    }
  }

  // drag your own avatar onto someone else's panel to attack them
  function setupDrag(v, handle) {
    let ghost = null;
    let start = null;
    let target = null;
    handle.addEventListener('pointerdown', (e) => {
      unlockAudio();
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) {
        ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = `<img src="${avatarUrl(game.players[v.i].avatar)}" alt="">`;
        document.body.appendChild(ghost);
      }
      if (ghost) {
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        const t = seatAt(e.clientX, e.clientY);
        if (target !== t) {
          if (target) target.seat.classList.remove('drop-target');
          target = t && t.i !== v.i ? t : null;
          if (target) target.seat.classList.add('drop-target');
        }
      }
    });
    const end = (e) => {
      if (!start) return;
      const wasDrag = !!ghost;
      if (ghost) ghost.remove();
      ghost = null;
      start = null;
      if (target) {
        target.seat.classList.remove('drop-target');
        const t = target;
        target = null;
        if (!(t.armed && t.armed.src === v.i)) toggleArm(t, v.i, 0);
        else rearm(t);
      } else if (!wasDrag) {
        openCmdEditor(v.i);
      }
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', () => {
      if (ghost) ghost.remove();
      if (target) target.seat.classList.remove('drop-target');
      ghost = start = target = null;
    });
  }

  function seatAt(x, y) {
    const el = document.elementFromPoint(x, y);
    const s = el && el.closest('.seat');
    return s ? views[+s.dataset.seat] : null;
  }

  // ---------- updates ----------
  function afterChange(v, delta) {
    showDelta(v, delta);
    render(v);
    saveAndSettle();
  }

  function saveAndSettle() {
    const change = settle(game);
    save(game);
    views.forEach(render);
    if (change === 'win') {
      if (settings.effects) victorySound();
      onFinished && onFinished('win');
    } else if (change === 'draw') {
      onFinished && onFinished('draw');
    }
  }

  function showDelta(v, delta) {
    if (v.deltaTimer && Math.sign(v.delta) !== Math.sign(delta) && v.delta !== 0) v.delta = 0;
    v.delta += delta;
    v.deltaEl.textContent = (v.delta > 0 ? '+' : v.delta < 0 ? '−' : '') + Math.abs(v.delta);
    v.deltaEl.className = 'delta show ' + (v.delta < 0 ? 'neg' : 'pos');
    clearTimeout(v.deltaTimer);
    v.deltaTimer = setTimeout(() => {
      v.delta = 0;
      v.deltaTimer = null;
      v.deltaEl.classList.remove('show');
    }, DELTA_MS);
  }

  function render(v) {
    const i = v.i;
    if (!v.hold) {
      // the health orb drains towards empty at 0 and is full at the starting life
      const life = game.life[i];
      const start = game.startLife || START_LIFE;
      v.orbNum.textContent = life;
      v.orbNum.classList.toggle('long', String(life).length > 2);
      v.lifeNum.style.setProperty('--fill', Math.max(0, Math.min(1, life / start)).toFixed(3));
      v.lifeNum.classList.toggle('low', life <= 10);
      v.lifeNum.classList.toggle('empty', life <= 0);
      v.lifeNum.classList.toggle('over', life > start);
    }
    v.badgeEls.forEach((b) => {
      const d = cmdFrom(game, i, b.src, b.slot);
      const frac = Math.min(1, d / CMD_LETHAL);
      b.el.querySelector('.ring-fg').setAttribute('stroke-dashoffset', b.C * (1 - frac));
      b.el.querySelector('.num').textContent = d ? d : '';
      b.el.classList.toggle('lethal', d >= CMD_LETHAL);
    });
    const out = isOut(game, i);
    if (out && !v.wasOut && settings.effects && !v.hold) fallSound();
    if (!v.hold) {
      v.seat.classList.toggle('out', out);
      v.wasOut = out;
      if (out && v.armed) disarm(v);
    }
    v.seat.classList.toggle('low-life', !out && game.life[i] <= 10);
    const winner = game.result && !game.result.draw && game.result.winners.includes(i);
    v.seat.classList.toggle('winner', !!winner);
  }

  // A small sheet on the player's own panel to fix commander damage by hand.
  function openCmdEditor(i) {
    const v = views[i];
    if (game.players.length < 2) return;
    let sheet = v.frame.querySelector('.cmd-sheet');
    if (sheet) {
      sheet.remove();
      return;
    }
    sheet = document.createElement('div');
    sheet.className = 'cmd-sheet';
    const rows = v.badgeEls
      .map((b, k) => {
        const q = game.players[b.src];
        return `<div class="cmd-line" data-k="${k}"><img src="${avatarUrl(q.avatar)}" alt=""><span class="nm">${esc(q.name)}${q.partner ? ' ' + (b.slot + 1) : ''}</span><button class="icon-btn" data-d="-1" aria-label="Less">&minus;</button><b class="val"></b><button class="icon-btn" data-d="1" aria-label="More">+</button></div>`;
      })
      .join('');
    sheet.innerHTML = `<div class="cmd-title">Commander damage taken <button class="icon-btn close" aria-label="Close">${ICONS.close}</button></div><div class="cmd-lines">${rows}</div>`;
    v.frame.appendChild(sheet);
    const paint = () =>
      sheet.querySelectorAll('.cmd-line').forEach((line) => {
        const b = v.badgeEls[+line.dataset.k];
        line.querySelector('.val').textContent = cmdFrom(game, i, b.src, b.slot);
      });
    paint();
    sheet.querySelector('.close').onclick = () => sheet.remove();
    sheet.querySelectorAll('.cmd-line .icon-btn').forEach((btn) => {
      btn.onclick = () => {
        const b = v.badgeEls[+btn.closest('.cmd-line').dataset.k];
        const d = +btn.dataset.d;
        const applied = commanderHit(game, i, b.src, b.slot, d);
        if (applied) afterChange(v, -applied);
        paint();
      };
    });
  }

  views.forEach(render);

  return {
    refresh() {
      views.forEach(render);
    },
    destroy() {
      window.removeEventListener('resize', onResize);
      views.forEach((v) => {
        clearTimeout(v.deltaTimer);
        clearTimeout(v.armTimer);
        if (v.attack) v.attack.skip();
      });
    },
    highlight(i) {
      const s = views[i].seat;
      s.animate([{ boxShadow: '0 0 0 0 rgba(255,190,90,0)' }, { boxShadow: '0 0 0 6px rgba(255,190,90,.9)' }, { boxShadow: '0 0 0 0 rgba(255,190,90,0)' }], { duration: 700, iterations: 3 });
    },
  };
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
