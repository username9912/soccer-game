// Staged deterministic screenshot states: ?shot=cover|play|goal|end&seed=N.
// Each state is built from freshState() and then posed; every number shown
// comes from that state object, so the screenshots are real renders of the game.
import { FIELD, CHANTS } from './config.js';
import { freshState, teamPlayers, computeMotm, logEvent } from './state.js';
import { mulberry32 } from './random.js';
import { newDraft, drawClub, pickCard, pickSlot, availableCards, teamOVR } from './draft.js';
import { newSeason, simWeek } from './season.js';

function jitterPlayers(state, rng, amount) {
  for (const p of state.players) {
    p.x += (rng() - 0.5) * amount;
    p.y += (rng() - 0.5) * amount;
  }
}

function setLiveStats(state, sH, sA, possHome, momentum, crowd) {
  state.stats.home = { ...sH };
  state.stats.away = { ...sA };
  state.possession = { home: possHome, away: 100 - possHome };
  state.momentum = momentum;
  state.crowd = crowd;
}

function setCards(state, cards) {
  // cards: [teamKey, shirtNum, ['Y']] entries.
  for (const [team, num, list] of cards) {
    const p = teamPlayers(state, team).find((q) => q.num === num);
    if (p) p.cards = [...list];
  }
}

function setStamina(state, values) {
  // values: home staminaNow per player index 0-4, then away.
  const home = teamPlayers(state, 'home');
  const away = teamPlayers(state, 'away');
  for (let i = 0; i < 5; i++) {
    home[i].staminaNow = values[i];
    away[i].staminaNow = values[i + 5];
  }
}

