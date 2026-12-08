// Season simulation (gafferxi loop, SPEC_V3 §4.4).
// 6 clubs, round-robin home+away = 10 weeks, 3 matches per week.
// Invariants (checked by qc/verify-season.cjs): total W == total L,
// total D is even, total GF == total GA, GD sums to 0, pts = 3W + D.
import { CLUBS, SEASON_WEEKS } from './config.js';
import { clubOVR } from './draft.js';

export function newSeason(userClubKey, rng, userXI) {
  // userXI: { ovr, players: [{ name, pos: [...] }] } — the drafted XI becomes
  // the user club's squad: its OVR replaces the club's, and simmed goals are
  // credited to XI names so teamStar/disappointments work without playing.
  const clubs = CLUBS.map((c) => ({
    key: c.key, name: c.name, short: c.short, kit: c.kit,
    ovr: (userXI && c.key === userClubKey) ? userXI.ovr : clubOVR(c),
  }));
  const season = {
    userClubKey,
    userXI: userXI || null,
    week: 0, // 0 = not started; 1..10 after each simulated week
    clubs,
    table: Object.fromEntries(clubs.map((c) => [c.key, {
      key: c.key, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, form: [],
    }])),
    fixtures: makeFixtures(clubs.map((c) => c.key)),
    results: [], // { week, home, away, hs, as }
    scorers: {}, // player name -> { name, team, goals }
    userGoals: {}, // user XI player name -> goals (played + simmed)
    rng,
    over: false,
    championKey: null,
  };
  return season;
}

// Circle method: 5 rounds for 6 teams, then mirrored home/away = 10 weeks.
export function makeFixtures(keys) {
  const n = keys.length;
  const arr = [...keys];
  const rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const week = [];
    for (let i = 0; i < n / 2; i++) {
      const home = arr[i];
      const away = arr[n - 1 - i];
      week.push({ home, away });
    }
    rounds.push(week);
    // Rotate all but the first.
    arr.splice(1, 0, arr.pop());
  }
  const mirrored = rounds.map((week) => week.map((m) => ({ home: m.away, away: m.home })));
  return [...rounds, ...mirrored];
}

// Poisson-ish goal model: expected goals from OVR difference.
export function expectedGoals(ovrFor, ovrAgainst, rng) {
  const base = 1.35;
  const edge = (ovrFor - ovrAgainst) * 0.09;
  const lam = Math.max(0.35, base + edge);
  // Knuth Poisson sampling.
  let l = Math.exp(-lam);
  let k = 0;
  let p = 1;
  do { k++; p *= rng(); } while (p > l);
  return k - 1;
}

function pickScorerName(season, clubKey, rng) {
  // User club: credit goals to the drafted XI (weighted by line, like the
  // original clubs) so BINTANG TIMMU / YANG MENGECEWAKAN reflect the XI.
  if (season.userXI && clubKey === season.userClubKey) {
    const players = season.userXI.players;
    // A dual-position player counts for EVERY line they can play: a CAM/ST
    // in the ST slot is a forward, not a midfielder (pos[0] alone lies).
    const lineOf = (p) => {
      if (p.pos.includes('LW') || p.pos.includes('RW') || p.pos.includes('ST')) return 'FW';
      if (p.pos.includes('CDM') || p.pos.includes('CM') || p.pos.includes('CAM')) return 'MF';
      if (p.pos.includes('LB') || p.pos.includes('CB') || p.pos.includes('RB')) return 'DF';
      return 'GK';
    };
    const r = rng();
    const want = r < 0.50 ? 'FW' : r < 0.85 ? 'MF' : 'DF'; // GKs never score in sims
    const pool = players.filter((p) => lineOf(p) === want);
    const pick = pool[Math.floor(rng() * pool.length)] || players.filter((p) => !p.pos.includes('GK'))[0] || players[0];
    return pick.name;
  }
  const club = CLUBS.find((c) => c.key === clubKey);
  const lineOf = (p) => {
    if (p.pos.includes('LW') || p.pos.includes('RW') || p.pos.includes('ST')) return 'FW';
    if (p.pos.includes('CDM') || p.pos.includes('CM') || p.pos.includes('CAM')) return 'MF';
    if (p.pos.includes('LB') || p.pos.includes('CB') || p.pos.includes('RB')) return 'DF';
    return 'GK';
  };
  const r = rng();
  const want = r < 0.50 ? 'FW' : r < 0.85 ? 'MF' : 'DF'; // GKs never score in sims
  const pool = club.players.filter((p) => lineOf(p) === want);
  const pick = pool[Math.floor(rng() * pool.length)] || club.players.filter((p) => !p.pos.includes('GK'))[0] || club.players[0];
  return pick.name;
}

