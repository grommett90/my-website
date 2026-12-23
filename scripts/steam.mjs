// Writes games.json for the site: game names and hours, nothing else.
// The Steam key and account ID come from repository secrets. Never print the
// request address, an error object or Steam's reply here: the logs are public.
import { writeFile } from 'node:fs/promises';

const out = process.argv[2];
const { STEAM_API_KEY: key, STEAM_ID: id, STEAM_HIDE: hide = '' } = process.env;
const LIVE = process.env.LIVE_GAMES_URL || 'https://grimmett.au/games.json';
const STEAM = process.env.STEAM_API_BASE || 'https://api.steampowered.com';

const hours = minutes => minutes >= 6000 ? Math.round(minutes / 60) : Math.round(minutes / 6) / 10;
const row = (name, h) => ({ name: String(name), hours: Number(h) });

async function fromSteam() {
  const query = new URLSearchParams({
    key, steamid: id, include_appinfo: '1', include_played_free_games: '1', format: 'json',
  });
  let res;
  try {
    res = await fetch(`${STEAM}/IPlayerService/GetOwnedGames/v1/?${query}`, { signal: AbortSignal.timeout(20000) });
  } catch {
    throw new Error('could not reach Steam');
  }
  if (!res.ok) throw new Error(`Steam answered ${res.status}`);
  let list;
  try { list = (await res.json()).response.games; } catch { throw new Error('Steam sent something unreadable'); }
  if (!Array.isArray(list)) throw new Error('Steam sent no games (is the key from the same account?)');

  const hidden = new Set(hide.split(/[\n,]/).map(s => s.trim().toLowerCase()).filter(Boolean));
  const games = list.filter(g => g.name && !hidden.has(g.name.toLowerCase()) && !hidden.has(String(g.appid)));
  const top = (field, count) => games.filter(g => g[field] > 0)
    .sort((a, b) => b[field] - a[field]).slice(0, count).map(g => row(g.name, hours(g[field])));
  return { most: top('playtime_forever', 5), recent: top('playtime_2weeks', 5) };
}

// If Steam is having a bad day, keep what the site already shows.
async function fromLiveSite() {
  try {
    const res = await fetch(LIVE, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    const old = await res.json();
    return { most: old.most.map(g => row(g.name, g.hours)), recent: old.recent.map(g => row(g.name, g.hours)) };
  } catch {
    return null;
  }
}

let games = null;
if (!key || !id) {
  console.log('Steam is not set up yet, so the Games section stays hidden.');
} else {
  try {
    games = await fromSteam();
    console.log('Got fresh hours from Steam.');
  } catch (e) {
    console.log(`::warning::${e.message}. Keeping the last hours the site had.`);
    games = await fromLiveSite();
  }
}
if (games) await writeFile(out, JSON.stringify(games));