export function buildShotState(shot, seed) {
  const rng = mulberry32(seed);
  const state = freshState(seed);
  state.shot = shot;
  state.mode = 'shot';
  state.screen = 'match'; // legacy match shots; draft/season override below
  state.weatherIdx = 0;
  state.chantIdx = 0;
  state.chant = CHANTS[0];

  if (shot === 'draft') {
    // Mid-draft, 6/11 filled, formation 4-3-3, drawn club ELP — shows filled
    // mini-cards + empty dashed slots + available cards + PENUH badges.
    state.screen = 'draft';
    state.leagueKey = 'LSJ';
    const dr = mulberry32(seed * 13 + 5);
    const draft = newDraft('LSJ', '4-3-3', dr);
    let club = drawClub(draft);
    for (let round = 0; round < 6; round++) {
      const cards = availableCards(draft, club);
      if (!cards.length) break;
      const res = pickCard(draft, club, cards[0]);
      if (res.needsSlot) pickSlot(draft, res.slots[0].idx);
      club = drawClub(draft);
    }
    state.draft = draft;
    state.drawnClub = club;
    return state;
  }

  if (shot === 'season') {
    // Week 6 of 10, table populated, user club highlighted, fixtures listed.
    // Draft is completed deterministically so the XI names are real.
    state.screen = 'season';
    state.leagueKey = 'LSJ';
    const dr = mulberry32(seed * 29 + 3);
    const draft = newDraft('LSJ', '4-3-3', dr);
    let club = drawClub(draft);
    // Run until the XI is complete (a round with no fitting card redraws).
    for (let tries = 0; tries < 40 && draft.slots.some((s) => !s.player); tries++) {
      const cards = availableCards(draft, club);
      if (!cards.length) { club = drawClub(draft); continue; }
      const res = pickCard(draft, club, cards[0]);
      if (res.needsSlot) pickSlot(draft, res.slots[0].idx);
      club = drawClub(draft);
    }
    state.draft = draft;
    // User club = most-drafted club (same rule as main.js toOverview).
    const counts = {};
    for (const s of draft.slots) {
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
    const xi = draft.slots.filter((s) => s.player).map((s) => s.player);
    const season = newSeason(state.userClubKey, mulberry32(seed * 43 + 7), {
      ovr: teamOVR(draft),
      players: xi.map((p) => ({ name: p.name, pos: p.pos })),
    });
    for (let w = 0; w < 6; w++) simWeek(season);
    state.season = season;
    state.seasonSpeed = 0;
    state.seasonModal = null;
    return state;
  }

  if (shot === 'cover') {
    // 89th minute, 2-1, RIZKI volleys the winner: ball in the air, keeper diving.
    state.clockMin = 89.2;
    state.score = { home: 2, away: 1 };
    const home = teamPlayers(state, 'home');
    const away = teamPlayers(state, 'away');
    const rizki = home[3];
    const agus = home[4];
    const omar = away[0];
    rizki.goals = 1;
    rizki.assists = 1;
    agus.goals = 1;
    away[4].goals = 1;
    // Attackers crash the box, defenders trail, keeper dives low.
    rizki.x = FIELD.x + FIELD.w - 150;
    rizki.y = FIELD.y + FIELD.h / 2 - 34;
    agus.x = FIELD.x + FIELD.w - 96;
    agus.y = FIELD.y + FIELD.h / 2 + 44;
    home[1].x = FIELD.x + FIELD.w - 320;
    home[1].y = FIELD.y + FIELD.h / 2 + 150;
    home[2].x = FIELD.x + FIELD.w - 300;
    home[2].y = FIELD.y + FIELD.h / 2 + 130;
    away[1].x = FIELD.x + FIELD.w - 130;
    away[1].y = FIELD.y + FIELD.h / 2 - 80;
    away[2].x = FIELD.x + FIELD.w - 120;
    away[2].y = FIELD.y + FIELD.h / 2 + 90;
    away[3].x = FIELD.x + FIELD.w - 240;
    away[3].y = FIELD.y + FIELD.h / 2 + 10;
    omar.x = FIELD.x + FIELD.w - 34;
    omar.y = FIELD.y + FIELD.h / 2 + 18;
    omar.dive = 0.4;
    omar.diveDir = -1;
    const b = state.ball;
    b.owner = null;
    b.x = FIELD.x + FIELD.w - 78;
    b.y = FIELD.y + FIELD.h / 2 - 22;
    b.z = 26;
    b.vx = 320;
    b.vy = -50;
    b.vz = 60;
    b.lastTouch = rizki;
    state.lastGoal = { scorer: 'RIZKI', num: 10, minute: 89, kind: 'VOLLEY', team: 'home' };
    state.replay = { ...state.lastGoal };
    state.goalBanner = 3.2;
    state.goalBannerText = "GOAL! 89' RIZKI (VOLLEY)";
    state.chant = 'GOL! GOL! GOL!';
    setLiveStats(
      state,
      { shots: 14, passes: 212, tackles: 11, fouls: 6, corners: 5, saves: 6 },
      { shots: 9, passes: 187, tackles: 8, fouls: 4, corners: 3, saves: 4 },
      54, 68, 96,
    );
    setCards(state, [['home', 4, ['Y']], ['away', 2, ['Y']], ['away', 8, ['Y']]]);
    state.foulsLog = ["81' FOUL LEO (Y)", "76' FOUL DANU (Y)", "64' FOUL FAJAR (Y)"];
    state.events = [
      "72' GOAL ELP NICO (FINISH)",
      "68' SAVE BAYU",
      "61' GOAL HSJ AGUS (FINISH)",
      "45' GOAL HSJ RIZKI (ROCKET)",
      "23' SAVE OMAR",
      "12' OFF THE POST",
    ];
    setStamina(state, [88, 62, 58, 71, 66, 84, 55, 61, 74, 52]);
    state.controlledIdx = 3;
    return state;
  }

  if (shot === 'play') {
    // Mid first half, open play: RIZKI carries the ball through midfield.
    state.clockMin = 34.12;
    state.score = { home: 1, away: 0 };
    const home = teamPlayers(state, 'home');
    const rizki = home[3];
    rizki.goals = 1;
    rizki.x = FIELD.x + FIELD.w * 0.52;
    rizki.y = FIELD.y + FIELD.h * 0.46;
    state.ball.owner = rizki;
    rizki.hasBall = true;
    state.ball.lastTouch = rizki;
    state.ball.x = rizki.x + 13;
    state.ball.y = rizki.y;
    state.lastGoal = { scorer: 'RIZKI', num: 10, minute: 28, kind: 'ROCKET', team: 'home' };
    state.replay = { ...state.lastGoal };
    jitterPlayers(state, rng, 36);
    setLiveStats(
      state,
      { shots: 6, passes: 98, tackles: 5, fouls: 2, corners: 2, saves: 3 },
      { shots: 4, passes: 87, tackles: 4, fouls: 3, corners: 1, saves: 2 },
      52, 57, 74,
    );
    setCards(state, [['away', 2, ['Y']]]);
    state.foulsLog = ["31' FOUL FAJAR (Y)"];
    state.events = [
      "28' GOAL HSJ RIZKI (ROCKET)",
      "19' SAVE BAYU",
      "7' SAVE OMAR",
    ];
    setStamina(state, [91, 84, 82, 88, 85, 90, 83, 81, 86, 84]);
    state.controlledIdx = 3;
    return state;
  }

  if (shot === 'goal') {
    // Replay frame of the 87th-minute goal: ball already over the line.
    state.clockMin = 87.52;
    state.score = { home: 2, away: 1 };
    const home = teamPlayers(state, 'home');
    const away = teamPlayers(state, 'away');
    const rizki = home[3];
    rizki.goals = 1;
    away[4].goals = 1;
    home[4].goals = 1;
    rizki.x = FIELD.x + FIELD.w - 170;
    rizki.y = FIELD.y + FIELD.h / 2 - 20;
    away[0].x = FIELD.x + FIELD.w - 26;
    away[0].y = FIELD.y + FIELD.h / 2 + 40;
    away[0].dive = 0.2;
    away[0].diveDir = 1;
    const b = state.ball;
    b.owner = null;
    b.x = FIELD.x + FIELD.w - 8;
    b.y = FIELD.y + FIELD.h / 2 - 6;
    b.z = 4;
    b.vx = 180;
    b.vy = -10;
    b.vz = 0;
    b.lastTouch = rizki;
    state.lastGoal = { scorer: 'RIZKI', num: 10, minute: 87, kind: 'VOLLEY', team: 'home' };
    state.replay = { ...state.lastGoal };
    state.goalBanner = 2.0;
    state.goalBannerText = "GOAL! 87' RIZKI (VOLLEY)";
    state.chant = 'GOL! GOL! GOL!';
    setLiveStats(
      state,
      { shots: 13, passes: 204, tackles: 10, fouls: 6, corners: 5, saves: 6 },
      { shots: 9, passes: 181, tackles: 8, fouls: 4, corners: 3, saves: 4 },
      54, 67, 94,
    );
    setCards(state, [['home', 4, ['Y']], ['away', 2, ['Y']], ['away', 8, ['Y']]]);
    state.foulsLog = ["81' FOUL LEO (Y)", "76' FOUL DANU (Y) "];
    state.events = [
      "72' GOAL ELP NICO (FINISH)",
      "61' GOAL HSJ AGUS (FINISH)",
      "45' GOAL HSJ RIZKI (ROCKET)",
    ];
    setStamina(state, [88, 64, 60, 72, 68, 85, 57, 63, 75, 54]);
    state.controlledIdx = 3;
    return state;
  }

  if (shot === 'end') {
    // Full time: 3-1, MOTM RIZKI (2G 1A), final stats table.
    state.clockMin = 90;
    state.mode = 'fulltime';
    state.score = { home: 3, away: 1 };
    const home = teamPlayers(state, 'home');
    const away = teamPlayers(state, 'away');
    home[3].goals = 2;
    home[3].assists = 1;
    home[3].shots = 6;
    home[3].passes = 41;
    home[4].goals = 1;
    home[4].shots = 4;
    away[4].goals = 1;
    away[4].shots = 5;
    state.lastGoal = { scorer: 'RIZKI', num: 10, minute: 89, kind: 'VOLLEY', team: 'home' };
    state.replay = { ...state.lastGoal };
    state.motm = computeMotm(state);
    setLiveStats(
      state,
      { shots: 16, passes: 268, tackles: 14, fouls: 7, corners: 6, saves: 7 },
      { shots: 11, passes: 231, tackles: 10, fouls: 5, corners: 4, saves: 5 },
      56, 64, 88,
    );
    setCards(state, [['home', 4, ['Y']], ['away', 2, ['Y']], ['away', 8, ['Y']]]);
    state.foulsLog = ["81' FOUL LEO (Y)", "76' FOUL DANU (Y) "];
    state.events = [
      "89' GOAL HSJ RIZKI (VOLLEY)",
      "72' GOAL ELP NICO (FINISH)",
      "61' GOAL HSJ AGUS (FINISH)",
      "45' GOAL HSJ RIZKI (ROCKET)",
    ];
    setStamina(state, [86, 48, 44, 52, 47, 82, 41, 45, 58, 39]);
    state.winner = 'home';
    return state;
  }

  return state;
}
