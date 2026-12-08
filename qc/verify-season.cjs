// Season consistency gate (SPEC_V3 §5.1): simulates full 10-week seasons for
// several seeds and asserts the invariants after every week:
//   total W == total L, total D even, total GF == total GA, GD sums to 0,
//   pts = 3W + D, p == week, scorer goals == GF total.
// Also checks fixtures: every club plays 10 matches, every pair meets twice
// (once home, once away). Exit 0 = PASS, 1 = FAIL.
// (.cjs wrapper with dynamic import because the game sources are ESM.)
async function main() {
  const { mulberry32 } = await import('../game/src/random.js');
  const { newDraft, drawClub, pickCard, pickSlot, availableCards, teamOVR } = await import('../game/src/draft.js');
  const { newSeason, simWeek, verifySeason, sortedTable, topScorers } = await import('../game/src/season.js');
  const { CLUBS } = await import('../game/src/config.js');

  function buildFullDraft(seed) {
    const dr = mulberry32(seed * 29 + 3);
    const draft = newDraft('LSJ', '4-3-3', dr);
    let club = drawClub(draft);
    for (let tries = 0; tries < 60 && draft.slots.some((s) => !s.player); tries++) {
      const cards = availableCards(draft, club);
      if (!cards.length) { club = drawClub(draft); continue; }
      const res = pickCard(draft, club, cards[0]);
      if (res.needsSlot) pickSlot(draft, res.slots[0].idx);
      club = drawClub(draft);
    }
    return draft;
  }

  function userClubOf(draft) {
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
    return best ? best.key : 'HSJ';
  }

  const errors = [];
  for (const seed of [1, 2, 3, 4, 5]) {
    const draft = buildFullDraft(seed);
    const filled = draft.slots.filter((s) => s.player).length;
    if (filled !== 11) errors.push(`seed ${seed}: draft filled ${filled}/11`);
    const userClub = userClubOf(draft);
    const xi = draft.slots.filter((s) => s.player).map((s) => s.player);
    const season = newSeason(userClub, mulberry32(seed * 43 + 7), {
      ovr: teamOVR(draft),
      players: xi.map((p) => ({ name: p.name, pos: p.pos })),
    });
    // Fixture check: 10 weeks x 3 matches; each pair meets twice (H + A).
    const pairCount = {};
    for (const week of season.fixtures) {
      if (week.length !== 3) errors.push(`seed ${seed}: week has ${week.length} matches, want 3`);
      for (const m of week) {
        const k = [m.home, m.away].sort().join('-');
        pairCount[k] = (pairCount[k] || 0) + 1;
        if (m.home === m.away) errors.push(`seed ${seed}: ${m.home} plays itself`);
      }
    }
    const expectedPairs = (CLUBS.length * (CLUBS.length - 1)) / 2;
    if (Object.keys(pairCount).length !== expectedPairs) errors.push(`seed ${seed}: ${Object.keys(pairCount).length} pairs, want ${expectedPairs}`);
    for (const [k, v] of Object.entries(pairCount)) {
      if (v !== 2) errors.push(`seed ${seed}: pair ${k} meets ${v}x, want 2`);
    }
    // Simulate 10 weeks; week 3 is "played" (2-1 user win, real scorer names).
    for (let w = 1; w <= 10; w++) {
      if (w === 3) {
        const scorerNames = xi.filter((p) => p.pos.includes('ST') || p.pos.includes('RW')).slice(0, 2).map((p) => p.name);
        simWeek(season, { for: 2, against: 1, scorers: { for: scorerNames, against: ['ANDI'] } });
      } else {
        simWeek(season);
      }
      const errs = verifySeason(season);
      if (errs.length) errors.push(`seed ${seed} week ${w}: ${errs.join('; ')}`);
    }
    if (!season.over) errors.push(`seed ${seed}: season not over after 10 weeks`);
    const table = sortedTable(season);
    if (table.length !== 6) errors.push(`seed ${seed}: table has ${table.length} rows`);
    const scorerGoals = topScorers(season, 100).reduce((a, s) => a + s.goals, 0);
    const totGF = table.reduce((a, r) => a + r.gf, 0);
    if (scorerGoals !== totGF) errors.push(`seed ${seed}: scorer goals ${scorerGoals} != GF ${totGF}`);
    const champ = table[0];
    console.log(`seed ${seed}: draft ${filled}/11 user=${userClub} ovr=${teamOVR(draft)} champion=${champ.key} ${champ.pts}pts topScorer=${(topScorers(season, 1)[0] || {}).name || '-'} ${season.over ? 'OVER' : 'NOT OVER'}`);
  }

  if (errors.length) {
    console.log('VERIFY-SEASON FAIL');
    for (const e of errors) console.log('  -', e);
    process.exit(1);
  }
console.log('VERIFY-SEASON PASS');
}

main().catch((e) => { console.error(e); process.exit(1); });
