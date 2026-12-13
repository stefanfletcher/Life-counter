// Everything saved on the device: saved players, finished games, settings,
// the last table setup and the game in progress. All in localStorage.

const KEYS = {
  profiles: 'wlia.profiles.v1',
  games: 'wlia.games.v1',
  settings: 'wlia.settings.v1',
  lastSetup: 'wlia.lastSetup.v1',
  current: 'wlia.current.v1',
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Could not save', key, e);
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// ---- Settings ----
const DEFAULT_SETTINGS = { sound: true, effects: true };
export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...read(KEYS.settings, {}) };
}
export function saveSettings(s) {
  write(KEYS.settings, s);
}

// ---- Profiles: { id, name, avatar, wins, games, created } ----
export function getProfiles() {
  return read(KEYS.profiles, []);
}
export function saveProfiles(list) {
  write(KEYS.profiles, list);
}
export function findProfileByName(name) {
  const n = name.trim().toLowerCase();
  return getProfiles().find((p) => p.name.trim().toLowerCase() === n);
}
export function upsertProfile({ id, name, avatar }) {
  const list = getProfiles();
  let p = id ? list.find((x) => x.id === id) : null;
  if (!p) p = list.find((x) => x.name.trim().toLowerCase() === name.trim().toLowerCase());
  if (!p) {
    p = { id: uid(), name: name.trim(), avatar, wins: 0, games: 0, created: Date.now() };
    list.push(p);
  } else {
    p.name = name.trim();
    p.avatar = avatar;
  }
  saveProfiles(list);
  return p;
}
export function updateProfile(id, fn) {
  const list = getProfiles();
  const p = list.find((x) => x.id === id);
  if (p) {
    fn(p);
    saveProfiles(list);
  }
  return p;
}
export function deleteProfile(id) {
  saveProfiles(getProfiles().filter((p) => p.id !== id));
}

// ---- Finished games (history) ----
// { id, gameId, endedAt, startedAt, players: [{ pid, name, avatar }], winners: [pid], draw }
export function getGames() {
  return read(KEYS.games, []);
}
export function saveGames(list) {
  write(KEYS.games, list);
}

// ---- Last setup and current game ----
export const getLastSetup = () => read(KEYS.lastSetup, null);
export const saveLastSetup = (s) => write(KEYS.lastSetup, s);
export const getCurrentGame = () => read(KEYS.current, null);
export const saveCurrentGame = (g) => write(KEYS.current, g);

// ---- Backup ----
export function exportAll() {
  return JSON.stringify(
    { app: 'whos-life-is-it-anyway', version: 1, exportedAt: new Date().toISOString(), profiles: getProfiles(), games: getGames() },
    null,
    2
  );
}
export function importAll(text) {
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.profiles)) throw new Error('This file is not a Who’s Life Is It Anyway backup.');
  saveProfiles(data.profiles);
  saveGames(Array.isArray(data.games) ? data.games : []);
}

// Ask the browser not to clear our storage when space is low.
export function requestPersistence() {
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
