// Menu screens for V3 (gafferxi loop): home, league picker, formation picker,
// draft, team overview, season dashboard + modals. All canvas-drawn with the
// REAL gafferxi tokens from config.js. Each draw registers hit regions in
// state._hits for main.js click routing. No network, no external assets.
import { W, PALETTE, LEAGUES, CLUBS, FORMATIONS, FORMATION_NAMES, MODES, DRAFT_ROUNDS } from './config.js';
import { clubByKey, clubOVR, emptySlots, availableCards, teamOVR, lineRatings, draftCount, isDraftDone } from './draft.js';
import { sortedTable, userPosition, topScorers, teamStar, disappointments } from './season.js';

const INK = PALETTE.ink;
const PAPER = PALETTE.paper;
const PAPER2 = PALETTE.paper2;
const EDGE = PALETTE.paperEdge;
const BINDER = PALETTE.binder;
const BINDER2 = PALETTE.binder2;
const BINDER3 = PALETTE.binder3;
const ORANGE = PALETTE.orange;
const ORANGE_DEEP = PALETTE.orangeDeep;
const GOLD = PALETTE.gold;
const STEEL = PALETTE.steel;
const SLATE = PALETTE.slate;
const MUTED = PALETTE.muted;
const INK_SOFT = PALETTE.inkSoft;
const INK_FAINT = PALETTE.inkFaint;

const DISPLAY = '"Arial Narrow","Liberation Sans Narrow","Helvetica Neue Condensed",Impact,sans-serif';
const BODY = 'Inter,system-ui,Arial,sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left', baseline = 'alphabetic') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function hit(state, id, x, y, w, h) {
  state._hits.push({ id, x, y, w, h });
}

function bg(ctx) {
  const g = ctx.createRadialGradient(640, -80, 40, 640, 360, 900);
  g.addColorStop(0, '#2A2823');
  g.addColorStop(0.7, BINDER);
  g.addColorStop(1, '#141210');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 720);
}

function topBar(ctx, state, crumb) {
  ctx.fillStyle = BINDER;
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = BINDER3;
  ctx.fillRect(0, 54, W, 2);
  // Logo chip: paper, DERBY ink + SENJA orange.
  ctx.fillStyle = PAPER;
  rr(ctx, 24, 10, 168, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(24, 41, 168, 3);
  text(ctx, 'DERBY', 36, 34, `900 20px ${DISPLAY}`, INK);
  text(ctx, 'SENJA', 36 + ctx.measureText('DERBY ').width, 34, `900 20px ${DISPLAY}`, ORANGE);
  if (crumb) text(ctx, crumb, 640, 33, `700 14px ${DISPLAY}`, MUTED, 'center', 'middle');
  // KELUAR ghost button.
  ctx.strokeStyle = '#5A5348';
  ctx.lineWidth = 1.5;
  rr(ctx, 1180, 12, 76, 30, 6);
  ctx.stroke();
  text(ctx, 'KELUAR', 1218, 32, `700 13px ${DISPLAY}`, '#E8E0CC', 'center', 'middle');
  hit(state, 'top:exit', 1180, 12, 76, 30);
}

function orangeButton(ctx, state, id, x, y, w, h, label, fontSize = 17) {
  ctx.fillStyle = '#000';
  rr(ctx, x, y + 3, w, h, 6);
  ctx.fill();
  ctx.fillStyle = ORANGE;
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 1, `800 ${fontSize}px ${DISPLAY}`, '#FFFFFF', 'center', 'middle');
  hit(state, id, x, y, w, h);
}

function darkButton(ctx, state, id, x, y, w, h, label, fontSize = 16) {
  ctx.fillStyle = BINDER2;
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = '#5A5348';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 6);
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, `800 ${fontSize}px ${DISPLAY}`, '#E8E0CC', 'center', 'middle');
  hit(state, id, x, y, w, h);
}

function toast(ctx, state) {
  if (!state.toast || Date.now() > state.toast.until) return;
  const label = state.toast.text;
  ctx.font = `700 15px ${DISPLAY}`;
  const w = ctx.measureText(label).width + 36;
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  rr(ctx, (W - w) / 2, 668, w, 36, 18);
  ctx.fill();
  text(ctx, label, W / 2, 691, `700 15px ${DISPLAY}`, '#F4ECD8', 'center', 'middle');
}

function showToast(state, label) {
  state.toast = { text: label, until: Date.now() + 2600 };
}

// Silhouette: head + shoulders + white collar, like the gafferxi card art.
function silhouette(ctx, cx, cy, s, kit) {
  const dark = kit.toLowerCase() !== '#1c1b19';
  const col = dark ? INK : PAPER;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.28, s * 0.30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.52, cy + s * 0.55);
  ctx.quadraticCurveTo(cx - s * 0.5, cy + s * 0.05, cx, cy + s * 0.02);
  ctx.quadraticCurveTo(cx + s * 0.5, cy + s * 0.05, cx + s * 0.52, cy + s * 0.55);
  ctx.closePath();
  ctx.fill();
  // White collar.
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.16, cy + s * 0.08);
  ctx.lineTo(cx, cy + s * 0.30);
  ctx.lineTo(cx + s * 0.16, cy + s * 0.08);
  ctx.lineTo(cx + s * 0.10, cy + s * 0.02);
  ctx.lineTo(cx, cy + s * 0.12);
  ctx.lineTo(cx - s * 0.10, cy + s * 0.02);
  ctx.closePath();
  ctx.fill();
}

