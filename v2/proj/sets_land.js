/* How GPS Finds Your Location - outdoor sets at blue hour (metres unless noted):
   park (the meeting example, scale 1:10 so 300 m = 30), line (the 1 km path, 1:10), highway (service lane, a siren car),
   rural (no signal), survey (base + rover), timing (cell tower, shelter, substation), house (Wi-Fi indoors), station (monitoring station). */
import { THREE, V3, canvasTex, rnd, C, ctx, std, glow, RB, BX, CY, SP, flat, tube, sprite, prop, place, rr, newSet, cutM, clamp01, span, sm, lerp,
  PL, glowT, nlights, spot, point, steel, warmGrey, ringM, skyM, facade, liveTex, textPlane, haze, beam, plate, brushedM } from "./look.js";
import * as RD from "./day_roads.js";
import { asphaltTex, paveTex, mark, amberMark, dotMarker, fixTree, fixCars, makeMapPhone } from "./sets_city.js";
import { tubeBetween } from "./sets_space.js";

import { DAY, phTex } from "./day.js"; import * as DS from "./day_street.js"; import * as DG from "./day_grid.js"; import * as DV from "./day_veg.js"; import * as DR from "./day_rail.js"; import * as DSV from "./day_survey.js";
// daylight: oak props become spots for the premium trees (day_veg)
function oak(m, s, x, z, ry, G, y = 0, ax) { if (DAY) { (G.userData.oaks ??= []).push([x, z, s / 11]); return null; } return prop(m, s, x, z, ry, G, y, ax); }
export const grassTex = (rep = 20, base = "#26301f") => { if (DAY) { const t = phTex("aerial_grass_rock", rep); t.userData.grass = 1; return t; } const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = rnd(i); g.fillStyle = `rgba(${40 + 30 * v},${56 + 36 * v},${32 + 18 * v},.55)`; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 1.5, 3); } }); t.repeat.set(rep, rep); return t; };
export const gravelTex = (rep = 10) => { if (DAY) return phTex("gravel_floor", rep); const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#3a3632"; g.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = 44 + 30 * rnd(i); g.fillStyle = `rgba(${v + 10},${v + 4},${v - 4},.6)`; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 2, 2); } }); t.repeat.set(rep, rep); return t; };
const stone = () => std(0x7a746c, { roughness: 0.8 });
const label3 = (text, hgt, color = "#e9edf0") => textPlane(text, hgt, { color, bg: "rgba(14,26,48,.78)" });
export function groundRing(p, r, { col = C.cyan, w = 0.25, y = 0.06, op = 0.9 } = {}) { const m = new THREE.Mesh(new THREE.RingGeometry(1 - w / r, 1, 160), ringM(op, col)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.scale.setScalar(r); p.add(m); m.setR = (rr) => { m.scale.setScalar(rr); }; return m; }
export function pin(p, col = C.orange, h = 3) { const g = new THREE.Group(); p.add(g); CY(0.06, h, glowT(col, 1.2), 0, h / 2, 0, g, 8); SP(0.35, glowT(col === C.orange ? 0xffb080 : 0xbff6ff, 1.5), 0, h, 0, g, 16); const s = sprite(col, 1.3, 0.7, true); s.position.y = h; g.add(s); const r = groundRing(g, 1.0, { col, w: 0.2, y: 0.05 }); return g; }
const skyRing = (G, r = 300, y = 60) => { for (const [x, z, ry] of [[0, -r, 0], [-r, 0, Math.PI / 2], [r, 0, -Math.PI / 2], [0, r, Math.PI]]) { const m = PL(r * 2.4, 420, skyM, x, y + 120, z, G); m.rotation.y = ry; } };
let SKYF = null;
const skyline = (G, R, n, seed, hmin = 14, hmax = 40) => { if (DAY && hmax < 41 && seed !== 3) return; if (DAY) { SKYF ??= ["concrete_tile_facade", "red_brick_03", "rectangular_facade_tiles_02", "plastered_wall_03"].map((id) => { const m = DS.pbr(id, 4); return m; });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.05, hh = hmin + (hmax - hmin) * rnd(seed + i * 3), r = R + 10 * rnd(i); const b = DS.building(G, { x: Math.cos(a) * r, z: Math.sin(a) * r, w: 14 + 8 * rnd(i), d: 14, floors: Math.max(3, Math.round((hh - 4.6) / 3.4)), face: SKYF[i % 4], facing: -1 }); b.rotation.y = Math.PI / 2 - a; } return; }
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.05, hh = hmin + (hmax - hmin) * rnd(seed + i * 3), r = R + 10 * rnd(i); BX(10 + 6 * rnd(i), hh, 10, facade(seed + i * 17, 6, Math.round(hh / 3)), Math.cos(a) * r, hh / 2, Math.sin(a) * r, G).rotation.y = -a; } };
function lattice(p, x, z, H = 30, { base = 3, col = 0x8a9098, light = true } = {}) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const m = steel(col, { roughness: 0.5 });
  const leg = (sx, sz) => tubeBetween(V3(sx * base / 2, 0, sz * base / 2), V3(sx * 0.35, H, sz * 0.35), 0.08, m, g);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) leg(sx, sz);
  for (let k = 0; k < 12; k++) { const y0 = (k / 12) * H, y1 = ((k + 1) / 12) * H, w0 = lerp(base / 2, 0.35, k / 12), w1 = lerp(base / 2, 0.35, (k + 1) / 12);
    for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { tubeBetween(V3(a[0] * w0, y0, a[1] * w0), V3(b[0] * w1, y1, b[1] * w1), 0.03, m, g); tubeBetween(V3(a[0] * w0, y0, a[1] * w0), V3(b[0] * w0, y0, b[1] * w0), 0.03, m, g); } }
  if (light) { SP(0.25, glowT(0xff3020, 1.3), 0, H + 0.4, 0, g, 12); const s = sprite(0xff4030, 2.5, 0.8, true); s.position.y = H + 0.4; g.add(s); }
  return g; }

