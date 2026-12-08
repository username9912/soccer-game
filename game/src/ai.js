// AI: opponents press and attack, teammates hold formation and open up,
// keepers track the ball line and dive at shots. No player ever stands still.
import { FIELD, PLAYER_R } from './config.js';
import { teamPlayers } from './state.js';
import { passBall, shootBall, movePlayer, keeperSaveCheck } from './physics.js';

function clamp(v, lo, hi) {
  return v < lo ? lo : v < hi ? v : hi;
}

function steer(p, tx, ty, speed, dt) {
  const dx = tx - p.x;
  const dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) {
    p.vx *= 0.8;
    p.vy *= 0.8;
    return;
  }
  p.vx = (dx / d) * speed;
  p.vy = (dy / d) * speed;
  p.facing = dx >= 0 ? 1 : -1;
  movePlayer(p, dt, FIELD);
}

function speedOf(p, sprint) {
  const base = 118 + p.pace * 0.55;
  return sprint ? base * 1.45 : base;
}

// A player with the ball: dribble upfield, pass if pressed, shoot in range.
function withBall(state, p, dt) {
  const b = state.ball;
  const field = FIELD;
  const dir = p.team === 'home' ? 1 : -1;
  const goalX = dir === 1 ? field.x + field.w : field.x;
  const goalY = field.y + field.h / 2;
  const distGoal = Math.hypot(goalX - p.x, goalY - p.y);
  // Nearest opponent pressure.
  let pressure = 999;
  for (const o of state.players) {
    if (o.team !== p.team) pressure = Math.min(pressure, Math.hypot(o.x - p.x, o.y - p.y));
  }
  if (distGoal < 170 && Math.random() < dt * 0.9) {
    shootBall(state, p, 0.55 + Math.random() * 0.4);
    return;
  }
  if (pressure < 34 && Math.random() < dt * 1.6) {
    // Pass to the teammate furthest upfield who is open.
    const mates = teamPlayers(state, p.team).filter((m) => m !== p);
    mates.sort((a, b2) => (b2.x - a.x) * dir - (a.x - b2.x) * dir);
    const target = mates[0];
    if (target) {
      passBall(state, p, target.x, target.y);
      return;
    }
  }
  // Dribble: push upfield, veer away from the nearest defender.
  let tx = p.x + dir * 120;
  let ty = p.y + (Math.random() - 0.5) * 40;
  for (const o of state.players) {
    if (o.team !== p.team && Math.hypot(o.x - p.x, o.y - p.y) < 46) {
      ty += o.y > p.y ? -60 : 60;
    }
  }
  ty = clamp(ty, field.y + 20, field.y + field.h - 20);
  steer(p, tx, ty, speedOf(p, false) * 0.92, dt);
}

// A player without the ball: chase it if closest, else hold formation shape
// shifted toward the ball (the formation breathes with play).
function withoutBall(state, p, dt) {
  const b = state.ball;
  const field = FIELD;
  const mates = teamPlayers(state, p.team);
  const hasBallTeam = b.owner ? b.owner.team : null;
  let closest = null;
  let closestD = 1e9;
  for (const m of mates) {
    const d = Math.hypot(m.x - b.x, m.y - b.y);
    if (d < closestD) {
      closestD = d;
      closest = m;
    }
  }
  const chasing = closest === p && (hasBallTeam !== p.team || !b.owner);
  if (chasing && closestD < 320) {
    // Press the ball carrier, but keep a lane: approach slightly off-axis.
    const tx = b.x + (b.y > p.y ? -14 : 14);
    const ty = b.y;
    steer(p, tx, ty, speedOf(p, true), dt);
    p.sprinting = true;
    return;
  }
  p.sprinting = false;
  // Formation anchor, shifted 18% toward the ball.
  const shiftX = (b.x - (field.x + field.w / 2)) * 0.18;
  const shiftY = (b.y - (field.y + field.h / 2)) * 0.22;
  const tx = clamp(p.homeX + shiftX, field.x + 16, field.x + field.w - 16);
  const ty = clamp(p.homeY + shiftY, field.y + 16, field.y + field.h - 16);
  steer(p, tx, ty, speedOf(p, false) * 0.85, dt);
}

// Keeper: track the ball line, stay near the goal, dive at close shots.
function keeper(state, k, dt) {
  const b = state.ball;
  const field = FIELD;
  const goalX = k.team === 'home' ? field.x + 18 : field.x + field.w - 18;
  const cy = field.y + field.h / 2;
  if (k.dive > 0) {
    k.dive -= dt;
    k.y += k.diveDir * 260 * dt;
    k.x = goalX + (k.team === 'home' ? 10 : -10);
    return;
  }
  const tx = goalX;
  const ty = clamp(cy + (b.y - cy) * 0.55, cy - 52, cy + 52);
  steer(k, tx, ty, 150, dt);
  keeperSaveCheck(state, k);
}

export function stepAI(state, dt) {
  for (const p of state.players) {
    if (p.role === 'GK') {
      keeper(state, p, dt);
      continue;
    }
    if (state.ball.owner === p) {
      withBall(state, p, dt);
    } else {
      withoutBall(state, p, dt);
    }
    // Stamina: sprinting drains, jogging restores.
    if (p.sprinting) p.staminaNow = Math.max(18, p.staminaNow - 9 * dt);
    else p.staminaNow = Math.min(p.stamina, p.staminaNow + 2.2 * dt);
  }
}

// Fouls and tackles: when a defender lunges within range of the carrier,
// a tackle either wins the ball or concedes a foul (seeded by Math.random in
// live play; staged shots carry fixed card counts in their state).
export function stepTackles(state, dt) {
  const b = state.ball;
  if (!b.owner) return;
  const carrier = b.owner;
  for (const o of state.players) {
    if (o.team === carrier.team || o.role === 'GK') continue;
    const d = Math.hypot(o.x - carrier.x, o.y - carrier.y);
    if (d < PLAYER_R + 9 && Math.random() < dt * 0.9) {
      if (Math.random() < 0.62) {
        // Clean tackle: ball breaks loose.
        o.tackles += 1;
        state.stats[o.team].tackles += 1;
        b.owner = null;
        carrier.hasBall = false;
        b.vx = (Math.random() - 0.5) * 220;
        b.vy = (Math.random() - 0.5) * 220;
        b.x = carrier.x + (Math.random() - 0.5) * 10;
        b.y = carrier.y + (Math.random() - 0.5) * 10;
      } else {
        // Foul from behind: whistle, card risk, free kick = carrier keeps ball.
        o.fouls += 1;
        state.stats[o.team].fouls += 1;
        const secondYellow = o.cards.includes('Y');
        const card = secondYellow || Math.random() < 0.3 ? 'R' : 'Y';
        if (card === 'R' && secondYellow) o.cards = ['Y', 'R'];
        else o.cards.push(card);
        state.foulsLog.push(`${Math.floor(state.clockMin)}' FOUL ${o.name} (${card})`);
        if (state.foulsLog.length > 4) state.foulsLog.shift();
        state.momentum = Math.max(8, Math.min(92, state.momentum + (o.team === 'home' ? -6 : 6)));
      }
    }
  }
}

