// Draft XI state machine (gafferxi loop, SPEC_V3 §4.3).
// One player per drawn club, 11 rounds, 3 REROLL dots. A player fits a slot
// when any of its positions matches the slot position; dual-position players
// (CM/CAM, CDM/CB, ...) are asked to pick a slot on the pitch.
import { CLUBS, FORMATIONS, DRAFT_ROUNDS, DRAFT_REROLLS } from './config.js';

export function clubByKey(key) {
  return CLUBS.find((c) => c.key === key);
}

export function clubOVR(club) {
  const sum = club.players.reduce((a, p) => a + p.rating, 0);
  return Math.round(sum / club.players.length);
}

export function newDraft(leagueKey, formationName, rng) {
  return {
    leagueKey,
    formation: formationName,
    slots: FORMATIONS[formationName].map((s, i) => ({ ...s, idx: i, player: null })),
    round: 1,
    rerolls: DRAFT_REROLLS,
    drawnClubKey: null,
    prevClubKey: null,
    // Selected card waiting for a slot choice (dual-position players).
    pending: null,
    // Player keys already drafted: "CLUBKEY:NAME".
    taken: new Set(),
    rng,
  };
}

// Draw a club for this round: random among the 6, never the same as the
// immediately previous round's club.
export function drawClub(draft) {
  const pool = CLUBS.filter((c) => c.key !== draft.drawnClubKey);
  const club = pool[Math.floor(draft.rng() * pool.length)];
  draft.prevClubKey = draft.drawnClubKey;
  draft.drawnClubKey = club.key;
  draft.pending = null;
  return club;
}

export function emptySlots(draft) {
  return draft.slots.filter((s) => !s.player);
}

export function isTaken(draft, clubKey, name) {
  return draft.taken.has(`${clubKey}:${name}`);
}

// A card is pickable when at least one of its positions matches an empty slot
// and the player has not been drafted already.
export function cardFits(draft, player) {
  const empties = emptySlots(draft);
  if (empties.length === 0) return false;
  return player.pos.some((p) => empties.some((s) => s.pos === p));
}

export function availableCards(draft, club) {
  return club.players.filter((p) => !isTaken(draft, club.key, p.name) && cardFits(draft, p));
}

// Pick a card. Single-position players auto-assign to the first matching
// empty slot (even when several slots share that position — e.g. three CB
// slots in 5-3-2). Only DUAL-position players ask the user to pick a slot,
// and only when more than one matching slot is empty (otherwise the single
// matching slot takes them).
export function pickCard(draft, club, player) {
  if (isTaken(draft, club.key, player.name)) return { error: 'TAKEN' };
  if (!cardFits(draft, player)) return { error: 'NOFIT' };
  const matching = emptySlots(draft).filter((s) => player.pos.includes(s.pos));
  if (matching.length === 1 || player.pos.length === 1) {
    assignToSlot(draft, matching[0], club, player);
    return { assigned: true, slot: matching[0] };
  }
  // Dual-position (or two empty slots share one of its positions): ask the user.
  draft.pending = { clubKey: club.key, player };
  return { needsSlot: true, positions: player.pos, slots: matching };
}

export function pickSlot(draft, slotIdx) {
  const slot = draft.slots[slotIdx];
  if (!draft.pending || !slot || slot.player) return { error: 'BADSLOT' };
  const { clubKey, player } = draft.pending;
  if (!player.pos.includes(slot.pos)) return { error: 'POSMISMATCH' };
  const club = clubByKey(clubKey);
  assignToSlot(draft, slot, club, player);
  draft.pending = null;
  return { assigned: true, slot };
}

function assignToSlot(draft, slot, club, player) {
  slot.player = { clubKey: club.key, clubName: club.name, name: player.name, num: player.num, pos: player.pos, rating: player.rating, kit: club.kit, trim: club.trim };
  draft.taken.add(`${club.key}:${player.name}`);
  draft.round += 1;
}

export function reroll(draft) {
  if (draft.rerolls <= 0) return { error: 'NOREROLL' };
  draft.rerolls -= 1;
  draft.pending = null;
  return drawClub(draft);
}

export function isDraftDone(draft) {
  return draft.slots.every((s) => s.player);
}

export function draftCount(draft) {
  return draft.slots.filter((s) => s.player).length;
}

// Team OVR = round(avg of 11 drafted ratings). Line ratings mirror gafferxi:
// SERANG (FW avg), TENGAH (MF avg), BERTAHAN (DF avg), KIPER (GK rating).
export function teamOVR(draft) {
  const filled = draft.slots.filter((s) => s.player);
  if (!filled.length) return 0;
  const sum = filled.reduce((a, s) => a + s.player.rating, 0);
  return Math.round(sum / filled.length);
}

export function lineRatings(draft) {
  const line = (pred) => {
    const ps = draft.slots.filter((s) => s.player && pred(s.player.pos)).map((s) => s.player.rating);
    if (!ps.length) return 0;
    return Math.round(ps.reduce((a, b) => a + b, 0) / ps.length);
  };
  return {
    attack: line((pos) => pos.includes('LW') || pos.includes('RW') || pos.includes('ST')),
    midfield: line((pos) => pos.includes('CDM') || pos.includes('CM') || pos.includes('CAM')),
    defence: line((pos) => pos.includes('LB') || pos.includes('CB') || pos.includes('RB')),
    keeper: line((pos) => pos.includes('GK')),
  };
}

// Best 5 for the 5v5 match engine: best GK + best 2 DF + best MF + best FW
// by rating (ties broken by shirt number). The XI stays the season squad;
// the match is its 5v5 distillation.
export function matchFive(draft) {
  const byLine = (pred) => draft.slots
    .filter((s) => s.player && pred(s.player.pos))
    .map((s) => s.player)
    .sort((a, b) => b.rating - a.rating || a.num - b.num);
  const gk = byLine((p) => p.includes('GK'));
  const df = byLine((p) => p.includes('LB') || p.includes('CB') || p.includes('RB'));
  const mf = byLine((p) => p.includes('CDM') || p.includes('CM') || p.includes('CAM'));
  const fw = byLine((p) => p.includes('LW') || p.includes('RW') || p.includes('ST'));
  return [gk[0], df[0], df[1], mf[0], fw[0]].filter(Boolean);
}