/* =========================== PARK (1:10, 300 m = 30) =========================== */
export async function park(name = "park") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 140, 460], env: 0.3, exp: 2.0, far: 600 }); const G = S.g; S.noHills = true;   // city all round: no far hills between buildings
  const [mLamp, mOak, mOak1] = await Promise.all(["streetlamp", "oak2", "oak"].map(ctx.load)); fixTree(mOak);
  flat(600, 600, std(0xffffff, { map: grassTex(90), roughness: 0.95 }), 0, 0, 0, G);
  const grav = std(0xffffff, { map: gravelTex(30), roughness: 0.9 });
  // paths: a ring round the fountain and straight paths out to the landmarks
  { const ring = new THREE.Mesh(new THREE.RingGeometry(7, 9.5, 96), grav); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; G.add(ring); }
  const pathTo = (a, b, w = 3) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.PlaneGeometry(d.length(), w), grav); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(d.z, d.x); m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.position.y = 0.025; G.add(m); };
  const F0 = V3(0, 0, 0), BAND = V3(42, 0, -8), STAT = V3(-22, 0, 40), FR = V3(18, 0, 24);
  pathTo(V3(9, 0, 0), V3(120, 0, 0)); pathTo(V3(-9, 0, 0), V3(-120, 0, 0)); pathTo(V3(0, 0, 9), V3(0, 0, 120), 2.5); pathTo(V3(0, 0, -9), V3(0, 0, -120), 2.5); pathTo(V3(6, 0, -6), BAND); pathTo(V3(-6, 0, 6), STAT);
  pathTo(V3(-120, 0, -60), V3(120, 0, -60), 3);   // the long straight path (lamppost example)
  // fountain: three stone tiers, water
  const water = std(0x1c3048, { roughness: 0.08, metalness: 0.6, emissive: 0x0a2030, emissiveIntensity: 0.4 });
  CY(6, 0.6, stone(), 0, 0.3, 0, G, 64); CY(5.6, 0.05, water, 0, 0.58, 0, G, 64); CY(0.6, 2.4, stone(), 0, 1.6, 0, G, 24); CY(2.6, 0.35, stone(), 0, 2.6, 0, G, 48); CY(2.35, 0.05, water, 0, 2.76, 0, G, 48);
  CY(0.3, 1.4, stone(), 0, 3.4, 0, G, 16); CY(1.2, 0.25, stone(), 0, 4.1, 0, G, 32);
  for (let i = 0; i < 10; i++) { const s = sprite(0x9fc8e8, 0.6 + 0.3 * rnd(i), 0.35); s.position.set(Math.cos(i) * 0.4, 4.4 + i * 0.12, Math.sin(i) * 0.4); G.add(s); }
  point(G, 0x7fb8e8, 8, [0, 1.2, 0], 10);
  // bandstand: octagon platform, columns, a patina roof
  const bs = new THREE.Group(); bs.position.copy(BAND); G.add(bs);
  CY(5, 1.0, stone(), 0, 0.5, 0, bs, 8); CY(5.3, 0.15, warmGrey(0x5a5048), 0, 1.05, 0, bs, 8);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; CY(0.18, 4, steel(0x3a4048), Math.cos(a) * 4.4, 3.1, Math.sin(a) * 4.4, bs, 12); }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.6, 8), std(0x2f5a58, { roughness: 0.6, metalness: 0.3 })); roof.position.y = 6.4; bs.add(roof); CY(5.8, 0.25, std(0x3a3430, { roughness: 0.6 }), 0, 5.1, 0, bs, 8);
  point(bs, 0xffb870, 14, [0, 4.6, 0], 9); const bsG = sprite(0xffb870, 3, 0.4, true); bsG.position.y = 4.8; bs.add(bsG);
  // a statue on a plinth (the third landmark)
  const st = new THREE.Group(); st.position.copy(STAT); G.add(st);
  if (DAY) { // v2.5: a granite memorial plinth with a bronze armillary sphere (navigation instrument, no figure)
    const gr = DS.pbr("plastered_wall_03", 1.6, { color: 0xd2ccc2, roughness: 0.8 }), sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
    for (const [w, h, y] of [[3.6, 0.25, 0.125], [3.1, 0.25, 0.375], [2.6, 0.12, 0.56], [2.2, 1.9, 1.57], [2.6, 0.14, 2.59], [2.4, 0.16, 2.74]]) sh(DS.wbox(w, h, w, gr, 0, y, 0, st));
    const pl = DS.pbr("metal_plate", 0.6, { color: 0x6a5232, roughness: 0.4, metalness: 0.85 }); sh(BX(1.2, 0.6, 0.03, pl, 0, 1.6, 1.11, st));
    const bz = std(0x7a5a34, { roughness: 0.36, metalness: 0.9 }), pat = std(0x51695c, { roughness: 0.55, metalness: 0.5 });
    sh(CY(0.32, 0.25, pat, 0, 2.95, 0, st, 32)); sh(CY(0.07, 0.9, bz, 0, 3.5, 0, st, 16));
    const arm = new THREE.Group(); arm.position.y = 4.55; arm.rotation.z = 0.41; st.add(arm); const ring = (r, t, rx, ry, m = bz) => { const q = sh(new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 96), m)); q.rotation.set(rx, ry, 0); arm.add(q); return q; };
    ring(1.0, 0.045, 0, 0); ring(1.0, 0.045, Math.PI / 2, 0); ring(0.96, 0.03, Math.PI / 2, Math.PI / 2); ring(0.92, 0.06, Math.PI / 2 - 0.41, 0, pat); ring(0.7, 0.025, Math.PI / 2, 0.6); ring(0.7, 0.025, Math.PI / 2, -0.6);
    sh(CY(0.025, 2.5, bz, 0, 0, 0, arm, 12)); sh(SP(0.16, std(0x8a6a3e, { roughness: 0.3, metalness: 0.9 }), 0, 0, 0, arm, 24)); }
  else { BX(2.4, 2.2, 2.4, stone(), 0, 1.1, 0, st); BX(2.8, 0.3, 2.8, stone(), 0, 2.35, 0, st);
  { const b = std(0x3a4a48, { roughness: 0.4, metalness: 0.7 }); CY(0.4, 2.2, b, 0, 3.6, 0, st, 16); SP(0.42, b, 0, 5.0, 0, st, 16); CY(0.18, 1.4, b, 0.5, 4.4, 0, st, 8).rotation.z = 0.8; } }
  // trees, lamps, benches, the city around
  for (let i = 0; i < 46; i++) { if (DAY) continue;   // owner 22 Dec: minimal to no trees
    const a = rnd(i * 3) * Math.PI * 2, r = 16 + 70 * rnd(i * 7); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z + 60) < 5 || Math.abs(z) < 4 || Math.abs(x) < 4 || V3(x, 0, z).distanceTo(BAND) < 9 || V3(x, 0, z).distanceTo(STAT) < 6 || V3(x, 0, z).distanceTo(FR) < 4) continue; prop(rnd(i) < 0.6 ? mOak : mOak1, 8 + 4 * rnd(i * 5), x, z, rnd(i) * 6, G, 0, "y"); }
  const lamps = [];
  for (const [x, z] of [[14, 2.2], [30, 2.2], [48, 2.2], [-14, -2.2], [-30, -2.2], [2, 16], [-2, -18], [-2, -34], [12, -3.5], [-10, 14]]) { const lp = prop(mLamp, 4.2, x, z, 0, G, 0, "y"); const b = new THREE.Box3().setFromObject(lp); const c = b.getCenter(V3()); const s = sprite(0xffb060, 0.7, 0.6, true); s.position.set(c.x, b.max.y - 0.2, c.z); G.add(s); lamps.push(point(G, 0xffa050, 14, [c.x, b.max.y - 0.4, c.z], 10)); }
  // the straight path's lampposts (three far ahead on one side, then one left and one right)
  const lampLine = new THREE.Group(); G.add(lampLine); const lineLamps = [];
  for (const [x, z] of [[50, -62.5], [62, -62.5], [74, -62.5], [30, -72], [30, -48]]) { const lp = prop(mLamp, 4.2, x, z, 0, lampLine, 0, "y"); const b = new THREE.Box3().setFromObject(lp); const c = b.getCenter(V3()); const s = sprite(0xffb060, 1.4, 0.8, true); s.position.set(c.x, b.max.y - 0.2, c.z); lampLine.add(s); lineLamps.push(lp); }
  if (DAY) { const DT = await import("./detail_sets.js"); DT.parkCity(G, DS, RD); DT.parkDress(G, [[9, 0, 121, 0, 3], [-9, 0, -121, 0, 3], [0, 9, 0, 121, 2.5], [0, -9, 0, -121, 2.5], [-121, -60, 121, -60, 3], [6, -6, BAND.x, BAND.z, 3], [-6, 6, STAT.x, STAT.z, 3]], BAND); } else skyline(G, 140, 40, 3); skyRing(G, 320);
  // the story pieces: rings, pins, the friend's phone
  const rings = { f: groundRing(G, 30), b: groundRing(G, 40), s: groundRing(G, FR.distanceTo(STAT)) }; rings.b.position.x = BAND.x; rings.b.position.z = BAND.z; rings.s.position.x = STAT.x; rings.s.position.z = STAT.z;
  // the other place the first two circles cross
  const d = BAND.distanceTo(F0), a = (30 * 30 - 40 * 40 + d * d) / (2 * d), hh = Math.sqrt(30 * 30 - a * a); const ex = BAND.clone().normalize(), ey = V3(-ex.z, 0, ex.x);
  const P1 = ex.clone().multiplyScalar(a).add(ey.clone().multiplyScalar(hh)), P2 = ex.clone().multiplyScalar(a).add(ey.clone().multiplyScalar(-hh)); const OTHER = P1.distanceTo(FR) < 1 ? P2 : P1;
  const pins = { fr: pin(G, C.orange), other: pin(G, C.orange) }; pins.fr.position.copy(FR); pins.other.position.copy(OTHER);
  const lines = { f: tubeBetween(V3(0, 0.3, 0), FR.clone().setY(0.3), 0.12, glowT(C.cyan, 1.2), G), b: tubeBetween(BAND.clone().setY(0.3), FR.clone().setY(0.3), 0.12, glowT(C.cyan, 1.2), G), s: tubeBetween(STAT.clone().setY(0.3), FR.clone().setY(0.3), 0.12, glowT(C.cyan, 1.2), G) };
  const tags = { f: label3("300 m", 1.6), b: label3("400 m", 1.6) }; G.add(tags.f, tags.b); tags.f.position.set(9, 3, 12); tags.b.position.set(30, 3, 8);
  const wedge = new THREE.Mesh(new THREE.CircleGeometry(8, 32, 0.35, 0.6), new THREE.MeshBasicMaterial({ color: C.orange, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); wedge.rotation.x = -Math.PI / 2; wedge.position.y = 0.2; G.add(wedge);
  const phoneM = await ctx.load("phone"); const phone = makeMapPhone(phoneM, G, 1.2); phone.g.position.set(FR.x, 1.6, FR.z); phone.g.rotation.set(-0.3, -0.7, 0);
  const set = (o = {}) => { const v = Object.assign({ rf: 0, rb: 0, rs: 0, lf: 0, lb: 0, ls: 0, pf: 0, po: 0, tags: 0, wedge: 0, phone: 0, lamps: 0 }, o);
    rings.f.visible = v.rf > 0; rings.f.setR(30 * Math.min(1, v.rf)); rings.b.visible = v.rb > 0; rings.b.setR(40 * Math.min(1, v.rb)); rings.s.visible = v.rs > 0; rings.s.setR(FR.distanceTo(STAT) * Math.min(1, v.rs));
    lines.f.visible = !!v.lf; lines.b.visible = !!v.lb; lines.s.visible = !!v.ls; pins.fr.visible = !!v.pf; pins.other.visible = !!v.po; tags.f.visible = tags.b.visible = !!v.tags; wedge.visible = !!v.wedge; phone.g.visible = !!v.phone; lampLine.visible = true; };
  set();
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a3020, hemi: 1.3, sun: 0.7, sunPos: [-80, 60, -60], ext: 90, amb: 0.1 });
  haze(G, 10, [-100, 100, 2, 10, -100, 100], 0x8fa6c8, 24, 0.012);
  for (const t of [tags.f, tags.b]) t.onBeforeRender = (r, sc, cam) => t.quaternion.copy(cam.quaternion);
  const cams = { aerial: { p: V3(50, 54, 78), l: V3(12, 0, -2), fov: 52 }, over: { p: V3(12, 150, 10), l: V3(12, 0, 8), fov: 40 }, fountain: { p: V3(-14, 4.5, 16), l: V3(0, 3, 0), fov: 44 },
    band: { p: V3(28, 5, 10), l: V3(42, 4, -8), fov: 44 }, friend: { p: V3(26, 3, 34), l: V3(18, 1.5, 24), fov: 44 }, low: { p: V3(-6, 2.2, 36), l: V3(14, 1, 10), fov: 50 },
    path: { p: V3(10, 1.7, -60), l: V3(70, 2, -62), fov: 46 }, pathTop: { p: V3(40, 60, -20), l: V3(48, 0, -60), fov: 42 }, statue: { p: V3(-8, 5, 52), l: V3(-22, 3, 40), fov: 44 } };
  return { S, G, set, rings, pins, lines, tags, phone, FR, BAND, STAT, OTHER, lineLamps, cams };
}

/* =========================== LINE: the 1 km path between two masts (1:10) =========================== */
export async function line(name = "line") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 80, 320], env: 0.3, exp: 2.3, far: 600 }); const G = S.g;
  const [mOak] = await Promise.all(["oak2"].map(ctx.load)); fixTree(mOak);
  flat(800, 800, std(0xffffff, { map: grassTex(110, "#232b1d"), roughness: 0.95 }), 0, 0, 0, G);
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(104, 2.4), std(0xffffff, { map: gravelTex(40), roughness: 0.9 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; G.add(m); }
  lattice(G, -50, -2.5, 22); lattice(G, 50, -2.5, 22);
  for (const x of [-50, 50]) { const sh = BX(3, 2.4, 2.4, warmGrey(0x5a5650), x, 1.2, -6, G); }
  for (let i = 0; i <= 10; i++) { const x = -50 + i * 10; CY(0.1, 1.3, steel(0x6a7078), x, 0.65, 1.6, G, 8); const t = textPlane(`${i * 100} m`, 1.1, { color: "#d8dee4", bg: "rgba(14,26,48,.85)" }); t.position.set(x, 1.9, 1.62); G.add(t); }
  for (let i = 0; i < 30; i++) { const x = (rnd(i * 3) - 0.5) * 300, z = -30 - 120 * rnd(i * 7); oak(mOak, 9 + 4 * rnd(i), x, z, rnd(i) * 6, G, 0, "y"); }
  skyRing(G, 340); skyline(G, 260, 30, 9, 10, 26);
  // receiver at 350 m; measurement bars above the path: cyan = true part, orange = the clock's extra
  const RX = -15; const rx = pin(G, C.cyan, 2.2); rx.position.set(RX, 0, 0);
  const barM = glowT(C.cyan, 1.2), errM = glowT(C.orange, 1.4);
  const bars = { a: tubeBetween(V3(), V3(1, 0, 0), 0.55, barM, G), b: tubeBetween(V3(), V3(1, 0, 0), 0.55, barM, G), ea: tubeBetween(V3(), V3(1, 0, 0), 0.6, errM, G), eb: tubeBetween(V3(), V3(1, 0, 0), 0.6, errM, G) };
  const tagA = textPlane("450 m", 3.2, { color: "#e9edf0", bg: "rgba(14,26,48,.85)" }), tagB = textPlane("750 m", 3.2, { color: "#e9edf0", bg: "rgba(14,26,48,.85)" }); G.add(tagA, tagB);
  const setBars = ({ a = 45, b = 75, err = 10, show = 1, corrected = 0, txtA, txtB } = {}) => {
    const ya = 5.5, yb = 10.5; const ka = corrected ? a - err : a, kb = corrected ? b - err : b;
    bars.a.visible = bars.b.visible = !!show; bars.ea.visible = bars.eb.visible = !!show && err > 0 && !corrected;
    bars.a.set(V3(-50, ya, 0), V3(-50 + (corrected ? ka : a - err), ya, 0)); bars.ea.set(V3(-50 + a - err, ya, 0), V3(-50 + a, ya, 0));
    bars.b.set(V3(50, yb, 0), V3(50 - (corrected ? kb : b - err), yb, 0)); bars.eb.set(V3(50 - b + err, yb, 0), V3(50 - b, yb, 0));
    if (!err) { bars.a.set(V3(-50, ya, 0), V3(-50 + a, ya, 0)); bars.b.set(V3(50, yb, 0), V3(50 - b, yb, 0)); }
    tagA.visible = tagB.visible = !!show; tagA.position.set(-50 + ka / 2, ya + 2.4, 0); tagB.position.set(50 - kb / 2, yb + 2.4, 0);
    if (txtA) { tagA.material.map = textPlane(txtA, 3.2, { color: "#e9edf0", bg: "rgba(14,26,48,.85)" }).material.map; } if (txtB) { tagB.material.map = textPlane(txtB, 3.2, { color: "#e9edf0", bg: "rgba(14,26,48,.85)" }).material.map; } };
  setBars({ show: 0 });
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a3020, hemi: 0.9, sun: 0.5, sunPos: [-80, 60, -60], ext: 80, amb: 0.1 });
  haze(G, 16, [-150, 150, 2, 14, -120, 20], 0x8fa6c8, 30, 0.03);
  const cams = { side: { p: V3(0, 9, 58), l: V3(0, 5.5, 0), fov: 58 }, a: { p: V3(-62, 6, 18), l: V3(-30, 3, 0), fov: 46 }, b: { p: V3(62, 6, 18), l: V3(30, 4, 0), fov: 46 }, rx: { p: V3(RX + 8, 3, 10), l: V3(RX, 2.5, 0), fov: 44 }, top: { p: V3(0, 34, 66), l: V3(0, 3, 0), fov: 58 } };
  return { S, G, setBars, rx, cams, RX };
}

