// Playwright helper for Derby Senja: serve game/, screenshot ?shot= states,
// playtest the full match with real keys + advanceTime, dump render_game_to_text.
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.argv[2] || process.cwd();
const OUT = process.argv[3] || path.join(ROOT, 'qc');
const MODE = process.argv[4] || 'shots'; // shots | playtest | all
const PORT = 8138;
const SHOTS = JSON.parse(fs.readFileSync(path.join(ROOT, 'shots.json'), 'utf8'));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const p = path.join(ROOT, 'game', decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
      const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, 'index.html') : p;
      if (!fs.existsSync(f)) { res.writeHead(404); res.end('nf'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    server.listen(PORT, () => resolve(server));
  });
}

(async () => {
  const server = await serve();
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'screenshots'), { recursive: true });

  if (MODE === 'shots' || MODE === 'all') {
    for (const shot of SHOTS) {
      await page.goto(`http://localhost:${PORT}/index.html${shot.query}`);
      await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(OUT, `shot-${shot.name.replace('.jpg', '')}.png`) });
      await page.screenshot({ path: path.join(ROOT, 'screenshots', shot.name), type: 'jpeg', quality: 82 });
      const size = fs.statSync(path.join(ROOT, 'screenshots', shot.name)).size;
      console.log('shot', shot.name, 'bytes', size, size <= 262144 ? 'UNDER CAP' : 'OVER CAP');
    }
    // 768px judge-size cover check.
    await page.setViewportSize({ width: 768, height: 432 });
    await page.goto(`http://localhost:${PORT}/index.html?shot=cover&seed=1`);
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(OUT, 'cover-768.png') });
    await page.setViewportSize({ width: 1280, height: 720 });
    console.log('shots done');
  }

  if (MODE === 'playtest' || MODE === 'all') {
    await page.goto(`http://localhost:${PORT}/index.html`);
    await page.waitForTimeout(500);
    const state = () => page.evaluate(() => JSON.parse(window.render_game_to_text()));
    const hits = () => page.evaluate(() => window.__getHits());
    const clickHit = async (prefix) => {
      const list = await hits();
      const h = list.find((x) => x.id.startsWith(prefix));
      if (!h) return null;
      await page.mouse.click(h.x + h.w / 2, h.y + h.h / 2);
      await page.waitForTimeout(300);
      return h.id;
    };
    const log = [];
    const snap = async (label) => {
      const s = await state();
      log.push(`${label}: screen=${s.screen} mode=${s.mode} clock=${s.clock} score=${s.score.home}-${s.score.away} draft=${s.draft ? `${s.draft.filled}/11 ${s.draft.formation} ${s.draft.drawnClub} pending=${s.draft.pending}` : '-'} season=${s.season ? `w${s.season.week} ${s.season.userClub} modal=${s.season.modal}` : '-'}`);
    };
    await snap('start');
    // Home -> league.
    console.log('click home:start ->', await clickHit('home:start'));
    await snap('league');
    // League -> formation (first league card).
    const leagues = await hits();
    const lg = leagues.find((x) => x.id.startsWith('league:'));
    if (lg) { await page.mouse.click(lg.x + lg.w / 2, lg.y + lg.h / 2); await page.waitForTimeout(300); }
    await snap('formation');
    // Formation -> draft (first PILIH button).
    console.log('click formation ->', await clickHit('formation:'));
    await snap('draft-start');
    // Draft loop: click the first available card; if a slot choice is
    // pending, click the first matching empty slot. Max 40 rounds.
    for (let i = 0; i < 40; i++) {
      const s = await state();
      if (!s.draft || s.draft.filled >= 11) break;
      if (s.draft.pending) {
        // Click a slot that actually matches the pending player's positions.
        const idx = s.draft.pendingSlots && s.draft.pendingSlots[0];
        const id = idx !== undefined ? await clickHit(`draft:slot:${idx}`) : null;
        if (!id) { log.push(`draft slot click FAILED at filled=${s.draft.filled}`); break; }
      } else {
        const id = await clickHit('draft:card:');
        if (!id) {
          // No available card fits: REROLL.
          const r = await clickHit('draft:reroll');
          if (!r) { log.push(`draft card click FAILED at filled=${s.draft.filled}`); break; }
        }
      }
    }
    await snap('draft-done');
    // Overview -> season.
    console.log('click overview:play ->', await clickHit('overview:play'));
    await snap('season-start');
    // Season: simulate one week, then play one match to full time.
    console.log('click season:sim ->', await clickHit('season:sim'));
    await snap('season-week1-simmed');
    console.log('click season:play ->', await clickHit('season:play'));
    await snap('match-start');
    // Move + pass + shoot a little, then fast-forward to full time.
    await page.keyboard.down('d');
    await page.waitForTimeout(800);
    await page.keyboard.up('d');
    await page.keyboard.press('x');
    await page.waitForTimeout(300);
    await page.evaluate(() => window.advanceTime(160000));
    await page.waitForTimeout(300);
    await snap('fulltime');
    await page.screenshot({ path: path.join(OUT, 'playtest-fulltime.png') });
    // Full-time overlay click -> back to season, week applied.
    await page.mouse.click(640, 360);
    await page.waitForTimeout(400);
    await snap('back-to-season');
    const final = await state();
    const pass = final.screen === 'season' && final.season && final.season.week === 2;
    console.log(log.join('\n'));
    console.log('PLAYTEST', pass ? 'PASS' : 'FAIL', JSON.stringify({ screen: final.screen, week: final.season && final.season.week }));
    fs.writeFileSync(path.join(OUT, 'playtest-log.txt'), log.join('\n') + '\n' + `PLAYTEST ${pass ? 'PASS' : 'FAIL'}\n`);
  }

  console.log('console errors:', errors.length ? errors.join(' | ') : 'none');
  fs.writeFileSync(path.join(OUT, 'console-errors.txt'), errors.length ? errors.join('\n') : 'none\n');
  await browser.close();
  server.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
