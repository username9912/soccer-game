// All canvas drawing: Gaffer XI editorial style (V2) - paper tactic board,
// charcoal panels, flat orange accents. Zero gradients, zero glassmorphism,
// zero soft shadows. The frame is 1280x720; the pitch world fills ~68% of it,
// HUD frames the edges.
import { W, H, PITCH, FIELD, GOAL_MOUTH, GOAL_DEPTH, BALL_R, PALETTE, TEAMS, CONTROLS, LEAGUE_TABLE, TOP_SCORERS, FONTS } from './config.js';
import { clockText, halfText, teamPlayers, controlledPlayer } from './state.js';
import { mulberry32 } from './random.js';
import { drawScreen } from './screens.js';
import { sortedTable, topScorers } from './season.js';

const LEFT = { x: 8, y: 64, w: 188, h: 496 };
const RIGHT = { x: 1084, y: 64, w: 188, h: 496 };
const BOTTOM = { x: 8, y: 568, w: 1264, h: 144 };

// Zero-network fonts.
const D = (px) => `900 ${px}px ${FONTS.display}`;
const B = (px) => `bold ${px}px ${FONTS.body}`;
const R = (px) => `${px}px ${FONTS.body}`;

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

const ROLE_COLOR = { GK: '#EAB308', DF: '#2563EB', MF: '#F97316', FW: '#DC2626' };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  while (text.length > 1 && ctx.measureText(text + '...').width > maxW) text = text.slice(0, -1);
  return text + '...';
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = B(12);
  ctx.letterSpacing = '1px';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(fitText(ctx, title, w - 20), x + 10, y + 20);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(x + 10, y + 26, w - 20, 2);
}

function bar(ctx, x, y, w, h, frac, fill, bg = '#3A352F') {
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  const fw = Math.max(0, Math.min(1, frac)) * w;
  if (fw > 2) ctx.fillRect(x, y, fw, h);
}

function drawSky(ctx) {
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(0, 0, W, H);
}