/* =========================== HIGHWAY: main road + parallel service lane, an exit; a siren car =========================== */
export async function highway(name = "highway") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 60, 300], env: 0.3, exp: 2.0, far: 600 }); const G = S.g;
  const [mLamp, mSedan, mHatch, mSemi, mOak, mPhone] = await Promise.all(["streetlamp", "sedan", "hatch", "semi", "oak2", "phone"].map(ctx.load)); fixTree(mOak); fixCars(mHatch, mSemi);
  flat(800, 800, std(0xffffff, { map: grassTex(110), roughness: 0.95 }), 0, 0, 0, G);
  let asp, road;
  if (DAY) { S.noFar = true;   // the ground already reaches the hills; the old extra plane was asphalt and flickered through the grass (ch18 end)
    const ln = [-5.5, -1.9, 1.9, 5.5]; RD.strip(G, 600, 24, RD.verge({ half: 8.5, out: 1.0 }), 0, 0.012, 0); RD.strip(G, 600, 8, RD.verge({ c: 13.25, half: 2.35, out: 0.9 }), 0, 0.012, 13.25);
    RD.strip(G, 600, 17, RD.asphalt({ half: 8.5, lanes: ln }), 0, 0.022, 0); RD.strip(G, 600, 4.7, RD.asphalt({ c: 13.25, half: 2.35, lanes: [13.25 - 13.25] }), 0, 0.022, 13.25);
    const c = Array.from({ length: 61 }, (_, i) => [20 + i, 5.5 + 7.2 * ease3(i / 60)]); RD.ribbon(G, c, 4, RD.asphalt({ half: 400, k: 3 }), 0.026);
    const wh = RD.paint("white", 0.5), ye = RD.paint("yellow", 0.35), y = 0.034; RD.marks(G, wh, y, RD.dashes(-300, 300, 3, 9, (x, l) => [x, 0, l, 0.14]).flatMap(([x, , w, d]) => [[x, -3.65, w, d], [x, 3.65, w, d]]));
    RD.marks(G, ye, y, [[0, -0.16, 600, 0.13], [0, 0.16, 600, 0.13]]); RD.marks(G, wh, y, [[0, -7.35, 600, 0.15], [-141, 7.35, 318, 0.15], [192, 7.35, 216, 0.15], [-120, 11.15, 360, 0.12], [190, 11.15, 220, 0.12], [0, 15.35, 600, 0.12]]);
    RD.guardrail(G, -300, 18, 9.25); RD.guardrail(G, 86, 300, 9.25);
    road = (x0, x1, z0, z1) => RD.strip(G, x1 - x0, z1 - z0, RD.asphalt({ c: (z0 + z1) / 2, half: (z1 - z0) / 2, k: 1 }), (x0 + x1) / 2, 0.02, (z0 + z1) / 2); }
  else {
  asp = std(0xffffff, { map: asphaltTex(30), roughness: 0.55, metalness: 0.15 });
  // main road: 4 lanes (z -7..7); service lane z 11..15 separated by a grass strip and a barrier; exit ramp off to the service lane at x 40
  road = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), asp); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2); G.add(m); return m; };
  road(-300, 300, -7.5, 7.5); road(-300, 300, 11, 15.5);
  { const pts = []; for (let k = 0; k <= 20; k++) { const t = k / 20; pts.push(V3(20 + t * 60, 0.025, 7.5 + 5.6 * ease3(t))); } const sh = new THREE.Shape(); }
  for (let k = 0; k < 30; k++) { const t = k / 30, t1 = (k + 1) / 30; const x = 20 + t * 60, z = 5.5 + 7.2 * ease3(t), x1 = 20 + t1 * 60, z1 = 5.5 + 7.2 * ease3(t1); const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(x1 - x, z1 - z) + 0.3, 4), asp); m.rotation.x = -Math.PI / 2; m.rotation.z = -Math.atan2(z1 - z, x1 - x); m.position.set((x + x1) / 2, 0.03, (z + z1) / 2); G.add(m); }
  for (let x = -300; x < 300; x += 9) { BX(4, 0.01, 0.15, mark, x, 0.03, -3.75, G); BX(4, 0.01, 0.15, mark, x, 0.03, 3.75, G); }
  BX(600, 0.01, 0.15, amberMark, 0, 0.03, 0, G); BX(600, 0.01, 0.18, mark, 0, 0.03, -7.2, G); BX(600, 0.01, 0.18, mark, 0, 0.03, 7.2, G); BX(600, 0.01, 0.15, mark, 0, 0.03, 13.25, G);
  for (let x = -300; x < 300; x += 4) if (x < 18 || x > 84) CY(0.08, 0.75, steel(0x7a8088), x, 0.38, 9.3, G, 6); BX(600, 0.3, 0.08, steel(0x8a9098), 0, 0.65, 9.3, G);
  }
  // gantry sign over the exit
  { const gm = steel(0x6a7078); for (const z of [-8.5, 9]) CY(0.25, 7.5, gm, 10, 3.75, z, G, 12); BX(0.5, 0.6, 18, gm, 10, 7.2, 0.25, G);
    const sgT = canvasTex(1024, 400, (g, w, h) => { g.fillStyle = "#1f4a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#c8d0d6"; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = "#dde3e8"; g.font = "800 110px Inter"; g.fillText("EXIT 12", 60, 160); g.font = "700 70px Inter"; g.fillText("Service Rd  →", 60, 290); });
    const sg = PL(7, 2.7, std(0xffffff, { map: sgT, roughness: 0.6, emissive: 0xffffff, emissiveMap: sgT, emissiveIntensity: 0.15 }), 10.26, 5.8, 4.5, G); sg.rotation.y = -Math.PI / 2; }
  const lamps = []; for (let x = -200; x < 200; x += 36) { const lp = prop(mLamp, 9, x, -9, Math.PI / 2, G, 0, "y"); const b = new THREE.Box3().setFromObject(lp); const s = sprite(0xffb060, 1.6, 0.7, true); s.position.set(b.getCenter(V3()).x, b.max.y - 0.3, -6.5); G.add(s); lamps.push(point(G, 0xffa050, 50, [b.getCenter(V3()).x, b.max.y - 0.6, -6.5], 22)); }
  for (let i = 0; i < 40; i++) { const x = (rnd(i * 3) - 0.5) * 400, z = rnd(i) < 0.5 ? -16 - 60 * rnd(i * 7) : 22 + 60 * rnd(i * 7); oak(mOak, 8 + 4 * rnd(i), x, z, rnd(i) * 6, G, 0, "y"); }
  if (DAY) for (const [t, x, z, c] of [["van", -40, -5.5, "white"], ["sedan", 30, 1.9, "silver"], ["suv", 60, 13.25, "teal"], ["sedan", 74, -1.9, "slate"], ["suv", 104, 5.5, "white"], ["suv", 128, -5.5, "graphite"]]) RD.car(G, t, x, z, z > 0 ? "E" : "W", { color: RD.PAINT[c], y: 0.022, q: 0.8 });
  else { prop(mSemi, 15, -40, -5.6, Math.PI / 2, G); prop(mHatch, 3.9, -80, -2, Math.PI / 2, G); prop(mSedan, 4.7, 30, 2, -Math.PI / 2, G); prop(mHatch, 3.9, 60, 13.2, -Math.PI / 2, G); }
  // the hero car (in the right lane), with a light bar for the siren shots
  const car = DAY ? RD.car(G, "sedan", -6, 5.5, "E", { color: RD.PAINT.navy, y: 0.022, q: 1 }) : prop(mSedan, 4.7, -6, 5.6, -Math.PI / 2, G); const bar = new THREE.Group(); G.add(bar); RB(1.2, 0.14, 0.35, std(0x20242a), 0, 0, 0, bar, 0.04); SP(0.12, glowT(0xff4030, 1.4), -0.35, 0.08, 0, bar, 10); SP(0.12, glowT(0x3080ff, 1.4), 0.35, 0.08, 0, bar, 10);
  { const b = new THREE.Box3().setFromObject(car); bar.position.set(b.getCenter(V3()).x, b.max.y + 0.08, b.getCenter(V3()).z); bar.visible = false; }
  const waves = []; for (let k = 0; k < 7; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 96), ringM(0.6, C.orange)); r.rotation.x = Math.PI / 2; G.add(r); r.visible = false; waves.push(r); }
  const siren = (on, t = 0) => { bar.visible = on; waves.forEach((r, k) => { r.visible = on; const age = k * 0.9 + (t % 0.9); const src = bar.position.clone().add(V3(-age * 2.2, 0, 0)); r.position.set(src.x, 1.7, src.z); r.scale.setScalar(0.6 + age * 0.75); r.material.opacity = 0.32 * (1 - k / 7); }); };
  skyRing(G, 340); skyline(G, 280, 30, 21, 12, 40);
  // v2.2 rail corridor north of the road (z -22..-18) running into a tunnel portal cut into an embankment at x 70
  if (DAY) { DR.premiumTrack(G, { xa: -170, xb: 116, z0: -20 }); DR.premiumPortal(G, { x0: 69.5, z0: -20 });
    // the embankment: a lumpy natural hill (noise-displaced), grass on top via the countryside pass
    const geo = new THREE.SphereGeometry(1, 96, 40, 0, Math.PI * 2, 0, Math.PI / 2); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const n = 1 + 0.09 * Math.sin(x * 7.1 + z * 3.3) + 0.06 * Math.sin(z * 11.7 - x * 4.1) + 0.04 * Math.sin((x + z) * 19.3); P.setXYZ(i, z > -0.12 ? Math.max(x * n, -0.915) : x * n, y * (0.92 + 0.16 * Math.sin(x * 5.3 + 1.7) * Math.cos(z * 4.1)), z * n * (z > 0 ? 0.31 : 1)); }   // v2.7: steeper on the road side, it used to bury two lanes
    geo.computeVertexNormals(); const hill = new THREE.Mesh(geo, std(0xffffff, { map: grassTex(30), roughness: 0.95 })); hill.scale.set(36, 14, 34); hill.position.set(104, -0.5, -22); hill.receiveShadow = true; G.add(hill);
    hill.userData.cutBore = true; }   // the countryside pass cuts the bore out of the hill (see day_veg photoGrass)
  else { const sl = std(0x4a4038, { roughness: 0.9 }), rl = steel(0x9aa0a8, { roughness: 0.35 }), con = warmGrey(0x7a766e);
    flat(240, 8, std(0xffffff, { map: gravelTex(40), roughness: 0.95 }), -50, 0.02, -20, G);
    const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.12, 2.6), sl, 120); const M4 = new THREE.Matrix4(); for (let i = 0; i < 120; i++) { M4.makeTranslation(-170 + i * 2, 0.08, -20); sleepers.setMatrixAt(i, M4); } G.add(sleepers);
    for (const z of [-20.72, -19.28]) BX(240, 0.14, 0.08, rl, -50, 0.2, z, G);
    { const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), std(0xffffff, { map: grassTex(30), roughness: 0.95 })); hill.scale.set(34, 13, 30); hill.position.set(102, 0, -24); G.add(hill); }   // the embankment the line runs into
    BX(2, 12, 14, con, 69.5, 6, -20, G); const mouth = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 2.4, 32, 1, false, 0, Math.PI), std(0x05070a, { roughness: 1 })); mouth.rotation.set(Math.PI / 2, 0, Math.PI / 2); mouth.position.set(68.4, 3.6, -20); G.add(mouth);
    BX(2.4, 3.6, 7.2, std(0x05070a, { roughness: 1 }), 68.4, 1.8, -20, G); BX(2.6, 0.6, 16, con, 69.5, 12.2, -20, G); }
  const dot = dotMarker(G, { r: 0.6, acc: 4 }); dot.at(-2, 9.5, 4); dot.visible = false;
  // ch26 raw fix vs drawn dot: a grey ghost where the noisy measurement lands (between the lanes), the blue dot snapped onto the road the app assumes
  const ghost = dotMarker(G, { r: 0.6, acc: 4 }); ghost.traverse((o) => { if (o.material) { o.material = o.material.clone(); if (o.material.color) o.material.color.setHex(0x8a96a8); o.material.transparent = true; o.material.opacity = Math.min(o.material.opacity ?? 1, 0.55); } });
  ghost.at(-2, 9.5, 4); ghost.visible = false;
  const snap = (on) => { ghost.visible = on; if (on) { dot.visible = true; dot.at(-2, 5.6, 2); } else dot.at(-2, 9.5, 4); };
  const portal = (k) => { dot.visible = true; const x = 40 + 30 * k; dot.at(x, -20, 3 + 9 * Math.max(0, (x - 66) / 4)); if (DAY) dot.position.y = 0.8; };   // dead reckoning: once inside, the circle grows
  const lot = new THREE.Group(); G.add(lot); if (DAY) DS.building(lot, { x: 120, z: 36, w: 34, d: 18, floors: 3, face: DS.pbr("red_brick_03", 2.4), facing: -1, seed: 4 }); else BX(30, 10, 18, facade(77, 8, 3, 0.5), 120, 5, 34, lot); road(100, 140, 20, 26);
  const phone = makeMapPhone(mPhone, G, 0.16); phone.g.visible = false;
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a2e24, hemi: 0.9, sun: 0.5, sunPos: [-80, 60, -60], ext: 80, amb: 0.1 });
  haze(G, 20, [-150, 150, 2, 16, -60, 60], 0x8fa6c8, 30, 0.03);
  const cams = { wide: { p: V3(-40, 22, 40), l: V3(10, 0, 4), fov: 44 }, over: { p: V3(0, 60, 6), l: V3(0, 0, 5), fov: 40 }, exit: { p: V3(-10, 9, -16), l: V3(40, 2, 10), fov: 44 },
    car: { p: V3(-20, 4, -6), l: V3(-6, 1, 5.6), fov: 40 }, side: { p: V3(-6, 3, -18), l: V3(-6, 1.5, 4), fov: 44 }, lot: { p: V3(90, 16, 0), l: V3(120, 2, 28), fov: 44 } };
  cams.portal = { p: V3(34, 5, -6), l: V3(68, 3, -20), fov: 44 }; cams.rail = { p: V3(20, 1.6, -15.5), l: V3(68, 3, -20), fov: 40 };
  return { S, G, car, bar, siren, dot, ghost, snap, portal, lot, phone, cams };
}
function ease3(t) { return t * t * (3 - 2 * t); }

