// Visual effects: blood on taps, hearts on life gain, and the character
// attacks for quick damage. Everything runs inside a seat's rotated frame,
// so the effect always faces the player who sits there.
import { avatarUrl, getAvatar } from './avatars.js';

const NS = 'http://www.w3.org/2000/svg';
const rand = (a, b) => a + Math.random() * (b - a);

function svgEl(tag, attrs = {}, parent) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (parent) parent.appendChild(el);
  return el;
}

function makeLayer(frame) {
  const w = frame.offsetWidth;
  const h = frame.offsetHeight;
  const svg = svgEl('svg', { class: 'fx-svg', viewBox: `0 0 ${w} ${h}`, width: w, height: h });
  frame.appendChild(svg);
  return { svg, w, h };
}

// Convert a screen point to coordinates inside a rotated frame.
export function toLocal(frame, rot, clientX, clientY) {
  const r = frame.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  const a = (-rot * Math.PI) / 180;
  const lx = dx * Math.cos(a) - dy * Math.sin(a);
  const ly = dx * Math.sin(a) + dy * Math.cos(a);
  return { x: lx + frame.offsetWidth / 2, y: ly + frame.offsetHeight / 2 };
}

// Centre of the life number, in frame coordinates.
function lifeCenter(view) {
  const z = view.lifeZone;
  return { x: z.offsetLeft + z.offsetWidth / 2, y: z.offsetTop + z.offsetHeight / 2, r: Math.min(z.offsetWidth, z.offsetHeight) / 2 };
}

const BLOOD = ['#7a0000', '#9b0a0a', '#5c0000', '#b3120f'];
export const SAUCE = { palette: ['#c8661c', '#a8300e', '#e8873a', '#8a2a0a'], core: '#9a2a0e' };

// ---------- blood splash (life lost on a tap) ----------
export function bloodSplash(frame, x, y, size = 1, { sparks = false, palette = BLOOD, core = '#6d0000' } = {}) {
  const { svg } = makeLayer(frame);
  const base = 26 * size;
  const g = svgEl('g', {}, svg);
  const n = Math.round(10 * size + 6);
  for (let i = 0; i < n; i++) {
    const ang = rand(0, Math.PI * 2);
    const dist = rand(base * 0.3, base * 1.6);
    const r = rand(1.5, 5) * Math.sqrt(size);
    const c = svgEl('circle', { cx: x, cy: y, r, fill: sparks ? '#ffb347' : palette[i % palette.length] }, g);
    c.animate(
      [
        { transform: 'translate(0,0) scale(0.4)', opacity: 1 },
        { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(1)`, opacity: 1, offset: 0.25 },
        { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist + 8}px) scale(0.9)`, opacity: 0 },
      ],
      { duration: 900, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }
    );
  }
  if (!sparks) {
    // central splat blob with drips
    const blob = svgEl('path', { d: splatPath(x, y, base * 0.55), fill: core, opacity: 0.9 }, g);
    blob.animate([{ transform: 'scale(0.2)', opacity: 0.95 }, { transform: 'scale(1)', opacity: 0.9, offset: 0.15 }, { opacity: 0 }], {
      duration: 1100,
      fill: 'forwards',
      easing: 'ease-out',
    }).finished.catch(() => {});
    blob.style.transformOrigin = `${x}px ${y}px`;
    blob.style.transformBox = 'view-box';
    for (let i = 0; i < 3; i++) {
      const dx = x + rand(-base * 0.4, base * 0.4);
      const drip = svgEl('rect', { x: dx - 1.5, y, width: 3, height: 6, rx: 1.5, fill: core }, g);
      drip.animate([{ transform: 'translateY(0) scaleY(1)', opacity: 0.9 }, { transform: `translateY(${rand(10, 26)}px) scaleY(2.5)`, opacity: 0 }], {
        duration: 1000,
        delay: 150,
        easing: 'ease-in',
        fill: 'forwards',
      });
    }
  }
  setTimeout(() => svg.remove(), 1300);
}

function splatPath(x, y, r) {
  const pts = 14;
  let d = '';
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const rr = r * (i % 2 ? rand(0.45, 0.7) : rand(0.85, 1.35));
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1);
  }
  return d + 'Z';
}

// ---------- heart (life gained) ----------
export function heartFloat(frame, x, y) {
  const { svg } = makeLayer(frame);
  const s = Math.max(22, Math.min(frame.offsetWidth, frame.offsetHeight) * 0.16);
  const g = svgEl('g', { transform: `translate(${x} ${y})` }, svg);
  const inner = svgEl('g', {}, g);
  svgEl('path', { d: heartPath(s * 1.25), fill: '#ff3a4a', opacity: 0.25 }, inner);
  svgEl('path', { d: heartPath(s), fill: '#d0182c', stroke: '#ffb0b8', 'stroke-width': 1.5 }, inner);
  inner.animate(
    [
      { transform: 'translateY(0) scale(0.3)', opacity: 0 },
      { transform: 'translateY(-6px) scale(1.15)', opacity: 1, offset: 0.2 },
      { transform: 'translateY(-14px) scale(1)', opacity: 1, offset: 0.45 },
      { transform: `translateY(-${s * 1.6}px) scale(0.8)`, opacity: 0 },
    ],
    { duration: 950, easing: 'ease-out', fill: 'forwards' }
  );
  setTimeout(() => svg.remove(), 1000);
}

function heartPath(s) {
  const h = s / 2;
  return `M0 ${h * 0.7} C ${-h * 1.4} ${-h * 0.2}, ${-h * 0.7} ${-h * 1.3}, 0 ${-h * 0.45} C ${h * 0.7} ${-h * 1.3}, ${h * 1.4} ${-h * 0.2}, 0 ${h * 0.7} Z`;
}

