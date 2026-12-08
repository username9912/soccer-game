// Capture V3 menu screens for the side-by-side QC: home, league, formation,
// overview, mid-season modal. Uses window.__getHits for real clicks.
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = process.argv[2] || process.cwd();
const OUT = process.argv[3] || path.join(ROOT, 'qc');
const PORT = 8139;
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
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, 'v3-home.png') });
  console.log('v3-home.png saved');
  await clickHit('home:start');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'v3-league.png') });
  console.log('v3-league.png saved');
  const leagues = await hits();
  const lg = leagues.find((x) => x.id.startsWith('league:'));
  if (lg) { await page.mouse.click(lg.x + lg.w / 2, lg.y + lg.h / 2); await page.waitForTimeout(300); }
  await page.screenshot({ path: path.join(OUT, 'v3-formation.png') });
  console.log('v3-formation.png saved');
  await clickHit('formation:');
  // Draft loop (same as playtest).
  for (let i = 0; i < 40; i++) {
    const s = await state();
    if (!s.draft || s.draft.filled >= 11) break;
    if (s.draft.pending) {
      const idx = s.draft.pendingSlots && s.draft.pendingSlots[0];
      if (idx === undefined || !(await clickHit(`draft:slot:${idx}`))) break;
    } else if (!(await clickHit('draft:card:'))) {
      if (!(await clickHit('draft:reroll'))) break;
    }
  }
  const done = await state();
  console.log('draft filled:', done.draft && done.draft.filled, 'screen:', done.screen);
  await page.screenshot({ path: path.join(OUT, 'v3-overview.png') });
  console.log('v3-overview.png saved');
  await clickHit('overview:play');
  await page.waitForTimeout(300);
  // Sim 5 weeks to reach the mid-season modal.
  for (let w = 0; w < 5; w++) {
    const s = await state();
    if (s.season && s.season.modal) break;
    await clickHit('season:sim');
    await page.waitForTimeout(200);
  }
  const mid = await state();
  console.log('season week:', mid.season && mid.season.week, 'modal:', mid.season && mid.season.modal);
  await page.screenshot({ path: path.join(OUT, 'v3-midseason-modal.png') });
  console.log('v3-midseason-modal.png saved');
  console.log('console errors:', errors.length ? errors.join(' | ') : 'none');
  await browser.close();
  server.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
