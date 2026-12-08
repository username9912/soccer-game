// Game loop and wiring: input actions, controlled-player movement, shooting
// power, kickoff countdown, possession tracking, full-time, test hooks.
// V3: gafferxi loop — home -> league -> formation -> draft XI -> overview ->
// season (10 weeks) -> season match (5v5 from the XI) -> table.
import { W, H, FIELD, TEAMS, CLUBS, FORMATION_NAMES, SEASON_SPEED_MS } from './config.js';
import { freshState, teamPlayers, controlledPlayer, computeMotm, logEvent, applyMatchSquads } from './state.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { buildShotState } from './shots.js';
import { stepBall, claimBall, passBall, shootBall, kickoff, resolveGoal, stepClock } from './physics.js';
import { stepAI, stepTackles } from './ai.js';
import { mulberry32 } from './random.js';
import { newDraft, drawClub, pickCard, pickSlot, reroll, isDraftDone, teamOVR, matchFive, clubByKey, clubOVR } from './draft.js';
import { newSeason, simWeek } from './season.js';
import { showToast } from './screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

let state = shotName ? buildShotState(shotName, seed) : freshState(seed);
const audio = createAudio(state);

// Original TEAMS (HSJ/ELP) — season matches mutate TEAMS.home/away to the
// two clubs playing; restore after the match so shots stay correct.
const ORIG_TEAMS = JSON.parse(JSON.stringify(TEAMS));

let shootCharge = 0;
let shootCharging = false;
let kickoffCountdown = 0;

// --- V3 flow -------------------------------------------------------------

function goHome() {
  restoreTeams();
  state.draft = null;
  state.drawnClub = null;
  state.season = null;
  state.seasonMatch = null;
  state.seasonModal = null;
  state.seasonSpeed = 0;
  state.userClubKey = null;
  state.screen = 'home';
  state.mode = 'title';
}

function restoreTeams() {
  TEAMS.home.name = ORIG_TEAMS.home.name;
  TEAMS.home.short = ORIG_TEAMS.home.short;
  TEAMS.home.kit = ORIG_TEAMS.home.kit;
  TEAMS.home.trim = ORIG_TEAMS.home.trim;
  TEAMS.home.formation = ORIG_TEAMS.home.formation;
  TEAMS.home.tactic = ORIG_TEAMS.home.tactic;
  TEAMS.away.name = ORIG_TEAMS.away.name;
  TEAMS.away.short = ORIG_TEAMS.away.short;
  TEAMS.away.kit = ORIG_TEAMS.away.kit;
  TEAMS.away.trim = ORIG_TEAMS.away.trim;
  TEAMS.away.formation = ORIG_TEAMS.away.formation;
  TEAMS.away.tactic = ORIG_TEAMS.away.tactic;
}

function startDraftFlow() {
  state.screen = 'league';
}

function pickFormation(name) {
  const r = mulberry32(seed * 31 + name.length);
  state.draft = newDraft(state.leagueKey, name, r);
  state.drawnClub = drawClub(state.draft);
  state.screen = 'draft';
}

function offerFormations() {
  // 5 random formations per visit, like gafferxi.
  const r = mulberry32(seed * 17 + Date.now() % 1000);
  const names = [...FORMATION_NAMES];
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  state.formationOffer = names.slice(0, 5);
}

function toOverview() {
  // The XI manages the club it drew the most players from (tie: highest
  // total rating). The season table keeps 6 clubs / 10 weeks (SPEC §4.4).
  const counts = {};
  for (const s of state.draft.slots) {
    const p = s.player;
    if (!p) continue;
    counts[p.clubKey] = counts[p.clubKey] || { n: 0, rating: 0 };
    counts[p.clubKey].n += 1;
    counts[p.clubKey].rating += p.rating;
  }
  let best = null;
  for (const [key, c] of Object.entries(counts)) {
    if (!best || c.n > best.n || (c.n === best.n && c.rating > best.rating)) best = { key, ...c };
  }
  state.userClubKey = best ? best.key : 'HSJ';
  state.screen = 'overview';
}

function startSeason() {
  const xi = state.draft.slots.filter((s) => s.player).map((s) => s.player);
  state.season = newSeason(state.userClubKey, mulberry32(seed * 43 + 7), {
    ovr: teamOVR(state.draft),
    players: xi.map((p) => ({ name: p.name, pos: p.pos })),
  });
  state.seasonSpeed = 0;
  state.seasonModal = null;
  state.screen = 'season';
  state.mode = 'title';
}

