"""Builds web/main.js and web/roman.js for this short from the kit engine + work/world.js."""
import pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
kit = pathlib.Path.home() / "OneDrive/Escritorio/crearreelsvirales/engine"
rd = lambda p: p.read_text(encoding="utf-8")

m = rd(kit / "main.js")
def between(a, b):
    return m[m.index(a):m.index(b)]
head = m[:m.index("// ---------- world ----------")]
# drop the helmet prop materials (roman-only)
head = head[:head.index("// helmet")] + head[head.index("// ---------- ink / normal-depth contract"):]
head = head.replace("M.banner = new", "// M.banner = new").replace("import * as P from './paint.js';", "import * as P from './paint.js';")
head = re.sub(r"// M\.banner = new.*\n", "", head)
cards = between("// ---------- cards ----------", "function worldState")
draw = between("function drawActors", "const helmetState")
rest = m[m.index("const swapForNd"):]
(root / "web/main.js").write_text(head + rd(root / "work/world.js") + "\n" + cards + draw + rest, encoding="utf-8")

r = rd(kit / "roman.js")
def rep(a, b):
    global r
    assert r.count(a) == 1, a
    r = r.replace(a, b)

# extra cast
rep('export const OUTFITS = {', '''export const OUTFITS = {
  lustig: { tunic: "#34406b", skin: "#f5c9a0", hair: "#241a16", suit: true, tie: "#b8322f", moustache: "#241a16", hat: "tophat" },
  lustigBare: { tunic: "#34406b", skin: "#f5c9a0", hair: "#241a16", suit: true, tie: "#b8322f", moustache: "#241a16" },
  poisson: { tunic: "#4f7a55", skin: "#f2bd98", hair: "#a4572c", suit: true, tie: "#d9a441", moustache: "#a4572c", stout: true },
  dealerA: { tunic: "#7a4f3a", skin: "#ecd0b6", cap: "#4a4a55", suit: true, tie: "#3f6a6f" },
  dealerB: { tunic: "#6b6f7a", skin: "#c99067", hair: "#1e1714", suit: true, tie: "#8c2f3c", stout: true },
  gendarme: { tunic: "#22335c", skin: "#f5c9a0", cap: "#1b2747", suit: true, tie: "#d9a845", moustache: "#2b211c" },''')
rep('bob = 0, nohelmet = false,', 'bob = 0, holdL = null, holdR = null, blush = 0, nohelmet = false,')
# jacket details
rep('''      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);''',
'''      if (O.suit) {
        p.poly([[tcx - 0.36 * T.a, chin - 0.12 * HH], [tcx + 0.36 * T.a, chin - 0.12 * HH], [tcx, chin + 0.5 * HH]], "#f4f1ea", 2 * u);
        p.poly([[tcx - 4 * u, chin + 0.02 * HH], [tcx + 4 * u, chin + 0.02 * HH], [tcx + 7 * u, chin + 0.36 * HH], [tcx, chin + 0.44 * HH], [tcx - 7 * u, chin + 0.36 * HH]], O.tie, 1.6 * u);
        for (const s of [-1, 1]) p.stroke([[tcx + s * 0.38 * T.a, chin - 0.1 * HH], [tcx + s * 0.14 * T.a, chin + 0.2 * HH], [tcx, chin + 0.54 * HH]], 2.4 * u);
        for (let i = 0; i < 2; i++) p.dot(tcx, chin + (0.66 + i * 0.2) * HH, 2.6 * u, "#e6c068");
      } else p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);''')
# hats over hair + held props + blush
rep('''  if (O.beard) {
    const bd''', '''  if (O.hat) hatOn(p, { hat: O.hat, jacket: O.tie || O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  if (O.beard) {
    const bd''')
rep('''  p.rot = null;
  if (arms.some((a) => a.swirl)) {''', '''  if (blush > 0) { const g = p.g; g.save(); g.globalAlpha = 0.75 * blush; for (const s of [-1, 1]) p.ell(cx + s * 0.58 * H.a + 7 * u * facing, hc + 0.22 * H.b, 0.24 * H.a, 0.15 * H.b, "#e8323a", 0); g.restore(); }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  for (const [i, kind] of [[0, holdL], [1, holdR]]) if (kind) { const [hx, hy] = arms[i].pts[2]; holdProp(p, kind, hx, hy, u); p.dot(hx, hy, 5.5 * u); }
  p.rot = null;
  if (arms.some((a) => a.swirl)) {''')

