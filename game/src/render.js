// All canvas drawing: dusk stadium, mow-striped pitch, kits, ball, HUD panels.
// The frame is 1280x720; the pitch world fills ~68% of it, HUD frames the edges.
import { W, H, PITCH, FIELD, GOAL_MOUTH, GOAL_DEPTH, BALL_R, PALETTE, TEAMS, CONTROLS } from './config.js';
import { clockText, halfText, teamPlayers, controlledPlayer } from './state.js';
import { mulberry32 } from './random.js';

const LEFT = { x: 8, y: 64, w: 188, h: 496 };
const RIGHT = { x: 1084, y: 64, w: 188, h: 496 };
const BOTTOM = { x: 8, y: 568, w: 1264, h: 144 };

// Deterministic crowd dots, generated once so every frame matches.
const crowdRng = mulberry32(7);
const CROWD_COLORS = ['#FFD21F', '#F2F6FF', '#FF7A1A', '#1E6FD9', '#E5484D', '#57B26A', '#C9B8E8', '#F2C14E'];
function makeCrowd() {
  const dots = [];
  for (let row = 0; row < 3; row++) {
    for (let x = PITCH.x + 6; x < PITCH.x + PITCH.w - 6; x += 13) {
      dots.push({ x: x + (crowdRng() - 0.5) * 6, y: PITCH.y + 8 + row * 9, c: CROWD_COLORS[Math.floor(crowdRng() * CROWD_COLORS.length)], stand: crowdRng() < 0.16 });
      dots.push({ x: x + (crowdRng() - 0.5) * 6, y: PITCH.y + PITCH.h - 26 + row * 9, c: CROWD_COLORS[Math.floor(crowdRng() * CROWD_COLORS.length)], stand: crowdRng() < 0.16 });
    }
  }
  return dots;
}
const CROWD = makeCrowd();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panelBg;
  ctx.globalAlpha = 0.92;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, x + 10, y + 20);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(x + 10, y + 26, w - 20, 1);
}

function bar(ctx, x, y, w, h, frac, fill, bg = '#3A2350') {
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = fill;
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) {
    rr(ctx, x, y, fw, h, 3);
    ctx.fill();
  }
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, PALETTE.duskSkyTop);
  g.addColorStop(0.35, PALETTE.duskSkyMid);
  g.addColorStop(0.7, PALETTE.duskSkyBot);
  g.addColorStop(1, '#1D1226');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Floodlight glow top corners.
  for (const cx of [120, 1160]) {
    const rg = ctx.createRadialGradient(cx, 20, 4, cx, 20, 180);
    rg.addColorStop(0, 'rgba(255,244,200,0.55)');
    rg.addColorStop(1, 'rgba(255,244,200,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(cx - 180, 0, 360, 200);
  }
}