/* =========================== RURAL: an empty road, no towers =========================== */
export async function rural(name = "rural") {
  const S = newSet(name, { bg: 0x0e1628, fog: [0x18243a, 80, 420], env: 0.28, exp: 2.0, far: 900 }); const G = S.g; S.noFar = true;   // v2.6: the fields dip below road level; the asphalt horizon plane showed through as grey slabs
  const [mHatch, mOak, mPhone] = await Promise.all(["hatch", "oak2", "phone"].map(ctx.load)); fixTree(mOak); fixCars(mHatch, null);
  // rolling ground: a displaced plane
  const geo = new THREE.PlaneGeometry(1200, 1200, 120, 120); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const d = Math.abs(z); const hgt = d < 12 ? 0 : (Math.sin(x * 0.012) * 8 + Math.sin(z * 0.017 + 1) * 10 + Math.sin(x * 0.03 + z * 0.02) * 3) * clamp01((d - 12) / 60); pos.setY(i, hgt); }
  geo.computeVertexNormals(); const gm = new THREE.Mesh(geo, std(0xffffff, { map: grassTex(140, "#2a2e1e"), roughness: 0.95 })); G.add(gm);
  if (DAY) { RD.strip(G, 1200, 12, RD.verge({ half: 3.5, out: 1.15 }), 0, 0.035, 0); RD.strip(G, 1200, 7, RD.asphalt({ half: 3.5, lanes: [-1.8, 1.8] }), 0, 0.05, 0);
    RD.marks(G, RD.paint("yellow", 0.5), 0.056, RD.dashes(-600, 600, 3, 9, (x, l) => [x, 0, l, 0.12])); RD.marks(G, RD.paint("white", 0.7), 0.056, [[0, -3.2, 1200, 0.11], [0, 3.2, 1200, 0.11]]); }
  else { { const m = new THREE.Mesh(new THREE.PlaneGeometry(1200, 7), std(0xffffff, { map: asphaltTex(120), roughness: 0.6 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.05; G.add(m); }
    for (let x = -600; x < 600; x += 10) BX(4, 0.01, 0.14, amberMark, x, 0.06, 0, G); }
  for (let x = -400; x < 400; x += 6) for (const z of [-6, 6]) CY(0.06, 1.2, std(0x4a3e32), x, 0.6, z, G, 6);
  { const wr = steel(0x7a8088); for (const z of [-6, 6]) for (const y of [0.6, 1.0]) for (let x = -390; x < 400; x += 20) BX(20, 0.02, 0.02, wr, x, y, z, G); }   // v2.7: short lengths; one 800 m box flickered through things close to the lens
  for (let i = 0; i < 26; i++) { const x = (rnd(i * 3) - 0.5) * 500, z = (rnd(i) < 0.5 ? -1 : 1) * (20 + 140 * rnd(i * 7)); oak(mOak, 9 + 5 * rnd(i), x, z, rnd(i) * 6, G, 0, "y"); }
  if (DAY) { const HK = await import("./ch/houses_kit.js"); HK.townKit(G, [{ x: 120, z: -90, turn: 0, type: "gable", wall: 0xc9c4b6, roof: 0x5a5552, s: 1 }], () => 0); } else
  { const fh = new THREE.Group(); fh.position.set(120, 0, -90); G.add(fh); BX(10, 5, 8, warmGrey(0x5a524a), 0, 2.5, 0, fh); const r = new THREE.Mesh(new THREE.ConeGeometry(7.5, 3.5, 4), std(0x3a2a24)); r.rotation.y = Math.PI / 4; r.position.y = 6.7; fh.add(r); PL(1.4, 1.2, glowT(0xffb070, 0.9), -2, 2.6, 4.02, fh); PL(1.4, 1.2, glowT(0xffb070, 0.9), 2, 2.6, 4.02, fh); point(fh, 0xffa050, 20, [0, 3, 6], 18); }
  const car = DAY ? RD.car(G, "suv", 0, 1.8, "E", { color: RD.PAINT.slate, y: 0.05, q: 1, dust: 0.2 }) : prop(mHatch, 3.9, 0, 1.9, -Math.PI / 2, G, 0.05);   // v2: long axis along the road (the old pose sat across the lane) point(G, 0xffd8a0, 10, [-3, 0.7, 1.9], 12); const hl = new THREE.Mesh(new THREE.ConeGeometry(2.2, 12, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.025, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); hl.rotation.z = -Math.PI / 2; hl.position.set(-8, 0.8, 1.9); G.add(hl);
  const phone = makeMapPhone(mPhone, G, 0.16); const cb = new THREE.Box3(); car.updateWorldMatrix(true, true); car.traverse((o) => { if (o.isMesh && o.visible) { o.geometry.computeBoundingBox(); cb.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  if (DAY) {   // v2: the phone sits in a dashboard mount behind the windscreen, screen toward the driver
    RD.cabin(car); const fx = car.position.x + 0.60, dy = car.position.y + 1.155, zc = car.position.z;   // v2.7: on the new car's dash
    phone.g.position.set(fx, dy + 0.14, zc - 0.12); phone.g.rotation.set(0, -Math.PI / 2, 0); phone.g.rotateX(-0.22);
    const blk = std(0x1c2026, { roughness: 0.55, metalness: 0.2 }); CY(0.012, 0.09, blk, fx + 0.03, dy + 0.035, zc - 0.12, G, 10); RB(0.012, 0.05, 0.05, blk, fx + 0.03, dy + 0.06, zc - 0.12, G, 0.004);
    point(G, 0xcfe0ff, 6, [fx - 0.6, dy + 0.4, zc], 3); point(G, 0xcfe0ff, 3, [fx - 1.2, dy + 0.5, zc + 0.3], 3); }   // soft interior bounce
  else { phone.g.position.set(cb.getCenter(V3()).x + 0.2, cb.max.y + 0.012, 1.9); phone.g.rotation.set(-Math.PI / 2, 0, 0.5); }
  const rays = []; for (let i = 0; i < 4; i++) { const m = tubeBetween(V3(), V3(0, 1, 0), DAY ? 0.035 : 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(DAY ? 0x6ad8f0 : C.cyan).multiplyScalar(DAY ? 1.0 : 1.3), transparent: true, opacity: DAY ? 0.35 : 0.7, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), G); rays.push(m); }
  const skyPts = [V3(-60, 140, -80), V3(80, 160, -40), V3(30, 170, 90), V3(-90, 120, 60)];
  const showRays = (on) => rays.forEach((r, i) => { r.visible = on; r.set(skyPts[i], phone.g.position); });
  const sats = skyPts.map((p) => { const s = sprite(0xbff6ff, 4, 0.9, true); s.position.copy(p); G.add(s); return s; });
  showRays(false);
  nlights(G, { sky: 0x5f7ab0, ground: 0x2a2e20, hemi: 0.85, sun: 0.45, sunPos: [-120, 60, -60], ext: 60, amb: 0.1 });
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#08112a"); gr.addColorStop(0.42, "#1a3058"); gr.addColorStop(0.5, "#40608e"); gr.addColorStop(0.56, "#18243c"); gr.addColorStop(1, "#0c1220"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, fog: false })); G.add(sky); }
  const cams = { wide: { p: V3(-40, 9, 30), l: V3(10, 2, 0), fov: 46 }, road: { p: V3(-60, 2.2, -2.5), l: V3(40, 1.5, 1), fov: 44 }, car: { p: V3(4, 2.6, 7), l: V3(0, 1.1, 1.6), fov: 42 }, phone: null, sky: { p: V3(6, 2, 8), l: V3(0, 60, -20), fov: 60 }, high: { p: V3(-30, 50, 60), l: V3(0, 0, 0), fov: 46 } };
  if (DAY) { const pp = phone.g.position, zc = car.position.z;   // v2 cams: dash, passenger, open road + sky (no towers), high aerial
    cams.dash = { p: pp.clone().add(V3(-0.4, 0.05, 0.02)), l: pp.clone().add(V3(0.5, -0.02, 0)), fov: 36, fixed: true };   // tighter: keeps the model's paint-coloured rear-view mirror out of frame
    cams.pass = { p: V3(pp.x - 0.5, pp.y + 0.05, zc + 0.36), l: pp.clone().add(V3(0.1, 0, -0.05)), fov: 50, fixed: true };
    cams.roadsky = { p: V3(-14, 0.7, -2.2), l: V3(-60, 13, 0), fov: 56 }; cams.high2 = { p: V3(-26, 22, 24), l: V3(0, 1, zc), fov: 40 };
    cams.phone = cams.dash; cams.car = cams.pass; cams.sky = cams.roadsky; cams.high = cams.high2; }
  else { const n = V3(0, 0, 1).applyEuler(phone.g.rotation); cams.phone = DAY ? { p: phone.g.position.clone().add(V3(0.06, 0.27, 0.2)), l: phone.g.position.clone(), fov: 40 } : { p: phone.g.position.clone().add(n.multiplyScalar(0.36)), l: phone.g.position.clone(), fov: 36 }; }
  return { S, G, car, phone, showRays, cams };
}

/* =========================== SURVEY: base station over a known mark, a rover, flags =========================== */
export async function survey(name = "survey") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 60, 300], env: 0.3, exp: 2.0, far: 600 }); const G = S.g;
  const [mOak, mHatch] = await Promise.all(["oak2", "hatch"].map(ctx.load)); fixTree(mOak); fixCars(mHatch, null);
  if (DAY) flat(440, 800, std(0xffffff, { map: grassTex(120, "#2a2f1e"), roughness: 0.95 }), -180, 0, 0, G);   // grass stops at the quay; water beyond
  else flat(800, 800, std(0xffffff, { map: grassTex(120, "#2a2f1e"), roughness: 0.95 }), 0, 0, 0, G);
  const tripod = (x, z, H = 1.6) => { const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g); const m = std(0x6a5a3a, { roughness: 0.6 }), al = steel(0x9aa0a8);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; tubeBetween(V3(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7), V3(0, H, 0), 0.03, m, g); }
    CY(0.12, 0.08, al, 0, H + 0.04, 0, g, 16); CY(0.02, 0.25, al, 0, H + 0.2, 0, g, 8); const ant = new THREE.Group(); ant.position.y = H + 0.36; g.add(ant); CY(0.17, 0.07, std(0xd8d0c0, { roughness: 0.5 }), 0, 0, 0, ant, 32); CY(0.13, 0.04, std(0x30343a), 0, 0.05, 0, ant, 32);
    BX(0.22, 0.3, 0.12, std(0xc06020, { roughness: 0.5 }), 0.25, 1.0, 0.0, g); return g; };
  const base = DAY ? DSV.premiumTripod(G, -6, 0).g : tripod(-6, 0); CY(0.09, 0.02, std(0xb08a40, { metalness: 0.9, roughness: 0.3 }), -6, 0.01, 0, G, 24);
  const rover = DAY ? DSV.premiumRover(G, 9, 4).g : new THREE.Group(); if (!DAY) { rover.position.set(9, 0, 4); G.add(rover); } if (!DAY) { CY(0.025, 2.0, std(0xd06a28, { roughness: 0.5 }), 0, 1.0, 0, rover, 8); CY(0.17, 0.07, std(0xd8d0c0, { roughness: 0.5 }), 0, 2.05, 0, rover, 32);
  for (const a of [0.6, -0.6]) tubeBetween(V3(0, 1.2, 0), V3(Math.sin(a) * 0.9, 0, 0.6), 0.015, steel(), rover); RB(0.18, 0.26, 0.05, std(0x20242a), 0.1, 1.3, 0.05, rover, 0.02); }
  // boundary stakes with orange flagging along a line
  for (let i = 0; i < 12; i++) { const x = -30 + i * 6, z = 4 + i * 0.25; CY(0.04, 1.0, std(0x8a7050), x, 0.5, z, G, 6); const f = PL(0.3, 0.12, glowT(C.orange, 0.9), x + 0.15, 0.95, z, G); }
  { const pts = []; for (let i = 0; i < 12; i++) pts.push(V3(-30 + i * 6, 0.9, 4 + i * 0.25)); tube(pts, 0.015, glowT(C.orange, 1.2), G); }
  const link = []; for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 64, Math.PI), ringM(0.6)); r.position.set(-6, 1.95, 0); r.rotation.y = -0.25; G.add(r); link.push(r); }
  const linkAt = (t, on = 1) => link.forEach((r, k) => { const ph = (t * 0.5 + k / 5) % 1; r.scale.setScalar(0.5 + ph * 7); r.material.opacity = on * 0.4 * (1 - ph); });
  // carrier wave: a sine running down to the rover, and a ruler with a fraction lit
  const wave = []; for (let k = 0; k <= 400; k++) { const t = k / 400; wave.push(V3(9 + Math.sin(t * Math.PI * 2 * 18) * 0.25, 2.2 + t * 28, 4 + Math.cos(t * Math.PI * 2 * 18) * 0.25 - t * 4)); }
  const carrier = tube(wave, 0.04, glowT(C.cyan, 1.3), G);
  const ruler = new THREE.Group(); G.add(ruler); ruler.position.set(2, 3.5, 4); const rT = canvasTex(2048, 200, (g, w, h) => { g.fillStyle = "#18243c"; g.fillRect(0, 0, w, h); for (let i = 0; i <= 100; i++) { g.fillStyle = i % 10 ? "#8a96a8" : "#e9edf0"; g.fillRect(i * (w / 100), 0, i % 10 ? 3 : 6, i % 10 ? 50 : 100); } g.fillStyle = "#e9edf0"; g.font = "700 48px Inter"; for (let i = 0; i < 10; i++) g.fillText("?", i * (w / 10) + 20, 170); });
  PL(8, 0.8, glowT(0xffffff, 0.75, { map: rT }), 0, 0, 0, ruler); const fr = PL(0.56, 0.36, glowT(C.orange, 1.0, { transparent: true, opacity: 0.6 }), 1.7, 0.18, 0.01, ruler);
  for (let i = 0; i < 20; i++) if (!DAY || (rnd(i * 3) - 0.5) * 300 < 34) oak(mOak, 9 + 4 * rnd(i), (rnd(i * 3) - 0.5) * 300, -30 - 100 * rnd(i * 7), rnd(i) * 6, G, 0, "y");
  prop(mHatch, 3.9, -16, -8, 0.5, G); skyRing(G, 330); skyline(G, 240, 24, 41, 10, 22);
  // v2.2 harbour re-dress (east of the site): water, a stone quay edge, and a cable-stayed bridge pylon + deck that shadows part of the sky
  if (DAY) DSV.premiumHarbour(G, { qx: 40, py: V3(80, 0, -10) });
  else { const wtr = std(0x1c3a4a, { roughness: 0.12, metalness: 0.35 }); flat(400, 600, wtr, 240, -0.4, 0, G);
    BX(2, 1.6, 600, warmGrey(0x6a6660), 40, -0.2, 0, G);
    const con = warmGrey(0x8a867e), py = V3(80, 0, -10); BX(5, 72, 5, con, py.x, 36, py.z, G); BX(14, 1.6, 300, con, py.x, 26, 0, G);
    const cab = steel(0x9aa0a8, { roughness: 0.4 }); for (let k = 1; k <= 6; k++) for (const sz of [-1, 1]) tubeBetween(py.clone().setY(70 - k * 3), V3(py.x, 26.8, py.z + sz * (10 + k * 14)), 0.08, cab, G); }
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a2e20, hemi: 0.9, sun: 0.55, sunPos: [-80, 60, -60], ext: 40, amb: 0.1 });
  spot(G, 0xffc890, 8, [2, 8, 10], [0, 0, 1], { angle: 0.8, pen: 1 });
  const cams = { wide: { p: V3(4, 6, 24), l: V3(0, 1.4, 0), fov: 46 }, base: { p: V3(-3.4, 1.9, 3.2), l: V3(-6, 1.6, 0), fov: 40 }, rover: { p: V3(11.5, 2.4, 7), l: V3(9, 1.8, 4), fov: 40 },
    wave: { p: V3(16, 6, 14), l: V3(6, 8, 0), fov: 46 }, ruler: { p: V3(2, 3.6, 9), l: V3(2, 3.5, 4), fov: 40 }, flags: { p: V3(-24, 1.6, 9), l: V3(10, 0.8, 6), fov: 46 } };
  cams.harbor = { p: V3(24, 2.2, 18), l: V3(80, 22, -14), fov: 52 }; cams.quay = { p: V3(30, 3.2, -14), l: V3(9, 1.6, 4), fov: 46 };   // open sky over the water vs the pylon and deck
  return { S, G, base, rover, linkAt, carrier, ruler, cams };
}