function bestFiveOfClub(clubKey) {
  const club = clubByKey(clubKey);
  const byLine = (pred) => club.players
    .filter((p) => pred(p.pos))
    .sort((a, b) => b.rating - a.rating || a.num - b.num);
  const gk = byLine((p) => p.includes('GK'));
  const df = byLine((p) => p.includes('LB') || p.includes('CB') || p.includes('RB'));
  const mf = byLine((p) => p.includes('CDM') || p.includes('CM') || p.includes('CAM'));
  const fw = byLine((p) => p.includes('LW') || p.includes('RW') || p.includes('ST'));
  return [gk[0], df[0], df[1], mf[0], fw[0]].filter(Boolean);
}

function startSeasonMatch() {
  const season = state.season;
  if (!season || season.over) return;
  const week = season.week + 1;
  const fix = season.fixtures[week - 1].find((m) => m.home === season.userClubKey || m.away === season.userClubKey);
  if (!fix) return;
  const homeIsUser = fix.home === season.userClubKey;
  const oppKey = homeIsUser ? fix.away : fix.home;
  const userClub = clubByKey(season.userClubKey);
  const oppClub = clubByKey(oppKey);
  // Fresh match state, but KEEP the V3 flow objects (draft/season/etc.).
  const keep = {
    screen: state.screen, leagueKey: state.leagueKey, formationOffer: state.formationOffer,
    draft: state.draft, drawnClub: state.drawnClub, season: state.season,
    seasonSpeed: state.seasonSpeed, seasonModal: state.seasonModal,
    userClubKey: state.userClubKey, toast: state.toast,
  };
  const ns = freshState(seed);
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, ns, keep);
  state.screen = 'match';
  state.mode = 'play';
  state.seasonMatch = { week, opponentKey: oppKey, homeIsUser };
  // Scoreboard identities: user club vs opponent club.
  TEAMS.home.name = homeIsUser ? userClub.name : oppClub.name;
  TEAMS.home.short = homeIsUser ? userClub.short : oppClub.short;
  TEAMS.home.kit = homeIsUser ? userClub.kit : oppClub.kit;
  TEAMS.home.trim = homeIsUser ? userClub.trim : oppClub.trim;
  TEAMS.away.name = homeIsUser ? oppClub.name : userClub.name;
  TEAMS.away.short = homeIsUser ? oppClub.short : userClub.short;
  TEAMS.away.kit = homeIsUser ? oppClub.kit : userClub.kit;
  TEAMS.away.trim = homeIsUser ? oppClub.trim : userClub.trim;
  const homeFive = homeIsUser ? matchFive(state.draft) : bestFiveOfClub(oppKey);
  const awayFive = homeIsUser ? bestFiveOfClub(oppKey) : matchFive(state.draft);
  applyMatchSquads(state, homeFive, awayFive);
  audio.unlock();
  audio.whistle(false);
  logEvent(state, `0' KICK OFF - ${TEAMS.home.short} vs ${TEAMS.away.short}`);
  const first = teamPlayers(state, 'home')[3];
  state.ball.owner = first;
  first.hasBall = true;
  state.ball.lastTouch = first;
}

function applySeasonResult() {
  const sm = state.seasonMatch;
  if (!sm) return;
  const season = state.season;
  const userGoals = state.score[sm.homeIsUser ? 'home' : 'away'];
  const oppGoals = state.score[sm.homeIsUser ? 'away' : 'home'];
  const scorerNames = (teamKey) => {
    const names = [];
    for (const p of teamPlayers(state, teamKey)) {
      for (let i = 0; i < p.goals; i++) names.push(p.name);
    }
    return names;
  };
  const playedResult = {
    for: userGoals,
    against: oppGoals,
    scorers: {
      for: scorerNames(sm.homeIsUser ? 'home' : 'away'),
      against: scorerNames(sm.homeIsUser ? 'away' : 'home'),
    },
  };
  const res = simWeek(season, playedResult);
  restoreTeams();
  state.seasonMatch = null;
  state.seasonSpeed = 0;
  state.screen = 'season';
  state.mode = 'title';
  if (res && res.done) state.seasonModal = 'end';
  else if (season.week === 5) state.seasonModal = 'mid';
}

function simSeasonWeek() {
  const season = state.season;
  if (!season || season.over) return;
  const res = simWeek(season);
  state.seasonSpeed = 0;
  if (res && res.done) state.seasonModal = 'end';
  else if (season.week === 5) state.seasonModal = 'mid';
}