function drawStands(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, 32);
  ctx.fillRect(PITCH.x, PITCH.y + PITCH.h - 32, PITCH.w, 32);
  const excited = state.crowd / 100;
  for (const d of CROWD) {
    const standing = d.stand || (excited > 0.85 && ((d.x * 7 + d.y * 13) % 29) < 4);
    ctx.fillStyle = d.c;
    const r = standing ? 3.4 : 2.6;
    ctx.beginPath();
    ctx.arc(d.x, standing ? d.y - 2 : d.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stand labels on a flat dark pill so crowd dots never cover the text.
  ctx.font = B(10);
  ctx.fillStyle = 'rgba(31,29,27,0.85)';
  ctx.fillRect(PITCH.x + 4, PITCH.y + 2, 92, 14);
  ctx.fillRect(PITCH.x + PITCH.w - 96, PITCH.y + PITCH.h - 16, 92, 14);
  ctx.fillStyle = PALETTE.muted;
  ctx.textAlign = 'left';
  ctx.fillText('NORTH STAND', PITCH.x + 8, PITCH.y + 13);
  ctx.textAlign = 'right';
  ctx.fillText('SOUTH STAND', PITCH.x + PITCH.w - 8, PITCH.y + PITCH.h - 5);
  ctx.textAlign = 'left';
}

function drawPitch(ctx) {
  const f = FIELD;
  // Paper tactic board: flat cream with alternating strips, ink lines.
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(f.x, f.y, f.w, f.h);
  for (let i = 0; i < 8; i++) {
    if (i % 2 === 0) continue;
    ctx.fillStyle = PALETTE.paperDark;
    ctx.fillRect(f.x + (i * f.w) / 8, f.y, f.w / 8 + 1, f.h);
  }
  ctx.strokeStyle = PALETTE.ink;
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
  ctx.fillStyle = PALETTE.ink;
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
    ctx.fillStyle = 'rgba(31,29,27,0.06)';
    ctx.fillRect(Math.min(gx, gx + GOAL_DEPTH), cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.min(gx, gx + GOAL_DEPTH), cy - GOAL_MOUTH / 2, GOAL_DEPTH, GOAL_MOUTH);
    // Net mesh, ink at low alpha.
    ctx.strokeStyle = 'rgba(31,29,27,0.35)';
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
  // Flat contact shadow under the player.
  ctx.fillStyle = 'rgba(31,29,27,0.25)';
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
  ctx.fillStyle = p.role === 'GK' ? '#1F1D1B' : '#FFFFFF';
  ctx.font = B(10);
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
    ctx.fillStyle = isControlled ? PALETTE.gold : PALETTE.ink;
    ctx.font = B(11);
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
  // Shadow on the paper, then the ball lifted by z.
  ctx.fillStyle = 'rgba(31,29,27,0.3)';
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
    ctx.strokeStyle = 'rgba(31,29,27,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x, by);
    ctx.lineTo(b.x - (b.vx / speed) * 26, by - (b.vy / speed) * 26);
    ctx.stroke();
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PALETTE.charcoal;
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(0, 56, W, 3);
  // Weather chip: cream pill, ink text.
  const wLine1 = `${state.weather.name}  ${state.weather.pitch}`;
  ctx.font = B(13);
  const w1 = ctx.measureText(wLine1).width;
  ctx.font = R(12);
  const w2 = ctx.measureText(state.weather.wind).width;
  const chipW = Math.max(w1, w2) + 20;
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, 12, 8, chipW, 40, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = B(13);
  ctx.textAlign = 'left';
  ctx.fillText(wLine1, 22, 24);
  ctx.font = R(12);
  ctx.fillStyle = PALETTE.mutedOnPaper;
  ctx.fillText(state.weather.wind, 22, 42);
  // Scoreboard centre: names kept clear of the big score digits.
  // 56px condensed is the largest that fits the 56px bar without clipping
  // (64px cap height would cross the bar edge); digits stay on the baseline.
  ctx.fillStyle = PALETTE.homeKit;
  ctx.font = D(20);
  ctx.textAlign = 'right';
  ctx.fillText(TEAMS.home.name, 516, 26);
  ctx.fillStyle = PALETTE.awayKit;
  ctx.textAlign = 'left';
  ctx.fillText(TEAMS.away.name, 764, 26);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = D(56);
  ctx.fillText(`${state.score.home} - ${state.score.away}`, 640, 42);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  const late = state.clockMin >= 88 && state.clockMin < 90 ? '  +2' : '';
  ctx.fillText(`${clockText(state)}  ${halfText(state)}${late}`, 640, 54);
  // Momentum right.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = B(12);
  ctx.fillText('MOMENTUM', 1064, 20);
  bar(ctx, 1064, 26, 200, 10, state.momentum / 100, PALETTE.homeKit);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = R(11);
  ctx.fillText(`HSJ ${Math.round(state.momentum)}%`, 1064, 50);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(100 - state.momentum)}% ELP`, 1264, 50);
  ctx.textAlign = 'left';
}

function drawLeftPanel(ctx, state) {
  const { x, y, w } = LEFT;
  panel(ctx, x, y, w, 496, '2-1-1  vs  1-2-1');
  // Mini pitch: cream paper board with ink lines and kit dots.
  const mx = x + 14, my = y + 36, mw = w - 28, mh = 132;
  ctx.fillStyle = PALETTE.paperDark;
  rr(ctx, mx, my, mw, mh, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(mx, my, mw, mh);
  ctx.beginPath();
  ctx.moveTo(mx + mw / 2, my);
  ctx.lineTo(mx + mw / 2, my + mh);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx + mw / 2, my + mh / 2, 16, 0, Math.PI * 2);
  ctx.stroke();
  for (const p of state.players) {
    const px = mx + ((p.x - FIELD.x) / FIELD.w) * mw;
    const py = my + ((p.y - FIELD.y) / FIELD.h) * mh;
    ctx.fillStyle = TEAMS[p.team].kit;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.inkOnDark;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = R(11);
  ctx.fillText(`${TEAMS.home.tactic}  /  ${TEAMS.away.tactic}`, x + 10, y + 186);
  // Season week: big condensed number + progress bar.
  // V3: a season match shows the live week (n/10); legacy shows week 7/10.
  const weekLabel = state.season ? `${state.season.week + 1}/10` : `${state.week}/10`;
  const weekFrac = state.season ? (state.season.week + 1) / 10 : state.week / 10;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = B(12);
  ctx.letterSpacing = '1px';
  ctx.fillText('PEKAN', x + 10, y + 206);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = D(28);
  ctx.fillText(weekLabel, x + 10, y + 232);
  bar(ctx, x + 10, y + 240, w - 20, 8, weekFrac, PALETTE.orange);
  // Player collection cards: 5 rows, position badge + name + rating + stamina.
  let ry = y + 262;
  for (const p of teamPlayers(state, 'home')) {
    ctx.fillStyle = ROLE_COLOR[p.role] || PALETTE.orange;
    ctx.fillRect(x + 10, ry, 18, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = B(11);
    ctx.textAlign = 'center';
    ctx.fillText(p.role[0], x + 19, ry + 13);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.inkOnDark;
    ctx.font = D(14);
    ctx.fillText(`${p.num} ${p.name}`, x + 34, ry + 14);
    ctx.fillStyle = PALETTE.orange;
    ctx.font = D(20);
    ctx.textAlign = 'right';
    ctx.fillText(String(p.skill), x + w - 10, ry + 15);
    ctx.textAlign = 'left';
    bar(ctx, x + 34, ry + 20, 70, 4, p.staminaNow / 100, p.staminaNow < 35 ? PALETTE.danger : PALETTE.ok);
    ry += 30;
  }
  // Match events, max 2 lines.
  let sy = y + 432;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  ctx.fillText('MATCH EVENTS', x + 10, sy);
  sy += 18;
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = R(11);
  const evs = state.events.length ? state.events.slice(-2) : ["0' KICK OFF - DERBY SENJA"];
  for (const e of evs) {
    ctx.fillText(fitText(ctx, e, w - 20), x + 10, sy);
    sy += 17;
  }
}

function drawRightPanel(ctx, state) {
  const { x, y, w } = RIGHT;
  panel(ctx, x, y, w, 496, 'KLASEMEN');
  // V3: during a season the right panel shows the LIVE season table and
  // scorers; otherwise the legacy static week-2 table.
  const table = state.season
    ? sortedTable(state.season).map((r, i) => ({ pos: i + 1, short: r.key, w: r.w, d: r.d, l: r.l, pts: r.pts }))
    : LEAGUE_TABLE;
  const scorers = state.season ? topScorers(state.season, 3) : TOP_SCORERS.slice(0, 3);
  // League table: 6 rows, PTS in bold orange.
  let ry = y + 44;
  ctx.font = B(12);
  for (const row of table) {
    ctx.fillStyle = PALETTE.muted;
    ctx.textAlign = 'left';
    ctx.fillText(String(row.pos), x + 10, ry);
    ctx.fillStyle = PALETTE.inkOnDark;
    ctx.font = D(13);
    ctx.fillText(row.short, x + 26, ry);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = R(11);
    ctx.fillText(`${row.w}-${row.d}-${row.l}`, x + 62, ry);
    ctx.fillStyle = PALETTE.orange;
    ctx.font = D(16);
    ctx.textAlign = 'right';
    ctx.fillText(String(row.pts), x + w - 10, ry);
    ctx.textAlign = 'left';
    ctx.font = B(12);
    ry += 17;
  }
  // Top scorers: 3 rows.
  ry = y + 150;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  ctx.fillText('TOP SKOR', x + 10, ry);
  ry += 18;
  for (const s of scorers) {
    ctx.fillStyle = PALETTE.inkOnDark;
    ctx.font = D(13);
    ctx.fillText(s.name, x + 10, ry);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = R(11);
    ctx.fillText(s.team, x + 62, ry);
    ctx.fillStyle = PALETTE.orange;
    ctx.font = D(16);
    ctx.textAlign = 'right';
    ctx.fillText(String(s.goals), x + w - 10, ry);
    ctx.textAlign = 'left';
    ry += 17;
  }
  // Live stats: 6 rows.
  ry = y + 222;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  ctx.fillText('LIVE STATS', x + 10, ry);
  ry += 18;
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
  ctx.font = B(13);
  for (const [label, hv, av] of rows) {
    ctx.fillStyle = PALETTE.homeKit;
    ctx.textAlign = 'left';
    ctx.fillText(String(hv), x + 12, ry);
    ctx.fillStyle = PALETTE.inkOnDark;
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, ry);
    ctx.fillStyle = PALETTE.awayKit;
    ctx.textAlign = 'right';
    ctx.fillText(String(av), x + w - 12, ry);
    ry += 17;
  }
  ctx.textAlign = 'left';
  // Cards.
  ry = y + 345;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  ctx.fillText('CARDS', x + 10, ry);
  ry += 18;
  ctx.font = R(12);
  const carded = state.players.filter((p) => p.cards.length);
  if (!carded.length) {
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('No cards yet', x + 10, ry);
    ry += 16;
  }
  for (const p of carded.slice(0, 3)) {
    ctx.fillStyle = TEAMS[p.team].kit;
    ctx.fillText(`${p.num} ${p.name}`, x + 10, ry);
    let cx = x + w - 16;
    for (const c of p.cards) {
      ctx.fillStyle = c === 'Y' ? '#FFD21F' : '#E5484D';
      ctx.fillRect(cx - 10, ry - 11, 10, 14);
      cx -= 14;
    }
    ry += 16;
  }
  // Last goal / replay, single line.
  ry = y + 415;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  ctx.fillText('LAST GOAL  [R] REPLAY', x + 10, ry);
  ry += 18;
  ctx.font = R(12);
  if (state.lastGoal) {
    ctx.fillStyle = PALETTE.inkOnDark;
    const teamShort = state.lastGoal.team === 'home' ? 'HSJ' : 'ELP';
    ctx.fillText(fitText(ctx, `${state.lastGoal.minute}' ${state.lastGoal.scorer} (${state.lastGoal.kind}) - ${teamShort}`, w - 20), x + 10, ry);
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('No goals yet', x + 10, ry);
  }
  // Chant meter.
  ry = y + 453;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = B(13);
  ctx.fillText('CROWD  ' + state.fans.toLocaleString('en-US') + ' FANS', x + 10, ry);
  ry += 8;
  bar(ctx, x + 10, ry, w - 20, 10, state.crowd / 100, PALETTE.red);
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = B(12);
  ctx.fillText(`"${state.chant}"`, x + 10, ry + 28);
}

