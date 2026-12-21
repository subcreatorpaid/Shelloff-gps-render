/* v2.3 PREMIUM GRID YARD (daylight only) - the timing set's substation and equipment shelter rebuilt at real scale (metres),
   in the same language as the pilot hero scenes: Poly Haven CC0 PBR surfaces with world-size UVs, galvanised angle-iron lattice,
   ribbed porcelain, radiator fins, catenary conductors, chain-link with an alpha mesh, concrete plinths and firewalls.
   No brands, no people. Everything is static geometry shared through a few materials, so it stays cheap on the T500. */
import { THREE, V3, BX, CY, SP, steel, std, tube, canvasTex, rnd, lerp, C, glowT } from "./look.js";
import { pbr, wbox } from "./day_street.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const GL = new GLTFLoader(); const gcache = {}; const ph = (id) => (gcache[id] ??= GL.loadAsync(`ph/${id}/${id}.gltf`));
const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
function wflat(w, d, mat, x, y, z, p) { const g = new THREE.PlaneGeometry(w, d); const uv = g.attributes.uv, t = mat.userData.tile || 1; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / t, uv.getY(i) * d / t);
  const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m; }
// an L-section angle iron between two points
function member(a, b, w, m, p) { const d = b.clone().sub(a), L = d.length(); const g = new THREE.Group(); g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); p.add(g);
  sh(BX(w, L, w * 0.18, m, 0, 0, -w * 0.41, g)); sh(BX(w * 0.18, L, w, m, -w * 0.41, 0, 0, g)); return g; }
// a round bar / pipe between two points
function rod(a, b, r, m, p, seg = 10) { const d = b.clone().sub(a), L = d.length(); const c = sh(CY(r, L, m, 0, 0, 0, p, seg)); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return c; }

/* ---------- materials ---------- */
const M = {};
function mats() { if (M.ok) return M; M.ok = 1;
  M.galv = steel(0xa3aaaf, { metalness: 0.85, roughness: 0.46 });
  M.tank = std(0x7c868c, { metalness: 0.35, roughness: 0.48 });                 // ANSI-grey painted transformer steel
  M.tankDk = std(0x5d666c, { metalness: 0.35, roughness: 0.55 });
  M.porc = std(0x7a4430, { roughness: 0.22, metalness: 0.0 });                   // glazed brown porcelain
  M.porcG = std(0x8f9894, { roughness: 0.3, metalness: 0.0 });                   // grey polymer insulator
  M.alu = steel(0xc4c9ce, { metalness: 0.9, roughness: 0.28 });
  M.cond = std(0x6f757a, { metalness: 0.7, roughness: 0.45 });
  M.conc = pbr("concrete_floor_02", 3, { color: 0xd8d4cc });
  M.wall = pbr("plastered_wall_03", 2, { color: 0xcdd0d2 });
  M.plate = pbr("metal_plate", 1.5, { color: 0x9aa0a4, metalness: 0.6 });
  M.brick = pbr("red_brick_03", 2.2);
  M.grav = pbr("gravel_floor", 2.2, { color: 0xa9a399 });
  M.grass = pbr("grass_medium_01", 4, { color: 0xb8c4a0 });
  M.roof = pbr("asphalt_02", 3, { color: 0x6c6e72 });
  M.dark = std(0x24282d, { roughness: 0.5, metalness: 0.3 });
  M.yellow = std(0xd8b020, { roughness: 0.5 });
  // chain-link: diamond wire mesh on an alpha texture
  const t = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = "rgba(200,205,210,1)"; g.lineWidth = 7; g.beginPath();
    g.moveTo(0, h / 2); g.lineTo(w / 2, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h); g.closePath(); g.stroke(); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; M.chainTex = t;
  return M; }
const chain = (w, h) => { const t = M.chainTex.clone(); t.needsUpdate = true; t.repeat.set(w / 0.06, h / 0.06);
  return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.45, transparent: false, side: THREE.DoubleSide, metalness: 0.8, roughness: 0.4, color: 0xb0b6bb }); };

