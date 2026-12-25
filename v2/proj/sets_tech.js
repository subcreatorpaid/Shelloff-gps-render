/* How GPS Finds Your Location - tech sets: board (the open phone, mm), die (inside the GNSS chip: the correlators, room metres),
   canyon (downtown multipath, metres), control (the master control room, metres). */
import { THREE, V3, canvasTex, rnd, C, ctx, std, glow, RB, BX, CY, SP, flat, tube, sprite, prop, place, rr, newSet, cutM, clamp01, span, sm, lerp,
  PL, glowT, nlights, spot, point, steel, warmGrey, ringM, skyM, facade, liveTex, textPlane, haze, beam, brushedM } from "./look.js";
import { asphaltTex, paveTex, mark, fixTree, fixCars, makeMapPhone, dotMarker } from "./sets_city.js";
import { tubeBetween } from "./sets_space.js";

const markTex = (top, sub) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#1d2025"; g.fillRect(0, 0, w, h); g.fillStyle = "#6e747c"; g.font = "700 64px Inter"; g.fillText(top, 40, 120); g.font = "500 40px Inter"; g.fillText(sub, 40, 190); g.beginPath(); g.arc(60, 440, 16, 0, 7); g.fill(); });

/* =========================== BOARD: an open phone on a work mat (mm) =========================== */
export async function board(name = "board") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x101a2c, 180, 520], env: 0.34, exp: 1.9, far: 900 }); const D = S.g;
  const al = steel(0x8f969e, { roughness: 0.35 });
  const FW = 72, FL = 147, FH = 7.8;
  for (const s of [-1, 1]) { BX(2, FH, FL, al, s * (FW / 2 - 1), FH / 2, 0, D); BX(FW, FH, 2, al, 0, FH / 2, s * (FL / 2 - 1), D); }
  for (const s of [-1, 1]) { BX(2, 0.3, FL, cutM, s * (FW / 2 - 1), FH + 0.15, 0, D); BX(FW, 0.3, 2, cutM, 0, FH + 0.15, s * (FL / 2 - 1), D); }
  BX(FW - 4, 1, FL - 4, std(0x1a1e24, { roughness: 0.6 }), 0, 0.5, 0, D);
  RB(56, 4.2, 70, warmGrey(0x6c6964, { roughness: 0.5, metalness: 0.2 }), 0, 3.1, 24, D, 1.2);   // battery
  const pcbT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = "#16302a"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(210,170,110,.42)"; g.lineWidth = 2;
    for (let i = 0; i < 180; i++) { g.beginPath(); let x = rnd(i) * w, y = rnd(i * 3) * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { if (k % 2) x += (rnd(i * 7 + k) - 0.5) * 260; else y += (rnd(i * 9 + k) - 0.5) * 260; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 420; i++) { g.fillStyle = rnd(i * 11) < 0.5 ? "#c0a878" : "#2a2e33"; g.fillRect(rnd(i * 13) * w, rnd(i * 17) * h, 6, 3); } });
  const BY = 2.2; RB(62, 1.0, 60, std(0xffffff, { map: pcbT, roughness: 0.5, metalness: 0.1 }), 0, BY, -40, D, 0.4);
  const chipM = std(0x1d2025, { roughness: 0.34, metalness: 0.3 });
  const mk = (x, z, w, d, h, top, sub) => { const m = RB(w, h, d, std(0xffffff, { map: markTex(top, sub), roughness: 0.34, metalness: 0.3 }), x, BY + 0.5 + h / 2, z, D, 0.3); return m; };
  // the parts the film names: main processor (with the GNSS engine), a separate GNSS front end, the crystal (TCXO), IMU, compass, Wi-Fi/cell
  const M = { soc: V3(-6, BY + 2, -46), gnss: V3(18, BY + 1.4, -24), tcxo: V3(24, BY + 1, -14), imu: V3(-20, BY + 1.2, -22), mag: V3(-24, BY + 1, -32), wifi: V3(18, BY + 1.4, -58), ant: V3(30, 5, -66) };
  mk(M.soc.x, M.soc.z, 20, 20, 1.4, "SOC", "A1-0817"); mk(M.gnss.x, M.gnss.z, 7, 7, 1.0, "GNSS", "L1 L5"); mk(M.imu.x, M.imu.z, 4, 4, 0.9, "IMU", "6-AXIS"); mk(M.mag.x, M.mag.z, 2.6, 2.6, 0.7, "MAG", "3-AX"); mk(M.wifi.x, M.wifi.z, 9, 8, 1.0, "RF", "WIFI/BT");
  const tc = RB(3.2, 1.0, 2.5, steel(0x6f747b, { roughness: 0.45 }), M.tcxo.x, BY + 1.0, M.tcxo.z, D, 0.2);
  { const DT = await import("./detail_sets.js"); DT.boardKit(D, M, BY); }   // v2.8: real layout instead of scattered boxes
  if (0) for (let i = 0; i < 24; i++) { const x = -27 + rnd(i * 3) * 54, z = -68 + rnd(i * 5) * 52; if (Object.values(M).some((p) => Math.abs(p.x - x) < 12 && Math.abs(p.z - z) < 12)) continue;
    const s = 1.5 + rnd(i * 7) * 4; BX(s, 0.6 + rnd(i) * 0.8, s * (0.6 + rnd(i * 9) * 0.8), i % 5 ? chipM : steel(0x5d636b, { roughness: 0.5 }), x, BY + 0.8, z, D); }
  if (0) for (let i = 0; i < 140; i++) BX(0.6, 0.35, 0.3, rnd(i) < 0.6 ? std(0x8a7a5a, { roughness: 0.5 }) : std(0x2b2f35), -28 + rnd(i * 21) * 56, BY + 0.6, -68 + rnd(i * 23) * 56, D);
  // the GNSS antenna: a metal strip in the frame's top corner + a flex trace down to the GNSS chip
  const antM = std(0xc8a060, { metalness: 0.9, roughness: 0.3, emissive: 0x30c0d0, emissiveIntensity: 0 });
  BX(18, 3.2, 0.6, antM, 24, 4.4, -72.2, D); BX(0.6, 3.2, 10, antM, 34.4, 4.4, -66, D);
  const feed = tube([V3(28, 3.4, -70), V3(26, 3.2, -50), V3(22, BY + 1.0, -32), V3(19, BY + 1.2, -27)], 0.35, std(0xc8845a, { metalness: 0.8, roughness: 0.35 }), D);
  // camera module + speaker for realism
  for (const [x, z] of [[-21.5, -63]]) { RB(14, 4, 13.6, chipM, x, 3, z, D, 2); for (const [a, b] of [[-3.4, -3.2], [3.4, -3.2], [-3.4, 3.4]]) { CY(2.8, 4.5, std(0x2e3238, { roughness: 0.6, metalness: 0.5 }), x + a, 3.4, z + b, D, 32); CY(2.0, 4.52, std(0x15181c, { roughness: 0.55, metalness: 0.3 }), x + a, 3.42, z + b, D, 32); CY(1.35, 4.6, std(0x0b0d14, { roughness: 0.35 }), x + a, 3.5, z + b, D, 32); } }
  // work mat, lid, screws, tweezers
  const mat = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = "#2a3444"; g.fillRect(0, 0, w, h); g.strokeStyle = "#344052"; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }); mat.repeat.set(4, 4);
  BX(500, 2, 500, std(0xffffff, { map: mat, roughness: 0.85 }), 0, -1.2, 0, D);
  const lid = RB(FW, 1.2, FL, std(0x2e3644, { roughness: 0.4, metalness: 0.3 }), 78, 0.6, -50, D, 4); lid.rotation.y = 0.3;
  { const lg = new THREE.Group(); lg.position.copy(lid.position); lg.rotation.copy(lid.rotation); D.add(lg); const cu = std(0xb8713c, { metalness: 0.9, roughness: 0.35 }), dkk = std(0x1f242b, { roughness: 0.6 }); for (let i = 0; i < 15; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(9.5 + i * 0.85, 0.36, 8, 120), cu); t.rotation.x = Math.PI / 2; t.position.set(0, 0.85, 6); t.receiveShadow = true; lg.add(t); } CY(8.6, 0.3, dkk, 0, 0.75, 6, lg, 64); RB(2.4, 0.3, 40, dkk, 0, 0.8, -28, lg, 0.1); for (const s of [-1, 1]) { RB(1.4, 1.1, FL - 8, std(0x3a4454, { roughness: 0.5 }), s * 34.4, 1.0, 0, lg, 0.4); for (let i = 0; i < 6; i++) RB(2.6, 0.9, 1.6, steel(0x8f969e), s * 32.4, 1.0, -58 + i * 23, lg, 0.3); } RB(58, 0.25, 20, std(0x2b3038, { roughness: 0.7 }), 0, 0.75, 52, lg, 0.1); }   // v2.8: the inside of the back cover: charging coil, clips, seal
  for (let i = 0; i < 6; i++) CY(0.8, 2.5, steel(0x9aa1a8), -50 + rnd(i) * 12, 1.0, 40 + rnd(i * 3) * 20, D, 12);
  const tw = new THREE.Group(); tw.position.set(-62, 1, -30); tw.rotation.y = 0.4; D.add(tw); BX(1.6, 1.2, 110, steel(0x9aa1a8), -1.5, 0, 0, tw).rotation.y = 0.02; BX(1.6, 1.2, 110, steel(0x9aa1a8), 1.5, 0, 0, tw).rotation.y = -0.02;
  nlights(D, { sky: 0x4a62a0, ground: 0x182030, hemi: 0.85, sun: 0.8, sunPos: [-60, 120, 80], ext: 120, amb: 0.08 });
  spot(D, 0x8fb0e8, 11000, [-80, 50, -120], [0, 0, -30], { angle: 0.5, pen: 1 });
  spot(D, 0xffd8b0, 9000, [60, 90, 60], [0, 0, -20], { angle: 0.45, pen: 1 });
  const hl = spot(D, 0xffc080, 0, [0, 60, 0], [0, 0, 0], { angle: 0.1, pen: 0.5 }); const halo = sprite(0xffc080, 14, 0, true); D.add(halo);
  const highlight = (key, k = 1) => { const p = M[key]; hl.position.set(p.x, 60, p.z); hl.target.position.copy(p); hl.target.updateMatrixWorld(); hl.intensity = 22000 * k; halo.position.copy(p).add(V3(0, 1, 0)); halo.material.depthTest = false; halo.material.opacity = 0.1 * k; };
  const signal = (k) => { antM.emissiveIntensity = 0.8 * k; };
  // signal sparks flowing from antenna down the feed
  const sparks = []; const fc = new THREE.CatmullRomCurve3([V3(28, 3.6, -70), V3(26, 3.4, -50), V3(22, BY + 1.2, -32), V3(19, BY + 1.4, -27)]);
  for (let k = 0; k < 6; k++) { const s = sprite(C.cyan, 2.2, 0.9, true); D.add(s); s.visible = false; sparks.push(s); }
  const flow = (t, on = 1) => sparks.forEach((s, k) => { s.visible = on > 0; s.position.copy(fc.getPointAt((((t * 0.5 + k / 6) % 1) + 1) % 1)); });
  const cams = { hero: { p: V3(52, 62, 28), l: V3(10, 0, -30), fov: 38 }, wide: { p: V3(70, 140, 110), l: V3(0, 0, -5), fov: 40 }, gnss: { p: V3(36, 22, -6), l: V3(18, 2, -24), fov: 34 },
    ant: { p: V3(10, 22, -40), l: V3(28, 4, -68), fov: 38 }, soc: { p: V3(14, 30, -26), l: V3(-6, 2, -46), fov: 36 }, sensors: { p: V3(-2, 22, -6), l: V3(-22, 2, -27), fov: 34 }, tcxo: { p: V3(38, 18, 2), l: V3(23, 1.5, -15), fov: 34 }, low: { p: V3(40, 9, -4), l: V3(16, 3, -28), fov: 40 } };
  return { S, D, M, highlight, signal, flow, cams };
}

