// v2.1 pre-4K gate, overlays: node tools/check_overlays.mjs ch01 ch02 ...  (or "all")
// For every shot, probes the camera and overlays at 10 points (no rendering) and reports:
//   pill/pill, pill/card, pill/handle, card/handle overlaps; anything outside the 6% safe margin; shots outside 2.0-4.3 s.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = require(process.env.PW || "/home/user/gps/kitdeps/node_modules/playwright");
const PROJ = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), KIT = process.env.KIT || "/home/user/gps/kit";
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".gltf": "model/gltf+json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); const f = u.startsWith("/kit/") ? path.join(KIT, u.slice(5)) : u.startsWith("/node_modules/") ? path.join(KIT, u) : path.join(PROJ, u === "/" ? "index.html" : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": T[path.extname(f).toLowerCase()] || "application/octet-stream" }); r.end(d); }); }).listen(0);
let chs = process.argv.slice(2); if (chs[0] === "all") chs = Array.from({ length: 33 }, (_, i) => "ch" + String(i).padStart(2, "0"));
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] } : {});
const hit = (a, c, pad = 8) => a[0] < c[2] + pad && c[0] < a[2] + pad && a[1] < c[3] + pad && c[1] < a[3] + pad;
let bad = 0; const rep = [];
for (const ch of chs) {
  const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?ch=${ch}&lo&samples=1&day`);
  await p.waitForFunction(() => window.GUI && window.GUI.ready, null, { timeout: 900000 });
  const shots = await p.evaluate(() => GUI.audio.shots); const issues = new Set();
  shots.forEach((s, i) => { const d = s.t1 - s.t; if (d < 1.99 || d > 4.31) issues.add(`shot ${i + 1} is ${d.toFixed(2)} s (window 2.0-4.3)`); });
  for (let i = 0; i < shots.length; i++) for (let k = 0; k < 10; k++) { const t = shots[i].t + (shots[i].t1 - shots[i].t) * (k + 0.5) / 10;
    const o = await p.evaluate((t) => GUI.probe(t), t); const W = o.frame[0], Hh = o.frame[1], m = [W * 0.06, Hh * 0.06, W * 0.94, Hh * 0.94];
    // cards are flush left by the house rule, so only their top, bottom and right are held to the margin
    const all = [...o.pills.map((x) => ["pill " + x.text, x.r]), ...o.cards.map((x) => ["card", x.r])];
    for (let a = 0; a < all.length; a++) { const [n, r] = all[a];
      if ((n !== "card" && r[0] < m[0]) || r[1] < m[1] || r[2] > m[2] || r[3] > m[3]) issues.add(`shot ${i + 1}: ${n} outside the safe margin`);
      if (o.handle && hit(r, o.handle)) issues.add(`shot ${i + 1}: ${n} overlaps the handle`);
      for (let c = a + 1; c < all.length; c++) if (hit(r, all[c][1])) issues.add(`shot ${i + 1}: ${n} overlaps ${all[c][0]}`); } }
  rep.push(`${ch}: ${shots.length} shots, ${issues.size ? issues.size + " issue(s)" : "OK"}`); for (const x of issues) rep.push("   " + x); bad += issues.size; console.log(rep.slice(-1 - issues.size).join("\n"));
  await p.context().close(); }
fs.writeFileSync(path.join(PROJ, "tmp", "overlay-check.txt"), rep.join("\n") + `\nTOTAL ISSUES ${bad}\n`); console.log("TOTAL ISSUES", bad);
await b.close(); srv.close(); process.exit(bad ? 2 : 0);