// Gold rating shield (gafferxi card top-left).
function shield(ctx, x, y, s, rating) {
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s, y);
  ctx.lineTo(x + s, y + s * 0.62);
  ctx.lineTo(x + s / 2, y + s);
  ctx.lineTo(x, y + s * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = ORANGE_DEEP;
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 2);
  ctx.lineTo(x + s - 2, y + 2);
  ctx.lineTo(x + s - 2, y + s * 0.6);
  ctx.lineTo(x + s / 2, y + s - 2);
  ctx.lineTo(x + 2, y + s * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(x + 3.5, y + 3.5);
  ctx.lineTo(x + s - 3.5, y + 3.5);
  ctx.lineTo(x + s - 3.5, y + s * 0.58);
  ctx.lineTo(x + s / 2, y + s - 3.5);
  ctx.lineTo(x + 3.5, y + s * 0.58);
  ctx.closePath();
  ctx.fill();
  text(ctx, String(rating), x + s / 2, y + s * 0.52, `900 ${Math.round(s * 0.42)}px ${DISPLAY}`, INK, 'center', 'middle');
}

// Full player card (gafferxi style): top strip, kit bg, silhouette, position
// badge, name strip + kit underline. w~128, h~150 in the draft grid.
function playerCard(ctx, x, y, w, h, club, player, opts = {}) {
  const dimmed = !!opts.dimmed;
  const badge = opts.badge; // 'PENUH' | null
  // White frame.
  ctx.fillStyle = '#FFFFFF';
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  const inner = 3;
  // Top strip: "CLUB '2026" + code.
  ctx.fillStyle = club.kit;
  ctx.fillRect(x + inner, y + inner, w - inner * 2, 15);
  text(ctx, `${club.name} '${club.season.slice(2)}`, x + 8, y + 14, `700 9px ${BODY}`, '#FFFFFF');
  text(ctx, club.short, x + w - 8, y + 14, `700 9px ${BODY}`, '#FFFFFF', 'right');
  // Kit body.
  const bodyY = y + 18;
  const bodyH = h - 18 - 26 - inner;
  ctx.fillStyle = club.kit;
  ctx.fillRect(x + inner, bodyY, w - inner * 2, bodyH);
  silhouette(ctx, x + w / 2, bodyY + bodyH / 2 + 6, Math.min(w * 0.42, bodyH * 0.52), club.kit);
  shield(ctx, x + 7, bodyY + 6, 24, player.rating);
  // Position badge bottom-right of the image.
  const posLabel = player.pos.join(' / ');
  ctx.font = `800 10px ${DISPLAY}`;
  const pw = ctx.measureText(posLabel).width + 10;
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  rr(ctx, x + w - pw - 6, bodyY + bodyH - 18, pw, 15, 3);
  ctx.fill();
  text(ctx, posLabel, x + w - 11, bodyY + bodyH - 7, `800 10px ${DISPLAY}`, '#FFFFFF', 'right');
  // Name strip.
  const nameY = y + h - 26;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x + inner, nameY, w - inner * 2, 20);
  text(ctx, player.name, x + w / 2, nameY + 14, `800 12px ${DISPLAY}`, INK, 'center');
  // Kit underline bar.
  ctx.fillStyle = club.kit;
  ctx.fillRect(x + inner, y + h - 6, w - inner * 2, 3);
  if (dimmed) {
    ctx.fillStyle = 'rgba(20,18,16,0.55)';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    if (badge) {
      ctx.fillStyle = '#1C1B19';
      const bw = 52;
      rr(ctx, x + (w - bw) / 2, y + h / 2 - 11, bw, 22, 4);
      ctx.fill();
      text(ctx, badge, x + w / 2, y + h / 2 + 4, `800 11px ${DISPLAY}`, '#FFFFFF', 'center');
    }
  }
}