/* ---------- parts ---------- */
// a porcelain bushing / post insulator: core plus ribbed sheds
function insulator(p, x, y, z, H = 1.4, r = 0.09, mat = M.porc, n) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  sh(CY(r * 0.75, H, mat, 0, H / 2, 0, g, 12)); n = n ?? Math.round(H / 0.11);
  const shed = new THREE.CylinderGeometry(r * 1.9, r * 2.2, 0.03, 18); for (let i = 0; i < n; i++) { const m = sh(new THREE.Mesh(shed, mat)); m.scale.setScalar(i % 2 ? 0.82 : 1); m.position.y = 0.08 + (i / n) * (H - 0.12); g.add(m); }
  sh(CY(r * 1.1, 0.06, M.galv, 0, 0.03, 0, g, 12)); sh(CY(r * 0.9, 0.08, M.galv, 0, H + 0.03, 0, g, 12)); g.userData.top = V3(x, y + H + 0.08, z); return g; }

// a 3-phase power transformer on its plinth: tank, radiator banks, conservator, HV and LV bushings, control cabinet
function transformer(p, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const tops = [];
  wbox(4.6, 0.35, 3.6, M.conc, 0, 0.175, 0, g);                                        // plinth
  const L = 3.2, W = 1.9, H = 2.6, y0 = 0.35;
  sh(BX(L, H, W, M.tank, 0, y0 + H / 2, 0, g)); sh(BX(L + 0.12, 0.12, W + 0.12, M.tankDk, 0, y0 + H + 0.06, 0, g)); sh(BX(L + 0.08, 0.1, W + 0.08, M.tankDk, 0, y0 + 0.05, 0, g));
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) sh(BX(0.06, H - 0.3, 0.04, M.tankDk, sx * L * 0.18 * (i - 1.5) / 0.75, y0 + H / 2, W / 2 + 0.02, g));   // tank stiffeners
  // radiator banks on both long sides: headers + many thin fins
  for (const s of [-1, 1]) { const bz = s * (W / 2 + 0.55);
    for (const bx of [-0.85, 0.85]) { for (let i = 0; i < 9; i++) sh(BX(0.035, H - 0.55, 0.62, M.tank, bx - 0.5 + i * 0.125, y0 + H / 2 + 0.05, bz, g));
      for (const hy of [y0 + 0.35, y0 + H - 0.2]) { const hd = sh(CY(0.05, 1.15, M.tankDk, bx, hy, bz, g, 10)); hd.rotation.z = Math.PI / 2; const st = sh(CY(0.05, 0.3, M.tankDk, bx, hy, s * (W / 2 + 0.15), g, 10)); st.rotation.x = Math.PI / 2; } } }
  // conservator tank on brackets along the back top
  const cz = -W / 2 + 0.25, cy = y0 + H + 0.75; const cons = sh(CY(0.34, 2.6, M.tank, 0, cy, cz, g, 24)); cons.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { sh(SP(0.34, M.tank, s * 1.3, cy, cz, g, 20)).scale.x = 0.25; sh(BX(0.08, 0.7, 0.08, M.tankDk, s * 0.9, cy - 0.45, cz, g)); }
  rod(V3(0.3, y0 + H, cz + 0.2), V3(0.3, cy - 0.2, cz), 0.035, M.tankDk, g);
  // HV bushings (tall, brown) and LV bushings (short, grey)
  for (let k = 0; k < 3; k++) { const b = insulator(g, -0.9 + k * 0.9, y0 + H + 0.12, 0.25, 1.5, 0.085); tops.push(b.userData.top); }
  for (let k = 0; k < 4; k++) insulator(g, -1.05 + k * 0.7, y0 + H + 0.12, W / 2 - 0.2, 0.55, 0.06, M.porcG, 5);
  // control cabinet + walkway grating + earth bar
  sh(BX(0.7, 1.2, 0.45, M.tankDk, L / 2 + 0.38, y0 + 1.1, 0.4, g)); sh(BX(0.02, 1.0, 0.36, M.dark, L / 2 + 0.74, y0 + 1.1, 0.4, g));
  sh(BX(0.9, 0.04, W + 1.6, M.galv, -L / 2 - 0.55, y0 + 0.02, 0, g)); sh(BX(0.02, 0.9, 0.12, M.yellow, L / 2 + 0.38, y0 + 2.0, 0.63, g));
  tops.forEach((t) => t.add(V3(x, 0, z))); return { g, tops }; }

// a 4-leg galvanised lattice column, w square, height H
function latticeCol(p, x, z, H, w = 0.7) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const m = M.galv; const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * w / 2, b * w / 2]);
  for (const [a, b] of c) member(V3(a, 0, b), V3(a, H, b), 0.09, m, g); const n = Math.round(H / 1.1);
  for (let i = 0; i < n; i++) { const y0 = (i / n) * H, y1 = ((i + 1) / n) * H; for (let k = 0; k < 4; k++) { const [a0, b0] = c[k], [a1, b1] = c[(k + 1) % 4]; member(V3(a0, y0, b0), V3(a1, y1, b1), 0.05, m, g); member(V3(a0, y1, b0), V3(a1, y1, b1), 0.05, m, g); } }
  wbox(w + 0.5, 0.3, w + 0.5, M.conc, 0, 0.15, 0, g); return g; }
