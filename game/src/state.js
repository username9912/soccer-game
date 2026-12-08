// Match state: players, ball, score, clock, live stats, cards, momentum, crowd.
// Every number the HUD shows is read from this state object, never hard-coded.
import { FIELD, FORMATION_ANCHORS, SQUADS, TEAMS, WEATHERS, CHANTS, FULL_TIME_MINUTES } from './config.js';

export function makePlayer(teamKey, squad, i, field) {
  const anchor = FORMATION_ANCHORS[i];
  const dir = TEAMS[teamKey].attackDir;
  const ax = dir === 1 ? anchor.x : 1 - anchor.x;
  return {
    team: teamKey,
    name: squad.name,
    num: squad.num,
    role: squad.role,
    pace: squad.pace,
    skill: squad.skill,
    stamina: squad.stamina,
    staminaNow: squad.stamina,
    x: field.x + ax * field.w,
    y: field.y + anchor.y * field.h,
    homeX: field.x + ax * field.w,
    homeY: field.y + anchor.y * field.h,
    vx: 0,
    vy: 0,
    facing: dir,
    hasBall: false,
    goals: 0,
    assists: 0,
    shots: 0,
    passes: 0,
    tackles: 0,
    fouls: 0,
    cards: [], // 'Y' or 'R'
    sprinting: false,
    dive: 0, // keeper dive timer, 0 = not diving
    diveDir: 0,
  };
}

export function freshState(seed) {
  const rngState = { seed };
  const state = {
    mode: 'title', // title | play | paused | goal | fulltime | shot
    shot: null,
    seed,
    rngState,
    clockMin: 0,
    half: 1,
    week: 7, // season week, 7 of 10 (V3 staged backdrop; live seasons use state.season)
    score: { home: 0, away: 0 },
    weatherIdx: 0,
    weather: WEATHERS[0],
    ball: {
      x: FIELD.x + FIELD.w / 2,
      y: FIELD.y + FIELD.h / 2,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      owner: null, // player object or null when loose
      lastTouch: null,
      spin: 0,
    },
    players: [],
    controlledIdx: 3, // RIZKI starts on the ball
    kickoffTeam: 'home',
    stats: {
      home: { shots: 0, passes: 0, tackles: 0, fouls: 0, corners: 0, saves: 0 },
      away: { shots: 0, passes: 0, tackles: 0, fouls: 0, corners: 0, saves: 0 },
    },
    possession: { home: 50, away: 50 },
    possessionTicks: { home: 0, away: 0 },
    momentum: 50, // 0-100, >50 favours home
    crowd: 62, // chant meter 0-100
    fans: 12400,
    chant: CHANTS[0],
    chantIdx: 0,
    lastGoal: null, // { scorer, minute, kind, team }
    goalBanner: 0, // seconds left showing GOAL banner
    goalBannerText: '',
    replay: null,
    events: [], // match event log lines, newest last
    foulsLog: [],
    motm: null,
    time: 0, // real seconds elapsed in play
    paused: false,
    muted: false,
    lastKey: '',
    shake: 0,
    hitstop: 0,
    flash: 0,
    winner: null,
    // V3 — gafferxi loop screens (SPEC_V3_GAFFERXI.md §4).
    screen: 'home', // home | league | formation | draft | overview | season | match
    leagueKey: 'LSJ',
    formationOffer: null, // 5 random formation names for the picker
    draft: null, // draft.js state
    drawnClub: null, // club object currently drawn in the draft
    season: null, // season.js state
    seasonSpeed: 0, // 0 paused, 1/2/4 auto-advance
    seasonModal: null, // null | 'mid' | 'end'
    seasonTimer: 0, // ms accumulated toward the next auto week
    seasonMatch: null, // { week, opponentKey, homeIsUser } while playing a season match
    userClubKey: null, // club the drafted XI manages
    toast: null, // { text, until }
    _hits: [], // click regions registered by the current screen's draw
  };
  for (const teamKey of ['home', 'away']) {
    for (let i = 0; i < 5; i++) {
      state.players.push(makePlayer(teamKey, SQUADS[teamKey][i], i, FIELD));
    }
  }
  return state;
}

export function teamPlayers(state, teamKey) {
  return state.players.filter((p) => p.team === teamKey);
}

// V3 — rebuild the 5v5 pitch from two 5-player lists (drafted XI best-5 vs
// opponent club best-5). Draft players carry pos (array) + rating; map them
// to engine roles and derive pace/stamina deterministically from the rating
// and shirt number so the same XI always plays the same way.
export function applyMatchSquads(state, homeFive, awayFive) {
  const toSquad = (p) => {
    const pos = p.pos[0];
    const role = pos === 'GK' ? 'GK'
      : ['LB', 'CB', 'RB'].includes(pos) ? 'DF'
      : ['CDM', 'CM', 'CAM'].includes(pos) ? 'MF' : 'FW';
    return {
      name: p.name,
      num: p.num,
      role,
      pace: Math.max(60, Math.min(96, p.rating - 8 + (p.num % 5))),
      skill: p.rating,
      stamina: Math.max(60, Math.min(95, p.rating - 4 + (p.num % 3))),
    };
  };
  state.players = [];
  for (const teamKey of ['home', 'away']) {
    const five = teamKey === 'home' ? homeFive : awayFive;
    for (let i = 0; i < 5; i++) {
      state.players.push(makePlayer(teamKey, toSquad(five[i]), i, FIELD));
    }
  }
  state.controlledIdx = 3;
}

export function keeperOf(state, teamKey) {
  return teamPlayers(state, teamKey)[0];
}

export function controlledPlayer(state) {
  return teamPlayers(state, 'home')[state.controlledIdx];
}

export function logEvent(state, text) {
  state.events.push(text);
  if (state.events.length > 8) state.events.shift();
}

export function goalScored(state, scorer, kind) {
  const teamKey = scorer.team;
  state.score[teamKey] += 1;
  scorer.goals += 1;
  state.lastGoal = { scorer: scorer.name, num: scorer.num, minute: Math.floor(state.clockMin), kind, team: teamKey };
  state.replay = { ...state.lastGoal };
  state.goalBanner = 3.2;
  state.goalBannerText = `GOAL! ${Math.floor(state.clockMin)}' ${scorer.name} (${kind})`;
  state.momentum = Math.max(8, Math.min(92, state.momentum + (teamKey === 'home' ? 14 : -14)));
  state.crowd = Math.min(100, state.crowd + 26);
  state.chant = 'GOL! GOL! GOL!';
  state.shake = 0.55;
  state.hitstop = 0.05;
  state.flash = 0.08;
  logEvent(state, `${Math.floor(state.clockMin)}' GOAL ${TEAMS[teamKey].short} ${scorer.name} (${kind})`);
}

export function matchMinute(state) {
  return Math.floor(state.clockMin);
}

export function clockText(state) {
  const m = Math.floor(state.clockMin);
  const s = Math.floor((state.clockMin - m) * 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function halfText(state) {
  if (state.clockMin >= FULL_TIME_MINUTES) return 'FULL TIME';
  return state.clockMin < 45 ? '1ST HALF' : '2ND HALF';
}

export function computeMotm(state) {
  let best = null;
  let bestScore = -1;
  for (const p of state.players) {
    const s = p.goals * 3 + p.assists * 2 + p.shots * 0.2 + p.passes * 0.05;
    if (s > bestScore) {
      bestScore = s;
      best = p;
    }
  }
  return best;
}