/* =========================== DIE: inside the GNSS chip - a hall of correlator lanes (room metres) =========================== */
export async function die(name = "die") {
  const S = newSet(name, { bg: 0x0c1424, fog: [0x0c1424, 30, 140], env: 0.3, exp: 1.9, far: 300 }); const G = S.g;
  // floor: the die surface (dark copper grid), walls = metal stack cut faces with orange edges
  const dieT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = "#1c2430"; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) { g.fillStyle = i % 4 ? "rgba(160,120,80,.20)" : "rgba(200,150,90,.38)"; g.fillRect(i * 16, 0, 3, h); g.fillRect(0, i * 16, w, 2); } for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(90,180,214,.25)"; g.fillRect(rnd(i) * w, rnd(i * 3) * h, 8, 8); } }); dieT.repeat.set(8, 8);
  flat(300, 300, std(0xffffff, { map: dieT, roughness: 0.45, metalness: 0.6 }), 0, 0, 0, G);
  for (const s of [-1, 1]) { BX(120, 12, 2, steel(0x6f767e, { roughness: 0.5 }), 0, 6, s * 16, G); BX(120, 0.25, 2.1, cutM, 0, 12.1, s * 16, G); for (let k = 0; k < 6; k++) BX(120, 0.15, 2.05, std(0xc08a50, { metalness: 0.9, roughness: 0.35 }), 0, 1.5 + k * 1.8, s * 16, G); }
  // lanes: each one a long strip of tiles (the satellite's code pattern) with a reference strip sliding beside it
  const N = 1023 / 31 | 0, codeBits = (seed, n) => Array.from({ length: n }, (_, i) => (rnd(seed * 97 + i * 13) < 0.5 ? 1 : 0));
  const lanes = []; const tileG = new THREE.BoxGeometry(0.9, 0.25, 0.9);
  for (let L = 0; L < 4; L++) { const z = -9 + L * 6; const g = new THREE.Group(); g.position.z = z; G.add(g);
    const bits = codeBits(L + 1, 60); const sig = new THREE.Group(), ref = new THREE.Group(); g.add(sig, ref);
    const onM = glowT(C.cyan, 1.0), offM = std(0x223040, { roughness: 0.5, metalness: 0.4 }), rOn = glowT(C.orange, 1.0), rOff = std(0x3a2a24, { roughness: 0.5 });
    bits.forEach((b, i) => { const m = new THREE.Mesh(tileG, b ? onM : offM); m.position.set(-30 + i, 0.15, -1.1); sig.add(m); const r = new THREE.Mesh(tileG, b ? rOn : rOff); r.position.set(-30 + i, 0.15, 1.1); ref.add(r); });
    BX(62, 0.1, 4.2, std(0x141a22, { roughness: 0.6 }), 0, 0.02, 0, g);
    const meter = new THREE.Group(); meter.position.set(34, 0, 0); g.add(meter); BX(2.4, 0.4, 3.6, steel(0x5a6068), 0, 0.2, 0, meter); const bar = BX(1.6, 1, 1.6, glowT(C.cyan, 1.3), 0, 0.9, 0, meter);
    lanes.push({ g, sig, ref, bar, slide: (dx, match) => { ref.position.x = dx; rOn.color.set(match > 0.8 ? new THREE.Color(C.cyan).multiplyScalar(1.25) : new THREE.Color(C.orange)); onM.color.set(new THREE.Color(C.cyan).multiplyScalar(match > 0.8 ? 1.25 : 0.8)); bar.scale.y = match; bar.position.y = 0.4 + match * 4; bar.material.color.set(match > 0.8 ? new THREE.Color(C.cyan).multiplyScalar(1.6) : new THREE.Color(0x3a6070)); } }); }
  // the correlation peak screen at the end of the hall
  const scr = liveTex(1024, 512); const peak = (k = 1, at = 0.6) => scr.paint("p" + k + at, (g, w, h) => { g.fillStyle = "#0b1422"; g.fillRect(0, 0, w, h); g.strokeStyle = "#2a3a50"; g.lineWidth = 2; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = C.cyan; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= w; x += 4) { const u = x / w; let y = 0.12 * rnd(Math.floor(x / 4)) ; const d = Math.abs(u - at); if (d < 0.04) y += k * (1 - d / 0.04); g.lineTo(x, h - 40 - y * (h - 100)); } g.stroke(); g.fillStyle = "#8aa0b0"; g.font = "600 34px Inter"; g.fillText("MATCH", 30, 50); });
  const sp = PL(16, 8, glowT(0xffffff, 0.85, { map: scr }), 0, 7, -14.4, G); peak(1, 0.6);   // v2.6: 0.6 in front of the wall, was buried in it at some angles
  nlights(G, { sky: 0x4a62a0, ground: 0x182030, hemi: 0.9, sun: 0.6, sunPos: [20, 40, 30], ext: 60, amb: 0.08 });
  spot(G, 0xffd8b0, 1400, [-10, 30, 20], [0, 0, 0], { angle: 0.6, pen: 1 }); point(G, 0x5bb4d6, 120, [0, 8, 0], 40);
  haze(G, 14, [-40, 40, 1, 10, -14, 14], 0x8fa8c8, 10, 0.03);
  const cams = { hall: { p: V3(-40, 9, 0), l: V3(10, 1, 0), fov: 50 }, lane: { p: V3(-8, 4, 6), l: V3(4, 0.2, -3), fov: 40 }, meter: { p: V3(28, 6, 9), l: V3(34, 1.5, 0), fov: 44 }, screen: { p: V3(0, 6, 10), l: V3(0, 6.5, -15), fov: 50 }, top: { p: V3(0, 40, 14), l: V3(0, 0, 0), fov: 50 } };
  return { S, G, lanes, peak, cams };
}