// a lattice beam along z from z0 to z1 at height y (square truss)
function latticeBeam(p, x, y, z0, z1, w = 0.6) { const g = new THREE.Group(); p.add(g); const m = M.galv; const c = [[-w / 2, -w / 2], [w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]];
  for (const [a, b] of c) member(V3(x + a, y + b, z0), V3(x + a, y + b, z1), 0.08, m, g); const n = Math.round(Math.abs(z1 - z0) / 0.9);
  for (let i = 0; i < n; i++) { const za = lerp(z0, z1, i / n), zb = lerp(z0, z1, (i + 1) / n); for (let k = 0; k < 4; k++) { const [a0, b0] = c[k], [a1, b1] = c[(k + 1) % 4]; member(V3(x + a0, y + b0, za), V3(x + a1, y + b1, zb), 0.045, m, g); } }
  return g; }
// a hanging string of cap-and-pin discs from a point down to the conductor
function stringIns(p, top, n = 7) { const disc = new THREE.CylinderGeometry(0.13, 0.05, 0.06, 16); for (let i = 0; i < n; i++) { const m = sh(new THREE.Mesh(disc, M.porcG)); m.position.set(top.x, top.y - 0.12 - i * 0.14, top.z); p.add(m); }
  rod(top, V3(top.x, top.y - 0.12 - n * 0.14, top.z), 0.015, M.galv, p, 6); return V3(top.x, top.y - 0.2 - n * 0.14, top.z); }
// a conductor sagging between two points
function catenary(p, a, b, sag = 0.5, r = 0.022) { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; const q = a.clone().lerp(b, u); q.y -= sag * 4 * u * (1 - u); pts.push(q); } tube(pts, r, M.cond, p); }
// a chain-link fence run between two points: galvanised posts in concrete, top rail, mesh, three barbed strands on cranked arms
function fence(p, a, b, H = 2.4) { const d = b.clone().sub(a), L = d.length(), n = Math.ceil(L / 3); const ang = Math.atan2(d.x, d.z); const out = V3(Math.cos(ang), 0, -Math.sin(ang));
  for (let i = 0; i <= n; i++) { const q = a.clone().lerp(b, i / n); sh(CY(0.04, H + 0.5, M.galv, q.x, (H + 0.5) / 2, q.z, p, 10)); sh(CY(0.14, 0.12, M.conc, q.x, 0.06, q.z, p, 12));
    const arm = rod(V3(q.x, H + 0.45, q.z), V3(q.x + out.x * 0.35, H + 0.75, q.z + out.z * 0.35), 0.018, M.galv, p, 6); }
  rod(V3(a.x, H, a.z), V3(b.x, H, b.z), 0.025, M.galv, p);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(L, H), chain(L, H)); mesh.position.set((a.x + b.x) / 2, H / 2, (a.z + b.z) / 2); mesh.rotation.y = ang + Math.PI / 2; mesh.castShadow = true; p.add(mesh);
  for (let k = 0; k < 3; k++) { const f = 0.12 + k * 0.11, hy = H + 0.52 + k * 0.1; rod(V3(a.x + out.x * f * 2.6, hy, a.z + out.z * f * 2.6), V3(b.x + out.x * f * 2.6, hy, b.z + out.z * f * 2.6), 0.006, M.cond, p, 4); } }
