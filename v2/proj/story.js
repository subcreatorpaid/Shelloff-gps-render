/* How GPS Finds Your Location - the chapter engine for the still preview.
   Each chapter table gives, per spoken sentence, one or more shots: [set, cam, state(h, t, k), extras].
   A sentence longer than ~4.3 s is split into equal shots (one still every ~4 s); a repeated shot gets a new angle. */
import { THREE, V3, ctx, run, K, label, card, dial, set as getSet, Q, canvasTex, skyM } from "./look.js";
import * as city from "./sets_city.js"; import * as space from "./sets_space.js"; import * as land from "./sets_land.js"; import * as tech from "./sets_tech.js";
import { pickMove } from "./moves.js";
import * as DV from "./day_veg.js";
import { DAY, dayify } from "./day.js"; import { dayStreet } from "./day_street.js";
const BUILD = { street: city.street, orbit: space.orbit, satclose: space.satclose, atmos: space.atmos, park: land.park, line: land.line, highway: land.highway, rural: land.rural,
  survey: land.survey, timing: land.timing, house: land.house, station: land.station, board: tech.board, die: tech.die, canyon: tech.canyon, control: tech.control };
if (DAY) BUILD.street = () => dayStreet("street");
export const DOT0 = [-8, -8.6];
const RESET = {
  street: (h) => { h.dot.visible = true; h.dot.at(DOT0[0], DOT0[1], 3); h.phone.map({ dot: DOT0, acc: 3 }); },
  orbit: (h) => h.hideAll(), park: (h) => h.set({}), line: (h) => h.setBars({ show: 0 }),
  highway: (h) => { h.siren(false); h.dot.visible = false; h.phone.g.visible = false; }, rural: (h) => h.showRays(false), survey: (h) => h.linkAt(0, 0),
  timing: (h) => h.pulseAt(0, 0), house: (h) => { h.setRoof(0); h.wifiAt(0, 0); h.showRays(false); }, board: (h) => { h.highlight("gnss", 0); h.signal(0); h.flow(0, 0); },
  die: (h) => { h.lanes.forEach((l, i) => l.slide(3 + i, 0.12)); h.peak(0.1, 0.5); }, canyon: (h) => { h.showRays({}); h.ghost.visible = false; h.dot.visible = true; },
  control: (h) => h.paintWall(-1), satclose: (h) => h.setOpen(false), atmos: () => {}, station: () => {} };