function handleHit(id) {
  if (id === 'top:exit') { goHome(); return; }
  if (id === 'home:start' || id === 'home:mode:liga') {
    offerFormations();
    startDraftFlow();
    return;
  }
  if (id.startsWith('home:mode:')) { showToast(state, 'MODE SEGERA, BELUM DIBUKA'); return; }
  if (id === 'home:halloffame') { showToast(state, 'HALL OF FAME, SEGERA'); return; }
  if (id.startsWith('league:')) {
    state.leagueKey = id.slice('league:'.length);
    offerFormations();
    state.screen = 'formation';
    return;
  }
  if (id.startsWith('formation:')) {
    pickFormation(id.slice('formation:'.length));
    return;
  }
  if (id.startsWith('draft:card:')) {
    const [, , clubKey, name] = id.split(':');
    const club = clubByKey(clubKey);
    const player = club.players.find((p) => p.name === name);
    if (!player) return;
    const res = pickCard(state.draft, club, player);
    if (res.assigned) {
      if (isDraftDone(state.draft)) toOverview();
      else state.drawnClub = drawClub(state.draft); // new team each round
    } else if (res.needsSlot) showToast(state, `PILIH SLOT: ${res.positions.join(' ATAU ')}`);
    else if (res.error) showToast(state, res.error === 'NOFIT' ? 'POSISI SUDAH PENUH' : 'SUDAH DIAMBIL');
    return;
  }
  if (id.startsWith('draft:slot:')) {
    const idx = Number(id.slice('draft:slot:'.length));
    const res = pickSlot(state.draft, idx);
    if (res.assigned) {
      if (isDraftDone(state.draft)) toOverview();
      else state.drawnClub = drawClub(state.draft); // new team each round
    } else if (res.error) showToast(state, 'SLOT TIDAK COCOK');
    return;
  }
  if (id === 'draft:reroll') {
    const res = reroll(state.draft);
    if (res && res.error) showToast(state, 'REROLL HABIS');
    else if (res) state.drawnClub = res;
    return;
  }
  if (id === 'overview:play') { startSeason(); return; }
  if (id === 'season:play') { startSeasonMatch(); return; }
  if (id === 'season:sim') { simSeasonWeek(); return; }
  if (id.startsWith('season:speed:')) {
    const sp = Number(id.slice('season:speed:'.length));
    state.seasonSpeed = state.seasonSpeed === sp ? 0 : sp;
    return;
  }
  if (id === 'season:modal-next') { state.seasonModal = null; return; }
  if (id === 'season:again') { goHome(); return; }
}

function startMatch() {
  // Keep the same state object identity: input and audio close over it.
  const ns = freshState(seed);
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, ns);
  state.screen = 'match';
  state.mode = 'play';
  audio.unlock();
  audio.whistle(false);
  logEvent(state, "0' KICK OFF - DERBY SENJA");
  const rizki = teamPlayers(state, 'home')[3];
  state.ball.owner = rizki;
  rizki.hasBall = true;
  state.ball.lastTouch = rizki;
}

function endMatch() {
  state.mode = 'fulltime';
  state.motm = computeMotm(state);
  state.winner = state.score.home > state.score.away ? 'home' : state.score.away > state.score.home ? 'away' : 'draw';
  audio.whistle(true);
  logEvent(state, "90' FULL TIME");
}