// Vertical paper pitch (gafferxi draft left panel). Slots drawn from
// draft.slots; filled slots show mini-cards. Returns slot rects.
function paperPitch(ctx, state, px, py, pw, ph, draft, opts = {}) {
  ctx.fillStyle = '#000';
  rr(ctx, px, py + 4, pw, ph, 10);
  ctx.fill();
  ctx.fillStyle = PAPER;
  rr(ctx, px, py, pw, ph, 10);
  ctx.fill();
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1;
  rr(ctx, px + 5, py + 5, pw - 10, ph - 10, 6);
  ctx.stroke();
  // Pitch lines (ink, faint): outer, halfway, centre circle, boxes.
  const ix = px + 22, iy = py + 22, iw = pw - 44, ih = ph - 44;
  ctx.strokeStyle = 'rgba(28,27,25,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ix, iy, iw, ih);
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih / 2);
  ctx.lineTo(ix + iw, iy + ih / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ix + iw / 2, iy + ih / 2, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(ix + iw * 0.28, iy, iw * 0.44, 42);
  ctx.strokeRect(ix + iw * 0.28, iy + ih - 42, iw * 0.44, 42);
  ctx.strokeRect(ix + iw * 0.38, iy, iw * 0.24, 18);
  ctx.strokeRect(ix + iw * 0.38, iy + ih - 18, iw * 0.24, 18);
  // Halftone dots, faint.
  ctx.fillStyle = 'rgba(28,27,25,0.05)';
  for (let gx = ix + 8; gx < ix + iw; gx += 16) {
    for (let gy = iy + 8; gy < iy + ih; gy += 16) {
      ctx.fillRect(gx, gy, 1.5, 1.5);
    }
  }
  const rects = [];
  const sw = 66, sh = 56;
  draft.slots.forEach((slot, i) => {
    const cx = px + slot.x * pw;
    const cy = py + slot.y * ph;
    const sx = cx - sw / 2, sy = cy - sh / 2;
    rects.push({ idx: i, x: sx, y: sy, w: sw, h: sh });
    if (slot.player) {
      const p = slot.player;
      const club = clubByKey(p.clubKey);
      ctx.fillStyle = '#FFFFFF';
      rr(ctx, sx, sy, sw, sh, 5);
      ctx.fill();
      ctx.fillStyle = club.kit;
      rr(ctx, sx + 2, sy + 2, sw - 4, sh - 4, 4);
      ctx.fill();
      silhouette(ctx, cx, cy - 2, 22, club.kit);
      shield(ctx, sx + 4, sy + 3, 16, p.rating);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx + 2, sy + sh - 14, sw - 4, 12);
      text(ctx, p.name, cx, sy + sh - 5, `800 9px ${DISPLAY}`, INK, 'center');
    } else {
      const pending = draft.pending && draft.pending.player.pos.includes(slot.pos);
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = pending ? ORANGE : 'rgba(28,27,25,0.55)';
      ctx.lineWidth = pending ? 2.5 : 1.5;
      rr(ctx, sx, sy, sw, sh, 5);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, slot.pos, cx, cy - 4, `800 13px ${DISPLAY}`, pending ? ORANGE : INK_SOFT, 'center');
      text(ctx, 'PERLU DIISI', cx, cy + 12, `700 8px ${DISPLAY}`, INK_FAINT, 'center');
      if (opts.clickable) hit(state, `draft:slot:${i}`, sx, sy, sw, sh);
    }
  });
  return rects;
}

function lineChip(ctx, x, y, label, value) {
  ctx.fillStyle = value > 0 ? GOLD : BINDER2;
  rr(ctx, x, y, 36, 36, 6);
  ctx.fill();
  ctx.strokeStyle = value > 0 ? ORANGE_DEEP : '#5A5348';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, 36, 36, 6);
  ctx.stroke();
  text(ctx, value > 0 ? String(value) : '–', x + 18, y + 25, `900 16px ${DISPLAY}`, value > 0 ? INK : MUTED, 'center');
  text(ctx, label, x + 18, y + 48, `700 9px ${DISPLAY}`, MUTED, 'center');
}

// --- HOME ---------------------------------------------------------------
function drawHome(ctx, state) {
  bg(ctx);
  topBar(ctx, state, 'DRAFT · BUILD · PLAY');
  // Hero left: stacked giant title (one line overflows the 560px column).
  text(ctx, 'DRAFT GAME SEPAKBOLA GRATIS', 80, 112, `800 15px ${DISPLAY}`, ORANGE);
  text(ctx, 'DERBY', 78, 208, `900 92px ${DISPLAY}`, PAPER);
  text(ctx, 'SENJA', 78, 300, `900 92px ${DISPLAY}`, ORANGE);
  text(ctx, 'Draf XI impianmu dari 66 pemain asli,', 80, 348, `400 20px ${BODY}`, '#CFC7B4');
  text(ctx, 'menangkan liga 10 pekan, jadi legenda.', 80, 374, `400 20px ${BODY}`, '#CFC7B4');
  orangeButton(ctx, state, 'home:start', 80, 404, 270, 54, 'MULAI DRAFT GRATIS', 18);
  darkButton(ctx, state, 'home:halloffame', 366, 404, 210, 54, 'HALL OF FAME', 16);
  // Stat chips.
  const stats = ['6 LIGA', '66 PEMAIN', '6 FORMASI', '100% GRATIS'];
  let sx = 80;
  ctx.font = `800 14px ${DISPLAY}`;
  for (const s of stats) {
    const w = ctx.measureText(s).width + 28;
    ctx.strokeStyle = '#5A5348';
    ctx.lineWidth = 1.5;
    rr(ctx, sx, 486, w, 34, 17);
    ctx.stroke();
    text(ctx, s, sx + w / 2, 508, `800 14px ${DISPLAY}`, '#E8E0CC', 'center', 'middle');
    sx += w + 12;
  }
  // Mode cards right (2x2).
  text(ctx, 'MODE PERMAINAN', 700, 118, `800 15px ${DISPLAY}`, ORANGE);
  MODES.forEach((m, i) => {
    const cx = 700 + (i % 2) * 260;
    const cy = 136 + Math.floor(i / 2) * 170;
    ctx.fillStyle = '#000';
    rr(ctx, cx, cy + 3, 240, 150, 10);
    ctx.fill();
    ctx.fillStyle = BINDER2;
    rr(ctx, cx, cy, 240, 150, 10);
    ctx.fill();
    ctx.fillStyle = m.color;
    ctx.fillRect(cx, cy, 240, 6);
    text(ctx, m.name, cx + 18, cy + 48, `900 26px ${DISPLAY}`, PAPER);
    text(ctx, m.desc, cx + 18, cy + 76, `400 12px ${BODY}`, MUTED);
    const pill = m.status === 'MAIN' ? ORANGE : SLATE;
    ctx.fillStyle = pill;
    rr(ctx, cx + 18, cy + 104, 74, 24, 12);
    ctx.fill();
    text(ctx, m.status, cx + 55, cy + 120, `800 12px ${DISPLAY}`, '#FFFFFF', 'center', 'middle');
    hit(state, `home:mode:${m.key}`, cx, cy, 240, 150);
  });
  // Decorative mini-cards (our own players, tilted) — below the mode cards
  // so they never cover the SEGERA pills.
  ctx.save();
  ctx.translate(760, 545);
  ctx.rotate(-0.08);
  playerCard(ctx, -55, -80, 110, 160, clubByKey('HSJ'), { name: 'RIZKI', pos: ['CM', 'CAM'], rating: 86 });
  ctx.restore();
  ctx.save();
  ctx.translate(1010, 545);
  ctx.rotate(0.07);
  playerCard(ctx, -55, -80, 110, 160, clubByKey('HSJ'), { name: 'BIMA', pos: ['ST'], rating: 87 });
  ctx.restore();
  text(ctx, 'DRAFT · BUILD · PLAY · MUSIM 26/27', 640, 700, `700 13px ${DISPLAY}`, MUTED, 'center');
  toast(ctx, state);
}

