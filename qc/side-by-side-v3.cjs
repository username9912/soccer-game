// Compose qc/side-by-side-v3.png: REF (gafferxi pixel) vs V3 (our render),
// one labelled pair per screen. Season has no pixel ref (see SPEC_V3 §3).
const { execSync } = require('node:child_process');
const path = require('node:path');

const ROOT = process.argv[2] || process.cwd();
const REF = '/home/hatch/workspace/makefun-side-income/daily-2026-12-08/gafferxi-ref';
const QC = path.join(ROOT, 'qc');

const pairs = [
  ['HOME', path.join(REF, '01-homepage-hero.png'), path.join(QC, 'v3-home.png')],
  ['LEAGUE', path.join(REF, '02-league-picker.png'), path.join(QC, 'v3-league.png')],
  ['FORMATION', path.join(REF, '03-formation-picker.png'), path.join(QC, 'v3-formation.png')],
  ['DRAFT', path.join(REF, '04-draft-paper-pitch-cards.png'), path.join(QC, 'shot-3-draft.png')],
  ['DRAFT 8/11', path.join(REF, '05-team-overview-ovr.png'), path.join(QC, 'shot-3-draft.png')],
];

const py = `
from PIL import Image, ImageDraw
pairs = ${JSON.stringify(pairs)}
W = 640
LABEL_H = 34
GAP = 8
imgs = []
for label, ref, v3 in pairs:
    r = Image.open(ref).convert('RGB')
    v = Image.open(v3).convert('RGB')
    rh = int(r.height * W / r.width)
    vh = int(v.height * W / v.width)
    r = r.resize((W, rh))
    v = v.resize((W, vh))
    h = LABEL_H + max(rh, vh)
    canvas = Image.new('RGB', (W * 2 + GAP, h), (20, 19, 17))
    d = ImageDraw.Draw(canvas)
    d.rectangle([0, 0, W, LABEL_H], fill=(242, 103, 22))
    d.text((10, 10), 'REF gafferxi - ' + label, fill=(255, 255, 255))
    d.rectangle([W + GAP, 0, W * 2 + GAP, LABEL_H], fill=(28, 27, 25))
    d.text((W + GAP + 10, 10), 'V3 DERBY SENJA - ' + label, fill=(244, 236, 216))
    canvas.paste(r, (0, LABEL_H))
    canvas.paste(v, (W + GAP, LABEL_H))
    imgs.append(canvas)
total = sum(i.height for i in imgs) + GAP * (len(imgs) - 1)
out = Image.new('RGB', (W * 2 + GAP, total), (255, 255, 255))
y = 0
for i in imgs:
    out.paste(i, (0, y))
    y += i.height + GAP
out.save('${path.join(QC, 'side-by-side-v3.png')}')
print('saved', out.size)
`;
require('node:fs').writeFileSync('/tmp/sbs-v3.py', py);
execSync('python3 /tmp/sbs-v3.py', { stdio: 'inherit' });