const actions = {
  onEnter() {
    audio.unlock();
    if (state.mode === 'fulltime' && state.seasonMatch) { applySeasonResult(); return; }
    if (state.mode === 'title' && state.screen === 'home') { offerFormations(); startDraftFlow(); return; }
    if (state.mode === 'title' && state.seasonModal === 'end') { goHome(); return; }
    if (state.mode === 'title' || state.mode === 'fulltime') startMatch();
  },
  onPause() {
    if (state.mode === 'play') {
      state.mode = 'paused';
      state.paused = true;
    } else if (state.mode === 'paused') {
      state.mode = 'play';
      state.paused = false;
    }
  },
  onMute() {
    state.muted = !state.muted;
  },
  onReplay() {
    if (state.lastGoal && (state.mode === 'play' || state.mode === 'shot')) {
      state.goalBanner = 2.5;
      state.goalBannerText = `GOAL! ${state.lastGoal.minute}' ${state.lastGoal.scorer} (${state.lastGoal.kind})`;
    }
  },
  onFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else canvas.requestFullscreen?.();
  },
  onSwitch() {
    if (state.mode !== 'play') return;
    // Cycle the controlled player among outfield home players.
    state.controlledIdx = state.controlledIdx >= 4 ? 1 : state.controlledIdx + 1;
  },
  onPassKey() {
    if (state.mode !== 'play') return;
    const cp = controlledPlayer(state);
    if (state.ball.owner !== cp) return;
    // Pass to the teammate furthest upfield in the facing direction.
    const mates = teamPlayers(state, 'home').filter((m) => m !== cp);
    mates.sort((a, b) => (b.x - a.x) * cp.facing - (a.x - b.x) * cp.facing);
    const target = mates[0];
    if (target) {
      passBall(state, cp, target.x, target.y);
      audio.pass();
    }
  },
  onClick(x, y) {
    audio.unlock();
    if (state.mode === 'fulltime' && state.seasonMatch) { applySeasonResult(); return; }
    if (state.screen !== 'match') {
      // Menu screens: topmost hit region wins.
      const hits = state._hits || [];
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
          handleHit(h.id);
          return;
        }
      }
      return;
    }
    if (state.mode !== 'play') return;
    const cp = controlledPlayer(state);
    if (state.ball.owner !== cp) return;
    if (x > FIELD.x && x < FIELD.x + FIELD.w && y > FIELD.y && y < FIELD.y + FIELD.h) {
      passBall(state, cp, x, y);
      audio.pass();
    }
  },
};

const input = createInput(state, canvas, actions);

function stepControlled(dt) {
  const cp = controlledPlayer(state);
  const mv = input.moveVector();
  const sprinting = input.isSprinting() && mv.active && cp.staminaNow > 5;
  const speed = (118 + cp.pace * 0.55) * (sprinting ? 1.45 : 1);
  cp.vx = mv.x * speed;
  cp.vy = mv.y * speed;
  if (mv.active) cp.facing = mv.x !== 0 ? Math.sign(mv.x) : cp.facing;
  cp.sprinting = sprinting;
  if (sprinting) cp.staminaNow = Math.max(18, cp.staminaNow - 9 * dt);
  else cp.staminaNow = Math.min(cp.stamina, cp.staminaNow + 2.2 * dt);
  cp.x = Math.max(FIELD.x + 11, Math.min(FIELD.x + FIELD.w - 11, cp.x + cp.vx * dt));
  cp.y = Math.max(FIELD.y + 11, Math.min(FIELD.y + FIELD.h - 11, cp.y + cp.vy * dt));
  // Shooting: hold SPACE to charge, release to shoot.
  const hasBall = state.ball.owner === cp;
  if (input.isShooting() && hasBall) {
    shootCharging = true;
    shootCharge = Math.min(1, shootCharge + dt / 0.9);
  } else if (shootCharging && hasBall) {
    shootBall(state, cp, 0.35 + shootCharge * 0.65);
    audio.kick(shootCharge);
    shootCharge = 0;
    shootCharging = false;
  } else {
    shootCharge = 0;
    shootCharging = false;
  }
  input.readAfterTouch();
}