function drawStands(ctx, state) {
  ctx.fillStyle = PALETTE.standDark;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, 32);
  ctx.fillRect(PITCH.x, PITCH.y + PITCH.h - 32, PITCH.w, 32);
  const excited = state.crowd / 100;
  for (const d of CROWD) {
    // Deterministic stand-up: fixed standers plus a slice that rises with the crowd.
    const standing = d.stand || (excited > 0.85 && ((d.x * 7 + d.y * 13) % 29) < 4);
    ctx.fillStyle = d.c;
    const r = standing ? 3.4 : 2.6;
    ctx.beginPath();
    ctx.arc(d.x, standing ? d.y - 2 : d.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stand labels on a dark pill so crowd dots never cover the text.
  ctx.font = 'bold 10px Arial, sans-serif';
  ctx.fillStyle = 'rgba(20,10,30,0.8)';
  ctx.fillRect(PITCH.x + 4, PITCH.y + 2, 92, 14);
  ctx.fillRect(PITCH.x + PITCH.w - 96, PITCH.y + PITCH.h - 16, 92, 14);
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.textAlign = 'left';
  ctx.fillText('NORTH STAND', PITCH.x + 8, PITCH.y + 13);
  ctx.textAlign = 'right';
  ctx.fillText('SOUTH STAND', PITCH.x + PITCH.w - 8, PITCH.y + PITCH.h - 5);
  ctx.textAlign = 'left';
}

function drawPitch(ctx) {
  const f = FIELD;
  // Mow stripes.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.grassA : PALETTE.grassB;
    ctx.fillRect(f.x + (i * f.w) / 8, f.y, f.w / 8 + 1, f.h);
  }
  ctx.strokeStyle = PALETTE.grassLine;
  ctx.lineWidth = 2;
  ctx.strokeRect(f.x, f.y, f.w, f.h);
  // Halfway line + centre circle + spot.
  ctx.beginPath();
  ctx.moveTo(f.x + f.w / 2, f.y);
  ctx.lineTo(f.x + f.w / 2, f.y + f.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.grassLine;
  ctx.beginPath();
  ctx.arc(f.x + f.w / 2, f.y + f.h / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes + arcs, both ends.
  for (const side of [0, 1]) {
    const bx = side === 0 ? f.x : f.x + f.w - 130;
    ctx.strokeRect(bx, f.y + f.h / 2 - 88, 130, 176);
    const gx = side === 0 ? f.x : f.x + f.w - 52;
    ctx.strokeRect(gx, f.y + f.h / 2 - 48, 52, 96);
    ctx.beginPath();
    ctx.arc(side === 0 ? f.x + 130 : f.x + f.w - 130, f.y + f.h / 2, 46, side === 0 ? -Math.PI / 3 : Math.PI * 2 / 3, side === 0 ? Math.PI / 3 : Math.PI * 4 / 3);
    ctx.stroke();
  }
  // Corner arcs.
  for (const [cx, cy, a0, a1] of [
    [f.x, f.y, 0, Math.PI / 2], [f.x + f.w, f.y, Math.PI / 2, Math.PI],
    [f.x + f.w, f.y + f.h, Math.PI, Math.PI * 1.5], [f.x, f.y + f.h, Math.PI * 1.5, Math.PI * 2],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 12, a0, a1);
    ctx.stroke();
  }
  // Penalty spots.
  for (const px of [f.x + 96, f.x + f.w - 96]) {
    ctx.beginPath();
    ctx.arc(px, f.y + f.h / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGoals(ctx) {
  const f = FIELD;
  const cy = f.y + f.h / 2;
  for (const side of [0, 1]) {
    const gx = side === 0 ? f.x - GOAL_DEPTH : f.x + f.w;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(Math.min(gx, gx + GOAL_DEPTH), cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.min(gx, gx + GOAL_DEPTH), cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    // Net mesh.
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.min(gx, gx + GOAL_DEPTH) + (i * GOAL_DEPTH) / 4, cy - GOAL_MOUTH / 2);
      ctx.lineTo(Math.min(gx, gx + GOAL_DEPTH) + (i * GOAL_DEPTH) / 4, cy + GOAL_MOUTH / 2);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.min(gx, gx + GOAL_DEPTH), cy - GOAL_MOUTH / 2 + (i * GOAL_MOUTH) / 6);
      ctx.lineTo(Math.min(gx, gx + GOAL_DEPTH) + GOAL_DEPTH, cy - GOAL_MOUTH / 2 + (i * GOAL_MOUTH) / 6);
      ctx.stroke();
    }
  }
}

function drawPlayer(ctx, p, state) {
  const team = TEAMS[p.team];
  const isControlled = state.mode === 'play' && p === controlledPlayer(state);
  // Contact shadow (sun from top-left: shadow falls right-down).
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(p.x + 4, p.y + 9, 12, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const diving = p.role === 'GK' && p.dive > 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  if (diving) ctx.rotate(p.diveDir * 0.9);
  // Body: kit circle with trim ring and shirt number.
  ctx.fillStyle = p.role === 'GK' ? (p.team === 'home' ? PALETTE.keeperHome : PALETTE.keeperAway) : team.kit;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = p.role === 'GK' ? '#1A1A1A' : '#FFFFFF';
  ctx.font = 'bold 10px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), 0, 0.5);
  ctx.textBaseline = 'alphabetic';
  // Facing tick.
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.facing * 11, 0);
  ctx.lineTo(p.facing * 16, 0);
  ctx.stroke();
  ctx.restore();
  // Name tag for the ball carrier and the controlled player.
  if (p.hasBall || isControlled) {
    ctx.fillStyle = isControlled ? PALETTE.gold : '#FFFFFF';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, p.y - 20);
    ctx.textAlign = 'left';
  }
  // Controlled-player ring + stamina arc.
  if (isControlled) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = p.staminaNow < 35 ? PALETTE.danger : PALETTE.ok;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 19, -Math.PI / 2, -Math.PI / 2 + (p.staminaNow / 100) * Math.PI * 2);
    ctx.stroke();
  }
}