/* =========================== TIMING: a cell tower with a GPS timing antenna, a shelter, a substation =========================== */
export async function timing(name = "timing") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 60, 300], env: 0.3, exp: 2.0, far: 600 }); const G = S.g;
  const [mRack, mOak] = await Promise.all(["rack", "oak2"].map(ctx.load)); fixTree(mOak);
  if (DAY) { await DV.countryside2(G, { S, seed: 2, cams: [{ p: V3(16, 2.4, 9), l: V3(32, 4.5, -16) }, { p: V3(10.5, 4.6, 0.8), l: V3(8.6, 3.85, -1.6) }, { p: V3(46, 10, 8), l: V3(34, 3, -18) }, { p: V3(18, 6, 16), l: V3(36, 4, -18) }, { p: V3(-10, 12, 40), l: V3(8, 8, -6) }], clear: [[-18, -12, 16, 10], [8, -40, 66, -1]],
      hedges: [[[-240, -48], [-40, -48], [-30, -60], [140, -60]], [[-60, -48], [-70, 60]], [[70, -1], [72, 60], [200, 64]], [[-200, 40], [-70, 44]], [[90, -60], [96, -200]]],
      belts: [[[-260, -110], [260, -125]], [[-200, -190], [220, -210]], [[160, -40], [260, 80]], [[-120, 120], [140, 150]]],
      trees: [[-35, -30], [48, 30], [-90, 10], [110, -20], [20, 70], [-140, -80], [130, -90], [-20, 95]],
      bushes: Array.from({ length: 40 }, (_, i) => [-30 + (i % 10) * 9 + (i % 3) * 2, i < 20 ? -45 + (i % 4) : 16 + (i % 5) * 3, 1.1]),
      blades: [[10, -3, 44, 14, 45000], [-24, 9, 18, 24, 25000]],
      rocks: Array.from({ length: 34 }, (_, i) => [-40 + rnd(i * 5) * 120, rnd(i * 9) < 0.5 ? 2 + rnd(i * 7) * 30 : -44 - rnd(i * 3) * 12, 0.5 + rnd(i) * 1.1]) }); S.dressed = true; const pad = DS.pbr("gravel_floor", 2.2, { color: 0xa9a399 }); const pm = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), pad); pm.geometry.attributes.uv.array.forEach((v, i, A) => (A[i] = v * (i % 2 ? 22 : 34) / 2.2)); pm.rotation.x = -Math.PI / 2; pm.position.set(-1, 0.015, -1); pm.receiveShadow = true; G.add(pm); }
  else { flat(800, 800, std(0xffffff, { map: gravelTex(160), roughness: 0.95 }), 0, 0, 0, G); { const m = new THREE.Mesh(new THREE.RingGeometry(40, 400, 64), std(0xffffff, { map: grassTex(120), roughness: 0.95 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; G.add(m); } }
  const tw = DAY ? DR.premiumTower(G, -8, -4, 36) : lattice(G, -8, -4, 36, { base: 4 }); if (!DAY) for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const pnl = RB(0.5, 2.4, 0.2, warmGrey(0x8a8680), Math.cos(a) * 0.9, 33, Math.sin(a) * 0.9, tw, 0.05); pnl.rotation.y = -a + Math.PI / 2; }
  // the shelter with the timing antenna puck on the roof; its roof cut open (orange edge) to show the rack
  const sh = new THREE.Group(); sh.position.set(6, 0, 0); G.add(sh); const wall = warmGrey(0x6a6660);
  let roof; if (DAY) { const pw = DG.premiumShelter(sh).walls; DS.wbox(8, 3, 0.2, pw, 0, 1.5, -2.5, sh); DS.wbox(0.2, 3, 5, pw, -4, 1.5, 0, sh); DS.wbox(0.2, 3, 5, pw, 4, 1.5, 0, sh); DS.wbox(8, 1.2, 0.2, pw, 0, 0.6, 2.5, sh); roof = DS.wbox(8.4, 0.2, 5.4, pw, 0, 3.1, 0, sh); }
  else { BX(8, 3, 0.2, wall, 0, 1.5, -2.5, sh); BX(0.2, 3, 5, wall, -4, 1.5, 0, sh); BX(0.2, 3, 5, wall, 4, 1.5, 0, sh); BX(8, 1.2, 0.2, wall, 0, 0.6, 2.5, sh);
  roof = BX(8.4, 0.2, 5.4, warmGrey(0x4a4844), 0, 3.1, 0, sh); }
  for (const [w, h, d, x, y, z] of [[8, 0.06, 0.06, 0, 1.2, 2.5], [0.06, 1.8, 0.06, -4, 2.1, 2.5], [0.06, 1.8, 0.06, 4, 2.1, 2.5]]) BX(w, h, d, glowT(C.orange, 1.6), x, y, z, sh);
  CY(0.035, 0.6, steel(), 2.6, 3.5, -1.6, sh, 8); const puck = new THREE.Group(); puck.position.set(2.6, 3.85, -1.6); sh.add(puck); CY(0.14, 0.12, std(0x8a857c, { roughness: 0.5 }), 0, 0, 0, puck, 24); SP(0.14, std(0x8a857c, { roughness: 0.5 }), 0, 0.06, 0, puck, 20).scale.y = 0.5;
  const r1 = prop(mRack, 2.2, -1.5, -1.6, 0, sh, 0, "y"); const r2 = prop(mRack, 2.2, 0.2, -1.6, 0, sh, 0, "y");
  const disp = liveTex(512, 160); disp.paint("t", (g, w, h) => { g.fillStyle = "#081018"; g.fillRect(0, 0, w, h); g.fillStyle = C.cyan; g.font = "700 54px Inter"; g.fillText("12:00:00.000000", 24, 76); g.fillStyle = "#8aa0b0"; g.font = "600 30px Inter"; g.fillText("GPS LOCKED  ·  12 SATS", 24, 130); });
  PL(1.0, 0.31, glowT(0xffffff, 0.9, { map: disp }), 1.9, 1.6, -1.0, sh);
  point(sh, 0xffd0a0, 6, [0, 2.6, 0.5], 7); point(sh, 0x80c8ff, 3, [1.8, 1.6, 0], 3);
  // v2.1 oscillator cutaway: a restrained phase/drift panel on the rack. Grey = the shelter's own quartz oscillator, cyan = the GPS reference.
  // Unlocked the grey wave slides against the cyan one; locked, it settles onto it and the drift readout falls to a few ns. 6% safe margins.
  const osc = liveTex(1024, 400); const oscP = PL(1.0, 0.39, glowT(0xffffff, 0.85, { map: osc }), 1.9, 2.1, -1.0, sh);
  const phaseAt = (t, lock = 0) => { const q = Math.round(t * 30); osc.paint(q + ":" + lock, (g, w, h) => { const m = 0.06;
    g.fillStyle = "#0b1420"; g.fillRect(0, 0, w, h); g.strokeStyle = "#1c2a3a"; g.lineWidth = 2; g.strokeRect(w * m, h * m, w * (1 - 2 * m), h * (1 - 2 * m));
    const x0 = w * m + 16, x1 = w * (1 - m) - 16, yc = h * 0.5, A = h * 0.17, off = lock ? 0.06 * Math.sin(t * 0.7) : 1.4 + t * 0.9;
    const wave = (col, ph, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let x = x0; x <= x1; x += 3) { const u = (x - x0) / (x1 - x0); const y = yc - A * Math.sin(u * Math.PI * 6 + ph); x === x0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); };
    wave("#30C0D0", t * 2, 4); wave("rgba(170,184,198,0.85)", t * 2 + off, 3);
    g.font = "600 30px Inter"; g.fillStyle = "#8aa0b0"; g.fillText("PHASE", x0, h * m + 40); const ns = lock ? (3 + 2 * Math.abs(Math.sin(t * 0.7))).toFixed(0) : (40 + 4 * t).toFixed(0);
    g.textAlign = "right"; g.fillStyle = lock ? "#30C0D0" : "#c9d3dc"; g.fillText((lock ? "LOCKED  " : "DRIFT  ") + ns + " ns", x1, h * m + 40); g.textAlign = "left"; }); };
  phaseAt(0, 0); point(sh, 0xcfe0ff, 2.2, [1.9, 2.5, 0.2], 3.5);   // soft fill so the wall around the panel is not crushed
  // substation: transformers, insulators, gantries, lines
  const sub = new THREE.Group(); sub.position.set(30, 0, -18); G.add(sub); const gm = steel(0x7a8088);
  if (DAY) await DG.premiumSubstation(sub, G); else {
  for (let i = 0; i < 3; i++) { const x = i * 7; RB(3, 3.2, 2.4, std(0x5a6068, { roughness: 0.5, metalness: 0.4 }), x, 1.6, 0, sub, 0.1); for (let k = 0; k < 3; k++) { const ins = CY(0.12, 1.2, std(0x8a5a3a, { roughness: 0.4 }), x - 0.8 + k * 0.8, 3.8, 0, sub, 10); } for (let k = 0; k < 6; k++) BX(0.06, 2.4, 2.2, gm, x - 1.6 - 0.05, 1.6, 0, sub).position.x = x - 1.6 + k * 0.64; }
  for (const x of [-4, 18]) { CY(0.18, 10, gm, x, 5, -3, sub, 10); CY(0.18, 10, gm, x, 5, 3, sub, 10); BX(0.3, 0.3, 6.4, gm, x, 10, 0, sub); }
  // v2.2 grid-yard re-skin: rigid aluminium busbars on post insulators, a gravel yard and a chain-link line (shared steel/gravel materials, no new textures)
  { const al = steel(0xb8bec6, { roughness: 0.3, metalness: 0.9 }), pi = std(0x8a5a3a, { roughness: 0.4 });
    for (const z of [-2, 0, 2]) { const b = CY(0.07, 24, al, 7, 6.2, z, sub, 10); b.rotation.z = Math.PI / 2; for (let x = -2; x <= 16; x += 6) { CY(0.06, 4.4, gm, x, 2.2, z, sub, 8); CY(0.13, 1.4, pi, x, 5.1, z, sub, 10); } }
    flat(60, 34, std(0xffffff, { map: gravelTex(40), roughness: 0.95 }), 7, 0.015, 0, sub);
    for (let x = -12; x <= 26; x += 3) CY(0.04, 2.6, gm, x, 1.3, 12, sub, 6); BX(38, 2.4, 0.02, new THREE.MeshStandardMaterial({ color: 0x7a8088, transparent: true, opacity: 0.22, metalness: 0.6 }), 7, 1.3, 12, sub); }
  for (const z of [-2, 0, 2]) tube([V3(-4, 9.6, z), V3(7, 8.6, z), V3(18, 9.6, z)], 0.03, std(0x2a2a2a), sub);
  for (const z of [-2, 0, 2]) tube([V3(18, 9.6, z), V3(60, 7.5, z + 10), V3(110, 9.6, z + 20)], 0.03, std(0x2a2a2a), sub);
  }
  // fence, trees, sky
  if (!DAY) { for (let x = -20; x <= 20; x += 2.5) CY(0.04, 2.2, steel(0x7a8088), x, 1.1, 8, G, 6); BX(40, 2, 0.02, new THREE.MeshStandardMaterial({ color: 0x7a8088, transparent: true, opacity: 0.25, metalness: 0.6 }), 0, 1.1, 8, G); }
  if (!DAY) for (let i = 0; i < 20; i++) oak(mOak, 9 + 4 * rnd(i), (rnd(i * 3) - 0.5) * 300, -40 - 100 * rnd(i * 7), rnd(i) * 6, G, 0, "y");
  skyRing(G, 330); skyline(G, 240, 24, 51, 10, 22);
  // time pulses along cables: tower and substation
  const pulses = []; for (let k = 0; k < 8; k++) { const s = sprite(C.cyan, 1.0, 0.95, true); G.add(s); pulses.push(s); }
  const pathT = [V3(8.6, 3.9, -1.6), V3(6, 3.5, -2.6), V3(-6, 4, -4), V3(-8, 33, -4)], pathS = [V3(8.6, 3.9, -1.6), V3(12, 0.3, -3), V3(26, 0.3, -12), V3(30, 3.6, -18)];
  const cT = new THREE.CatmullRomCurve3(pathT), cS = new THREE.CatmullRomCurve3(pathS); tube(pathT, 0.03, std(0x1e2126), G); tube(pathS, 0.03, std(0x1e2126), G);
  const pulseAt = (t, on = 1) => pulses.forEach((s, k) => { s.visible = on > 0; const ph = (((t * 0.35 + (k % 4) / 4) % 1) + 1) % 1; s.position.copy((k < 4 ? cT : cS).getPointAt(ph)); });
  pulseAt(0, 0);
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a2e24, hemi: 0.9, sun: 0.5, sunPos: [-80, 60, -60], ext: 60, amb: 0.1 });
  spot(G, 0xffc890, 10, [10, 9, 10], [4, 0, 0], { angle: 0.7, pen: 1 });
  const cams = { wide: { p: V3(-10, 12, 40), l: V3(8, 8, -6), fov: 46 }, puck: { p: V3(10.5, 4.6, 0.8), l: V3(8.6, 3.85, -1.6), fov: 36 }, inside: { p: V3(8.5, 3.8, 5.5), l: V3(6.5, 1.4, -1.2), fov: 46 },
    tower: { p: V3(12, 5, 24), l: V3(-8, 16, -4), fov: 54 }, sub: { p: V3(18, 6, 16), l: V3(36, 4, -18), fov: 46 } };
  cams.osc = { p: V3(7.9, 2.0, 1.05), l: V3(7.9, 1.9, -1.0), fov: 34, fixed: true };   // v2.3: back a little so the time readout clears the handle
  cams.yard = { p: V3(16, 2.4, 9), l: V3(32, 4.5, -16), fov: 48 }; cams.yard2 = { p: V3(46, 10, 8), l: V3(34, 3, -18), fov: 46 };   // grid yard: puck shelter in the foreground left, substation behind
  return { S, G, puck, pulseAt, phaseAt, disp, cams };
}