export const H = {};
// brightness pass (target frame average ~30-40 on the preview stills)
const DAYOPT = { timing: { fog: 4.5 }, canyon: { fog: 1.7 }, park: { fog: 0.95 }, line: { fog: 2.4 }, highway: { fog: 2.4 }, rural: { fog: 2.6 }, survey: { fog: 2.6 }, station: { fog: 2.4 }, house: { fog: 3 } };   // v2.9 (Hammad, 25 Dec): haze on the far parts of every outdoor place
const EXPK = { street: 1.3, park: 1.25, line: 1.2, highway: 1.25, rural: 1.3, survey: 1.3, timing: 1.25, house: 1.2, station: 1.2, canyon: 1.15, orbit: 1.1, atmos: 1.15, control: 1.4, die: 1.1 };
export function make(T) {
  return async function build() {
    const L = ctx.L, used = new Set();
    const norm = (s) => (Array.isArray(s[0]) ? s : [s]);
    T.S.forEach((s) => norm(s).forEach((x) => used.add(x[0])));
    const ENV0 = ctx.scene.environment;
    for (const n of used) { H[n] = await BUILD[n](); if (!DAY) getSet(n).view.exp *= EXPK[n] ?? 1; }
    if (DAY) for (const n of used) { const S = getSet(n); if (OUTDOOR.has(n) && !S.day) { await DV.autoDress(S, H[n], { seed: n.length, oaks: S.g.userData.oaks || [] }); await dayify(S, DAYOPT[n]); } if (!S.day) S.anims.unshift(() => { ctx.scene.environment = ENV0; }); }
    if (!DAY && Q.has("golden")) for (const n of used) if (OUTDOOR.has(n)) golden(getSet(n));
    if (T.init) T.init(H);
    const shots = [];
    L.forEach((ln, i) => {
      let specs = norm(T.S[Math.min(i, T.S.length - 1)]);
      const t0 = i === 0 ? 0 : ln.s - 0.12, t1 = i + 1 < L.length ? L[i + 1].s - 0.12 : ctx.DUR;
      if (!Q.has("v1")) { const fit = Math.max(1, Math.floor((t1 - t0) / 2.0 + 1e-6));   // v2.1 prune: a sentence too short for all its shots keeps the ones that carry a card or label, then the first
        if (specs.length > fit) { const pr = (x) => (x[3]?.card ? 2 : x[3]?.lab ? 1 : 0); const keep = specs.map((x, j) => [x, j]).sort((A, B) => pr(B[0]) - pr(A[0]) || A[1] - B[1]).slice(0, fit).sort((A, B) => A[1] - B[1]).map((A) => A[0]); specs = keep; } }
      const n = Math.max(specs.length, Q.has("v1") ? Math.round((t1 - t0) / 4.3) : Math.ceil((t1 - t0) / 4.3));   // v2.1: every shot inside the 2.0-4.3 s window
      for (let j = 0; j < n; j++) { const sp = specs[Math.min(j, specs.length - 1)], rep = j - (specs.length - 1);
        shots.push(mk(sp, t0 + ((t1 - t0) * j) / n, t0 + ((t1 - t0) * (j + 1)) / n, rep > 0 ? rep : 0)); if (specs.length === 1 && n > 1) shots[shots.length - 1].seg = [j / n, (j + 1) / n]; }   // a long one-spec row: a take continues across its pieces
    });
    if (!Q.has("v1")) for (let i = 0; i < shots.length; i++) {   // v2.1 floor: a shot under 2.0 s (a very short sentence) borrows time from its neighbour, or merges if both are short
      const end = (j) => (j + 1 < shots.length ? shots[j + 1].t : ctx.DUR), d = end(i) - shots[i].t; if (d >= 1.995 || shots.length < 2) continue;
      if (i > 0) { const sum = end(i) - shots[i - 1].t; if (sum >= 4.0) shots[i].t = end(i) - 2.0; else { shots.splice(i, 1); i--; } }
      else { const sum = end(1) - shots[0].t; if (sum >= 4.0) shots[1].t = shots[0].t + 2.0; else { shots[1].t = shots[0].t; shots.splice(0, 1); i--; } } }
    if (!Q.has("v1")) { let prev = null; shots.forEach((s, i) => {   // Director's Playbook v2 camera grammar
      if (s.camx) { s.mv = s.camx.move; s.mo = s.camx; if (s.mv === "take" && s.camx.keys) s.mo = Object.assign({}, s.camx, { seg: s.seg, keys: s.camx.keys.map((k) => typeof k === "string" ? H[s.set].cams[k] : typeof k === "function" ? k(H[s.set]) : k) });
        else if (s.seg) s.mo = Object.assign({}, s.camx, { seg: s.seg }); }
      else if (s.a.fixed) { s.mv = "push"; s.mo = { travel: 0.06 }; }
      else { s.mv = pickMove(s.set, i, prev, s.card); s.mo = {};
        const q = shots[i - 1];   // cut-angle guard: adjacent fallback shots need >= 25 deg yaw or 1.5x distance change; no two pushes on one axis
        if (q && q.set === s.set && !q.camx) { const da = s.a.p.clone().sub(s.a.l), db = q.a.p.clone().sub(q.a.l);
          const yaw = Math.abs(Math.atan2(Math.sin(Math.atan2(da.x, da.z) - Math.atan2(db.x, db.z)), Math.cos(Math.atan2(da.x, da.z) - Math.atan2(db.x, db.z))));
          const rr = Math.max(da.length(), db.length()) / Math.max(1e-6, Math.min(da.length(), db.length()));
          if (yaw < 0.436 && rr < 1.5) { if (s.mv === "push" && q.mv === "push") s.mv = "orbit";
            s.a.p.sub(s.a.l).applyAxisAngle(V3(0, 1, 0), (i % 2 ? 1 : -1) * 0.61).add(s.a.l); } } }
      if (!s.camx && GROUND.has(s.set) && s.a.p.y >= 1.2) s.mo.floor = 0.9;   // v2.7: a zoom-lens or orbit move may never dip under the street
      prev = s.mv; }); }
    run(shots, {});
  };
}
const GROUND = new Set(["street", "park", "highway", "canyon", "survey", "line", "rural", "house", "timing", "station", "atmos"]);
function mk([set, camKey, st, x = {}], t, t1, rep) {
  const h = H[set]; const c = typeof camKey === "string" ? h.cams[camKey] : camKey(h);
  if (!c) throw new Error(`no cam ${set}.${camKey}`);
  const a = K(c, x.o || [0, 0, 0], x.f || 0, x.l || [0, 0, 0]);
  a.fixed = !!c.fixed;   // fixed cams (inside a car, a room) are never swung around by repeats or the cut-angle guard
  if (rep && !a.fixed) { const ang = (rep % 2 ? 1 : -1) * 0.28 * Math.ceil(rep / 2); a.p.sub(a.l).applyAxisAngle(V3(0, 1, 0), ang).multiplyScalar(0.86).add(a.l); }
  const b = { p: a.p.clone().lerp(a.l, 0.05), l: a.l.clone(), fov: a.fov };
  for (const lb of x.lab || []) label(lb[0], () => lb[1](h), lb[2] ?? 60, lb[3] ?? -60, t + 0.25, t1 - 0.1);
  if (x.card && !rep) card(x.card[0], x.card[1], t, t1 - 0.15);
  if (x.dial && !rep) dial(t, t1, x.dial[0], x.dial[1]);   // v2.1 clock-bias dial, right side
  return { t, set, ck: typeof camKey === "string" ? camKey : "", a, b, move: x.move || "drift", card: !!(x.card && !rep), camx: x.cam, blur: 0.0007, do: (tt, k) => { RESET[set](h); if (st) st(h, tt, k); } };
}