// a yellow triangular warning sign (no text, just the lightning symbol)
function warnSign(p, x, y, z, ry = 0) { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#e8e4da"; g.fillRect(0, 0, w, h); g.fillStyle = "#f2c200"; g.strokeStyle = "#111"; g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2, 30); g.lineTo(w - 26, h - 40); g.lineTo(26, h - 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#111"; g.beginPath(); g.moveTo(140, 80); g.lineTo(102, 150); g.lineTo(130, 150); g.lineTo(112, 200); g.lineTo(158, 130); g.lineTo(130, 130); g.closePath(); g.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.45), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); }
// a floodlight pole
function flood(p, x, z, H = 9, ry = 0) { sh(CY(0.09, H, M.galv, x, H / 2, z, p, 12)); const h = new THREE.Group(); h.position.set(x, H, z); h.rotation.y = ry; p.add(h); sh(BX(0.5, 0.32, 0.12, M.dark, 0, 0, 0.18, h)); sh(BX(0.44, 0.26, 0.01, std(0xdfe6ea, { roughness: 0.2, emissive: 0x404448 }), 0, 0, 0.245, h)); sh(CY(0.14, 0.14, M.conc, x, 0.07, z, p, 12)); }

/* ---------- the substation (sub-local coordinates; transformer 0 sits where the timing pulses land) ---------- */
export async function premiumSubstation(sub, G) { mats(); const tops = [];
  wflat(52, 34, M.grav, 7, 0.07, -3, sub);                                                     // yard gravel
  for (const [w, d, x, z] of [[52, 0.25, 7, 14], [52, 0.25, 7, -20], [0.25, 34, -19, -3], [0.25, 34, 33, -3]]) wbox(w, 0.22, d, M.conc, x, 0.11, z, sub);   // kerb
  wbox(30, 0.06, 1.1, M.conc, 7, 0.05, 3.6, sub); for (let i = 0; i < 30; i++) sh(BX(0.02, 0.07, 1.1, M.dark, -8 + i, 0.06, 3.6, sub));   // cable trench covers
  // three transformers with blast walls between them
  for (const x of [0, 7, 14]) tops.push(...transformer(sub, x, -0.2).tops);
  for (const x of [3.5, 10.5]) wbox(0.35, 4.8, 4.6, M.wall, x, 2.4, -0.2, sub);
  // HV busbar bay behind: lattice portals, rigid aluminium busbars on post insulators, disconnectors, incoming line strings
  const bz = [-6.2, -7.6, -9.0], by = 6.4;
  for (let x = -4; x <= 18; x += 5.5) for (const z of bz) { sh(CY(0.11, by - 1.5, M.galv, x, (by - 1.5) / 2, z, sub, 12)); sh(BX(0.5, 0.1, 0.5, M.galv, x, by - 1.5, z, sub)); insulator(sub, x, by - 1.45, z, 1.35, 0.085); wbox(0.6, 0.3, 0.6, M.conc, x, 0.15, z, sub); }
  for (const z of bz) { const b = sh(CY(0.07, 23, M.alu, 7, by, z, sub, 14)); b.rotation.z = Math.PI / 2; }
  // drops from the busbars to each transformer's HV bushings
  tops.forEach((t, i) => { const z = bz[i % 3]; catenary(sub, V3(t.x, by, z), t, 0.35, 0.02); });
  // line gantries: two lattice columns per end with a lattice beam, strain insulator strings and the outgoing line
  for (const x of [-9, 23]) { latticeCol(sub, x, -12.5, 12); latticeCol(sub, x, -2.5, 12); latticeBeam(sub, x, 12, -12.5, -2.5);
    for (const z of [-10, -7.5, -5]) { const end = stringIns(sub, V3(x, 11.7, z)); const bus = V3(x < 0 ? -4.4 : 18.4, by + 0.05, bz[[-10, -7.5, -5].indexOf(z)]); catenary(sub, end, bus, 0.6); catenary(sub, end, V3(x < 0 ? x - 70 : x + 70, 13, z - (x < 0 ? -22 : 22)), 2.2, 0.028); } }
  // control building, floodlights, fence with signs, gate
  { const b = new THREE.Group(); b.position.set(-13, 0, -14); sub.add(b); wbox(7, 3.6, 4.6, M.brick, 0, 1.8, 0, b); wbox(7.4, 0.25, 5.0, M.conc, 0, 3.72, 0, b); sh(BX(1.0, 2.1, 0.06, M.plate, 1.6, 1.05, 2.33, b));
    for (const x of [-1.8, -0.4]) { sh(BX(0.9, 0.7, 0.05, std(0x2a3640, { metalness: 0.6, roughness: 0.1 }), x, 2.1, 2.32, b)); } sh(BX(1.1, 0.7, 0.6, std(0x9aa0a4, { roughness: 0.5, metalness: 0.4 }), -2.6, 0.45, 2.7, b)); }
  flood(sub, -16, 11, 9, 2.4); flood(sub, 30, 11, 9, -2.4); flood(sub, 30, -17, 9, -0.7);
  const cs = [V3(-19.6, 0, 14.6), V3(33.6, 0, 14.6), V3(33.6, 0, -20.6), V3(-19.6, 0, -20.6)];
  fence(sub, cs[0], V3(4, 0, 14.6)); fence(sub, V3(10, 0, 14.6), cs[1]); fence(sub, cs[1], cs[2]); fence(sub, cs[2], cs[3]); fence(sub, cs[3], cs[0]);
  for (const x of [4.05, 9.95]) sh(CY(0.07, 2.9, M.galv, x, 1.45, 14.6, sub, 12)); fence(sub, V3(4.1, 0, 14.75), V3(9.9, 0, 14.75), 2.2);
  for (const x of [-12, 2, 16, 28]) warnSign(sub, x, 1.6, 14.68);
  return { tops }; }

/* ---------- the equipment shelter in the same finish (shelter-local; front wall cut at 1.2 m for the cutaway) ---------- */
export function premiumShelter(s) { mats(); const g = new THREE.Group(); s.add(g);
  wbox(9.2, 0.25, 6.2, M.conc, 0, 0.125, 0, g);                                                     // slab
  const fl = std(0x2e3236, { roughness: 0.9, metalness: 0.0, envMapIntensity: 0.3 }); sh(BX(7.6, 0.02, 4.6, fl, 0, 0.26, 0, g));   // sealed epoxy floor
  for (let i = 0; i < 6; i++) sh(BX(0.008, 0.021, 4.6, std(0x777b80), -3 + i * 1.2, 0.262, 0, g));
  // cable ladder over the racks to the wall entry plate, and a ceiling light
  for (const z of [-1.35, -1.85]) sh(BX(7.2, 0.06, 0.03, M.galv, 0, 2.55, z, g)); for (let i = 0; i < 24; i++) sh(BX(0.03, 0.03, 0.5, M.galv, -3.5 + i * 0.3, 2.55, -1.6, g));
  for (let i = 0; i < 6; i++) tube([V3(-1.5 + i * 0.12, 2.0, -1.6), V3(-1.5 + i * 0.12, 2.6, -1.6), V3(3.7, 2.6, -1.6 + i * 0.05 - 0.12)], 0.022, M.dark, g);
  sh(BX(1.2, 0.05, 0.3, std(0xf4f6f8, { emissive: 0xdfe6ee, emissiveIntensity: 0.6 }), 0, 2.86, 0.6, g));
  // wall-mounted HVAC unit and a fire extinguisher
  sh(BX(1.0, 0.55, 0.25, std(0xd8dadc, { roughness: 0.4 }), -3.2, 2.2, 0.9, g)).rotation.y = Math.PI / 2; for (let i = 0; i < 6; i++) sh(BX(0.02, 0.02, 0.9, M.dark, -3.07, 2.05 + i * 0.04, 0.9, g));
  sh(CY(0.08, 0.5, std(0xb02a20, { roughness: 0.4 }), 3.6, 0.55, 1.2, g, 14));
  // roof membrane, parapet and a hatch; antenna mast base plate
  wbox(8.4, 0.03, 5.4, M.roof, 0, 3.215, 0, g);
  for (const [w, d, x, z] of [[8.4, 0.18, 0, -2.61], [8.4, 0.18, 0, 2.61], [0.18, 5.4, -4.11, 0], [0.18, 5.4, 4.11, 0]]) wbox(w, 0.35, d, M.wall, x, 3.38, z, g);
  sh(BX(0.9, 0.12, 0.9, M.plate, -2.2, 3.28, 0.8, g)); sh(BX(0.4, 0.04, 0.4, M.galv, 2.6, 3.24, -1.6, g));
  return { walls: M.wall, roof: M.roof }; }

/* ---------- landscape: grass beyond the compounds and a tree line ---------- */
export async function premiumLand(G) { mats(); const [ta, tb] = await Promise.all(["island_tree_01", "jacaranda_tree"].map(ph));
  const place = (m, x, z, s, ry) => { const o = m.scene.clone(true); o.scale.setScalar(s); o.rotation.y = ry; o.position.set(x, 0, z); o.traverse((c) => { if (c.isMesh) c.castShadow = c.receiveShadow = true; }); G.add(o); };
  for (let i = 0; i < 26; i++) { const x = -110 + i * 9 + 4 * rnd(i * 5), z = -66 - 18 * rnd(i * 11); place(rnd(i) < 0.6 ? ta : tb, x, z, 0.7 + 0.35 * rnd(i * 3), rnd(i * 7) * 6); }
  for (let i = 0; i < 8; i++) place(ta, 70 + 10 * rnd(i), -10 - i * 8, 0.6 + 0.3 * rnd(i * 13), rnd(i) * 6);
  }