/* =========================== HOUSE: a two-storey house, Wi-Fi inside (the roof lifts off) =========================== */
export async function house(name = "house") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 50, 260], env: 0.3, exp: 2.0, far: 600 }); const G = S.g;
  const [mOak, mHatch, mLamp, mDesk, mChair, mPlant, mPhone] = await Promise.all(["oak2", "hatch", "streetlamp", "desk", "officechair", "plant", "phone"].map(ctx.load)); fixTree(mOak); fixCars(mHatch, null);
  flat(600, 600, std(0xffffff, { map: grassTex(90), roughness: 0.95 }), 0, 0, 0, G);
  if (DAY) { S.noFar = true; RD.strip(G, 400, 9, RD.asphalt({ c: 16, half: 4.5, lanes: [-2, 2] }), 0, 0.02, 16); const cc = DS.pbr("concrete_floor_02", 1.8, { color: 0xb0aea6 }); for (const z of [11.35, 20.65]) DS.wbox(400, 0.13, 0.3, cc, 0, 0.065, z, G); RD.marks(G, RD.paint("yellow", 0.5), 0.03, RD.dashes(-200, 200, 3, 9, (x, l) => [x, 16, l, 0.11])); }
  else { const asp = std(0xffffff, { map: asphaltTex(30), roughness: 0.55 }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 9), asp); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.02, 16); G.add(m); } }
  const siding = DAY ? phTex("wood_planks_grey", 3) : canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#4c5960"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = "#3e4a52"; g.fillRect(0, y, w, 3); } }); if (!DAY) siding.repeat.set(4, 2);
  const shingle = DAY ? phTex("grey_roof_tiles", 3) : canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#2c2a2a"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 20) for (let x = (y / 20) % 2 ? 0 : 16; x < w; x += 32) { g.fillStyle = `rgb(${38 + 14 * rnd(x + y)},${36 + 12 * rnd(x * 3 + y)},${36 + 10 * rnd(x + y * 7)})`; g.fillRect(x + 1, y + 1, 30, 18); } }); if (!DAY) shingle.repeat.set(5, 3);
  const wm = std(0xffffff, { map: siding, roughness: 0.85 }), trim = warmGrey(0x8a857e);
  const H = new THREE.Group(); G.add(H);
  // walls (front wall in two halves around the door/windows), floors
  const wall = (w, h, x, y, z, ry = 0) => { const m = BX(w, h, 0.25, wm, x, y, z, H); m.rotation.y = ry; return m; };
  wall(12, 6, 0, 3, -4); wall(8, 6, -6, 3, 0, Math.PI / 2); wall(8, 6, 6, 3, 0, Math.PI / 2); wall(12, 6, 0, 3, 4);
  const HW = H.children.slice(); const upper = BX(12, 0.25, 8, warmGrey(0x4a4540), 0, 3, 0, H); BX(12, 0.2, 8, std(0x3a2e26, { roughness: 0.6 }), 0, 0.1, 0, H);
  const lit = DAY ? (() => { const m = std(0x7d93a6, { metalness: 0.9, roughness: 0.07, emissive: 0x222e3a, emissiveIntensity: 0.5 }); m.userData.noclamp = true; return m; })() : std(0x2a2018, { emissive: 0xffb070, emissiveIntensity: 0.7 });
  const nOld = H.children.length;
  for (const [x, y] of [[-3.5, 1.6], [3.5, 1.6], [-3.5, 4.5], [0, 4.5], [3.5, 4.5]]) { PL(1.6, 1.4, lit, x, y, 4.14, H); BX(1.8, 0.12, 0.1, trim, x, y - 0.78, 4.2, H); BX(1.8, 0.12, 0.1, trim, x, y + 0.78, 4.2, H); }
  BX(1.2, 2.3, 0.1, std(0x2a3a48, { roughness: 0.5 }), 0, 1.15, 4.15, H); SP(0.06, steel(0xc8a060), 0.4, 1.1, 4.22, H, 8);
  // porch
  BX(5, 0.25, 2.4, warmGrey(0x5a5650), 0, 0.12, 5.3, H); for (const x of [-2.3, 2.3]) CY(0.1, 2.8, trim, x, 1.5, 6.3, H, 10); BX(5.2, 0.15, 2.6, warmGrey(0x3a3836), 0, 2.95, 5.3, H);
  const oldDress = H.children.slice(nOld);
  point(H, 0xffb070, 8, [0, 2.6, 5.4], 6);
  // roof (gable): two slabs, liftable
  const roof = new THREE.Group(); roof.position.y = 6; H.add(roof); const rm = std(0xffffff, { map: shingle, roughness: 0.8 });
  for (const s of [-1, 1]) { const r = BX(12.8, 0.12, 5.6, rm, 0, 1.46, s * 2.2, roof); r.rotation.x = s * 0.636; }   // v2.8: the two halves now meet at the ridge
  { const gab = new THREE.Shape(); gab.moveTo(-4.2, 0); gab.lineTo(4.2, 0); gab.lineTo(0, 3.1); gab.closePath(); for (const x of [-6, 6]) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(gab, { depth: 0.25, bevelEnabled: false }), wm); m.rotation.y = Math.PI / 2; m.position.set(x - 0.12, 0, 0); roof.add(m); } }
  BX(1, 2.4, 1, std(0x5a3a30, { roughness: 0.8 }), 3.5, 2.6, -1.5, roof);
  // garage + driveway + car
  BX(6, 4, 7, wm, 10, 2, 0.5, G); BX(6.4, 0.2, 7.4, rm, 10, 4.1, 0.5, G); BX(4.6, 3, 0.1, std(0x5a5650, { roughness: 0.6 }), 10, 1.5, 4.05, G);
  if (DAY) { const cc = DS.pbr("concrete_floor_02", 2.4, { color: 0xb4b2aa }); for (let k = 0; k < 3; k++) DS.wbox(5, 0.1, 2.44, cc, 10, 0.03, 5.25 + k * 2.47, G); RD.car(G, "sedan", 10, 7.0, "N", { color: RD.PAINT.teal, y: 0.08, q: 1 }); }   // poured slabs with joints
  else { { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 8), std(0x4a4640, { roughness: 0.8 })); m.rotation.x = -Math.PI / 2; m.position.set(10, 0.03, 8); G.add(m); } prop(mHatch, 3.9, 10, 8.5, 0, G); }
  // inside: a table with the router, a desk, a plant; the phone on the table
  const inside = new THREE.Group(); H.add(inside); if (DAY) { const wd = DS.pbr("oak_veneer_01", 0.9, { color: 0xb08c6c }); wd.userData.noclamp = true; DS.wbox(2, 0.035, 1, wd, -2, 0.9225, -1, inside); BX(1.86, 0.07, 0.86, std(0x5a4030), -2, 0.86, -1, inside); } else BX(2, 0.08, 1, std(0x5a4030), -2, 0.9, -1, inside); for (const [x, z] of [[-2.9, -1.4], [-1.1, -1.4], [-2.9, -0.6], [-1.1, -0.6]]) CY(0.04, 0.85, std(0x3a2a20), x, 0.47, z, inside, 6);
  const router = new THREE.Group(); router.position.set(-2.5, 0.94, -1.1); inside.add(router); RB(0.4, 0.07, 0.25, std(0x1e2228, { roughness: 0.4 }), 0, 0.035, 0, router, 0.02); for (const x of [-0.15, 0.15]) { const a = CY(0.012, 0.25, std(0x1e2228), x, 0.18, -0.1, router, 6); a.rotation.z = x * 2; } for (let i = 0; i < 4; i++) SP(0.008, glowT(0x40e0b0, 1.5), -0.1 + i * 0.06, 0.06, 0.126, router, 6);
  prop(mDesk, 1.6, 3, -2.8, 0, inside); prop(mChair, 0.7, 3, -1.8, Math.PI, inside, 0, "y"); prop(mPlant, 0.9, 5, 3, 0, inside, 0.2, "y");
  const phone = makeMapPhone(mPhone, inside, 0.16); phone.g.position.set(-1.5, 0.95, -0.9); phone.g.rotation.set(-Math.PI / 2, 0, 0.3);
  point(H, 0xffc890, 6, [-1, 2.6, -0.5], 7); point(H, 0xffc890, 4, [3, 2.6, -1.5], 6);
  const wifi = []; for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), ringM(0.0)); s.material.side = THREE.DoubleSide; s.position.copy(router.position).add(V3(0, 0.1, 0)); s.material.opacity = 0; inside.add(s); wifi.push(s); }
  const wifiAt = (t, on = 1) => wifi.forEach((s, k) => { const ph = (t * 0.4 + k / 6) % 1; s.scale.setScalar(0.3 + ph * 4.5); s.material.opacity = on * 0.07 * (1 - ph); });
  // weak satellite rays fading at the roof
  const rays = []; for (let i = 0; i < 4; i++) { const m = tubeBetween(V3(), V3(0, 1, 0), 0.04, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.cyan).multiplyScalar(1.3), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), G); rays.push(m); }
  const sky = [V3(-40, 80, -30), V3(30, 90, -50), V3(50, 70, 20), V3(-30, 95, 40)];
  const showRays = (on, toRoof = true) => rays.forEach((r, i) => { r.visible = on; const end = toRoof ? V3(-1.5 + i * 0.6, 8.2, -0.5) : V3(-1.5, 1.0, -0.9); r.set(sky[i], end); r.material.opacity = toRoof ? 0.6 : 0.25; });
  showRays(false);
  const tower = lattice(G, -60, -80, 30, { base: 3.5 });
  for (const [x, z] of [[-12, 8], [16, -10], [-16, -12], [22, 10], [-26, 6]]) oak(mOak, 9 + 3 * rnd(x), x, z, rnd(z) * 6, G, 0, "y");
  for (const x of [-30, 30]) { const lp = prop(mLamp, 6, x, 11.5, Math.PI / 2, G, 0, "y"); const b = new THREE.Box3().setFromObject(lp); const s = sprite(0xffb060, 1.4, 0.7, true); s.position.set(b.getCenter(V3()).x, b.max.y - 0.3, 13); G.add(s); point(G, 0xffa050, 30, [b.getCenter(V3()).x, b.max.y - 0.5, 13], 16); }
  if (DAY) { const HK = await import("./ch/houses_kit.js"); const ty = ["gable", "bungalow", "modern", "spanish"], wc = [0xc9c4b6, 0xa8b2ae, 0xb8a48c, 0xd2ccc0, 0x97a3ab], rc = [0x5a5552, 0x4a4d52, 0x6e5a4c]; const L = []; for (const [k, x] of [-62, -44, -25, 29, 47, 66].entries()) L.push({ x, z: -2, turn: 0, type: ty[k % 3], wall: wc[k % 5], roof: rc[k % 3], s: 1 });
    for (let k = 0; k < 9; k++) L.push({ x: -76 + k * 19, z: -44, turn: Math.PI, type: ty[(k * 3 + 1) % 4], wall: wc[(k + 2) % 5], roof: rc[(k + 1) % 3], s: 1 }); for (let k = 0; k < 11; k++) L.push({ x: -95 + k * 19, z: -72, turn: 0, type: ty[(k + 2) % 4], wall: wc[(k + 1) % 5], roof: rc[k % 3], s: 1 }); HK.townKit(G, L, () => 0); }
  else for (const [x, s] of [[-40, 1], [-24, 2], [28, 3], [44, 4]]) { const hg = new THREE.Group(); hg.position.set(x, 0, -2); G.add(hg); BX(10, 6, 8, wm, 0, 3, 0, hg); const r = new THREE.Mesh(new THREE.ConeGeometry(7.8, 3, 4), rm); r.rotation.y = Math.PI / 4; r.position.y = 7.5; r.scale.z = 0.75; hg.add(r); for (const wx of [-2.5, 2.5]) PL(1.5, 1.3, rnd(s * 3 + wx) < 0.7 ? lit : std(0x1a1e24), wx, 2, 4.02, hg); }
  skyRing(G, 320);
  // v2.2 warehouse re-skin (ch25): same footprint and cameras, the house's own meshes take corrugated steel + a standing-seam roof; porch out, loading dock and roller door in
  const corr = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = "#7c838b"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, "#6a7178"); gr.addColorStop(0.5, "#9aa2aa"); gr.addColorStop(1, "#6a7178"); g.fillStyle = gr; g.fillRect(x, 0, 32, h); } }, false); corr.repeat.set(3, 1);
  const wmI = std(0xffffff, { map: corr, roughness: 0.45, metalness: 0.6 }), rmI = std(0x5a6068, { roughness: 0.4, metalness: 0.7 }), litI = std(0x2a3440, { roughness: 0.2, metalness: 0.5 });
  const swaps = []; H.traverse((o) => { if (o.isMesh && (o.material === wm || o.material === rm || o.material === lit)) swaps.push([o, o.material]); });
  const porch = []; H.children.forEach((o) => { if (o.isMesh && o.position.z > 4.9 && o.position.z < 6.6) porch.push(o); });
  const dock = new THREE.Group(); H.add(dock); dock.visible = false; { const con = warmGrey(0x8a867e); BX(12.4, 1.2, 2.4, con, 0, 0.6, 5.3, dock); BX(4.2, 3.6, 0.14, wmI, -2.6, 3.0, 4.2, dock); BX(4.2, 3.6, 0.14, wmI, 2.6, 3.0, 4.2, dock);
    for (const x of [-4.6, -0.6, 0.6, 4.6]) BX(0.3, 0.5, 0.25, std(0xf5c518, { roughness: 0.6 }), x, 1.0, 6.55, dock); point(dock, 0xcfe0ff, 4, [0, 4.6, 6.5], 8); }
  let dress = null; if (DAY) { const DT = await import("./detail_sets.js"); dress = DT.dressHouse(H, roof, G); oldDress.forEach((o) => (o.visible = false)); }
  if (DAY) { const { Kit } = await import("./day_build.js"), K = new Kit(dock), S2 = (c, o) => std(c, o), dr = S2(0x5c6a74, { metalness: 0.4, roughness: 0.5 }), tr = S2(0x343a40, { metalness: 0.4, roughness: 0.5 }), rb = S2(0x17191b, { roughness: 0.9 }), gv = S2(0x9aa1a7, { metalness: 0.7, roughness: 0.4 }), yl = S2(0xc79a22, { roughness: 0.6 }), gls = S2(0x55707f, { metalness: 0.8, roughness: 0.1 });
    for (const x of [-2.9, 2.9]) { for (let i = 0; i < 22; i++) K.box(dr, 3.4, 0.146, 0.05 + 0.025 * (i % 2), x, 1.3 + i * 0.145, 4.31); for (const s of [-1, 1]) { K.box(tr, 0.16, 3.4, 0.2, x + s * 1.78, 2.85, 4.32); K.box(rb, 0.3, 0.9, 0.22, x + s * 1.2, 0.75, 6.6); K.box(yl, 0.12, 1.1, 0.12, x + s * 2.05, 1.75, 4.6); } K.box(tr, 3.9, 0.42, 0.42, x, 4.68, 4.38); K.box(gv, 4.3, 0.07, 1.5, x, 5.08, 4.95, 0, 0.08); for (const s of [-1, 1]) K.box(gv, 0.05, 0.05, 1.5, x + s * 2.0, 5.4, 4.8, 0, 0.5); K.box(gv, 3.4, 0.03, 1.8, x, 1.22, 5.6); }
    K.box(tr, 1.12, 2.25, 0.1, 0, 2.33, 4.2); K.box(S2(0x7a868e, { roughness: 0.5 }), 0.96, 2.1, 0.1, 0, 2.28, 4.23); K.box(gls, 0.4, 0.55, 0.02, 0, 2.85, 4.29); K.box(gv, 0.05, 0.2, 0.08, 0.36, 2.2, 4.3); for (let i = 0; i < 9; i++) { K.box(tr, 1.2, 0.62, 0.08, -5.2 + i * 1.3, 5.55, 4.16); K.box(gls, 1.08, 0.5, 0.04, -5.2 + i * 1.3, 5.55, 4.2); } K.box(gv, 12.6, 0.16, 0.18, 0, 5.98, 4.32); for (const x of [-6.0, 6.0]) K.box(gv, 0.13, 5.9, 0.12, x, 3.0, 4.28); for (let i = 0; i < 25; i++) K.box(yl, 0.25, 0.1, 0.02, -6 + i * 0.5, 1.1, 6.51); for (let i = 0; i < 4; i++) K.box(gv, 1.1, 0.05, 0.3, 6.75 + 0 * i, 0.25 + i * 0.27, 6.4 - i * 0.32); K.done(); }
  const pL = H.children.filter((o) => o.isPointLight && o.position.z > 5); const industrial = (on) => { pL.forEach((o) => (o.visible = !on)); if (dress) { dress.g.visible = dress.rg.visible = !on; oldDress.forEach((o) => (o.visible = false)); } swaps.forEach(([o, m0]) => { o.material = on ? (m0 === wm ? wmI : m0 === rm ? rmI : litI) : m0; }); porch.forEach((o) => (o.visible = !on)); dock.visible = on; };
  const setRoof = (k) => { upper.visible = k < 0.5; if (dress) { const o = k >= 0.5; dress.cut.visible = o; dress.gu.visible = !o; HW.forEach((m) => { m.scale.y = o ? 0.5 : 1; m.position.y = o ? 1.5 : 3; }); } roof.position.y = 6 + k * 7; roof.position.x = k * 6; roof.rotation.z = -k * 0.3; };
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a3020, hemi: 0.9, sun: 0.55, sunPos: [-60, 50, 50], ext: 40, amb: 0.1 });
  spot(G, 0x9ab8f0, 6, [-10, 14, 20], [0, 2, 0], { angle: 0.8, pen: 1 });
  const cams = { front: { p: V3(-10, 4, 26), l: V3(1, 3.5, 0), fov: 44 }, high: { p: V3(-14, 20, 18), l: V3(-1, 2, -0.5), fov: 44 }, inside: { p: V3(-6.5, 8.5, 6.5), l: V3(-2, 0.9, -1), fov: 42 },
    router: { p: V3(-1.3, 1.5, 0.4), l: V3(-2.4, 1.0, -1.1), fov: 40 }, phone: { p: V3(-1.4, 1.35, -0.75), l: V3(-1.5, 0.95, -0.9), fov: 38 }, tower: { p: V3(-44, 14, 30), l: V3(-60, 18, -80), fov: 40 } };
  return { S, G, H, roof, setRoof, router, wifiAt, phone, showRays, industrial, cams };
}