/* golden-hour sample: a low warm sun, a warm horizon, warm fog; same sets and cameras */
const OUTDOOR = new Set(["street", "park", "line", "highway", "rural", "survey", "timing", "house", "station", "canyon"]);
const gSkyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1730"); gr.addColorStop(0.42, "#2c3152"); gr.addColorStop(0.7, "#6a4a4c"); gr.addColorStop(0.88, "#94604a"); gr.addColorStop(1, "#a86e50"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const gSphTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1730"); gr.addColorStop(0.3, "#2c3152"); gr.addColorStop(0.44, "#7a5048"); gr.addColorStop(0.5, "#a86e50"); gr.addColorStop(0.53, "#5a3c30"); gr.addColorStop(1, "#1a1410"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const gSkyM = new THREE.MeshBasicMaterial({ map: gSkyTex, fog: false, color: 0xd8d4d4 });
function golden(S) {
  S.view.bg = 0x221c2a; if (S.view.fog) S.view.fog = [0x6e5258, S.view.fog[1] * 1.3, S.view.fog[2] * 1.3]; S.view.exp *= 0.92;
  S.g.traverse((o) => {
    if (o.isDirectionalLight) { o.color.setHex(0xff9078); o.intensity = 4.0; const tp = o.target.position; const d = o.position.clone().sub(tp); const L = d.length(); o.position.copy(tp).add(new THREE.Vector3(-0.85, 0.16, 0.5).normalize().multiplyScalar(L)); }
    else if (o.isHemisphereLight) { o.color.setHex(0xc89a88); o.groundColor.setHex(0x40302a); o.intensity *= 0.8; }
    else if (o.isMesh && o.material === skyM) o.material = gSkyM;
    else if (o.isMesh && o.material && o.material.isMeshStandardMaterial && !o.material.emissiveMap && !o.material.userData.cooled) cool(o);
    else if (o.isMesh && o.material && o.material.side === THREE.BackSide && o.material.map && o.geometry.type === "SphereGeometry") { o.material = o.material.clone(); o.material.map = gSphTex; }
  });
}

// light warm surfaces (cream stone, tan walls, beige plaster) would turn gold in this light: move them to a cool blue-grey
const cooled = new Map();
function cool(o) { const m = o.material, c = m.color, hsl = {}; c.getHSL(hsl);
  if (!(hsl.h > 0.03 && hsl.h < 0.17 && hsl.s > 0.04 && hsl.l > 0.3) || m.metalness > 0.5) return;
  let n = cooled.get(m); if (!n) { n = m.clone(); n.color.setHSL(0.58, 0.12, Math.min(hsl.l, 0.5) * 0.85); n.userData.cooled = true; cooled.set(m, n); } o.material = n; }
