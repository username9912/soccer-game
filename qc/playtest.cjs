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
    const log = [];
    const snap = async (label) => {
      const s = await state();
      log.push(`${label}: mode=${s.mode} clock=${s.clock} score=${s.score.home}-${s.score.away} ballOwner=${s.ball.owner} controlled=${s.controlled.name} stamina=${s.controlled.stamina} shots=${s.stats.home.shots}/${s.stats.away.shots} passes=${s.stats.home.passes} motm=${s.motm}`);
    };
    await snap('start');
    // Start the match.
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    await snap('after enter');
    // Move right toward the opponent goal for 1s.
    await page.keyboard.down('d');
    await page.waitForTimeout(1000);
    await page.keyboard.up('d');
    await snap('after move');
    // Pass with X.
    await page.keyboard.press('x');
    await page.waitForTimeout(400);
    await snap('after pass');
    // Regain and shoot: hold SPACE 600ms then release.
    await page.keyboard.down(' ');
    await page.waitForTimeout(600);
    await page.keyboard.up(' ');
    await page.waitForTimeout(800);
    await snap('after shoot');
    // Click the pitch to pass toward a point.
    await page.mouse.click(700, 300);
    await page.waitForTimeout(400);
    await snap('after click');
    // Pause and resume.
    await page.keyboard.press('p');
    await page.waitForTimeout(300);
    await snap('paused');
    await page.keyboard.press('p');
    await page.waitForTimeout(300);
    await snap('resumed');
    // Fast-forward the whole match to full time.
    await page.evaluate(() => window.advanceTime(160000));
    await page.waitForTimeout(300);
    await snap('fulltime');
    await page.screenshot({ path: path.join(OUT, 'playtest-fulltime.png') });
    console.log(log.join('\n'));
    const final = await state();
    const pass = final.mode === 'fulltime' && final.clock === 90 && final.motm !== null;
    console.log('PLAYTEST', pass ? 'PASS' : 'FAIL', JSON.stringify({ mode: final.mode, clock: final.clock, score: final.score, motm: final.motm }));
    fs.writeFileSync(path.join(OUT, 'playtest-log.txt'), log.join('\n') + '\n' + `PLAYTEST ${pass ? 'PASS' : 'FAIL'}\n`);
  }

  console.log('console errors:', errors.length ? errors.join(' | ') : 'none');
  fs.writeFileSync(path.join(OUT, 'console-errors.txt'), errors.length ? errors.join('\n') : 'none\n');
  await browser.close();
  server.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