function applyResult(season, week, homeKey, awayKey, hs, as_, scorerNames) {
  const th = season.table[homeKey];
  const ta = season.table[awayKey];
  th.p++; ta.p++;
  th.gf += hs; th.ga += as_;
  ta.gf += as_; ta.ga += hs;
  if (hs > as_) { th.w++; ta.l++; th.pts += 3; th.form.push('W'); ta.form.push('L'); }
  else if (hs < as_) { ta.w++; th.l++; ta.pts += 3; ta.form.push('W'); th.form.push('L'); }
  else { th.d++; ta.d++; th.pts++; ta.pts++; th.form.push('D'); ta.form.push('D'); }
  season.results.push({ week, home: homeKey, away: awayKey, hs, as: as_ });
  // Credit goals to scorers for the top-scorer table. scorerNames (from a
  // played match) overrides the random pick so real scorers are credited.
  // User-club goals also land in userGoals so BINTANG TIMMU works from sims too.
  const credit = (clubKey, count, names) => {
    for (let i = 0; i < count; i++) {
      const name = names && names[i] ? names[i] : pickScorerName(season, clubKey, season.rng);
      season.scorers[name] = season.scorers[name] || { name, team: clubKey, goals: 0 };
      season.scorers[name].goals++;
      if (clubKey === season.userClubKey) season.userGoals[name] = (season.userGoals[name] || 0) + 1;
    }
  };
  credit(homeKey, hs, scorerNames && scorerNames.home);
  credit(awayKey, as_, scorerNames && scorerNames.away);
}

// Simulate one week. If the user's match is played manually, pass its score
// in playedResult { hs, as } (from the user's perspective: home side is the
// fixture's home club) and the other two matches are simmed.
export function simWeek(season, playedResult) {
  if (season.over) return { error: 'OVER' };
  const week = season.week + 1;
  if (week > SEASON_WEEKS) return { error: 'OVER' };
  const fixtures = season.fixtures[week - 1];
  const userIdx = fixtures.findIndex((m) => m.home === season.userClubKey || m.away === season.userClubKey);
  for (let i = 0; i < fixtures.length; i++) {
    const m = fixtures[i];
    if (i === userIdx && playedResult) {
      const hs = m.home === season.userClubKey ? playedResult.for : playedResult.against;
      const as_ = m.home === season.userClubKey ? playedResult.against : playedResult.for;
      const names = playedResult.scorers ? {
        home: m.home === season.userClubKey ? playedResult.scorers.for : playedResult.scorers.against,
        away: m.home === season.userClubKey ? playedResult.scorers.against : playedResult.scorers.for,
      } : null;
      applyResult(season, week, m.home, m.away, hs, as_, names);
    } else {
      const hovr = season.clubs.find((c) => c.key === m.home).ovr;
      const aovr = season.clubs.find((c) => c.key === m.away).ovr;
      const hs = expectedGoals(hovr, aovr, season.rng);
      const as_ = expectedGoals(aovr, hovr, season.rng);
      applyResult(season, week, m.home, m.away, hs, as_);
    }
  }
  season.week = week;
  if (week === SEASON_WEEKS) {
    season.over = true;
    season.championKey = sortedTable(season)[0].key;
  }
  return { week, done: season.over };
}

export function sortedTable(season) {
  return Object.values(season.table)
    .map((t) => ({ ...t, gd: t.gf - t.ga }))
    .sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf || a.key.localeCompare(b.key));
}

export function userPosition(season) {
  return sortedTable(season).findIndex((t) => t.key === season.userClubKey) + 1;
}

export function topScorers(season, n = 5) {
  return Object.values(season.scorers)
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name))
    .slice(0, n);
}

// Team star: user-club players with the most goals (from played matches +
// simmed credit). Disappointments: user-club OUTFIELD players with 0 goals
// (the keeper is never listed — a GK with 0 goals is not disappointing).
export function teamStar(season, n = 3) {
  const entries = Object.entries(season.userGoals)
    .map(([name, goals]) => ({ name, team: season.userClubKey, goals }))
    .sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name));
  return entries.slice(0, n);
}

export function disappointments(season, xiPlayers, n = 3) {
  return xiPlayers
    .filter((p) => !p.pos.includes('GK') && !(season.userGoals[p.name] > 0))
    .slice(0, n)
    .map((p) => ({ name: p.name, team: season.userClubKey, goals: 0 }));
}

// Invariant check for QC: returns [] when the season is consistent.
export function verifySeason(season) {
  const errs = [];
  const rows = Object.values(season.table);
  const totW = rows.reduce((a, r) => a + r.w, 0);
  const totL = rows.reduce((a, r) => a + r.l, 0);
  const totD = rows.reduce((a, r) => a + r.d, 0);
  const totGF = rows.reduce((a, r) => a + r.gf, 0);
  const totGA = rows.reduce((a, r) => a + r.ga, 0);
  const totGD = rows.reduce((a, r) => a + (r.gf - r.ga), 0);
  if (totW !== totL) errs.push(`W total ${totW} != L total ${totL}`);
  if (totD % 2 !== 0) errs.push(`D total ${totD} is odd`);
  if (totGF !== totGA) errs.push(`GF total ${totGF} != GA total ${totGA}`);
  if (totGD !== 0) errs.push(`GD sum ${totGD} != 0`);
  for (const r of rows) {
    if (r.pts !== 3 * r.w + r.d) errs.push(`${r.key}: pts ${r.pts} != 3*${r.w}+${r.d}`);
    if (r.p !== r.w + r.d + r.l) errs.push(`${r.key}: p ${r.p} != w+d+l ${r.w + r.d + r.l}`);
    if (r.p !== season.week) errs.push(`${r.key}: p ${r.p} != week ${season.week}`);
  }
  const scorerGoals = Object.values(season.scorers).reduce((a, s) => a + s.goals, 0);
  if (scorerGoals !== totGF) errs.push(`scorer goals ${scorerGoals} != GF total ${totGF}`);
  return errs;
}
