// Ball and player physics: momentum, grass friction, post bounce, spin,
// after-touch curve, ball height (z) with shadow, goal detection, throw-ins.
import { FIELD, GOAL_MOUTH, GOAL_DEPTH, PLAYER_R, BALL_R, MINUTES_PER_SECOND } from './config.js';
import { goalScored, logEvent } from './state.js';

export const GRAVITY = 520; // px/s^2 pulling the ball back down
export const GROUND_FRICTION = 0.985; // per frame at 60fps, loose ball on grass
export const DRIBBLE_FRICTION = 0.9;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function goalLineY(field) {
  return { top: field.y + field.h / 2 - GOAL_MOUTH / 2, bottom: field.y + field.h / 2 + GOAL_MOUTH / 2 };
}

// Move a player by velocity, clamped inside the field (keepers stay near goal).
export function movePlayer(p, dt, field) {
  p.x = clamp(p.x + p.vx * dt, field.x + PLAYER_R, field.x + field.w - PLAYER_R);
  p.y = clamp(p.y + p.vy * dt, field.y + PLAYER_R, field.y + field.h - PLAYER_R);
}

// Step the ball one frame. Returns 'goal-home' | 'goal-away' | 'out' | null.
export function stepBall(state, dt) {
  const b = state.ball;
  const field = FIELD;
  if (state.ballDead) return null;
  if (b.owner) {
    // Dribble: ball rides just ahead of its owner, in the facing direction.
    const o = b.owner;
    b.x = o.x + o.facing * 13;
    b.y = o.y;
    b.z = 0;
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
    return null;
  }
  // After-touch: steering keys bend a ball that is in the air.
  if (b.z > 4 && state.afterTouch) {
    b.vy += state.afterTouch * 260 * dt;
    b.vx += state.afterTouchX * 60 * dt;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  // Height: gravity pulls the ball down; it can never go below the grass.
  if (b.z > 0 || b.vz > 0) b.vz -= GRAVITY * dt;
  b.z += b.vz * dt;
  if (b.z <= 0) {
    b.z = 0;
    b.vz = 0;
    b.vx *= 0.7;
    b.vy *= 0.7;
  }
  const f = Math.pow(GROUND_FRICTION, dt * 60);
  b.vx *= f;
  b.vy *= f;
  b.spin *= f;

  const { top, bottom } = goalLineY(field);
  const cy = field.y + field.h / 2;
  // Goal detection: crosses a goal line inside the mouth, low enough to count.
  if (b.x - BALL_R <= field.x && b.z < 26) {
    if (b.y > top && b.y < bottom) return 'goal-away'; // into home goal: away scores
    // Post bounce: off the mouth edge or the back frame.
    if (b.y < top + 4 || b.y > bottom - 4) {
      b.x = field.x + BALL_R;
      b.vx = Math.abs(b.vx) * 0.55;
      state.events.push(`${Math.floor(state.clockMin)}' OFF THE POST`);
      state.postHit = true;
    } else {
      b.x = field.x + BALL_R;
      b.vx = Math.abs(b.vx) * 0.4;
    }
  }
  if (b.x + BALL_R >= field.x + field.w && b.z < 26) {
    if (b.y > top && b.y < bottom) return 'goal-home';
    if (b.y < top + 4 || b.y > bottom - 4) {
      b.x = field.x + field.w - BALL_R;
      b.vx = -Math.abs(b.vx) * 0.55;
      state.events.push(`${Math.floor(state.clockMin)}' OFF THE POST`);
      state.postHit = true;
    } else {
      b.x = field.x + field.w - BALL_R;
      b.vx = -Math.abs(b.vx) * 0.4;
    }
  }
  // Top / bottom touchline: ball stays in play off a soft bounce (keeps the
  // game flowing for a 5v5 arcade derby; corners are counted, not re-taken).
  if (b.y - BALL_R < field.y) {
    b.y = field.y + BALL_R;
    b.vy = Math.abs(b.vy) * 0.5;
  }
  if (b.y + BALL_R > field.y + field.h) {
    b.y = field.y + field.h - BALL_R;
    b.vy = -Math.abs(b.vy) * 0.5;
  }
  // A ball that flies over the goal frame sails out: goal kick, not a goal.
  if (b.x < field.x - 34 || b.x > field.x + field.w + 34) return 'out';
  return null;
}

// A loose ball is claimed by the nearest player inside the pickup radius.
export function claimBall(state) {
  const b = state.ball;
  if (b.owner || b.z > 10) return;
  let best = null;
  let bestD = 16;
  for (const p of state.players) {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const d = Math.hypot(dx, dy);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  if (best) {
    b.owner = best;
    best.hasBall = true;
    b.lastTouch = best;
    if (best.team === 'home') state.controlledIdx = state.players.filter((p) => p.team === 'home').indexOf(best);
  }
}

export function releaseBall(state) {
  const b = state.ball;
  if (b.owner) b.owner.hasBall = false;
  b.owner = null;
}

// Pass: ball travels toward a target point (teammate or clicked spot).
export function passBall(state, from, tx, ty) {
  const b = state.ball;
  const dx = tx - b.x;
  const dy = ty - b.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 330;
  releaseBall(state);
  b.vx = (dx / d) * speed;
  b.vy = (dy / d) * speed;
  b.vz = 0;
  b.spin = 0;
  from.passes += 1;
  state.stats[from.team].passes += 1;
  state.lastTouch = from;
}

// Shoot: toward the opponent goal, power 0-1, lifted with backspin.
export function shootBall(state, from, power) {
  const b = state.ball;
  const field = FIELD;
  const dir = from.team === 'home' ? 1 : -1;
  const gx = dir === 1 ? field.x + field.w : field.x;
  const gy = field.y + field.h / 2 + (from.y - (field.y + field.h / 2)) * 0.25;
  const dx = gx - b.x;
  const dy = gy - b.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 380 + power * 220;
  releaseBall(state);
  b.vx = (dx / d) * speed;
  b.vy = (dy / d) * speed;
  b.vz = 60 + power * 160;
  b.spin = (Math.random() - 0.5) * 40;
  from.shots += 1;
  state.stats[from.team].shots += 1;
  state.lastTouch = from;
  state.crowd = Math.min(100, state.crowd + 6);
}

// Kickoff after a goal: reset positions, other team starts with the ball.
export function kickoff(state, scoringTeam) {
  const field = FIELD;
  const other = scoringTeam === 'home' ? 'away' : 'home';
  for (const p of state.players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0;
    p.vy = 0;
    p.hasBall = false;
    p.dive = 0;
  }
  const b = state.ball;
  b.x = field.x + field.w / 2;
  b.y = field.y + field.h / 2;
  b.z = 0;
  b.vx = 0;
  b.vy = 0;
  b.vz = 0;
  const taker = state.players.find((p) => p.team === other && p.role === 'MF');
  b.owner = taker;
  taker.hasBall = true;
  state.ballDead = false;
  state.kickoffTeam = other;
  state.goalBanner = 0;
}

// Resolve a goal event: credit scorer, park the ball at the centre spot so the
// goal cannot re-trigger, and reset for kickoff after the banner.
export function resolveGoal(state, which) {
  const scoringTeam = which === 'goal-home' ? 'home' : 'away';
  const scorer = state.ball.lastTouch && state.ball.lastTouch.team === scoringTeam
    ? state.ball.lastTouch
    : state.players.find((p) => p.team === scoringTeam && p.role === 'FW');
  const kind = state.ball.z > 12 ? 'VOLLEY' : state.ball.vx * (scoringTeam === 'home' ? 1 : -1) > 480 ? 'ROCKET' : 'FINISH';
  goalScored(state, scorer, kind);
  const b = state.ball;
  b.owner = null;
  b.x = FIELD.x + FIELD.w / 2;
  b.y = FIELD.y + FIELD.h / 2;
  b.z = 0;
  b.vx = 0;
  b.vy = 0;
  b.vz = 0;
  state.ballDead = true;
  // Kickoff happens after the banner, handled by main.js countdown.
  state.pendingKickoff = scoringTeam;
}

// Advance the match clock. Returns true when full time is reached.
export function stepClock(state, dt) {
  state.time += dt;
  state.clockMin += MINUTES_PER_SECOND * dt;
  if (state.clockMin >= 90) {
    state.clockMin = 90;
    return true;
  }
  return false;
}

// Keeper save attempt: dive toward the ball line when a shot is close.
export function keeperSaveCheck(state, keeper) {
  const b = state.ball;
  if (b.owner || b.z > 30) return false;
  const field = FIELD;
  const goalX = keeper.team === 'home' ? field.x : field.x + field.w;
  const closing = Math.abs(b.x - goalX) < 190 && Math.abs(b.vx) > 240;
  const onTarget = b.y > field.y + field.h / 2 - GOAL_MOUTH / 2 - 14 && b.y < field.y + field.h / 2 + GOAL_MOUTH / 2 + 14;
  if (closing && onTarget && keeper.dive <= 0) {
    keeper.dive = 0.55;
    keeper.diveDir = b.y > keeper.y ? 1 : -1;
    // 78% save rate: a save deflects the ball, a miss lets it through.
    if (Math.random() < 0.78) {
      b.vx = -b.vx * 0.45;
      b.vy = (Math.random() - 0.5) * 260;
      b.vz = 40;
      state.stats[keeper.team].saves += 1;
      logEvent(state, `${Math.floor(state.clockMin)}' SAVE ${keeper.name}`);
      return true;
    }
  }
  return false;
}