/* =========================== CANYON: downtown towers, reflected signals (metres) =========================== */
import * as RD from "./day_roads.js";
import { DAY } from "./day.js";
export async function canyon(name = "canyon") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 60, 360], env: 0.3, exp: 2.0, far: 700 }); const G = S.g;
  const [mLamp, mSedan, mHatch, mPhone] = await Promise.all(["streetlamp", "sedan", "hatch", "phone"].map(ctx.load)); fixCars(mHatch, null);
  flat(800, 800, std(0xffffff, { map: asphaltTex(80), roughness: 0.55, metalness: 0.15 }), 0, 0, 0, G);
  if (DAY) { const DS = await import("./day_street.js"), pv = DS.pbr("square_concrete_pavers", 1.6, { color: 0xb4b4b0 }); for (const s of [-1, 1]) DS.wbox(400, 0.15, 6, pv, 0, 0.075, s * 10.1, G); }   // v2.7: pavers at real size (they were stretched into streaks)
  else for (const s of [-1, 1]) flat(400, 6, std(0xffffff, { map: paveTex(40), roughness: 0.8 }), 0, 0.15, s * 10, G);
  if (DAY) { RD.strip(G, 400, 14, RD.asphalt({ axis: "x", half: 7, lanes: [-5.1, -1.9, 1.9, 5.1], grit: 0.25 }), 0, 0.02, 0); const cb = std(0x9c9a94, { roughness: 0.9 }); for (const s of [-1, 1]) BX(400, 0.17, 0.28, cb, 0, 0.085, s * 7.1, G);
    RD.marks(G, RD.paint("yellow", 0.4), 0.03, [[0, -0.13, 400, 0.11], [0, 0.13, 400, 0.11]]); RD.marks(G, RD.paint("white", 0.6), 0.03, RD.dashes(-200, 200, 3, 6, (x, l) => [x, 0, l, 0.12]).flatMap(([x, , w, d]) => [[x, -3.5, w, d], [x, 3.5, w, d]])); }
  else for (let x = -200; x < 200; x += 9) BX(4, 0.01, 0.15, mark, x, 0.03, 0, G);
  const glassM = std(0x1a2a3c, { roughness: 0.08, metalness: 0.9, envMapIntensity: 1.2 });
  const towers = [];
  if (DAY) { const DS = await import("./day_street.js"); const faces = [DS.pbr("concrete_tile_facade", 3), DS.pbr("rectangular_facade_tiles_02", 3), DS.pbr("red_brick_03", 2.4), DS.pbr("plastered_wall_03", 3)];
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = -110 + i * 26 + rnd(i + s) * 4, w = 20 + 4 * rnd(i * 3), hgt = 60 + 70 * rnd(i * 7 + s); const glass = (s < 0 && i === 4) || (i + (s > 0)) % 3 === 0;
      towers.push(glass ? DS.glassTower(G, { x, z: s * 22, w, d: 18, h: Math.max(hgt, s < 0 && i === 4 ? 110 : 0) }) : DS.building(G, { x, z: s * 22, w, d: 18, floors: Math.round((hgt - 4.6) / 3.4), face: faces[(i + (s > 0 ? 2 : 0)) % 4], facing: -s, seed: i })); }
    for (const s of [-1, 1]) { RD.strip(G, 400, 11, RD.asphalt({ axis: "x", c: s * 40.5, half: 5.5, lanes: [s * 40.5 - 2.7, s * 40.5 + 2.7] }), 0, 0.02, s * 40.5); RD.marks(G, RD.paint("yellow", 0.5), 0.03, RD.dashes(-200, 200, 3, 9, (x, l) => [x, s * 40.5, l, 0.12])); for (const z of [33.2, 47.8]) DS.wbox(400, 0.15, 3.4, DS.pbr("square_concrete_pavers", 1.6, { color: 0xb4b4b0 }), 0, 0.075, s * z, G);   // v2.8: the blocks behind, seen from above
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const q = rnd(i * 5.3 + r * 11 + s * 3), w = 21 + 4 * q, x = -112 + i * 26.5, z = s * (59.5 + r * 27), hg = 30 + 85 * rnd(i * 9.1 + r * 7 + s) ** 1.6; if (q < 0.25) DS.glassTower(G, { x, z, w, d: 19, h: hg + 25 }); else DS.building(G, { x, z, w, d: 19, floors: Math.max(5, Math.round(hg / 3.4)), face: faces[(i + r) % 4], facing: -s, seed: i + r * 9, lod: 2 }); } }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r = 260 + 80 * rnd(i * 3), w = 24 + 20 * rnd(i), hh = 40 + 110 * rnd(i * 5) ** 1.5; if (Math.abs(Math.sin(a) * r) < 140 && Math.abs(Math.cos(a) * r) < 160) continue; if (i % 4 === 1) DS.glassTower(G, { x: Math.cos(a) * r, z: Math.sin(a) * r, w, d: w, h: hh }); else DS.building(G, { x: Math.cos(a) * r, z: Math.sin(a) * r, w, d: w, floors: Math.max(5, Math.round((hh - 4.6) / 3.4)), face: faces[i % 4], facing: Math.sin(a) > 0 ? -1 : 1, seed: i, lod: 2 }); } }
  else for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = -110 + i * 26 + rnd(i + s) * 4, w = 20 + 4 * rnd(i * 3), hgt = 60 + 70 * rnd(i * 7 + s); const glass = (i + (s > 0)) % 3 === 0;
    const m = BX(w, hgt, 18, glass ? glassM : facade(i * 11 + (s > 0 ? 5 : 0), 8, Math.round(hgt / 4)), x, hgt / 2, s * 22, G); towers.push(m); }
  for (let x = -120; x < 120; x += 24) for (const s of [-1, 1]) { const lp = prop(mLamp, 7, x, s * 8, s > 0 ? -Math.PI / 2 : Math.PI / 2, G, 0, "y"); const b = new THREE.Box3().setFromObject(lp); const sprt = sprite(0xffb060, 1.4, 0.7, true); sprt.position.set(b.getCenter(V3()).x, b.max.y - 0.3, s * 6); G.add(sprt); point(G, 0xffa050, 30, [b.getCenter(V3()).x, b.max.y - 0.5, s * 6], 18); }
  if (DAY) for (const [t, x, z, c] of [["sedan", -20, -1.9, "navy"], ["suv", 14, 1.9, "slate"], ["sedan", 40, 1.9, "silver"], ["van", -34, 5.1, "white"], ["suv", 66, -5.1, "graphite"], ["sedan", -56, -5.1, "teal"], ["suv", 92, 5.1, "silver"], ["sedan", 24, -5.1, "slate"]]) RD.car(G, t, x, z, z > 0 ? "E" : "W", { color: RD.PAINT[c], y: 0.02 });
  else { prop(mSedan, 4.7, -20, -3, Math.PI / 2, G); prop(mHatch, 3.9, 14, 3, -Math.PI / 2, G); prop(mSedan, 4.7, 40, 3, -Math.PI / 2, G); }
  // receiver on the sidewalk; a direct ray (blocked) and a bounced ray off the glass tower
  const RX = V3(4, 1.4, 9.2); const dot = dotMarker(G, { r: 0.5, acc: 3 }); dot.at(RX.x, RX.z, 3);
  const ghost = dotMarker(G, { r: 0.5, acc: 6 }); ghost.at(RX.x + 22, RX.z + 4, 6); ghost.traverse((o) => { if (o.material && o.material.color) o.material = o.material.clone(); }); ghost.visible = false;
  const SAT = V3(-120, 220, 160), HIT = V3(-2, 70, -13);   // glass face of the tower across
  const ray = (col, op = 0.8, r = 0.25) => tubeBetween(V3(), V3(0, 1, 0), r, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.3), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), G);
  const direct = ray(C.cyan), blocked = ray(0x5a6a80, 0.35, 0.18), in1 = ray(C.orange), out1 = ray(C.orange);
  const showRays = ({ dir = 0, block = 0, bounce = 0 } = {}) => { direct.visible = !!dir; blocked.visible = !!block; in1.visible = out1.visible = !!bounce; direct.set(SAT, RX); blocked.set(SAT, V3(-30, 90, 18)); in1.set(SAT.clone().add(V3(60, 0, -200)), HIT); out1.set(HIT, RX); };
  showRays();
  const phone = makeMapPhone(mPhone, G, 0.16); phone.g.position.copy(RX); phone.g.rotation.set(-0.5, 0.4, 0);
  nlights(G, { sky: 0x6f8ac0, ground: 0x2a2e24, hemi: 0.9, sun: 0.5, sunPos: [-60, 120, 40], ext: 120, amb: 0.1 });
  for (const [x, z, ry] of [[0, -400, 0]]) { const m = PL(1200, 500, skyM, x, 150, z, G); m.rotation.y = ry; }
  haze(G, 18, [-120, 120, 2, 30, -12, 12], 0x8fa6c8, 26, 0.03);
  const cams = { street: { p: V3(-40, 2, 2), l: V3(20, 14, 0), fov: 56 }, up: { p: V3(8, 1.8, 6), l: V3(-6, 60, -10), fov: 66 }, high: { p: V3(-70, 175, 4), l: V3(14, 0, 4), fov: 46 }, rx: { p: V3(10, 3.5, 3), l: V3(4, 1.4, 9.2), fov: 40 }, wide: { p: V3(70, 24, 4), l: V3(-10, 30, -2), fov: 52 } };
  return { S, G, dot, ghost, showRays, phone, cams, RX };
}