r += r'''
/** hand-held props, drawn at the hand */
const holdProp = (p, kind, x, y, u) => {
  const R = (x0, y0, x1, y1, c) => p.poly([[x + x0 * u, y + y0 * u], [x + x1 * u, y + y0 * u], [x + x1 * u, y + y1 * u], [x + x0 * u, y + y1 * u]], c, 2.4 * u);
  if (kind === "money") { for (let i = 0; i < 4; i++) { const a = -0.7 + i * 0.45, c = Math.cos(a), s = Math.sin(a), q = (dx, dy) => [x + (dx * c - dy * s) * u, y + (dx * s + dy * c) * u];
      p.poly([q(-11, -42), q(11, -42), q(11, 0), q(-11, 0)], i % 2 ? "#8fce8a" : "#a9dc9c", 2.2 * u); p.dot(...q(0, -26), 4.5 * u, "#3f7a46"); } }
  else if (kind === "paper") { R(-17, -46, 17, 0, "#fbf5e2"); for (let i = 0; i < 4; i++) p.stroke([[x - 11 * u, y + (-38 + i * 7) * u], [x + 11 * u, y + (-38 + i * 7) * u]], 1.8 * u, "#3a3f55"); p.dot(x + 6 * u, y - 9 * u, 7 * u, "#c0302c"); }
  else if (kind === "case") { R(-7, -6, 7, 3, "#5b3a22"); R(-28, 2, 28, 36, "#8a5a34"); R(-28, 14, 28, 19, "#d9a845"); p.dot(x, y + 16 * u, 4 * u, "#f4e2a0"); }
  else if (kind === "envelope") { R(-24, -20, 24, 10, "#f4e6bd"); p.stroke([[x - 24 * u, y - 20 * u], [x, y - 2 * u], [x + 24 * u, y - 20 * u]], 2.2 * u); p.dot(x, y - 3 * u, 5 * u, "#c0302c"); }
};
/** open briefcase full of bills (own card, ~1.1 m wide) */
export const fxCase = (p) => {
  const q = (pts, c, w = 9) => p.poly(pts, c, w);
  q([[120, 330], [480, 330], [455, 520], [145, 520]], "#8a5a34"); q([[145, 350], [455, 350], [438, 500], [162, 500]], "#5b3a22", 6);
  q([[110, 520], [490, 520], [490, 640], [110, 640]], "#8a5a34");
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = 140 + i * 82, y = 470 + r * 36 - (i % 2) * 8; q([[x, y], [x + 76, y], [x + 76, y + 44], [x, y + 44]], (i + r) % 2 ? "#8fce8a" : "#a9dc9c", 5); p.dot(x + 38, y + 22, 11, "#3f7a46"); }
  q([[110, 580], [490, 580], [490, 650], [110, 650]], "#8a5a34"); p.ell(300, 612, 26, 18, "#d9a845", 6);
};
/** fish hook on a line with a bill as bait */
export const fxHook = (p) => {
  p.stroke([[300, 0], [300, 470]], 6, "#f4f1ea");
  const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * 1.25 * i / 24; pts.push([250 + Math.cos(a) * 50, 540 + Math.sin(a) * 60]); }
  const all = [[300, 460], ...pts, [196, 505]]; p.stroke(all, 26); p.stroke(all, 14, "#cfd6dd");
  p.poly([[235, 590], [395, 560], [412, 650], [252, 680]], "#9ed694", 9); p.dot(323, 620, 24, "#3f7a46");
};
export const fxSteam = (p, k) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k); for (let i = 0; i < 5; i++) p.ell(300 + Math.cos(i * 2.2) * (60 + 90 * k), 500 + Math.sin(i * 2.2) * (40 + 60 * k), 90 + 90 * k, 80 + 80 * k, "#f2f2f5", 10); g.restore(); };
/** big comic question / exclamation mark */
export const fxMark = (p, ch) => { const g = p.g; g.save(); g.font = "900 330px Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText(ch, 300, 620); g.fillStyle = "#ffd23f"; g.fillText(ch, 300, 620); g.restore(); };
'''
(root / "web/roman.js").write_text(r, encoding="utf-8")
(root / "web/toon.js").write_text(rd(root / "web/toonbase.js") + "\n" + r, encoding="utf-8")
print("built")