// ---------- character attacks (quick damage) ----------
// Returns a controller with skip(). onHit is called exactly once, when the
// blow lands (or immediately on skip), so the board can show the new total.
export function playAttack(view, attackerAvatarId, amount, onHit, { blood = true } = {}) {
  const frame = view.frame;
  const av = getAvatar(attackerAvatarId);
  const cls = av.cls;
  const { svg, w, h } = makeLayer(frame);
  svg.classList.add('fx-attack');
  const L = lifeCenter(view);
  const S = Math.max(48, Math.min(h * 0.42, w * 0.3)); // character size
  const anims = [];
  const timers = [];
  const extra = [];
  let hitDone = false;
  let finished = false;

  const A = (el, kf, opts) => {
    const a = el.animate(kf, { fill: 'forwards', ...opts });
    anims.push(a);
    return a;
  };
  const later = (ms, fn) => timers.push(setTimeout(fn, ms));

  // character: avatar medallion plus a class weapon
  const ch = document.createElement('div');
  ch.className = `fx-char fx-${cls}`;
  ch.style.width = ch.style.height = S + 'px';
  ch.innerHTML = `<img src="${avatarUrl(av.id)}" alt=""><span class="fx-weapon">${weaponSvg(cls)}</span>`;
  frame.appendChild(ch);
  extra.push(ch);

  const startX = -S * 1.1;
  const y = L.y - S / 2;
  const standX = Math.max(4, L.x - L.r * 0.9 - S);
  const HIT = cls === 'mage' || cls === 'fairy' ? 520 : 560; // ms until the blow lands
  const big = amount >= 5;

  // walk on with a bob
  const walk = [];
  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    walk.push({ transform: `translate(${startX + (standX - startX) * p}px, ${y - (i % 2 ? S * 0.06 : 0)}px) rotate(${i % 2 ? -4 : 4}deg)`, offset: p * 0.6 });
  }
  if ((cls === 'warrior' || cls === 'soldier') && big) {
    // leap over the number and cleave down
    walk.push({ transform: `translate(${L.x - S / 2}px, ${y - S * 0.9}px) rotate(-12deg) scale(1.1)`, offset: 0.85 });
    walk.push({ transform: `translate(${L.x - S / 2}px, ${y - S * 0.1}px) rotate(8deg) scale(1.05)`, offset: 1 });
  } else if (cls === 'zombie' && big) {
    walk.push({ transform: `translate(${standX - S * 0.15}px, ${y}px) rotate(-10deg)`, offset: 0.8 });
    walk.push({ transform: `translate(${L.x - S * 0.6}px, ${y}px) rotate(14deg) scale(1.15)`, offset: 1 });
  } else {
    walk.push({ transform: `translate(${standX - S * 0.08}px, ${y}px) rotate(-8deg)`, offset: 0.82 }); // wind up
    walk.push({ transform: `translate(${standX + S * 0.12}px, ${y}px) rotate(10deg)`, offset: 1 }); // strike
  }
  A(ch, walk, { duration: HIT, easing: 'linear' });
  // leave
  later(HIT + 380, () => {
    if (!finished) A(ch, [{ opacity: 1 }, { opacity: 0, transform: `translate(${startX}px, ${y}px)` }], { duration: 380, easing: 'ease-in', composite: 'replace' });
  });

  const handX = standX + S * 0.9;
  const ctx = { svg, A, later, L, S, w, h, HIT, handX, handY: L.y, amount, view, blood, extra };
  EFFECTS[cls](ctx);

  later(HIT, () => {
    if (hitDone) return;
    hitDone = true;
    crack(ctx);
    shake(ctx, amount);
    if (cls === 'bean') bloodSplash(frame, L.x + rand(-L.r * 0.3, L.r * 0.3), L.y, 0.8 + amount * 0.3, SAUCE);
    else if (cls !== 'mage' && cls !== 'fairy' && blood) bloodSplash(frame, L.x + rand(-L.r * 0.3, L.r * 0.3), L.y, 0.6 + amount * 0.25);
    onHit();
  });

  const total = HIT + 800;
  const finish = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    anims.forEach((a) => a.cancel());
    svg.remove();
    extra.forEach((e) => e.remove());
    view.lifeNum.style.opacity = '';
    view.lifeNum.style.transform = '';
    if (!hitDone) {
      hitDone = true;
      onHit();
    }
  };
  later(total, finish);
  return { skip: finish, done: () => finished };
}

function weaponSvg(cls) {
  if (cls === 'mage')
    return `<svg viewBox="0 0 40 40"><path d="M8 38 L30 6" stroke="#3b2618" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="5" r="5" fill="#ff7a1a" opacity=".5"/><circle cx="31" cy="5" r="2.6" fill="#ffe0a0"/></svg>`;
  if (cls === 'warrior')
    return `<svg viewBox="0 0 40 40"><path d="M6 36 L32 4 L36 8 L10 38 Z" fill="#9b968e" stroke="#3a3530"/><path d="M4 28 L14 38" stroke="#5a3e28" stroke-width="3"/></svg>`;
  if (cls === 'bean')
    return `<svg viewBox="0 0 40 40"><path d="M8 36 L26 10" stroke="#b8bcc0" stroke-width="3" stroke-linecap="round"/><path d="M24 12 l-2 -9 M27 13 l1 -9 M30 15 l4 -8" stroke="#b8bcc0" stroke-width="2" stroke-linecap="round"/></svg>`;
  if (cls === 'fairy')
    return `<svg viewBox="0 0 40 40"><path d="M8 38 L28 10" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="8" r="7" fill="#8ff8ff" opacity=".35"/><path d="M29 2 l2 4 l4 0 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 0 z" fill="#eaffff"/></svg>`;
  if (cls === 'soldier')
    return `<svg viewBox="0 0 40 40"><path d="M6 36 L32 4 L36 8 L10 38 Z" fill="#b8bcc0" stroke="#3a3530"/><path d="M4 28 L14 38" stroke="#8a8e92" stroke-width="3"/><circle cx="6" cy="37" r="2.5" fill="#a8acb0"/></svg>`;
  return `<svg viewBox="0 0 40 40"><path d="M8 34 C10 20 16 14 22 12 L24 4 L26 12 L30 6 L30 14 L36 10 L32 18 C30 26 22 32 8 34 Z" fill="#6e7e58" stroke="#2a3020"/></svg>`;
}