function drawBottomBar(ctx, state) {
  const { x, y, w } = BOTTOM;
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, x, y, w, 144, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Control hints, live: the last key pressed is highlighted orange.
  let cx = x + 16;
  ctx.font = B(13);
  for (const c of CONTROLS) {
    const active = state.lastKey === c.key;
    ctx.fillStyle = active ? PALETTE.orange : PALETTE.charcoal;
    const kw = ctx.measureText(c.key).width + 18;
    rr(ctx, cx, y + 12, kw, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(c.key, cx + kw / 2, y + 30);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = R(12);
    ctx.fillText(c.label, cx + kw + 6, y + 30);
    ctx.font = B(13);
    cx += kw + ctx.measureText(c.label).width + 26;
  }
  // Content-count strip: ink labels, orange numbers.
  const tokens = [
    ['5v5', ''], ['10', 'PLAYERS'], ['24', 'LIVE STATS'], ['4', 'WEATHER'],
    ['6', 'FORMATIONS'], ['8', 'CHANTS'], ['2', 'HALVES'], ['90', 'MINUTES'],
  ];
  ctx.font = D(15);
  let totalW = 0;
  const parts = tokens.map(([num, label]) => {
    const t = label ? `${num} ${label}` : num;
    const tw = ctx.measureText(t).width;
    totalW += tw;
    return { num, label, tw };
  });
  totalW += (tokens.length - 1) * ctx.measureText('  -  ').width;
  let tx = x + w / 2 - totalW / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < parts.length; i++) {
    const { num, label, tw } = parts[i];
    ctx.fillStyle = PALETTE.orange;
    ctx.fillText(num, tx, y + 78);
    let adv = ctx.measureText(num).width;
    if (label) {
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(' ' + label, tx + adv, y + 78);
    }
    tx += tw;
    if (i < parts.length - 1) {
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText('  -  ', tx, y + 78);
      tx += ctx.measureText('  -  ').width;
    }
  }
  ctx.fillStyle = PALETTE.mutedOnPaper;
  ctx.font = R(12);
  ctx.textAlign = 'center';
  ctx.fillText(
    'DERBY SENJA is original: own teams, kits, art, sounds and names. No commercial club, player or song is used.',
    x + w / 2, y + 104,
  );
  ctx.fillStyle = PALETTE.ink;
  ctx.font = B(12);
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
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = D(44);
  ctx.textAlign = 'center';
  ctx.fillText(state.goalBannerText, PITCH.x + PITCH.w / 2, by + 56);
  ctx.font = B(15);
  ctx.fillText(`${state.score.home} - ${state.score.away}   DERBY SENJA`, PITCH.x + PITCH.w / 2, by + 80);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.fillStyle = PALETTE.orange;
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, 4);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = D(72);
  ctx.fillText('DERBY SENJA', PITCH.x + PITCH.w / 2, PITCH.y + 150);
  ctx.font = D(22);
  ctx.fillText('HARIMAU SENJA  vs  ELANG PANTAI', PITCH.x + PITCH.w / 2, PITCH.y + 190);
  ctx.fillStyle = PALETTE.orange;
  ctx.font = B(15);
  ctx.fillText(`PEKAN ${state.week}/10  -  6 TIM  -  10 PEKAN`, PITCH.x + PITCH.w / 2, PITCH.y + 222);
  ctx.font = R(18);
  ctx.fillStyle = PALETTE.mutedOnPaper;
  ctx.fillText('5v5 derby  -  90 minutes in 150 seconds  -  full-time, MOTM and live stats', PITCH.x + PITCH.w / 2, PITCH.y + 252);
  ctx.fillStyle = PALETTE.orange;
  ctx.font = D(26);
  ctx.fillText('PRESS ENTER TO KICK OFF', PITCH.x + PITCH.w / 2, PITCH.y + 320);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = R(15);
  ctx.fillText('WASD move  -  X pass  -  SPACE shoot (hold for power)  -  SHIFT sprint  -  TAB switch player', PITCH.x + PITCH.w / 2, PITCH.y + 356);
  ctx.textAlign = 'left';
}

function drawFullTimeOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(31,29,27,0.96)';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = D(40);
  ctx.fillText('FULL TIME', PITCH.x + PITCH.w / 2, PITCH.y + 80);
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = D(56);
  ctx.fillText(`${TEAMS.home.short} ${state.score.home} - ${state.score.away} ${TEAMS.away.short}`, PITCH.x + PITCH.w / 2, PITCH.y + 150);
  const motm = state.motm;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = B(13);
  ctx.letterSpacing = '1px';
  ctx.fillText('MAN OF THE MATCH', PITCH.x + PITCH.w / 2, PITCH.y + 192);
  ctx.letterSpacing = '0px';
  // MOTM collection card.
  const cw = 440, ch = 58;
  const cx = PITCH.x + (PITCH.w - cw) / 2;
  const cy = PITCH.y + 204;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, cx, cy, cw, ch, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (motm) {
    ctx.fillStyle = ROLE_COLOR[motm.role] || PALETTE.orange;
    ctx.fillRect(cx + 12, cy + 12, 34, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = B(15);
    ctx.fillText(motm.role[0], cx + 29, cy + 35);
    ctx.fillStyle = PALETTE.inkOnDark;
    ctx.font = D(20);
    ctx.textAlign = 'left';
    ctx.fillText(`${motm.num} ${motm.name}`, cx + 58, cy + 26);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = R(12);
    ctx.fillText(`${TEAMS[motm.team].short}  -  ${motm.goals}G ${motm.assists}A  -  ${motm.shots} SHOTS`, cx + 58, cy + 45);
    ctx.fillStyle = PALETTE.orange;
    ctx.font = D(24);
    ctx.textAlign = 'right';
    ctx.fillText(String(motm.skill), cx + cw - 14, cy + 37);
    ctx.textAlign = 'center';
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = R(14);
    ctx.fillText('MAN OF THE MATCH: -', PITCH.x + PITCH.w / 2, cy + 35);
  }
  const sH = state.stats.home, sA = state.stats.away;
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = B(17);
  const lines = [
    `SHOTS  ${sH.shots} - ${sA.shots}`,
    `PASSES  ${sH.passes} - ${sA.passes}`,
    `TACKLES  ${sH.tackles} - ${sA.tackles}`,
    `FOULS  ${sH.fouls} - ${sA.fouls}`,
    `SAVES  ${sH.saves} - ${sA.saves}`,
    `POSSESSION  ${Math.round(state.possession.home)}% - ${Math.round(state.possession.away)}%`,
  ];
  let ly = PITCH.y + 308;
  for (const line of lines) {
    ctx.fillText(line, PITCH.x + PITCH.w / 2, ly);
    ly += 26;
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = D(20);
  // V3: a season match continues to the table instead of replaying.
  ctx.fillText(
    state.seasonMatch ? 'KLIK / ENTER: LANJUT KE KLASEMEN' : 'PRESS ENTER TO PLAY AGAIN',
    PITCH.x + PITCH.w / 2, PITCH.y + 478,
  );
  ctx.textAlign = 'left';
}

function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(31,29,27,0.7)';
  ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.inkOnDark;
  ctx.font = D(40);
  ctx.fillText('PAUSED', PITCH.x + PITCH.w / 2, PITCH.y + 250);
  ctx.font = R(18);
  ctx.fillText('Press P to resume', PITCH.x + PITCH.w / 2, PITCH.y + 284);
  ctx.textAlign = 'left';
}

export function render(ctx, state) {
  // V3 menu screens (home/league/formation/draft/overview/season) are drawn
  // by screens.js; the match frame below is only for screen 'match'.
  if (state.screen !== 'match' && (state.mode === 'title' || state.mode === 'shot')) {
    if (drawScreen(ctx, state)) return;
  }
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
    ctx.fillStyle = `rgba(255,248,230,${state.flash * 2.2})`;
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