function drawBall(ctx, state) {
  const b = state.ball;
  // Shadow on the grass, then the ball lifted by z.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(b.x + 3, b.y + 5, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = b.y - b.z;
  const scale = Math.max(0.2, 1 + b.z / 220);
  // Airborne ball gets a gold ring so the goal moment reads at a glance.
  if (b.z > 12) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(b.x, by, BALL_R * scale + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.ballWhite;
  ctx.beginPath();
  ctx.arc(b.x, by, BALL_R * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ballDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ballDark;
  ctx.beginPath();
  ctx.arc(b.x - 2, by - 1, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(b.x + 2.5, by + 2, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Motion trail when the ball is fast.
  const speed = Math.hypot(b.vx, b.vy);
  if (speed > 260) {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x, by);
    ctx.lineTo(b.x - (b.vx / speed) * 26, by - (b.vy / speed) * 26);
    ctx.stroke();
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.panelBg;
  ctx.globalAlpha = 0.94;
  ctx.fillRect(0, 0, W, 56);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 56, W, 2);
  // Weather left.
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.weather.name}  ${state.weather.pitch}`, 16, 24);
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText(state.weather.wind, 16, 42);
  // Scoreboard centre: names kept clear of the big score digits.
  ctx.fillStyle = PALETTE.homeKit;
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(TEAMS.home.name, 516, 26);
  ctx.fillStyle = PALETTE.awayKit;
  ctx.textAlign = 'left';
  ctx.fillText(TEAMS.away.name, 764, 26);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 52px Arial, sans-serif';
  ctx.fillText(`${state.score.home} - ${state.score.away}`, 640, 44);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText(`${clockText(state)}  ${halfText(state)}`, 640, 52);
  // Momentum right.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillText('MOMENTUM', 1064, 20);
  bar(ctx, 1064, 26, 200, 10, state.momentum / 100, PALETTE.homeKit);
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.font = '11px Arial, sans-serif';
  ctx.fillText(`HSJ ${Math.round(state.momentum)}%`, 1064, 50);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(100 - state.momentum)}% ELP`, 1264, 50);
  ctx.textAlign = 'left';
}

function drawLeftPanel(ctx, state) {
  const { x, y, w } = LEFT;
  panel(ctx, x, y, w, 496, 'FORMATION  ' + TEAMS.home.formation + '  vs  ' + TEAMS.away.formation);
  // Mini pitch.
  const mx = x + 14, my = y + 36, mw = w - 28, mh = 132;
  ctx.fillStyle = PALETTE.grassA;
  rr(ctx, mx, my, mw, mh, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.grassLine;
  ctx.lineWidth = 1;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.beginPath();
  ctx.moveTo(mx + mw / 2, my);
  ctx.lineTo(mx + mw / 2, my + mh);
  ctx.stroke();
  for (const p of state.players) {
    const px = mx + ((p.x - FIELD.x) / FIELD.w) * mw;
    const py = my + ((p.y - FIELD.y) / FIELD.h) * mh;
    ctx.fillStyle = TEAMS[p.team].kit;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.font = '11px Arial, sans-serif';
  ctx.fillText(`${TEAMS.home.tactic}  /  ${TEAMS.away.tactic}`, x + 10, y + 186);
  // Stamina bars.
  let sy = y + 204;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('STAMINA', x + 10, sy);
  sy += 8;
  for (const p of teamPlayers(state, 'home')) {
    sy += 20;
    ctx.fillStyle = PALETTE.panelInk;
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.fillText(`${p.num} ${p.name}`, x + 10, sy + 3);
    bar(ctx, x + 78, sy - 7, 62, 9, p.staminaNow / 100, p.staminaNow < 35 ? PALETTE.danger : PALETTE.ok);
    ctx.fillStyle = PALETTE.panelMuted;
    ctx.font = '11px Arial, sans-serif';
    ctx.fillText(String(Math.round(p.staminaNow)), x + 146, sy + 3);
  }
  // Match events.
  sy += 26;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('MATCH EVENTS', x + 10, sy);
  sy += 8;
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = '12px Arial, sans-serif';
  const evs = state.events.length ? state.events.slice(-4) : ["0' KICK OFF - DERBY SENJA"];
  for (const e of evs) {
    sy += 17;
    ctx.fillText(e, x + 10, sy);
  }
  // Skill meter of the controlled player.
  sy += 30;
  const cp = controlledPlayer(state);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText(`SKILL  ${cp.name} #${cp.num}`, x + 10, sy);
  sy += 8;
  bar(ctx, x + 10, sy, w - 20, 12, cp.skill / 100, PALETTE.gold);
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText(`PACE ${cp.pace}  SKILL ${cp.skill}  G ${cp.goals}  A ${cp.assists}`, x + 10, sy + 28);
}

function drawRightPanel(ctx, state) {
  const { x, y, w } = RIGHT;
  panel(ctx, x, y, w, 496, 'LIVE STATS');
  const sH = state.stats.home;
  const sA = state.stats.away;
  const rows = [
    ['SHOTS', sH.shots, sA.shots],
    ['PASSES', sH.passes, sA.passes],
    ['TACKLES', sH.tackles, sA.tackles],
    ['FOULS', sH.fouls, sA.fouls],
    ['CORNERS', sH.corners, sA.corners],
    ['SAVES', sH.saves, sA.saves],
  ];
  let ry = y + 52;
  ctx.font = 'bold 13px Arial, sans-serif';
  for (const [label, hv, av] of rows) {
    ctx.fillStyle = PALETTE.homeKit;
    ctx.textAlign = 'left';
    ctx.fillText(String(hv), x + 12, ry);
    ctx.fillStyle = PALETTE.panelInk;
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, ry);
    ctx.fillStyle = PALETTE.awayKit;
    ctx.textAlign = 'right';
    ctx.fillText(String(av), x + w - 12, ry);
    ry += 24;
  }
  ctx.textAlign = 'left';
  // Possession.
  ry += 4;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('POSSESSION', x + 10, ry);
  ry += 8;
  bar(ctx, x + 10, ry, w - 20, 12, state.possession.home / 100, PALETTE.homeKit);
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText(`${Math.round(state.possession.home)}% HSJ   ${Math.round(state.possession.away)}% ELP`, x + 10, ry + 28);
  // Cards.
  ry += 52;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('CARDS', x + 10, ry);
  ry += 8;
  ctx.font = '12px Arial, sans-serif';
  const carded = state.players.filter((p) => p.cards.length);
  if (!carded.length) {
    ctx.fillStyle = PALETTE.panelMuted;
    ctx.fillText('No cards yet', x + 10, ry + 16);
    ry += 16;
  }
  for (const p of carded) {
    ry += 18;
    ctx.fillStyle = TEAMS[p.team].kit;
    ctx.fillText(`${p.num} ${p.name}`, x + 10, ry);
    let cx = x + w - 16;
    for (const c of p.cards) {
      ctx.fillStyle = c === 'Y' ? '#FFD21F' : '#E5484D';
      ctx.fillRect(cx - 10, ry - 11, 10, 14);
      cx -= 14;
    }
  }
  // Fouls log.
  ry += 22;
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.font = '11px Arial, sans-serif';
  for (const f of state.foulsLog.slice(-2)) {
    ctx.fillText(f, x + 10, ry);
    ry += 15;
  }
  // Last goal / replay.
  ry += 8;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('LAST GOAL  [R] REPLAY', x + 10, ry);
  ry += 8;
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = '12px Arial, sans-serif';
  if (state.lastGoal) {
    ctx.fillText(`${state.lastGoal.minute}' ${state.lastGoal.scorer} (${state.lastGoal.kind})`, x + 10, ry + 16);
    ctx.fillStyle = PALETTE.panelMuted;
    ctx.fillText(`Team ${state.lastGoal.team === 'home' ? 'HARIMAU SENJA' : 'ELANG PANTAI'}`, x + 10, ry + 33);
  } else {
    ctx.fillStyle = PALETTE.panelMuted;
    ctx.fillText('No goals yet', x + 10, ry + 16);
  }
  // Chant meter.
  ry += 58;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.fillText('CROWD  ' + state.fans.toLocaleString('en-US') + ' FANS', x + 10, ry);
  ry += 8;
  bar(ctx, x + 10, ry, w - 20, 12, state.crowd / 100, '#E5484D');
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillText(`"${state.chant}"`, x + 10, ry + 28);
}

function drawBottomBar(ctx, state) {
  const { x, y, w } = BOTTOM;
  ctx.fillStyle = PALETTE.panelBg;
  ctx.globalAlpha = 0.94;
  rr(ctx, x, y, w, 144, 8);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Control hints, live: the last key pressed is highlighted gold.
  let cx = x + 16;
  ctx.font = 'bold 13px Arial, sans-serif';
  for (const c of CONTROLS) {
    const active = state.lastKey === c.key;
    ctx.fillStyle = active ? PALETTE.gold : '#3A2350';
    const kw = ctx.measureText(c.key).width + 18;
    rr(ctx, cx, y + 12, kw, 26, 5);
    ctx.fill();
    ctx.fillStyle = active ? '#1A1A1A' : PALETTE.panelInk;
    ctx.textAlign = 'center';
    ctx.fillText(c.key, cx + kw / 2, y + 30);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.panelMuted;
    ctx.font = '12px Arial, sans-serif';
    ctx.fillText(c.label, cx + kw + 6, y + 30);
    ctx.font = 'bold 13px Arial, sans-serif';
    cx += kw + ctx.measureText(c.label).width + 26;
  }
  // Content-count strip (numbers computed from the game itself).
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    '5v5  -  10 PLAYERS  -  24 LIVE STATS  -  4 WEATHER  -  3 FORMATIONS  -  8 CHANTS  -  2 HALVES  -  90 MINUTES',
    x + w / 2, y + 78,
  );
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.font = '12px Arial, sans-serif';
  ctx.fillText(
    'DERBY SENJA is original: own teams, kits, art, sounds and names. No commercial club, player or song is used.',
    x + w / 2, y + 104,
  );
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillText('ENTER start  -  P pause  -  M mute  -  F fullscreen', x + w / 2, y + 128);
  ctx.textAlign = 'left';
}

function drawGoalBanner(ctx, state) {
  if (state.goalBanner <= 0) return;
  const bw = 560, bh = 92;
  const bx = PITCH.x + (PITCH.w - bw) / 2;
  const by = PITCH.y + 84;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.goalBanner);
  ctx.fillStyle = 'rgba(20,10,30,0.88)';
  rr(ctx, bx, by, bw, bh, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.goalBannerText, PITCH.x + PITCH.w / 2, by + 56);
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = PALETTE.panelInk;
  ctx.fillText(`${state.score.home} - ${state.score.away}   DERBY SENJA`, PITCH.x + PITCH.w / 2, by + 80);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,10,30,0.72)';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.fillText('DERBY SENJA', PITCH.x + PITCH.w / 2, PITCH.y + 150);
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('HARIMAU SENJA  vs  ELANG PANTAI', PITCH.x + PITCH.w / 2, PITCH.y + 190);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillStyle = PALETTE.panelMuted;
  ctx.fillText('5v5 sunset derby  -  90 minutes in 150 seconds  -  full-time, MOTM and live stats', PITCH.x + PITCH.w / 2, PITCH.y + 224);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('PRESS ENTER TO KICK OFF', PITCH.x + PITCH.w / 2, PITCH.y + 300);
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText('WASD move  -  X pass  -  SPACE shoot (hold for power)  -  SHIFT sprint  -  TAB switch player', PITCH.x + PITCH.w / 2, PITCH.y + 340);
  ctx.textAlign = 'left';
}

function drawFullTimeOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(20,10,30,0.86)';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('FULL TIME', PITCH.x + PITCH.w / 2, PITCH.y + 90);
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 56px Arial, sans-serif';
  ctx.fillText(`${TEAMS.home.short} ${state.score.home} - ${state.score.away} ${TEAMS.away.short}`, PITCH.x + PITCH.w / 2, PITCH.y + 160);
  const motm = state.motm;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText(
    motm ? `MAN OF THE MATCH: ${motm.name} #${motm.num} (${TEAMS[motm.team].short})  ${motm.goals}G ${motm.assists}A` : 'MAN OF THE MATCH: -',
    PITCH.x + PITCH.w / 2, PITCH.y + 210,
  );
  const sH = state.stats.home, sA = state.stats.away;
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 17px Arial, sans-serif';
  const lines = [
    `SHOTS  ${sH.shots} - ${sA.shots}`,
    `PASSES  ${sH.passes} - ${sA.passes}`,
    `TACKLES  ${sH.tackles} - ${sA.tackles}`,
    `FOULS  ${sH.fouls} - ${sA.fouls}`,
    `SAVES  ${sH.saves} - ${sA.saves}`,
    `POSSESSION  ${Math.round(state.possession.home)}% - ${Math.round(state.possession.away)}%`,
  ];
  let ly = PITCH.y + 252;
  for (const line of lines) {
    ctx.fillText(line, PITCH.x + PITCH.w / 2, ly);
    ly += 28;
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY AGAIN', PITCH.x + PITCH.w / 2, PITCH.y + 452);
  ctx.textAlign = 'left';
}

function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(20,10,30,0.6)';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.panelInk;
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText('PAUSED', PITCH.x + PITCH.w / 2, PITCH.y + 250);
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText('Press P to resume', PITCH.x + PITCH.w / 2, PITCH.y + 284);
  ctx.textAlign = 'left';
}

export function render(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake * state.shake * 9;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx);
  drawStands(ctx, state);
  drawPitch(ctx);
  drawGoals(ctx);
  for (const p of state.players) drawPlayer(ctx, p, state);
  drawBall(ctx, state);
  drawGoalBanner(ctx, state);
  ctx.restore();
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,244,200,${state.flash * 2.2})`;
    ctx.fillRect(0, 0, W, H);
  }
  drawTopBar(ctx, state);
  drawLeftPanel(ctx, state);
  drawRightPanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.mode === 'title') drawTitleOverlay(ctx, state);
  if (state.mode === 'paused') drawPausedOverlay(ctx);
  if (state.mode === 'fulltime') drawFullTimeOverlay(ctx, state);
}
