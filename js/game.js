// Game rules: life, commander damage, who is out, and who won.
import { uid, getGames, saveGames, updateProfile, saveCurrentGame } from './store.js';

export const START_LIFE = 40;
export const CMD_LETHAL = 21;

// players: [{ pid, name, avatar, partner, rotOffset }]
export function createGame(players) {
  return {
    id: uid(),
    startedAt: Date.now(),
    startLife: START_LIFE,
    players: players.map((p) => ({ ...p })),
    life: players.map(() => START_LIFE),
    cmd: players.map(() => ({})), // cmd[victim]["attacker:slot"] = damage
    result: null, // { winners: [index], draw, recordId }
  };
}

export function rematch(g) {
  const fresh = createGame(g.players);
  return fresh;
}

export const cmdKey = (src, slot = 0) => `${src}:${slot}`;

export function cmdFrom(g, victim, src, slot = 0) {
  return g.cmd[victim][cmdKey(src, slot)] || 0;
}

export function maxCmd(g, victim) {
  return Math.max(0, ...Object.values(g.cmd[victim]));
}

export function isOut(g, i) {
  return g.life[i] <= 0 || maxCmd(g, i) >= CMD_LETHAL;
}

export function changeLife(g, i, delta) {
  g.life[i] += delta;
}

// Commander damage counts against life too.
export function commanderHit(g, victim, src, slot, amount) {
  const k = cmdKey(src, slot);
  const before = g.cmd[victim][k] || 0;
  const after = Math.max(0, before + amount);
  const applied = after - before;
  g.cmd[victim][k] = after;
  if (after === 0) delete g.cmd[victim][k];
  g.life[victim] -= applied;
  return applied;
}

export function save(g) {
  saveCurrentGame(g);
}

// Decide whether the game has been won, and keep saved stats in step.
// Returns 'win', 'draw', 'reverted' or null when nothing changed.
export function settle(g) {
  if (g.players.length < 2) return null;
  const alive = g.players.map((_, i) => i).filter((i) => !isOut(g, i));
  let outcome = null;
  if (alive.length === 1 && g.life[alive[0]] > 0) outcome = { winners: alive, draw: false };
  else if (alive.length === 0) outcome = { winners: [], draw: true };

  const same = (a, b) => a && b && a.draw === b.draw && a.winners.join() === b.winners.join();
  if (same(outcome, g.result)) return null;

  let change = null;
  if (g.result) {
    unrecord(g);
    change = 'reverted';
  }
  if (outcome) {
    record(g, outcome);
    change = outcome.draw ? 'draw' : 'win';
  }
  return change;
}

function record(g, outcome) {
  const recordId = uid();
  const winnersPids = outcome.winners.map((i) => g.players[i].pid).filter(Boolean);
  g.players.forEach((p, i) => {
    updateProfile(p.pid, (prof) => {
      prof.games = (prof.games || 0) + 1;
      if (outcome.winners.includes(i)) prof.wins = (prof.wins || 0) + 1;
    });
  });
  const games = getGames();
  games.unshift({
    id: recordId,
    gameId: g.id,
    startedAt: g.startedAt,
    endedAt: Date.now(),
    players: g.players.map((p, i) => ({ pid: p.pid, name: p.name, avatar: p.avatar, life: g.life[i] })),
    winners: winnersPids,
    winnerSeats: outcome.winners,
    draw: outcome.draw,
  });
  saveGames(games);
  g.result = { ...outcome, recordId };
}

function unrecord(g) {
  const r = g.result;
  g.players.forEach((p, i) => {
    updateProfile(p.pid, (prof) => {
      prof.games = Math.max(0, (prof.games || 0) - 1);
      if (r.winners.includes(i)) prof.wins = Math.max(0, (prof.wins || 0) - 1);
    });
  });
  saveGames(getGames().filter((x) => x.id !== r.recordId));
  g.result = null;
}