// --- LEAGUE PICKER ------------------------------------------------------
function drawLeague(ctx, state) {
  bg(ctx);
  topBar(ctx, state, 'PILIH LIGA');
  text(ctx, 'PILIH LIGA', 80, 150, `900 64px ${DISPLAY}`, PAPER);
  text(ctx, 'Pilih liga tempat XI-mu bertarung musim ini.', 80, 184, `400 18px ${BODY}`, '#CFC7B4');
  ctx.fillStyle = BINDER2;
  rr(ctx, 980, 118, 220, 36, 18);
  ctx.fill();
  text(ctx, '6 LIGA · MUSIM 26/27', 1090, 141, `800 14px ${DISPLAY}`, '#E8E0CC', 'center', 'middle');
  LEAGUES.forEach((lg, i) => {
    const cx = 80 + (i % 3) * 400;
    const cy = 216 + Math.floor(i / 3) * 200;
    ctx.fillStyle = '#000';
    rr(ctx, cx, cy + 3, 360, 170, 10);
    ctx.fill();
    ctx.fillStyle = PAPER;
    rr(ctx, cx, cy, 360, 170, 10);
    ctx.fill();
    // Flag colour block.
    ctx.fillStyle = lg.color;
    ctx.fillRect(cx, cy, 84, 170);
    text(ctx, lg.key, cx + 42, cy + 92, `900 26px ${DISPLAY}`, '#FFFFFF', 'center', 'middle');
    text(ctx, lg.name, cx + 104, cy + 62, `900 28px ${DISPLAY}`, INK);
    text(ctx, `${lg.clubs} KLUB · MUSIM ${lg.seasons}`, cx + 104, cy + 92, `400 14px ${BODY}`, INK_SOFT);
    ctx.fillStyle = ORANGE;
    rr(ctx, cx + 104, cy + 112, 52, 22, 11);
    ctx.fill();
    text(ctx, 'LIGA', cx + 130, cy + 127, `800 12px ${DISPLAY}`, '#FFFFFF', 'center', 'middle');
    hit(state, `league:${lg.key}`, cx, cy, 360, 170);
  });
  text(ctx, 'Klik kartu liga untuk lanjut ke formasi.', 640, 690, `700 14px ${DISPLAY}`, MUTED, 'center');
  toast(ctx, state);
}

