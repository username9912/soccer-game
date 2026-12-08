// Game loop and wiring: input actions, controlled-player movement, shooting
// power, kickoff countdown, possession tracking, full-time, test hooks.
import { W, H, FIELD } from './config.js';
import { freshState, teamPlayers, controlledPlayer, computeMotm, logEvent } from './state.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { buildShotState } from './shots.js';
import { stepBall, claimBall, passBall, shootBall, kickoff, resolveGoal, stepClock } from './physics.js';
import { stepAI, stepTackles } from './ai.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

let state = shotName ? buildShotState(shotName, seed) : freshState(seed);
const audio = createAudio(state);

let shootCharge = 0;
let shootCharging = false;
let kickoffCountdown = 0;

function startMatch() {
  // Keep the same state object identity: input and audio close over it.
  const ns = freshState(seed);
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, ns);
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

function renderGameToText() {
  const cp = controlledPlayer(state);
  return JSON.stringify({
    mode: state.mode,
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
  });
}

window.render_game_to_text = renderGameToText;
window.advanceTime = (ms) => {
  const steps = Math.max(1, Math.round(ms / (1000 / 60)));
  for (let i = 0; i < steps; i++) {
    update(1 / 60);
    if (state.mode === 'fulltime') break;
  }
  render(ctx, state);
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}

render(ctx, state);
window.__shotReady = shotName ? true : false;
if (!shotName) requestAnimationFrame(frame);