function update(dt) {
  if (state.mode !== 'play') return;
  if (state.hitstop > 0) {
    state.hitstop -= dt;
    return;
  }
  // Possession accounting, once per frame.
  if (state.ball.owner) state.possessionTicks[state.ball.owner.team] += 1;
  const totalTicks = state.possessionTicks.home + state.possessionTicks.away;
  if (totalTicks > 0) {
    state.possession.home = (state.possessionTicks.home / totalTicks) * 100;
    state.possession.away = 100 - state.possession.home;
  }
  stepControlled(dt);
  stepAI(state, dt);
  stepTackles(state, dt);
  const result = stepBall(state, dt);
  if (result === 'goal-home' || result === 'goal-away') {
    resolveGoal(state, result);
    audio.goal();
    kickoffCountdown = 3.2;
  } else if (result === 'out') {
    // Goal kick: ball to the keeper of the team that did not touch it last.
    const lastTeam = state.ball.lastTouch ? state.ball.lastTouch.team : 'home';
    const keeperTeam = lastTeam === 'home' ? 'away' : 'home';
    const keeper = teamPlayers(state, keeperTeam)[0];
    state.ball.owner = keeper;
    keeper.hasBall = true;
    state.ball.x = keeper.x + (keeperTeam === 'home' ? 14 : -14);
    state.ball.y = keeper.y;
    state.ball.z = 0;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.ball.vz = 0;
    state.stats[keeperTeam].corners += 0;
  }
  claimBall(state);
  // Post rattle feedback, once per hit.
  if (state.postHit) {
    audio.post();
    state.postHit = false;
  }
  // Crowd meter relaxes toward the baseline hum.
  state.crowd += (55 - state.crowd) * 0.02 * dt * 60 * 0.016;
  state.crowd = Math.max(40, Math.min(100, state.crowd));
  // Chant swaps every ~14 seconds of play.
  if (Math.floor(state.time) % 14 === 0 && state.time > 1) {
    const idx = Math.floor(state.time / 14) % 8;
    if (idx !== state.chantIdx && state.goalBanner <= 0) {
      state.chantIdx = idx;
      state.chant = ['HARIMAU! HARIMAU!', 'ELANG TERBANG TINGGI!', 'SENJA MEMBARA!', 'PANTAI BERSORAK!', 'OLE OLE OLE!', 'KIPER! KIPER!', 'DERBY! DERBY!', 'HARIMAU! HARIMAU!'][idx];
    }
  }
  if (state.goalBanner > 0) state.goalBanner -= dt;
  if (kickoffCountdown > 0) {
    kickoffCountdown -= dt;
    if (kickoffCountdown <= 0 && state.pendingKickoff) {
      kickoff(state, state.pendingKickoff);
      state.pendingKickoff = null;
    }
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 1.4);
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
  if (stepClock(state, dt)) endMatch();
}

// Season auto-advance (1x/2x/4x) runs on the menu screens, not in update().
function stepSeason(dt) {
  if (state.screen !== 'season' || state.mode !== 'title') return;
  if (!state.season || !state.seasonSpeed || state.seasonModal || state.season.over) return;
  state.seasonTimer += dt * 1000;
  if (state.seasonTimer >= SEASON_SPEED_MS[state.seasonSpeed]) {
    state.seasonTimer = 0;
    simSeasonWeek();
  }
}

function renderGameToText() {
  const cp = controlledPlayer(state);
  return JSON.stringify({
    mode: state.mode,
    screen: state.screen,
    clock: Math.floor(state.clockMin),
    half: state.clockMin < 45 ? 1 : 2,
    score: { home: state.score.home, away: state.score.away },
    ball: { x: Math.round(state.ball.x), y: Math.round(state.ball.y), z: Math.round(state.ball.z), owner: state.ball.owner ? state.ball.owner.name : null },
    controlled: { name: cp.name, num: cp.num, x: Math.round(cp.x), y: Math.round(cp.y), stamina: Math.round(cp.staminaNow) },
    players: state.players.map((p) => ({ name: p.name, team: p.team, x: Math.round(p.x), y: Math.round(p.y), goals: p.goals })),
    stats: state.stats,
    possession: { home: Math.round(state.possession.home), away: Math.round(state.possession.away) },
    momentum: Math.round(state.momentum),
    crowd: Math.round(state.crowd),
    lastGoal: state.lastGoal,
    motm: state.motm ? state.motm.name : null,
    weather: state.weather.name,
    muted: state.muted,
    leagueKey: state.leagueKey,
    draft: state.draft ? {
      formation: state.draft.formation,
      filled: state.draft.slots.filter((s) => s.player).length,
      rerolls: state.draft.rerolls,
      drawnClub: state.drawnClub ? state.drawnClub.key : null,
      pending: state.draft.pending ? state.draft.pending.player.name : null,
      pendingSlots: state.draft.pending
        ? state.draft.slots.filter((s) => !s.player && state.draft.pending.player.pos.includes(s.pos)).map((s) => s.idx)
        : null,
    } : null,
    season: state.season ? {
      week: state.season.week,
      over: state.season.over,
      userClub: state.season.userClubKey,
      modal: state.seasonModal,
    } : null,
  });
}

window.render_game_to_text = renderGameToText;
window.__getHits = () => (state._hits || []).map((h) => ({ ...h }));
window.advanceTime = (ms) => {
  const steps = Math.max(1, Math.round(ms / (1000 / 60)));
  for (let i = 0; i < steps; i++) {
    update(1 / 60);
    stepSeason(1 / 60);
    if (state.mode === 'fulltime') break;
  }
  render(ctx, state);
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  stepSeason(dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}

render(ctx, state);
window.__shotReady = shotName ? true : false;
if (!shotName) requestAnimationFrame(frame);