function crack(ctx) {
  const { svg, L, A } = ctx;
  const g = svgEl('g', { stroke: '#f4e6c8', 'stroke-width': 1.6, fill: 'none', 'stroke-linecap': 'round', opacity: 0.9 }, svg);
  const n = 3 + ctx.amount;
  for (let i = 0; i < n; i++) {
    let x = L.x + rand(-6, 6);
    let y = L.y + rand(-6, 6);
    let d = `M${x} ${y}`;
    const ang = rand(0, Math.PI * 2);
    const len = L.r * rand(0.4, 0.9);
    for (let s = 1; s <= 4; s++) {
      x += Math.cos(ang + rand(-0.5, 0.5)) * (len / 4);
      y += Math.sin(ang + rand(-0.5, 0.5)) * (len / 4);
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    svgEl('path', { d }, g);
  }
  A(g, [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 650 });
}

function shake(ctx, amount) {
  const z = ctx.view.lifeZone;
  const m = 2 + amount * 2;
  ctx.A(z, [
    { transform: 'translate(0,0)' },
    { transform: `translate(${-m}px, ${m / 2}px)` },
    { transform: `translate(${m}px, ${-m / 2}px)` },
    { transform: `translate(${-m / 2}px, ${-m}px)` },
    { transform: 'translate(0,0)' },
  ], { duration: 260, fill: 'none' });
}

function slashLine(ctx, x1, y1, x2, y2, delay, width = 6, color = '#fff') {
  const { svg, A } = ctx;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const g = svgEl('g', {}, svg);
  svgEl('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: '#b3120f', 'stroke-width': width * 2, 'stroke-linecap': 'round', opacity: 0.6 }, g);
  svgEl('path', { d: `M${x1} ${y1} L${x2} ${y2}`, stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' }, g);
  g.querySelectorAll('path').forEach((p) => {
    p.setAttribute('stroke-dasharray', len);
    p.setAttribute('stroke-dashoffset', len);
    A(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 120, delay, easing: 'ease-out' });
  });
  A(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: delay + 150 });
  return g;
}

function splitNumber(ctx, pieces, delay) {
  const { view, A, extra, later } = ctx;
  later(delay, () => {
    const text = view.lifeNum.textContent;
    const clips =
      pieces === 2
        ? [['inset(0 50% 0 0)', -1, 0], ['inset(0 0 0 50%)', 1, 0]]
        : [['inset(0 50% 50% 0)', -1, -1], ['inset(0 0 50% 50%)', 1, -1], ['inset(50% 50% 0 0)', -1, 1], ['inset(50% 0 0 50%)', 1, 1]];
    view.lifeNum.style.opacity = '0';
    const d = ctx.L.r * 0.5;
    clips.forEach(([clip, sx, sy]) => {
      const el = document.createElement('div');
      el.className = 'life life-piece';
      el.textContent = text;
      el.style.clipPath = clip;
      view.lifeZone.appendChild(el);
      extra.push(el);
      A(el, [
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${sx * d}px, ${sy * d * 0.6 + 10}px) rotate(${sx * 14}deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${sx * d * 1.2}px, ${sy * d * 0.6 + 30}px) rotate(${sx * 20}deg)`, opacity: 0 },
      ], { duration: 650, easing: 'ease-out' });
    });
    later(420, () => (view.lifeNum.style.opacity = ''));
  });
}

function sparks(ctx, x, y, color, count, delay, spread = 1) {
  const { svg, A } = ctx;
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2);
    const d = rand(10, 40) * spread;
    const c = svgEl('circle', { cx: x, cy: y, r: rand(1, 3), fill: color }, svg);
    A(c, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`, opacity: 0 }], {
      duration: rand(300, 600),
      delay,
      easing: 'ease-out',
    });
  }
}

function glowDefs(svg, id, inner, outer) {
  const defs = svgEl('defs', {}, svg);
  const rg = svgEl('radialGradient', { id }, defs);
  svgEl('stop', { offset: '0', 'stop-color': inner }, rg);
  svgEl('stop', { offset: '1', 'stop-color': outer, 'stop-opacity': 0 }, rg);
  const blur = svgEl('filter', { id: id + 'b', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
  svgEl('feGaussianBlur', { stdDeviation: 3 }, blur);
}

let gid = 0;

const EFFECTS = {
  mage(ctx) {
    const { svg, A, L, HIT, handX, handY, amount, h, later } = ctx;
    const id = 'mg' + gid++;
    glowDefs(svg, id, amount >= 4 ? '#c070ff' : '#ffd27a', amount >= 4 ? '#2a0040' : '#ff5a00');
    const launch = HIT - 200;
    if (amount === 1 || amount === 2) {
      // ember flick / hex bolt
      const r = amount === 1 ? 5 : 10;
      const color = amount === 1 ? '#ff9a3a' : '#b04cff';
      const b = svgEl('g', {}, svg);
      svgEl('circle', { cx: 0, cy: 0, r: r * 2.2, fill: `url(#${id})`, opacity: 0.7 }, b);
      svgEl('circle', { cx: 0, cy: 0, r, fill: color }, b);
      svgEl('circle', { cx: 0, cy: 0, r: r * 0.45, fill: '#fff6e0' }, b);
      A(b, [{ transform: `translate(${handX}px, ${handY - 20}px)`, opacity: 0 }, { transform: `translate(${handX}px, ${handY - 20}px)`, opacity: 1, offset: 0.01 }, { transform: `translate(${L.x}px, ${L.y}px)`, opacity: 1 }], {
        duration: 200,
        delay: launch,
        easing: 'ease-in',
      });
      A(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 100, delay: HIT });
      sparks(ctx, L.x, L.y, color, 10 + amount * 6, HIT, amount);
      if (amount === 2) ring(ctx, L.x, L.y, color, HIT, L.r * 0.9);
    } else if (amount === 3) {
      // chain of crackling lightning
      for (let k = 0; k < 3; k++) {
        const pts = [[handX, handY - 20]];
        const segs = 7;
        for (let i = 1; i < segs; i++) {
          const p = i / segs;
          pts.push([handX + (L.x - handX) * p + rand(-10, 10), handY - 20 + (L.y - handY + 20) * p + rand(-24, 24)]);
        }
        pts.push([L.x + rand(-L.r * 0.3, L.r * 0.3), L.y + rand(-10, 10)]);
        const d = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L');
        const g = svgEl('g', { opacity: 0 }, svg);
        svgEl('path', { d, stroke: '#8fd0ff', 'stroke-width': 6, fill: 'none', opacity: 0.4, filter: `url(#${id}b)` }, g);
        svgEl('path', { d, stroke: '#eaf6ff', 'stroke-width': 2, fill: 'none' }, g);
        A(g, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0 }], { duration: 420, delay: launch + 100 + k * 60 });
      }
      flash(ctx, '#bfe6ff', HIT);
      sparks(ctx, L.x, L.y, '#cfefff', 24, HIT, 2);
    } else if (amount === 4) {
      // shadow tendrils wrap and crush the number
      for (let k = 0; k < 6; k++) {
        const fromLeft = k % 2 === 0;
        const sx = fromLeft ? L.x - L.r * 1.6 : L.x + L.r * 1.6;
        const sy = h + 10;
        const tx = L.x + rand(-L.r * 0.5, L.r * 0.5);
        const ty = L.y + rand(-L.r * 0.4, L.r * 0.4);
        const d = `M${sx} ${sy} C ${sx} ${L.y}, ${fromLeft ? tx - L.r : tx + L.r} ${ty - L.r}, ${tx} ${ty} S ${tx + (fromLeft ? 20 : -20)} ${ty + 20}, ${tx} ${ty + 10}`;
        const p = svgEl('path', { d, stroke: '#1a0624', 'stroke-width': rand(6, 11), fill: 'none', 'stroke-linecap': 'round' }, svg);
        const p2 = svgEl('path', { d, stroke: '#9a40ff', 'stroke-width': 1.5, fill: 'none', opacity: 0.8 }, svg);
        [p, p2].forEach((el) => {
          el.setAttribute('pathLength', 100);
          el.setAttribute('stroke-dasharray', 100);
          A(el, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 330, delay: launch - 120 + k * 25, easing: 'ease-out' });
          A(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: HIT + 250 });
        });
      }
      A(ctx.view.lifeNum, [{ transform: 'scale(1,1)' }, { transform: 'scale(0.7,0.55)' }, { transform: 'scale(1.08,1.08)' }, { transform: 'scale(1,1)' }], { duration: 650, delay: HIT - 100, fill: 'none' });
    } else {
      // pillar of black fire
      const pw = L.r * 1.5;
      const g = svgEl('g', {}, svg);
      const defs = svgEl('defs', {}, g);
      const lg = svgEl('linearGradient', { id: id + 'p', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
      [['0', '#ff6a00', 0], ['0.18', '#3a0050', 0.9], ['0.5', '#050008', 1], ['0.82', '#3a0050', 0.9], ['1', '#ff6a00', 0]].forEach(([o, c, op]) =>
        svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': op }, lg)
      );
      const rect = svgEl('rect', { x: L.x - pw / 2, y: -20, width: pw, height: h + 40, fill: `url(#${id}p)` }, g);
      rect.style.transformOrigin = `${L.x}px ${h}px`;
      rect.style.transformBox = 'view-box';
      A(rect, [{ transform: 'scaleX(0.05)', opacity: 0 }, { transform: 'scaleX(1.1)', opacity: 1, offset: 0.25 }, { transform: 'scaleX(0.9)', opacity: 1, offset: 0.5 }, { transform: 'scaleX(1)', opacity: 1, offset: 0.75 }, { transform: 'scaleX(0.3)', opacity: 0 }], {
        duration: 850,
        delay: HIT - 150,
      });
      for (let i = 0; i < 16; i++) {
        const fx = L.x + rand(-pw / 2, pw / 2);
        const f = svgEl('path', { d: `M${fx} ${h} q ${rand(-8, 8)} -20 0 -40 q ${rand(-8, 8)} 20 0 40 z`, fill: i % 3 ? '#14001c' : '#ff7a1a' }, g);
        A(f, [{ transform: 'translateY(0)', opacity: 0.9 }, { transform: `translateY(-${h + 40}px)`, opacity: 0 }], { duration: rand(500, 800), delay: HIT - 150 + rand(0, 300), easing: 'ease-in' });
      }
      flash(ctx, '#2a0040', HIT);
      sparks(ctx, L.x, L.y, '#ff7a1a', 30, HIT, 3);
    }
  },

  warrior(ctx) {
    const { L, HIT, amount, later } = ctx;
    const r = L.r;
    if (amount === 1) {
      // pommel jab
      impact(ctx, L.x - r * 0.2, L.y, HIT, r * 0.5);
      sparks(ctx, L.x - r * 0.2, L.y, '#ffd27a', 12, HIT);
    } else if (amount === 2) {
      slashLine(ctx, L.x - r * 1.1, L.y - r * 0.8, L.x + r * 1.1, L.y + r * 0.8, HIT - 60, 6);
      sparks(ctx, L.x, L.y, '#fff', 14, HIT);
    } else if (amount === 3) {
      slashLine(ctx, L.x - r * 1.1, L.y - r * 0.8, L.x + r * 1.1, L.y + r * 0.8, HIT - 90, 6);
      slashLine(ctx, L.x + r * 1.1, L.y - r * 0.8, L.x - r * 1.1, L.y + r * 0.8, HIT - 10, 6);
      sparks(ctx, L.x, L.y, '#fff', 22, HIT, 1.5);
    } else if (amount === 4) {
      // shield bash, then a slash
      const g = svgEl('g', {}, ctx.svg);
      const s = r * 0.9;
      svgEl('path', { d: `M0 ${-s} L${s * 0.8} ${-s * 0.7} L${s * 0.7} ${s * 0.2} Q0 ${s * 1.1} ${-s * 0.7} ${s * 0.2} L${-s * 0.8} ${-s * 0.7} Z`, fill: '#5a3e28', stroke: '#9b968e', 'stroke-width': 4 }, g);
      svgEl('path', { d: `M0 ${-s * 0.6} L0 ${s * 0.6} M${-s * 0.5} ${-s * 0.1} L${s * 0.5} ${-s * 0.1}`, stroke: '#9b968e', 'stroke-width': 5 }, g);
      ctx.A(g, [
        { transform: `translate(${L.x - r * 1.2}px, ${L.y}px) scale(0.6)`, opacity: 0 },
        { transform: `translate(${L.x - r * 0.2}px, ${L.y}px) scale(1.15)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${L.x - r * 0.3}px, ${L.y}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${L.x - r * 1.4}px, ${L.y}px) scale(0.8)`, opacity: 0 },
      ], { duration: 600, delay: HIT - 180 });
      later(HIT, () => impact(ctx, L.x, L.y, 0, r * 0.8));
      slashLine(ctx, L.x - r * 1.2, L.y + r * 0.7, L.x + r * 1.2, L.y - r * 0.7, HIT + 230, 7);
    } else {
      // leaping overhead cleave that splits the number
      slashLine(ctx, L.x, L.y - r * 1.6, L.x, L.y + r * 1.6, HIT - 70, 9);
      splitNumber(ctx, 2, HIT);
      sparks(ctx, L.x, L.y, '#fff', 30, HIT, 2.5);
      flash(ctx, '#ffffff', HIT);
    }
  },

  zombie(ctx) {
    const { L, HIT, amount, later, svg, A, h } = ctx;
    const r = L.r;
    const claw = (cx, cy, angle, delay, n = 3) => {
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * r * 0.22;
        const a = (angle * Math.PI) / 180;
        const px = -Math.sin(a) * off;
        const py = Math.cos(a) * off;
        const dx = Math.cos(a) * r * 1.0;
        const dy = Math.sin(a) * r * 1.0;
        slashLine(ctx, cx + px - dx, cy + py - dy, cx + px + dx, cy + py + dy, delay + i * 25, 4, '#ffd0c0');
      }
    };
    if (amount === 1) {
      claw(L.x, L.y, 30, HIT - 60);
    } else if (amount === 2) {
      // bite: jaws close on the number
      const jaw = (top) => {
        const g = svgEl('g', {}, svg);
        const w = r * 2.2;
        let d = `M${-w / 2} 0 `;
        const teeth = 7;
        for (let i = 0; i <= teeth; i++) {
          const x = -w / 2 + (w / teeth) * i;
          d += `L${x} 0 L${x + w / teeth / 2} ${top ? 18 : -18} `;
        }
        d += `L${w / 2} 0 L${w / 2} ${top ? -r * 0.5 : r * 0.5} L${-w / 2} ${top ? -r * 0.5 : r * 0.5} Z`;
        svgEl('path', { d, fill: '#d8ceb0', stroke: '#3a1414', 'stroke-width': 2 }, g);
        A(g, [
          { transform: `translate(${L.x}px, ${L.y + (top ? -r * 1.6 : r * 1.6)}px)`, opacity: 0 },
          { transform: `translate(${L.x}px, ${L.y + (top ? -r * 0.15 : r * 0.15)}px)`, opacity: 1, offset: 0.4 },
          { transform: `translate(${L.x}px, ${L.y + (top ? -r * 0.15 : r * 0.15)}px)`, opacity: 1, offset: 0.7 },
          { transform: `translate(${L.x}px, ${L.y + (top ? -r * 1.2 : r * 1.2)}px)`, opacity: 0 },
        ], { duration: 560, delay: HIT - 220, easing: 'ease-in' });
      };
      jaw(true);
      jaw(false);
    } else if (amount === 3) {
      claw(L.x - r * 0.25, L.y, 35, HIT - 80);
      claw(L.x + r * 0.25, L.y, 145, HIT + 20);
    } else if (amount === 4) {
      // hands burst from the ground and drag the number down
      for (let k = 0; k < 3; k++) {
        const hx = L.x + (k - 1) * r * 0.7;
        const g = svgEl('g', {}, svg);
        const s = r * 0.35;
        svgEl('path', {
          d: `M${-s * 0.5} ${s * 3} L${-s * 0.5} 0 L${-s * 0.7} ${-s * 1.1} L${-s * 0.4} ${-s * 1.1} L${-s * 0.25} ${-s * 0.3} L${-s * 0.15} ${-s * 1.4} L${s * 0.15} ${-s * 1.4} L${s * 0.15} ${-s * 0.3} L${s * 0.35} ${-s * 1.2} L${s * 0.6} ${-s * 1.1} L${s * 0.5} 0 L${s * 0.5} ${s * 3} Z`,
          fill: '#5c6a48',
          stroke: '#1c2014',
          'stroke-width': 2,
        }, g);
        A(g, [
          { transform: `translate(${hx}px, ${h + s * 2}px)` },
          { transform: `translate(${hx}px, ${L.y + r * 0.2}px)`, offset: 0.45 },
          { transform: `translate(${hx}px, ${L.y + r * 0.5}px)`, offset: 0.7 },
          { transform: `translate(${hx}px, ${h + s * 2}px)` },
        ], { duration: 800, delay: HIT - 300 + k * 50, easing: 'ease-in-out' });
      }
      A(ctx.view.lifeNum, [{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: 0.35 }, { transform: `translateY(${r * 0.45}px) scale(0.9)`, offset: 0.65 }, { transform: 'translateY(0)' }], { duration: 800, delay: HIT - 300, fill: 'none' });
      later(HIT, () => {
        ctx.blood && bloodSplash(ctx.view.frame, L.x, L.y + r * 0.6, 1.4);
      });
    } else {
      // full lunge that tears the number apart
      claw(L.x, L.y, 60, HIT - 60, 4);
      claw(L.x, L.y, 120, HIT - 20, 4);
      splitNumber(ctx, 4, HIT);
      later(HIT + 60, () => ctx.blood && bloodSplash(ctx.view.frame, L.x, L.y, 2.2));
    }
  },

  bean(ctx) {
    const { svg, A, L, HIT, handX, handY, amount, h, later } = ctx;
    const r = L.r;
    const bean = (x0, y0, x1, y1, delay, size = 1) => {
      const g = svgEl('g', {}, svg);
      svgEl('ellipse', { cx: 0, cy: 0, rx: 7 * size, ry: 4.5 * size, fill: '#c8661c', stroke: '#6a2a08', 'stroke-width': 1 }, g);
      svgEl('ellipse', { cx: -2 * size, cy: -1.5 * size, rx: 2.5 * size, ry: 1.2 * size, fill: '#ffd8a8', opacity: 0.8 }, g);
      A(g, [
        { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 30}px) rotate(200deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${x1}px, ${y1}px) rotate(400deg)`, opacity: 1 },
      ], { duration: 220, delay, easing: 'ease-in' });
      A(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: delay + 220 });
      later(delay + 220, () => ctx.blood !== false && bloodSplash(ctx.view.frame, x1, y1, 0.5 * size, SAUCE));
    };
    if (amount === 1) {
      bean(handX, handY - 20, L.x, L.y, HIT - 220);
    } else if (amount === 2) {
      // sauce squirt
      const d = `M${handX} ${handY - 10} Q ${(handX + L.x) / 2} ${L.y - r} ${L.x} ${L.y}`;
      const p = svgEl('path', { d, stroke: '#b8400e', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': 100 }, svg);
      A(p, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 200, delay: HIT - 200, easing: 'ease-in' });
      A(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: HIT + 150 });
    } else if (amount === 3) {
      for (let k = 0; k < 5; k++) bean(handX, handY - 20, L.x + rand(-r * 0.6, r * 0.6), L.y + rand(-r * 0.4, r * 0.4), HIT - 240 + k * 40);
    } else if (amount === 4) {
      // the tin comes down on the number
      const g = svgEl('g', {}, svg);
      const cw = r * 1.2;
      const ch = r * 1.4;
      svgEl('rect', { x: -cw / 2, y: -ch / 2, width: cw, height: ch, rx: 4, fill: '#7a7c80', stroke: '#2a2a2e', 'stroke-width': 2 }, g);
      svgEl('rect', { x: -cw / 2, y: -ch * 0.15, width: cw, height: ch * 0.4, fill: '#7a1a10' }, g);
      svgEl('rect', { x: -cw / 2, y: -ch / 2, width: cw, height: 6, fill: '#a8aaae' }, g);
      svgEl('rect', { x: -cw / 2, y: ch / 2 - 6, width: cw, height: 6, fill: '#a8aaae' }, g);
      A(g, [
        { transform: `translate(${L.x}px, ${-ch}px) rotate(-20deg)`, opacity: 1 },
        { transform: `translate(${L.x}px, ${L.y}px) rotate(0deg) scale(1.1, 0.85)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${L.x}px, ${L.y}px) rotate(4deg) scale(1)`, opacity: 1, offset: 0.8 },
        { transform: `translate(${L.x + r * 1.5}px, ${h + ch}px) rotate(40deg)`, opacity: 0 },
      ], { duration: 700, delay: HIT - 380, easing: 'ease-in' });
      later(HIT, () => bloodSplash(ctx.view.frame, L.x, L.y + r * 0.5, 1.8, SAUCE));
    } else {
      // tidal wave of beans and sauce
      const wave = svgEl('path', { d: `M0 ${h} L0 ${h * 0.55} Q ${ctx.w * 0.25} ${h * 0.3} ${ctx.w * 0.5} ${h * 0.5} T ${ctx.w} ${h * 0.45} L ${ctx.w} ${h} Z`, fill: '#a8300e', opacity: 0.92 }, svg);
      A(wave, [{ transform: `translateY(${h}px)` }, { transform: `translateY(${-h * 0.35}px)`, offset: 0.45 }, { transform: `translateY(${-h * 0.2}px)`, offset: 0.7 }, { transform: `translateY(${h}px)` }], { duration: 900, delay: HIT - 300, easing: 'ease-out' });
      for (let k = 0; k < 14; k++) bean(rand(0, ctx.w), h + 10, L.x + rand(-r, r), L.y + rand(-r * 0.6, r * 0.6), HIT - 260 + k * 18, rand(0.8, 1.4));
      splitNumber(ctx, 4, HIT);
    }
  },

  fairy(ctx) {
    const { svg, A, L, HIT, handX, handY, amount, h, later } = ctx;
    const r = L.r;
    const id = 'fy' + gid++;
    glowDefs(svg, id, '#eaffff', '#8ff8ff');
    const star = (x, y, size, color, delay, dur = 500) => {
      const g = svgEl('g', {}, svg);
      const s5 = size;
      svgEl('circle', { cx: 0, cy: 0, r: s5 * 1.6, fill: `url(#${id})`, opacity: 0.6 }, g);
      svgEl('path', { d: `M0 ${-s5} L${s5 * 0.25} ${-s5 * 0.25} L${s5} 0 L${s5 * 0.25} ${s5 * 0.25} L0 ${s5} L${-s5 * 0.25} ${s5 * 0.25} L${-s5} 0 L${-s5 * 0.25} ${-s5 * 0.25} Z`, fill: color }, g);
      A(g, [{ transform: `translate(${x}px, ${y}px) scale(0) rotate(0deg)`, opacity: 1 }, { transform: `translate(${x}px, ${y}px) scale(1) rotate(90deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(${x}px, ${y}px) scale(0.2) rotate(180deg)`, opacity: 0 }], { duration: dur, delay });
    };
    if (amount === 1) {
      // pixie dust sprinkled on the number
      for (let k = 0; k < 14; k++) star(L.x + rand(-r * 0.8, r * 0.8), L.y + rand(-r * 0.7, r * 0.5), rand(3, 6), '#eaffff', HIT - 200 + k * 20);
    } else if (amount === 2) {
      // wand bolt
      const g = svgEl('g', {}, svg);
      svgEl('circle', { cx: 0, cy: 0, r: 16, fill: `url(#${id})` }, g);
      svgEl('circle', { cx: 0, cy: 0, r: 5, fill: '#fff' }, g);
      A(g, [{ transform: `translate(${handX}px, ${handY - 24}px)` }, { transform: `translate(${L.x}px, ${L.y}px)` }], { duration: 200, delay: HIT - 200, easing: 'ease-in' });
      A(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: HIT });
      ring(ctx, L.x, L.y, '#8ff8ff', HIT, r);
      sparks(ctx, L.x, L.y, '#eaffff', 18, HIT, 1.5);
    } else if (amount === 3) {
      // a swarm of angry motes
      for (let k = 0; k < 10; k++) {
        const g = svgEl('circle', { cx: 0, cy: 0, r: 4, fill: k % 2 ? '#8ff8ff' : '#e0d0ff' }, svg);
        const a = rand(0, Math.PI * 2);
        A(g, [
          { transform: `translate(${handX}px, ${handY - 20}px)` },
          { transform: `translate(${L.x + Math.cos(a) * r}px, ${L.y + Math.sin(a) * r * 0.7}px)`, offset: 0.6 },
          { transform: `translate(${L.x + rand(-8, 8)}px, ${L.y + rand(-8, 8)}px)` },
        ], { duration: 360, delay: HIT - 360 + k * 10, easing: 'ease-in-out' });
        A(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: HIT + 10 });
      }
      flash(ctx, '#bff4ff', HIT);
      sparks(ctx, L.x, L.y, '#eaffff', 24, HIT, 2);
    } else if (amount === 4) {
      // thorny vines wrap and squeeze
      for (let k = 0; k < 5; k++) {
        const fromLeft = k % 2 === 0;
        const sx = fromLeft ? L.x - r * 1.5 : L.x + r * 1.5;
        const tx = L.x + rand(-r * 0.5, r * 0.5);
        const ty = L.y + rand(-r * 0.4, r * 0.4);
        const d = `M${sx} ${h + 10} C ${sx} ${L.y}, ${fromLeft ? tx - r : tx + r} ${ty - r}, ${tx} ${ty} S ${tx + (fromLeft ? 20 : -20)} ${ty + 20}, ${tx} ${ty + 10}`;
        const vine = svgEl('path', { d, stroke: '#2a5a2a', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': 100 }, svg);
        const thorns = svgEl('path', { d, stroke: '#9ad08a', 'stroke-width': 4, fill: 'none', pathLength: 100, 'stroke-dasharray': '1 6' }, svg);
        A(vine, [{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: 330, delay: HIT - 330 + k * 25, easing: 'ease-out' });
        A(thorns, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: HIT - 100 });
        [vine, thorns].forEach((el) => A(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: HIT + 280 }));
      }
      A(ctx.view.lifeNum, [{ transform: 'scale(1,1)' }, { transform: 'scale(0.7,0.6)' }, { transform: 'scale(1.06,1.06)' }, { transform: 'scale(1,1)' }], { duration: 650, delay: HIT - 100, fill: 'none' });
      later(HIT, () => ctx.blood && bloodSplash(ctx.view.frame, L.x, L.y, 1));
    } else {
      // starfall: a moonbeam and falling stars
      const beam = svgEl('rect', { x: L.x - r * 0.75, y: -20, width: r * 1.5, height: h + 40, fill: `url(#${id})`, opacity: 0 }, svg);
      A(beam, [{ opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { opacity: 0.7, offset: 0.7 }, { opacity: 0 }], { duration: 850, delay: HIT - 150 });
      for (let k = 0; k < 10; k++) {
        const g = svgEl('path', { d: 'M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z', fill: '#fff' }, svg);
        const x = L.x + rand(-r, r);
        A(g, [{ transform: `translate(${x}px, -20px)` }, { transform: `translate(${x + rand(-10, 10)}px, ${L.y + rand(-10, 10)}px)` }], { duration: 300, delay: HIT - 300 + k * 25, easing: 'ease-in' });
        A(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: HIT + k * 25 });
      }
      flash(ctx, '#eaffff', HIT);
      sparks(ctx, L.x, L.y, '#eaffff', 30, HIT, 3);
      splitNumber(ctx, 2, HIT);
    }
  },

  soldier(ctx) {
    const { svg, A, L, HIT, amount, later } = ctx;
    const r = L.r;
    const shield = (delay) => {
      const g = svgEl('g', {}, svg);
      const s = r * 0.8;
      svgEl('circle', { cx: 0, cy: 0, r: s, fill: '#5a3a20', stroke: '#9ea2a6', 'stroke-width': 5 }, g);
      svgEl('path', { d: `M0 ${-s} L0 ${s} M${-s} 0 L${s} 0`, stroke: '#3e2814', 'stroke-width': 2 }, g);
      svgEl('circle', { cx: 0, cy: 0, r: s * 0.25, fill: '#b8bcc0' }, g);
      A(g, [
        { transform: `translate(${L.x - r * 1.3}px, ${L.y}px) scale(0.6)`, opacity: 0 },
        { transform: `translate(${L.x - r * 0.2}px, ${L.y}px) scale(1.15)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${L.x - r * 0.3}px, ${L.y}px) scale(1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${L.x - r * 1.4}px, ${L.y}px) scale(0.8)`, opacity: 0 },
      ], { duration: 560, delay });
    };
    if (amount === 1) {
      shield(HIT - 200);
      later(HIT, () => impact(ctx, L.x, L.y, 0, r * 0.6));
    } else if (amount === 2) {
      slashLine(ctx, L.x - r * 1.1, L.y + r * 0.8, L.x + r * 1.1, L.y - r * 0.8, HIT - 60, 6);
      sparks(ctx, L.x, L.y, '#fff', 14, HIT);
    } else if (amount === 3) {
      slashLine(ctx, L.x - r * 1.2, L.y - r * 0.3, L.x + r * 1.2, L.y - r * 0.3, HIT - 90, 6);
      slashLine(ctx, L.x + r * 1.2, L.y + r * 0.3, L.x - r * 1.2, L.y + r * 0.3, HIT - 10, 6);
      sparks(ctx, L.x, L.y, '#fff', 22, HIT, 1.5);
    } else if (amount === 4) {
      // sounds the war horn, then cuts
      const horn = svgEl('g', {}, svg);
      svgEl('path', { d: 'M-24 -6 C-10 -14 10 -14 26 -22 L30 -12 C14 -4 -8 6 -24 6 Z', fill: '#d8c8a0', stroke: '#6a4a2a', 'stroke-width': 2 }, horn);
      A(horn, [{ transform: `translate(${ctx.handX}px, ${ctx.handY - r * 0.6}px) scale(0.5)`, opacity: 0 }, { transform: `translate(${ctx.handX}px, ${ctx.handY - r * 0.6}px) scale(1.2)`, opacity: 1, offset: 0.3 }, { transform: `translate(${ctx.handX}px, ${ctx.handY - r * 0.6}px) scale(1.2)`, opacity: 0 }], { duration: 600, delay: HIT - 420 });
      for (let k = 0; k < 3; k++) ring(ctx, L.x, L.y, '#d8c8a0', HIT - 260 + k * 90, r * (0.9 + k * 0.4));
      slashLine(ctx, L.x - r * 1.2, L.y - r * 0.7, L.x + r * 1.2, L.y + r * 0.7, HIT, 7);
      later(HIT + 200, () => shake(ctx, 4));
    } else {
      // shield charge, then an overhead cleave that splits the number
      shield(HIT - 260);
      slashLine(ctx, L.x, L.y - r * 1.6, L.x, L.y + r * 1.6, HIT - 40, 9);
      splitNumber(ctx, 2, HIT);
      sparks(ctx, L.x, L.y, '#fff', 30, HIT, 2.5);
      flash(ctx, '#ffffff', HIT);
    }
  },
};

function ring(ctx, x, y, color, delay, r) {
  const c = svgEl('circle', { cx: x, cy: y, r, fill: 'none', stroke: color, 'stroke-width': 4 }, ctx.svg);
  c.style.transformOrigin = `${x}px ${y}px`;
  c.style.transformBox = 'view-box';
  ctx.A(c, [{ transform: 'scale(0.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 450, delay, easing: 'ease-out' });
}

function impact(ctx, x, y, delay, r) {
  const g = svgEl('g', {}, ctx.svg);
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rr = i % 2 ? r * 0.4 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
  }
  svgEl('path', { d: d + 'Z', fill: '#ffe6b0', opacity: 0.85 }, g);
  g.style.transformOrigin = `${x}px ${y}px`;
  g.style.transformBox = 'view-box';
  ctx.A(g, [{ transform: 'scale(0.2)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 0 }], { duration: 300, delay, easing: 'ease-out' });
}

function flash(ctx, color, delay) {
  const rect = svgEl('rect', { x: 0, y: 0, width: ctx.w, height: ctx.h, fill: color, opacity: 0 }, ctx.svg);
  ctx.A(rect, [{ opacity: 0 }, { opacity: 0.55 }, { opacity: 0 }], { duration: 300, delay });
}