/* =========================== STATION: a ground monitoring station (radome, dish, a building) =========================== */
export async function station(name = "station") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 80, 360], env: 0.3, exp: 2.0, far: 700 }); const G = S.g;
  const [mHvac, mOak] = await Promise.all(["hvac", "oak2"].map(ctx.load)); fixTree(mOak);
  flat(900, 900, std(0xffffff, { map: grassTex(130), roughness: 0.95 }), 0, 0, 0, G); flat(70, 44, std(0xffffff, { map: gravelTex(14), roughness: 0.95 }), 0, 0.045, 2, G);
  let dish, head; if (DAY) { const DT = await import("./detail_sets.js"); dish = new THREE.Group(); dish.position.set(10, 0, -2); G.add(dish); head = new THREE.Group(); head.position.y = 5.6; head.rotation.x = -0.8; dish.add(head); DT.dishKit(head, dish); CY(0.08, 10, steel(), -16, 5, 6, G, 16); DT.stationKit(G, RD); oak(mOak, 10, -46, -52, 1, G, 0, "y"); oak(mOak, 9, 52, -60, 2, G, 0, "y"); }
  else {
  const dome = new THREE.Group(); dome.position.set(-8, 0, -4); G.add(dome); CY(4, 3, warmGrey(0x6a6660), 0, 1.5, 0, dome, 32); const dm = new THREE.Mesh(new THREE.SphereGeometry(4.6, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), std(0x7a766f, { roughness: 0.6 })); dm.position.y = 3.6; dome.add(dm);
  dish = new THREE.Group(); dish.position.set(10, 0, -2); G.add(dish); CY(0.6, 5, steel(0x7a8088), 0, 2.5, 0, dish, 16); head = new THREE.Group(); head.position.y = 5.4; head.rotation.x = -0.8; dish.add(head);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 16, 0, Math.PI * 2, 0, 0.62), std(0x77767a, { roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide })); bowl.rotation.x = Math.PI; bowl.position.y = 5; head.add(bowl);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; tubeBetween(V3(Math.cos(a) * 2.8, 1.2, Math.sin(a) * 2.8), V3(0, 3.6, 0), 0.05, steel(), head); } SP(0.25, std(0x3a3e44), 0, 3.6, 0, head, 12);
  const bld = new THREE.Group(); bld.position.set(0, 0, 10); G.add(bld); BX(14, 4, 6, warmGrey(0x5a5650), 0, 2, 0, bld); for (let i = 0; i < 5; i++) PL(1.6, 1.0, std(0x2a2018, { emissive: 0xffb070, emissiveIntensity: 0.7 }), -5 + i * 2.5, 2.3, 3.02, bld); prop(mHvac, 2, 4, 0, 0, bld, 4);
  CY(0.08, 10, steel(), -16, 5, 6, G, 8); const mastAnt = CY(0.3, 0.2, std(0xb8b0a0), -16, 10.1, 6, G, 20);
  for (let x = -30; x <= 30; x += 3) CY(0.05, 2.4, steel(0x7a8088), x, 1.2, 18, G, 6);
  for (let i = 0; i < 20; i++) oak(mOak, 8 + 4 * rnd(i), (rnd(i * 3) - 0.5) * 400, -40 - 140 * rnd(i * 7), rnd(i) * 6, G, 0, "y");
  }
  // up-link: a beam from the dish into the sky
  const up = tubeBetween(V3(10, 9, -6), V3(-60, 160, -160), 0.25, new THREE.MeshBasicMaterial({ color: new THREE.Color(C.cyan).multiplyScalar(1.3), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), G);
  const sat = sprite(0xbff6ff, 6, 0.9, true); sat.position.set(-60, 160, -160); G.add(sat);
  { const sky = new THREE.Mesh(new THREE.SphereGeometry(560, 48, 24), new THREE.MeshBasicMaterial({ map: canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#08112a"); gr.addColorStop(0.4, "#1a3058"); gr.addColorStop(0.5, "#4a6896"); gr.addColorStop(0.52, "#1a2438"); gr.addColorStop(1, "#0c1220"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, fog: false })); G.add(sky); }
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a2e24, hemi: 0.9, sun: 0.55, sunPos: [-80, 60, -60], ext: 60, amb: 0.1 });
  spot(G, 0xffc890, 10, [0, 10, 24], [0, 2, 6], { angle: 0.8, pen: 1 });
  const cams = { wide: { p: V3(-20, 10, 40), l: V3(2, 5, -2), fov: 46 }, dish: { p: V3(20, 4, 14), l: V3(10, 7, -2), fov: 46 }, dome: { p: V3(-18, 3, 10), l: V3(-8, 4, -4), fov: 44 }, up: { p: V3(16, 2, 10), l: V3(-20, 50, -60), fov: 56 } };
  return { S, G, up, dish, cams };
}