/* =========================== CONTROL: the master control room (metres) =========================== */
export async function control(name = "control") {
  const S = newSet(name, { bg: 0x0c1424, fog: null, env: 0.3, exp: 1.9, far: 200 }); const G = S.g;
  const [mDesk, mChair, mPlant, mPend] = await Promise.all(["desk", "officechair", "plant", "pendant"].map(ctx.load));
  const carpet = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#1e2632"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${40 + 20 * rnd(i)},${50 + 20 * rnd(i)},${64 + 20 * rnd(i)},.35)`; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 2, 2); } }); carpet.repeat.set(8, 6);
  flat(40, 24, std(0xffffff, { map: carpet, roughness: 0.95 }), 0, 0, 0, G);
  const wallM = warmGrey(0x3a3e46); BX(40, 6, 0.3, wallM, 0, 3, -12, G); BX(0.3, 6, 24, wallM, -20, 3, 0, G); BX(0.3, 6, 24, wallM, 20, 3, 0, G); BX(40, 0.3, 24, std(0x2a2e36), 0, 6, 0, G);
  // a video wall: orbit plot, a world map with station dots, clock-error graphs
  const vw = liveTex(2048, 640); const paintWall = (hl = -1) => vw.paint("w" + hl, (g, w, h) => { g.fillStyle = "#081018"; g.fillRect(0, 0, w, h);
    // panel 1: orbits
    g.save(); g.translate(330, 320); g.strokeStyle = "rgba(91,180,214,.5)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(0, 0, 260, 90, (i / 6) * Math.PI, 0, 7); g.stroke(); } g.fillStyle = "#2a4a6a"; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill();
    for (let i = 0; i < 24; i++) { const a = i * 1.7, r = 1; g.fillStyle = i === hl ? C.orange : "#e9edf0"; g.beginPath(); g.arc(Math.cos(a) * 260 * Math.cos((i % 6) / 6 * Math.PI) - Math.sin(a) * 90 * Math.sin((i % 6) / 6 * Math.PI), Math.cos(a) * 260 * Math.sin((i % 6) / 6 * Math.PI) + Math.sin(a) * 90 * Math.cos((i % 6) / 6 * Math.PI), i === hl ? 12 : 7, 0, 7); g.fill(); } g.restore();
    // panel 2: map with stations
    g.fillStyle = "#0e1a2a"; g.fillRect(700, 40, 640, 560); g.fillStyle = "#1e3048"; for (let i = 0; i < 260; i++) { const x = 700 + rnd(i) * 640, y = 80 + rnd(i * 3) * 480; if (Math.sin(x * 0.01) + Math.cos(y * 0.013) > 0.4) g.fillRect(x, y, 22, 14); }
    for (let i = 0; i < 16; i++) { g.fillStyle = C.cyan; g.beginPath(); g.arc(720 + rnd(i * 5) * 600, 80 + rnd(i * 9) * 480, 8, 0, 7); g.fill(); }
    // panel 3: clock error lines
    g.strokeStyle = "#2a3a50"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(1400, 120 + k * 130); g.lineTo(2000, 120 + k * 130); g.stroke(); g.strokeStyle = k === 1 && hl >= 0 ? C.orange : "#5bb4d6"; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= 600; x += 10) g.lineTo(1400 + x, 120 + k * 130 - 20 * Math.sin(x * 0.02 + k) - (k === 1 && hl >= 0 ? x * 0.08 : 0)); g.stroke(); g.strokeStyle = "#2a3a50"; g.lineWidth = 2; } });
  paintWall(); const wall = PL(16, 5, glowT(0xffffff, 0.8, { map: vw }), 0, 3.2, -11.8, G);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = -7.5 + i * 5, z = -4 + r * 5; const dk = prop(mDesk, 2.2, x, z, 0, G); dk.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setHex(0x5c564e); } }); if (DAY) dk.visible = false; prop(mChair, DAY ? 1.12 : 0.8, x + (DAY ? 0.3 * (rnd(i * 3 + r) - 0.5) : 0), z + 1.0, Math.PI, G, 0, "y");
    for (const dx of [-0.5, 0.5]) { const sc = liveTex(256, 160); sc.paint("s", (g, w, h) => { g.fillStyle = "#0b1422"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5bb4d6"; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < w; x += 6) g.lineTo(x, 80 + 30 * Math.sin(x * 0.05 + i + r + dx)); g.stroke(); }); const m = PL(0.62, 0.38, glowT(0xffffff, 0.75, { map: sc }), x + dx * 1.3, 1.12, z - 0.3, G); BX(0.66, 0.42, 0.03, std(0x15181c), x + dx * 1.3, 1.12, z - 0.32, G); } }
  if (!DAY) for (let i = 0; i < 4; i++) { const p = prop(mPend, 0.6, -9 + i * 6, 0, 0, G, 4.6, "y"); point(G, 0xffd0a0, 6, [-9 + i * 6, 4.2, 0], 9); }
  prop(mPlant, 1.2, 18, -10, 0, G, 0, "y"); prop(mPlant, 1.2, -18, 10, 0, G, 0, "y");
  nlights(G, { sky: 0x5a72b0, ground: 0x283040, hemi: 1.2, sun: 0.5, sunPos: [5, 10, 8], ext: 20, amb: 0.12 }); point(G, 0x5bb4d6, 20, [0, 3, -9], 16); spot(G, 0xffd8b0, 60, [10, 5.8, 8], [0, 0, -4], { angle: 0.9, pen: 1 });
  if (DAY) { const DT = await import("./detail_sets.js"); DT.controlKit(G); for (const [x, z] of [[-9, -5], [0, -5], [9, -5], [-9, 4], [0, 4], [9, 4]]) point(G, 0xeaf0f6, 20, [x, 3.7, z], 15); S.view.exp = 2.2; S.view.bg = 0x20262e; }   // v2.8
  const cams = { room: { p: V3(12, 3.4, 10), l: V3(-2, 2, -8), fov: 50 }, wall: { p: V3(0, 2.6, 2), l: V3(0, 3.2, -12), fov: 52 }, desk: { p: V3(-6, 1.6, 0.6), l: V3(-8, 1.1, -4.5), fov: 44 } };
  return { S, G, paintWall, cams };
}