// --- FORMATION PICKER ---------------------------------------------------
function drawFormation(ctx, state) {
  bg(ctx);
  const lg = LEAGUES.find((l) => l.key === state.leagueKey) || LEAGUES[0];
  topBar(ctx, state, `PILIH FORMASI · ${lg.name}`);
  text(ctx, 'PILIH FORMASI', 80, 150, `900 64px ${DISPLAY}`, PAPER);
  ctx.fillStyle = ORANGE;
  rr(ctx, 80, 168, 130, 30, 15);
  ctx.fill();
  text(ctx, lg.name, 145, 188, `800 14px ${DISPLAY}`, '#FFFFFF', 'center', 'middle');
  text(ctx, 'Lima formasi diundi acak setiap kunjungan. Pilih satu.', 240, 188, `400 16px ${BODY}`, '#CFC7B4');
  const offer = state.formationOffer || FORMATION_NAMES.slice(0, 5);
  offer.forEach((name, i) => {
    const slots = FORMATIONS[name];
    const cx = i < 3 ? 80 + i * 400 : 280 + (i - 3) * 400;
    const cy = i < 3 ? 216 : 436;
    ctx.fillStyle = '#000';
    rr(ctx, cx, cy + 3, 380, 190, 10);
    ctx.fill();
    ctx.fillStyle = PAPER;
    rr(ctx, cx, cy, 380, 190, 10);
    ctx.fill();
    text(ctx, name, cx + 20, cy + 52, `900 42px ${DISPLAY}`, INK);
    // Position list, wrapped to two lines so it never runs under the
    // mini-pitch diagram (11 positions do not fit on one 240px line).
    const poss = slots.map((s) => s.pos);
    const half = Math.ceil(poss.length / 2);
    text(ctx, poss.slice(0, half).join(' · '), cx + 20, cy + 80, `700 12px ${DISPLAY}`, INK_SOFT);
    text(ctx, poss.slice(half).join(' · '), cx + 20, cy + 100, `700 12px ${DISPLAY}`, INK_SOFT);
    // Mini pitch diagram with dots.
    const mx = cx + 268, my = cy + 16, mw = 92, mh = 158;
    ctx.fillStyle = PAPER2;
    rr(ctx, mx, my, mw, mh, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(28,27,25,0.35)';
    ctx.strokeRect(mx + 6, my + 6, mw - 12, mh - 12);
    ctx.beginPath();
    ctx.moveTo(mx + 6, my + mh / 2);
    ctx.lineTo(mx + mw - 6, my + mh / 2);
    ctx.stroke();
    for (const s of slots) {
      ctx.fillStyle = s.pos === 'GK' ? ORANGE : INK;
      ctx.beginPath();
      ctx.arc(mx + 6 + s.x * (mw - 12), my + 6 + s.y * (mh - 12), 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    orangeButton(ctx, state, `formation:${name}`, cx + 20, cy + 132, 110, 36, 'PILIH', 15);
  });
  toast(ctx, state);
}

// --- DRAFT --------------------------------------------------------------
function drawDraft(ctx, state) {
  bg(ctx);
  const draft = state.draft;
  const lg = LEAGUES.find((l) => l.key === state.leagueKey) || LEAGUES[0];
  const club = state.drawnClub || CLUBS[0];
  topBar(ctx, state, `${lg.name} · DRAFT · ${draft.formation}`);
  text(ctx, `${lg.name} · DRAFT · ${draft.formation}`, 80, 76, `800 14px ${DISPLAY}`, ORANGE);
  text(ctx, 'Pekan 1', 80, 104, `900 26px ${DISPLAY}`, PAPER);
  // REROLL dots + squad count, right.
  text(ctx, 'REROLL', 1020, 78, `800 14px ${DISPLAY}`, MUTED, 'right');
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < draft.rerolls ? ORANGE : '#5A5348';
    ctx.beginPath();
    ctx.arc(1040 + i * 16, 72, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  text(ctx, 'SKUAD', 1120, 76, `800 12px ${DISPLAY}`, MUTED);
  text(ctx, `${draftCount(draft)}/11`, 1120, 104, `900 26px ${DISPLAY}`, PAPER);
  // Paper pitch, left.
  const px = 60, py = 120, pw = 380, ph = 556;
  paperPitch(ctx, state, px, py, pw, ph, draft, { clickable: true });
  // Left-rail line ratings (FW/MF/DF/GK rows).
  const lines = lineRatings(draft);
  lineChip(ctx, 16, py + Math.round(0.22 * ph) - 18, 'FW', lines.attack);
  lineChip(ctx, 16, py + Math.round(0.50 * ph) - 18, 'MF', lines.midfield);
  lineChip(ctx, 16, py + Math.round(0.72 * ph) - 18, 'DF', lines.defence);
  lineChip(ctx, 16, py + Math.round(0.90 * ph) - 18, 'GK', lines.keeper);
  // TIM pill bottom-right of the pitch.
  const ovr = teamOVR(draft);
  ctx.fillStyle = BINDER2;
  rr(ctx, px + pw - 108, py + ph - 40, 96, 30, 15);
  ctx.fill();
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 1.5;
  rr(ctx, px + pw - 108, py + ph - 40, 96, 30, 15);
  ctx.stroke();
  text(ctx, `TIM ${ovr}`, px + pw - 60, py + ph - 19, `900 16px ${DISPLAY}`, ORANGE, 'center', 'middle');
  // Right: drawn club header.
  const rx = 470, rw = 750;
  ctx.fillStyle = BINDER2;
  rr(ctx, rx, 120, rw, 64, 8);
  ctx.fill();
  ctx.fillStyle = club.kit;
  rr(ctx, rx + 12, 132, 40, 40, 6);
  ctx.fill();
  text(ctx, club.short, rx + 32, 158, `900 15px ${DISPLAY}`, club.trim === '#FFFFFF' ? '#FFFFFF' : club.trim, 'center', 'middle');
  text(ctx, 'BARU DIUNDI', rx + 64, 140, `700 11px ${DISPLAY}`, MUTED);
  text(ctx, `${club.name} ${club.season}`, rx + 64, 168, `900 28px ${DISPLAY}`, PAPER);
  text(ctx, 'OVR', rx + rw - 66, 140, `700 11px ${DISPLAY}`, MUTED, 'right');
  text(ctx, String(clubOVR(club)), rx + rw - 24, 168, `900 28px ${DISPLAY}`, ORANGE, 'right');
  // Hint + REROLL button.
  const hint = draft.pending
    ? `PILIH SLOT: ${draft.pending.player.pos.join(' ATAU ')}, klik slot kosong di lapangan`
    : 'Pilih pemain untuk posisi yang kosong';
  text(ctx, hint, rx, 214, `400 15px ${BODY}`, draft.pending ? ORANGE : '#CFC7B4');
  darkButton(ctx, state, 'draft:reroll', rx + rw - 170, 196, 170, 36, `↻ REROLL ${'●'.repeat(draft.rerolls)}${'○'.repeat(3 - draft.rerolls)}`, 14);
  // Player card grid 5 per row.
  const cards = availableCards(draft, club);
  const allCards = club.players.map((p) => ({
    player: p,
    avail: cards.includes(p),
    badge: !cards.includes(p) ? 'PENUH' : null,
  }));
  const cw = 132, ch = 150, gap = 15;
  allCards.forEach((c, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const cx = rx + col * (cw + gap);
    const cy = 244 + row * (ch + 12);
    playerCard(ctx, cx, cy, cw, ch, club, c.player, { dimmed: !c.avail, badge: c.badge });
    if (c.avail) hit(state, `draft:card:${club.key}:${c.player.name}`, cx, cy, cw, ch);
  });
  toast(ctx, state);
}

// --- OVERVIEW -----------------------------------------------------------
function drawOverview(ctx, state) {
  bg(ctx);
  const draft = state.draft;
  const lg = LEAGUES.find((l) => l.key === state.leagueKey) || LEAGUES[0];
  topBar(ctx, state, `${lg.name} · SKUAD LENGKAP`);
  const px = 60, py = 96, pw = 380, ph = 580;
  paperPitch(ctx, state, px, py, pw, ph, draft, {});
  const ovr = teamOVR(draft);
  const lines = lineRatings(draft);
  // Right panel.
  const rx = 470, rw = 750;
  text(ctx, 'SELESAI! SKUAD LENGKAP! 11/11', rx, 140, `900 30px ${DISPLAY}`, PAPER);
  text(ctx, `${lg.name} · FORMASI ${draft.formation} · MUSIM 26/27`, rx, 168, `400 15px ${BODY}`, '#CFC7B4');
  // Big TIM badge.
  ctx.fillStyle = BINDER2;
  rr(ctx, rx, 196, 200, 110, 10);
  ctx.fill();
  text(ctx, 'TIM', rx + 24, 232, `800 14px ${DISPLAY}`, MUTED);
  text(ctx, String(ovr), rx + 24, 288, `900 52px ${DISPLAY}`, ORANGE);
  text(ctx, 'OVERALL', rx + 110, 288, `700 13px ${DISPLAY}`, MUTED);
  // Line ratings.
  const lineDefs = [
    ['SERANG', lines.attack], ['TENGAH', lines.midfield],
    ['BERTAHAN', lines.defence], ['KIPER', lines.keeper],
  ];
  lineDefs.forEach(([label, val], i) => {
    const bx = rx + 220 + i * 135;
    ctx.fillStyle = BINDER2;
    rr(ctx, bx, 196, 120, 110, 10);
    ctx.fill();
    text(ctx, label, bx + 60, 232, `800 13px ${DISPLAY}`, MUTED, 'center');
    text(ctx, String(val), bx + 60, 288, `900 44px ${DISPLAY}`, PAPER, 'center');
  });
  // XI list, two columns.
  text(ctx, 'SEBELAS PERTAMA', rx, 348, `800 15px ${DISPLAY}`, ORANGE);
  draft.slots.forEach((s, i) => {
    const col = i < 6 ? 0 : 1;
    const row = i % 6;
    const x = rx + col * 380;
    const y = 376 + row * 34;
    const p = s.player;
    text(ctx, s.pos, x, y, `800 14px ${DISPLAY}`, ORANGE);
    text(ctx, p.name, x + 52, y, `800 15px ${DISPLAY}`, PAPER);
    text(ctx, `${p.clubName} · ${p.rating}`, x + 200, y, `400 13px ${BODY}`, MUTED);
  });
  orangeButton(ctx, state, 'overview:play', 920, 620, 300, 56, 'KE PERTANDINGAN →', 18);
  toast(ctx, state);
}

// --- SEASON -------------------------------------------------------------
function drawSeason(ctx, state) {
  bg(ctx);
  const season = state.season;
  const lg = LEAGUES.find((l) => l.key === state.leagueKey) || LEAGUES[0];
  topBar(ctx, state, `${lg.name} · MUSIM 26/27`);
  const table = sortedTable(season);
  const pos = userPosition(season);
  text(ctx, `${lg.name} · 6 KLUB`, 80, 76, `800 14px ${DISPLAY}`, ORANGE);
  text(ctx, season.over ? 'Musim Selesai' : `Pekan ${season.week}/10`, 80, 104, `900 26px ${DISPLAY}`, PAPER);
  text(ctx, 'POSISI', 1060, 76, `800 12px ${DISPLAY}`, MUTED, 'right');
  text(ctx, String(pos), 1060, 104, `900 26px ${DISPLAY}`, ORANGE, 'right');
  // Speed buttons.
  [1, 2, 4].forEach((sp, i) => {
    const bx = 1100 + i * 56;
    const active = state.seasonSpeed === sp;
    ctx.fillStyle = active ? ORANGE : BINDER2;
    rr(ctx, bx, 76, 48, 32, 6);
    ctx.fill();
    text(ctx, `${sp}x`, bx + 24, 97, `800 15px ${DISPLAY}`, active ? '#FFFFFF' : '#E8E0CC', 'center', 'middle');
    hit(state, `season:speed:${sp}`, bx, 76, 48, 32);
  });
  // Table, left.
  const tx = 60, tw = 620;
  text(ctx, 'KLASEMEN', tx, 150, `800 16px ${DISPLAY}`, ORANGE);
  const cols = [
    ['#', 30], ['CLUB', 200], ['M', 52], ['S', 52], ['K', 52], ['DV', 62], ['PTN', 62],
  ];
  let cx = tx;
  const colX = {};
  for (const [name, w] of cols) { colX[name] = cx; cx += w; }
  ctx.fillStyle = BINDER2;
  rr(ctx, tx, 160, tw, 34, 6);
  ctx.fill();
  for (const [name] of cols) {
    text(ctx, name, colX[name] + 8, 182, `800 13px ${DISPLAY}`, MUTED);
  }
  table.forEach((row, i) => {
    const ry = 198 + i * 40;
    const isUser = row.key === season.userClubKey;
    if (isUser) {
      ctx.fillStyle = ORANGE;
      rr(ctx, tx, ry, tw, 38, 6);
      ctx.fill();
    }
    const fg = isUser ? '#FFFFFF' : PAPER;
    const fgMut = isUser ? '#FFE8D6' : MUTED;
    text(ctx, String(i + 1), colX['#'] + 8, ry + 25, `800 15px ${DISPLAY}`, fg);
    const club = CLUBS.find((c) => c.key === row.key);
    text(ctx, club ? club.name : row.key, colX['CLUB'] + 8, ry + 25, `800 15px ${DISPLAY}`, fg);
    text(ctx, String(row.w), colX['M'] + 8, ry + 25, `700 15px ${DISPLAY}`, fgMut);
    text(ctx, String(row.d), colX['S'] + 8, ry + 25, `700 15px ${DISPLAY}`, fgMut);
    text(ctx, String(row.l), colX['K'] + 8, ry + 25, `700 15px ${DISPLAY}`, fgMut);
    const gd = row.gf - row.ga;
    text(ctx, gd > 0 ? `+${gd}` : String(gd), colX['DV'] + 8, ry + 25, `700 15px ${DISPLAY}`, fgMut);
    text(ctx, String(row.pts), colX['PTN'] + 8, ry + 25, `900 15px ${DISPLAY}`, fg);
  });
  text(ctx, 'M MENANG · S SERI · K KALAH · DV SELISIH GOL · PTN POIN', tx, 470, `700 12px ${DISPLAY}`, MUTED);
  // Fixtures, right.
  const fx = 720, fw = 500;
  text(ctx, 'PERTANDINGANMU', fx, 150, `800 16px ${DISPLAY}`, ORANGE);
  const userResults = season.results.filter((r) => r.home === season.userClubKey || r.away === season.userClubKey);
  const fixtures = season.fixtures;
  for (let w = 1; w <= 10; w++) {
    const ry = 160 + (w - 1) * 40;
    const fix = fixtures[w - 1].find((m) => m.home === season.userClubKey || m.away === season.userClubKey);
    const res = userResults.find((r) => r.week === w);
    const oppKey = fix.home === season.userClubKey ? fix.away : fix.home;
    const opp = CLUBS.find((c) => c.key === oppKey);
    const homeGame = fix.home === season.userClubKey;
    ctx.fillStyle = w === season.week + 1 && !season.over ? BINDER2 : 'transparent';
    if (w === season.week + 1 && !season.over) { rr(ctx, fx, ry, fw, 38, 6); ctx.fill(); }
    text(ctx, `P${w}`, fx + 4, ry + 25, `800 13px ${DISPLAY}`, MUTED);
    text(ctx, homeGame ? 'KANDANG' : 'TANDANG', fx + 40, ry + 25, `700 12px ${DISPLAY}`, MUTED);
    text(ctx, opp ? opp.name : oppKey, fx + 130, ry + 25, `800 14px ${DISPLAY}`, PAPER);
    if (res) {
      const us = homeGame ? res.hs : res.as;
      const them = homeGame ? res.as : res.hs;
      text(ctx, `${us} - ${them}`, fx + 380, ry + 25, `900 15px ${DISPLAY}`, PAPER);
      const badge = us > them ? ['W', ORANGE] : us < them ? ['V', '#DC2626'] : ['G', SLATE];
      ctx.fillStyle = badge[1];
      rr(ctx, fx + 448, ry + 6, 28, 26, 5);
      ctx.fill();
      text(ctx, badge[0], fx + 462, ry + 24, `900 14px ${DISPLAY}`, '#FFFFFF', 'center', 'middle');
    } else {
      text(ctx, '-', fx + 380, ry + 25, `700 15px ${DISPLAY}`, MUTED);
    }
  }
  // Action buttons.
  if (!season.over) {
    const nextWeek = season.week + 1;
    orangeButton(ctx, state, 'season:play', fx, 600, 280, 52, `MAINKAN LAGA PEKAN ${nextWeek}`, 16);
    darkButton(ctx, state, 'season:sim', fx + 296, 600, 204, 52, 'SIMULASI PEKAN', 15);
  }
  // Modals.
  if (state.seasonModal === 'mid') drawMidModal(ctx, state);
  if (state.seasonModal === 'end') drawEndModal(ctx, state);
  toast(ctx, state);
}

function drawMidModal(ctx, state) {
  const season = state.season;
  ctx.fillStyle = 'rgba(10,9,8,0.72)';
  ctx.fillRect(0, 0, W, 720);
  const mx = 320, my = 70, mw = 640, mh = 580;
  ctx.fillStyle = '#000';
  rr(ctx, mx, my + 4, mw, mh, 12);
  ctx.fill();
  ctx.fillStyle = PAPER;
  rr(ctx, mx, my, mw, mh, 12);
  ctx.fill();
  // Dashed orange top border.
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx + 16, my + 14);
  ctx.lineTo(mx + mw - 16, my + 14);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'PARUH MUSIM', mx + mw / 2, my + 62, `900 36px ${DISPLAY}`, INK, 'center');
  text(ctx, `PEKAN 5/10 · ${LEAGUES.find((l) => l.key === state.leagueKey)?.name || ''}`, mx + mw / 2, my + 88, `700 13px ${DISPLAY}`, INK_SOFT, 'center');
  let y = my + 128;
  text(ctx, 'TOP SKOR LIGA', mx + 36, y, `800 15px ${DISPLAY}`, ORANGE);
  y += 8;
  topScorers(season, 5).forEach((s, i) => {
    y += 26;
    text(ctx, `${i + 1}.`, mx + 36, y, `800 14px ${DISPLAY}`, INK_FAINT);
    text(ctx, s.name, mx + 64, y, `800 15px ${DISPLAY}`, INK);
    text(ctx, s.team, mx + 260, y, `700 13px ${DISPLAY}`, INK_SOFT);
    text(ctx, `${s.goals} GOL`, mx + mw - 36, y, `900 15px ${DISPLAY}`, INK, 'right');
  });
  y += 34;
  text(ctx, 'BINTANG TIMMU', mx + 36, y, `800 15px ${DISPLAY}`, ORANGE);
  y += 8;
  const stars = teamStar(season, 3);
  if (!stars.length) { y += 26; text(ctx, 'Belum ada gol. Mainkan lagamu!', mx + 36, y, `400 14px ${BODY}`, INK_SOFT); }
  stars.forEach((s, i) => {
    y += 26;
    text(ctx, `${i + 1}.`, mx + 36, y, `800 14px ${DISPLAY}`, INK_FAINT);
    text(ctx, s.name, mx + 64, y, `800 15px ${DISPLAY}`, INK);
    text(ctx, `${s.goals} GOL`, mx + mw - 36, y, `900 15px ${DISPLAY}`, INK, 'right');
  });
  y += 34;
  text(ctx, 'YANG MENGECEWAKAN', mx + 36, y, `800 15px ${DISPLAY}`, ORANGE);
  y += 8;
  const xiPlayers = state.draft ? state.draft.slots.filter((s) => s.player).map((s) => s.player) : [];
  const bad = disappointments(season, xiPlayers, 3);
  bad.forEach((s) => {
    y += 26;
    text(ctx, '•', mx + 36, y, `800 14px ${DISPLAY}`, INK_FAINT);
    text(ctx, s.name, mx + 64, y, `800 15px ${DISPLAY}`, INK);
    text(ctx, '0 GOL', mx + mw - 36, y, `900 15px ${DISPLAY}`, INK, 'right');
  });
  orangeButton(ctx, state, 'season:modal-next', mx + 170, my + mh - 66, 300, 48, 'LANJUT KE PARUH KEDUA →', 16);
}

function drawEndModal(ctx, state) {
  const season = state.season;
  ctx.fillStyle = 'rgba(10,9,8,0.72)';
  ctx.fillRect(0, 0, W, 720);
  const mx = 340, my = 150, mw = 600, mh = 420;
  ctx.fillStyle = '#000';
  rr(ctx, mx, my + 4, mw, mh, 12);
  ctx.fill();
  ctx.fillStyle = PAPER;
  rr(ctx, mx, my, mw, mh, 12);
  ctx.fill();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mx + 16, my + 14);
  ctx.lineTo(mx + mw - 16, my + 14);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'MUSIM SELESAI', mx + mw / 2, my + 66, `900 36px ${DISPLAY}`, INK, 'center');
  const champ = CLUBS.find((c) => c.key === season.championKey);
  text(ctx, `JUARA: ${champ ? champ.name : season.championKey}`, mx + mw / 2, my + 118, `900 24px ${DISPLAY}`, ORANGE, 'center');
  const top = topScorers(season, 1)[0];
  text(ctx, top ? `TOP SKOR: ${top.name} (${top.team}) ${top.goals} GOL` : 'TOP SKOR: -', mx + mw / 2, my + 156, `800 16px ${DISPLAY}`, INK, 'center');
  const pos = userPosition(season);
  text(ctx, `TIMMU FINISH POSISI ${pos} DARI 6`, mx + mw / 2, my + 192, `800 16px ${DISPLAY}`, INK_SOFT, 'center');
  orangeButton(ctx, state, 'season:again', mx + 150, my + mh - 76, 300, 52, 'MAIN LAGI: DRAFT BARU', 16);
}

export function drawScreen(ctx, state) {
  state._hits = [];
  switch (state.screen) {
    case 'home': drawHome(ctx, state); return true;
    case 'league': drawLeague(ctx, state); return true;
    case 'formation': drawFormation(ctx, state); return true;
    case 'draft': drawDraft(ctx, state); return true;
    case 'overview': drawOverview(ctx, state); return true;
    case 'season': drawSeason(ctx, state); return true;
    default: return false;
  }
}

export { showToast };
