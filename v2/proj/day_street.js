/* PREMIUM DAYLIGHT PILOT - the street corner with the subway exit (metres).
   Poly Haven CC0: HDRI sky + PBR textures + street props; real geometry for facades (recessed windows, glass, frames, storefronts). */
import { Q } from "./so.js";
import { THREE, V3, ctx, std, BX, CY, SP, RB, PL, tube, sprite, prop, newSet, glowT, ringM, C, rnd, canvasTex, liveTex, steel, lerp } from "./look.js";
import { loadSky, ensureGTAO, skyAnim } from "./day.js";
import { makeMapPhone } from "./sets_city.js";
import * as RD from "./day_roads.js";

const TL = new THREE.TextureLoader(); const texCache = {};
export function pbr(id, tile = 2, o = {}) {   // tile = metres per texture repeat
  const ld = (f, srgb) => { const k = id + f; if (!texCache[k]) { const t = TL.load(`ph/${id}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; texCache[k] = t; } return texCache[k]; };
  const m = new THREE.MeshStandardMaterial(Object.assign({ map: ld("diff", 1), normalMap: ld("nor"), roughnessMap: ld("rough"), aoMap: ld("ao"), roughness: 1, metalness: 0 }, o));
  m.userData.tile = tile; return m; }
// a box whose UVs are in world metres / tile, so every texture keeps its real size
export function wbox(w, h, d, mat, x, y, z, p) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, t = mat.userData.tile || 1;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; if (p) p.add(m); return m; }
function wplane(w, d, mat, x, y, z, p) { const g = new THREE.PlaneGeometry(w, d); const uv = g.attributes.uv, t = mat.userData.tile || 1; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / t, uv.getY(i) * d / t);
  const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; p.add(m); return m; }
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const GL = new GLTFLoader(); const gcache = {};
const ph = (id) => (gcache[id] ??= GL.loadAsync(`ph/${id}/${id}.gltf`));
/* a scanned tree in two weights (made by tools/bake_trees.mjs): near keeps every leaf with fewer triangles, far has fewer, larger leaves. look.js picks one per shot */
export const treeLod = (id) => (gcache[id + "+"] ??= Promise.all(["near", "far"].map((l) => GL.loadAsync(`ph/${id}/${id}_${l}.gltf`))).then((v) => { const g = new THREE.Group(); g.userData.lod = true; v.forEach((m) => g.add(m.scene)); v[1].scene.visible = false; return { scene: g }; }));
function place(m, x, z, ry = 0, s = 1, p, y = 0) { const o = m.scene.clone(true); o.scale.setScalar(s); o.rotation.y = ry; o.position.set(x, y, z); o.traverse((c) => { if (c.isMesh) { c.castShadow = c.receiveShadow = true; } }); p.add(o); return o; }

import { building, glassTower } from "./day_build.js"; export { building, glassTower };   // v2.8
/* a city block of real-looking buildings along one street edge: facade material, window grid with recessed glass and frames, storefronts */
const glassM = new THREE.MeshStandardMaterial({ color: 0x7d93a6, metalness: 0.9, roughness: 0.07, envMapIntensity: 1.0, emissive: 0x222e3a, emissiveIntensity: 0.5 }); glassM.userData.noclamp = true;
const ROOF = pbr("asphalt_02", 3, { color: 0x8a8c90 });
const frameM = new THREE.MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.7, roughness: 0.35 });
const shopGlass = new THREE.MeshStandardMaterial({ color: 0x2a3a44, metalness: 0.6, roughness: 0.05, transparent: true, opacity: 0.85, envMapIntensity: 1.4 }); shopGlass.userData.noclamp = true;
function buildingOld(p, { x, z, w, d, floors, face, facing = 1, seed = 1, awning = 0x3a4a46 }) {
  const H = 4.6 + floors * 3.4; const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  wbox(w, H, d, face, 0, H / 2, 0, g); for (const s of [-1, 1]) { wbox(w + 0.3, 0.9, 0.3, face, 0, H + 0.45, s * (d / 2), g); wbox(0.3, 0.9, d, face, s * (w / 2), H + 0.45, 0, g); }
  wbox(w - 0.2, 0.05, d - 0.2, ROOF, 0, H + 0.03, 0, g);   // parapet + roof membrane
  const fz = facing * (d / 2);    // street-side face
  // upper windows: recessed glass + frame + sill, as instanced meshes
  const cols = Math.max(2, Math.floor(w / 3.2)); const n = cols * floors; const ww = 1.6, wh = 2.0;
  const IG = new THREE.InstancedMesh(new THREE.BoxGeometry(ww, wh, 0.05), glassM, n), IF = new THREE.InstancedMesh(new THREE.BoxGeometry(ww + 0.24, wh + 0.24, 0.12), frameM, n), IS = new THREE.InstancedMesh(new THREE.BoxGeometry(ww + 0.5, 0.12, 0.35), pbr("granite_tile", 1.2), n);
  const M4 = new THREE.Matrix4(); let k = 0;
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) { const wx = -w / 2 + (c + 0.5) * (w / cols), wy = 4.6 + f * 3.4 + 1.6;
    M4.makeTranslation(wx, wy, fz + facing * 0.02); IF.setMatrixAt(k, M4); M4.makeTranslation(wx, wy, fz + facing * 0.04); IG.setMatrixAt(k, M4); M4.makeTranslation(wx, wy - wh / 2 - 0.12, fz + facing * 0.14); IS.setMatrixAt(k, M4); k++; }
  for (const I of [IG, IF, IS]) { I.castShadow = I.receiveShadow = true; g.add(I); }
  // ground floor: storefront glass band, mullions, a fascia and an awning
  wbox(w - 0.8, 3.2, 0.1, shopGlass, 0, 1.9, fz + facing * 0.03, g).castShadow = false;
  for (let i = 0; i <= Math.floor(w / 2.4); i++) wbox(0.12, 3.2, 0.16, frameM, -w / 2 + 0.4 + i * ((w - 0.8) / Math.floor(w / 2.4)), 1.9, fz + facing * 0.08, g);
  wbox(w, 0.7, 0.3, frameM, 0, 3.85, fz + facing * 0.12, g);
  const aw = wbox(w * 0.55, 0.08, 1.6, std(awning, { roughness: 0.8 }), -w * 0.12, 3.35, fz + facing * 0.85, g); aw.rotation.x = facing * 0.18;
  // interior hint behind shop glass: warm, low
  PL(w - 1, 2.6, std(0x3a332c, { roughness: 0.9, emissive: 0x2a1c10, emissiveIntensity: 0.6 }), 0, 1.8, fz - facing * 0.8, g).rotation.y = facing > 0 ? 0 : Math.PI;
  g.userData.H = H; return g; }



/* a curtain-wall glass tower: reflective glass, vertical mullions, floor spandrel bands, a setback crown */
const curtainM = new THREE.MeshStandardMaterial({ color: 0x8aa0b4, metalness: 0.9, roughness: 0.06, emissive: 0x2c3c4e, emissiveIntensity: 0.55 }); curtainM.userData.noclamp = true;
const spandM = new THREE.MeshStandardMaterial({ color: 0x353a40, metalness: 0.25, roughness: 0.6 });
function glassTowerOld(p, { x, z, w, d, h }) { const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  const core = BX(w, h, d, curtainM, 0, h / 2, 0, g); core.castShadow = core.receiveShadow = true;
  const M4 = new THREE.Matrix4(); const step = 1.6; const pts = [];
  for (let u = -w / 2; u <= w / 2 + 0.01; u += step) { pts.push([u, d / 2 + 0.06, 0]); pts.push([u, -d / 2 - 0.06, 0]); }
  for (let u = -d / 2; u <= d / 2 + 0.01; u += step) { pts.push([w / 2 + 0.06, u, 1]); pts.push([-w / 2 - 0.06, u, 1]); }
  const IM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, h, 0.12), spandM, pts.length); pts.forEach(([a, b, o], i) => { M4.makeTranslation(o ? a : a, h / 2, o ? b : b); IM.setMatrixAt(i, M4); }); g.add(IM);
  const nf = Math.floor(h / 3.8); const IB = new THREE.InstancedMesh(new THREE.BoxGeometry(w + 0.16, 0.45, d + 0.16), spandM, nf); for (let f = 0; f < nf; f++) { M4.makeTranslation(0, 4.2 + f * 3.8, 0); IB.setMatrixAt(f, M4); } g.add(IB);
  for (const I of [IM, IB]) I.castShadow = I.receiveShadow = true;
  BX(w * 0.7, 6, d * 0.7, spandM, 0, h + 3, 0, g); BX(w + 0.4, 0.8, d + 0.4, spandM, 0, h + 0.4, 0, g);
  // lobby: dark glass and a canopy
  BX(w - 1, 4, 0.2, std(0x1e262e, { metalness: 0.7, roughness: 0.1 }), 0, 2, d / 2 + 0.1, g); BX(w - 1, 4, 0.2, std(0x1e262e, { metalness: 0.7, roughness: 0.1 }), 0, 2, -d / 2 - 0.1, g);
  return g; }

/* a premium rooftop telecom tower: 3-leg galvanised lattice of angle members, sector antennas, dishes, platform, cable ladder, beacon */
const galv = () => { const m = steel(0x9aa1a7, { metalness: 0.85, roughness: 0.42 }); return m; };
function member(a, b, w, m, p) { const d = b.clone().sub(a), L = d.length(); const g = new THREE.Group(); g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); p.add(g);
  BX(w, L, w * 0.18, m, 0, 0, -w * 0.41, g); BX(w * 0.18, L, w, m, -w * 0.41, 0, 0, g); return g; }   // an L-shaped angle iron
export function telecomTower(p, x, y, z, H = 22, base = 3.4) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); const m = galv(), dark = std(0x2c3036, { roughness: 0.5, metalness: 0.3 }), white = std(0xa4a9ad, { roughness: 0.6 });
  const top = 0.75; const corner = (k, hy) => { const r = lerp(base, top, hy / H) / Math.sqrt(3); const a = k * 2.094 + 0.52; return V3(Math.cos(a) * r, hy, Math.sin(a) * r); };
  const N = 11; for (let k = 0; k < 3; k++) { member(corner(k, 0), corner(k, H), 0.16, m, g); for (let i = 0; i < N; i++) { const y0 = (i / N) * H, y1 = ((i + 1) / N) * H;
    member(corner(k, y0), corner((k + 1) % 3, y1), 0.07, m, g); member(corner((k + 1) % 3, y0), corner(k, y1), 0.07, m, g); member(corner(k, y1), corner((k + 1) % 3, y1), 0.08, m, g); } }
  // base plinths
  for (let k = 0; k < 3; k++) { const c = corner(k, 0); BX(0.9, 0.5, 0.9, std(0x8a8780, { roughness: 0.9 }), c.x, 0.25, c.z, g); }
  // platform + railing near the top
  const py = H - 3.2; const pr = 1.9; const plat = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.08, 3), std(0x7a7f84, { metalness: 0.6, roughness: 0.6 })); plat.position.y = py; plat.rotation.y = 0.52 + Math.PI / 3; g.add(plat);
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.52; // sector pipe mounts + 3 panel antennas each
    const sx = Math.cos(a + Math.PI / 3), sz = Math.sin(a + Math.PI / 3); const sec = new THREE.Group(); sec.position.set(sx * 1.55, py, sz * 1.55); sec.rotation.y = -(a + Math.PI / 3) + Math.PI / 2; g.add(sec);
    CY(0.05, 0.05, m, 0, 0, 0, sec, 6); BX(2.4, 0.08, 0.08, m, 0, 1.0, -0.15, sec); BX(2.4, 0.08, 0.08, m, 0, 2.4, -0.15, sec);
    for (let j = -1; j <= 1; j++) { CY(0.04, 3.2, m, j * 0.9, 1.7, -0.15, sec, 8); RB(0.32, 2.2, 0.14, white, j * 0.9, 1.75, 0.05, sec, 0.03); BX(0.2, 0.3, 0.12, dark, j * 0.9, 0.45, -0.05, sec); } }
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.52; const c = corner(k, py + 0.05); for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6; const ca = corner(k, py + 1.1), cb = corner((k + 1) % 3, py + 1.1); BX(0.03, 1.1, 0.03, m, lerp(ca.x * 1.25, cb.x * 1.25, t0), py + 0.55, lerp(ca.z * 1.25, cb.z * 1.25, t0), g); }
    const ca = corner(k, py + 1.1).multiplyScalar(1.25), cb = corner((k + 1) % 3, py + 1.1).multiplyScalar(1.25); ca.y = cb.y = py + 1.1; member(ca, cb, 0.05, m, g); }
  // microwave dishes lower down
  for (const [hy, ang] of [[H * 0.55, 0.9], [H * 0.42, 3.3]]) { const dg = new THREE.Group(); const r = lerp(base, top, hy / H) / Math.sqrt(3); dg.position.set(Math.cos(ang) * (r + 0.4), hy, Math.sin(ang) * (r + 0.4)); dg.rotation.y = -ang + Math.PI / 2; g.add(dg);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 40), std(0xbfc3c6, { roughness: 0.5 })); dish.rotation.x = Math.PI / 2; dish.position.z = 0.3; dg.add(dish); CY(0.6, 0.02, std(0xd8dadb, { roughness: 0.7 }), 0, 0, 0.53, dg, 40).rotation.x = Math.PI / 2; BX(0.08, 0.08, 0.6, m, 0, 0, -0.1, dg); }
  // cable ladder up one face with black coax bundle
  { const c0 = corner(0, 0), c1 = corner(1, 0), d0 = corner(0, py), d1 = corner(1, py); const a = c0.clone().lerp(c1, 0.5), b = d0.clone().lerp(d1, 0.5); member(a, b, 0.1, m, g);
    for (let i = 0; i < 5; i++) tube([a.clone().add(V3(0.05 * (i - 2), 0, 0.12)), b.clone().add(V3(0.05 * (i - 2), 0, 0.12))], 0.018, std(0x16181b, { roughness: 0.55 }), g); }
  // lightning rod + red beacon
  CY(0.03, 2.4, m, 0, H + 1.2, 0, g, 8); SP(0.13, glowT(0xff3a22, 1.4), 0, H + 0.4, 0, g, 16);
  // equipment cabinets at the base
  for (let i = 0; i < 2; i++) RB(1.2, 1.8, 0.8, std(0xb4b8bb, { roughness: 0.6, metalness: 0.2 }), 2.6 + i * 1.4, 0.9, 1.2, g, 0.05);
  g.userData.top = V3(x, y + py + 1.8, z); return g; }

export async function dayStreet(name = "dayStreet") {
  const S = newSet(name, { bg: 0x9fb4cc, fog: [0xc4d2e0, 90, 640], env: 1.0, exp: 1.0, far: 900 }); const G = S.g;
  const hdr = await loadSky(); ensureGTAO(); skyAnim(S, hdr);
  const sun = new THREE.DirectionalLight(0xfff1de, 3.2); sun.position.set(-60, 90, 50); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); const sc = sun.shadow.camera; sc.left = sc.bottom = -110; sc.right = sc.top = 110; sc.near = 1; sc.far = 300; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.target.position.set(-10, 0, -5); G.add(sun, sun.target);
  G.add(new THREE.HemisphereLight(0xcfe0ff, 0x5a5048, 0.35));
  // ground: road, kerbs, sidewalks (Main Ave along x, 5th St along z)
  const asph = RD.asphalt({ axis: "x", half: 7, lanes: [-5.2, -1.9, 1.9, 5.2], grit: 0.18 }), asphZ = RD.asphalt({ axis: "z", half: 6, lanes: [-2.9, 2.9], grit: 0.18, k: 1 }), gut = pbr("concrete_floor_02", 1.6, { color: 0x9a9a96 }), pave = pbr("square_concrete_pavers", 1.6, { color: 0xb4b4b0 }), curb = pbr("granite_tile", 1.0);
  RD.strip(G, 400, 14, asph, 0, 0.004, 0); RD.strip(G, 12, 400, asphZ, 0, 0, 0);
  gut.polygonOffset = true; gut.polygonOffsetFactor = 0; gut.polygonOffsetUnits = -6; for (const s of [-1, 1]) for (const s2 of [-1, 1]) { wplane(194, 0.42, gut, s2 * 103, 0.008, s * 6.69, G); wplane(0.42, 194, gut, s * 5.69, 0.008, s2 * 104, G); }   // v2.7: concrete gutters
  const SX0 = -26, SZ0 = -10.2;   // subway opening cut out of the NW sidewalk
  const slab = (x0, x1, z0, z1) => wbox(x1 - x0, 0.18, z1 - z0, pave, (x0 + x1) / 2, 0.09, (z0 + z1) / 2, G);
  for (const [sx, sz] of [[1, -1], [-1, 1], [1, 1]]) { const cx = sx * (6 + 97), cz = sz * (7 + 97); wbox(194, 0.18, 194, pave, cx, 0.09, cz, G); }
  { const hx0 = SX0 - 3.6, hx1 = SX0 + 3.6, hz0 = SZ0 - 1.3, hz1 = SZ0 + 1.3; slab(-200, -6, -201, hz0); slab(-200, -6, hz1, -7); slab(-200, hx0, hz0, hz1); slab(hx1, -6, hz0, hz1); }
  for (const s of [-1, 1]) { for (const s2 of [-1, 1]) { wbox(194, 0.2, 0.3, curb, s2 * 103, 0.1, s * 7.05, G); wbox(0.3, 0.2, 194, curb, s * 6.05, 0.1, s2 * 104, G); } }
  // paint: lane lines, double yellow, crosswalks (worn off-white)
  const paint = RD.paint("white", 0.7), yel = RD.paint("yellow", 0.4), Y = 0.014; const off = (x) => Math.abs(x) > 14;
  RD.marks(G, paint, Y, RD.dashes(-200, 200, 3, 6, (x, l) => [x, 0, l, 0.12]).filter(([x]) => off(x)).flatMap(([x, , w, d]) => [[x, -3.5, w, d], [x, 3.5, w, d]]));
  RD.marks(G, yel, Y, [-1, 1].flatMap((s) => [[s * 105.5, -0.13, 187, 0.11], [s * 105.5, 0.13, 187, 0.11], [-0.13, s * 106.5, 0.11, 187], [0.13, s * 106.5, 0.11, 187]]));
  RD.marks(G, paint, Y, [-1, 1].flatMap((s) => [...Array.from({ length: 9 }, (_, i) => [(i - 4) * 1.22, s * 8.9, 0.6, 3.0]), ...Array.from({ length: 11 }, (_, i) => [s * 7.9, (i - 5) * 1.2, 3.0, 0.6]), [-s * 11.2, s * 3.45, 0.45, 6.2], [-s * 2.95, -s * 12.2, 5.0, 0.45]]));   // ladder crosswalks and stop lines
  // buildings around the intersection
  const faces = [pbr("concrete_tile_facade", 3, { color: 0xffffff }), pbr("red_brick_03", 2.4), pbr("rectangular_facade_tiles_02", 3), pbr("plastered_wall_03", 3)];
  const blocks = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { let x0 = sx * 10; for (let i = 0; i < 5; i++) { const w = 14 + 8 * rnd(i * 3 + sx + sz * 7); const fl = 4 + Math.floor(9 * rnd(i * 5 + sx * 3 + sz)); const cx = x0 + sx * w / 2;
    blocks.push(building(G, { x: cx, z: sz * (12 + 9), w, d: 18, floors: fl, face: faces[(i + (sx + 1) + (sz + 1) * 2) % 4], facing: -sz, seed: i, awning: [0x3a4a46, 0x5a3a30, 0x2e3a4c][i % 3] })); x0 += sx * (w + 0.6); } }
  // second and third rows of buildings behind the corner blocks and along the cross street, then a distant city ring (no empty horizon)
  for (const sz of [-1, 1]) for (let r = 0; r < 2; r++) for (let i = -6; i <= 6; i++) { const w = 16 + 8 * rnd(i * 9 + r + sz), x = i * 26 + 6 * rnd(i + r * 3), fl = 5 + Math.floor(14 * rnd(i * 4 + r * 7 + sz * 3));
    if (Math.abs(x) < 14) continue; building(G, { x, z: sz * (44 + r * 26), w, d: 20, floors: fl, face: faces[(((i + r) % 4) + 4) % 4], facing: -sz, awning: [0x3a4a46, 0x5a3a30, 0x2e3a4c][(i + 6) % 3], lod: 1 }); }
  { const ringM2 = faces.map((f) => { const m = f.clone(); m.userData.tile = 6; m.color = new THREE.Color(0x9aa0a6); return m; });
    for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2, r = 170 + 70 * rnd(i * 3), w = 18 + 20 * rnd(i), hh = 25 + 70 * rnd(i * 5) ** 1.5; building(G, { x: Math.cos(a) * r, z: Math.sin(a) * r, w, d: w, floors: Math.max(4, Math.round((hh - 4.6) / 3.4)), face: ringM2[i % 4], facing: Math.sin(a) > 0 ? -1 : 1, seed: i, lod: 2 }); } }
  wplane(800, 800, pbr("asphalt_02", 6, { color: 0x8a8a8a }), 0, -3.3, 0, G);
  const host = blocks[1]; const TW = telecomTower(G, host.position.x - 2, host.userData.H + 0.5, host.position.z + 1, 20); const towerTop = TW.userData.top;
  // street furniture: real models
  const [lamp, hyd, seat, plant, manh, treeA, treeB, barrier] = await Promise.all(["street_lamp_02", "fire_hydrant", "modular_street_seating", "planter_box_01", "water_manhole_cover", "jacaranda_tree", "island_tree_01", "concrete_road_barrier"].map((id) => (/_tree/.test(id) && !Q.has("fulltrees") ? treeLod(id) : ph(id))));
  hyd.scene.traverse((o) => { if (/_aged/.test(o.name)) o.visible = false; });   // the file holds two hydrants
  const mPhone = await ctx.load("phone");
  const mLamp = await ctx.load("streetlamp"); for (const x of [-48, -30, -14, 14, 30, 48]) for (const s of [-1, 1]) prop(mLamp, 7, x, s * 7.7, s > 0 ? -Math.PI / 2 : Math.PI / 2, G, 0.15, "y");
  const mHvac = await ctx.load("hvac"); for (const b of blocks) { prop(mHvac, 3.2, b.position.x + 3, b.position.z - 2, 0, G, b.userData.H + 0.05); prop(mHvac, 2.4, b.position.x - 4, b.position.z + 3, 1.57, G, b.userData.H + 0.05); }
  place(hyd, -11.5, -8.0, 0.3, 1, G); place(hyd, 12, 8.2, 2, 1, G);
  place(seat, -20, -9.4, 0, 1, G); place(plant, -24, -9.6, 0, 1, G); place(plant, 22, 9.6, 0, 1, G); place(manh, -4, -2, 0, 1, G, 0.01); place(manh, 18, 3, 0, 1, G, 0.01);
  for (const x of [-38, -22, 20, 38, 56]) for (const s of [-1, 1]) if (!(x === -22 && s < 0)) place(rnd(x * s) < 0.5 ? treeA : treeB, x + 2 * rnd(x), s * 9.4, rnd(x + s) * 6, 0.55, G);
  RD.car(G, "sedan", -26, 1.9, "E", { color: RD.PAINT.navy, q: 1 }); RD.car(G, "suv", 20, -5.2, "W", { color: RD.PAINT.silver, q: 1 }); RD.car(G, "sedan", 34, -1.9, "W", { color: RD.PAINT.teal }); RD.car(G, "suv", -2.9, 30, "S", { color: RD.PAINT.graphite });
  RD.car(G, "van", 46, 5.2, "E", { color: RD.PAINT.white }); RD.car(G, "sedan", -84, 5.2, "E", { color: RD.PAINT.silver });
  // subway entrance on the NW sidewalk: a stair well with steel railings and a sign pylon
  const SX = -26, SZ = -10.2;
  { const st = new THREE.Group(); st.position.set(SX, 0, SZ); G.add(st); const conc = pbr("granite_tile", 1.0);
    for (let i = 0; i < 16; i++) wbox(0.42, 0.18 + i * 0.18, 2.6, conc, 3.3 - i * 0.42, -3.0 + (0.18 + i * 0.18) / 2, 0, st);
    for (const s of [-1, 1]) { wbox(7.2, 3.2, 0.25, conc, 0, -1.5, s * 1.42, st); const rail = new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: 0.9, roughness: 0.3 }); tube([V3(-3.6, 1.1, s * 1.42), V3(3.6, 1.1, s * 1.42)], 0.03, rail, st); for (let k = -3; k <= 3; k++) CY(0.025, 1.1, rail, k * 1.1, 0.55, s * 1.42, st, 8); }
    { const tun = PL(2.5, 2.7, std(0x111519, { roughness: 0.9 }), 3.55, -1.65, 0, st); tun.rotation.y = -Math.PI / 2; const lit = PL(2.2, 0.06, glowT(0xbfe0ff, 0.6), 3.52, -0.38, 0, st); lit.rotation.y = -Math.PI / 2; }
    const pyl = new THREE.Group(); pyl.position.set(-3.8, 0, 1.9); st.add(pyl); CY(0.06, 3.2, frameM, 0, 1.6, 0, pyl, 12);
    const sg = canvasTex(512, 160, (g, w, h) => { g.fillStyle = "#1d3b2c"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8e6dc"; g.font = "800 84px Inter"; g.fillText("SUBWAY", 40, 112); });
    RB(1.6, 0.5, 0.12, std(0xffffff, { map: sg, roughness: 0.5 }), 0, 3.2, 0, pyl, 0.04); }
  // the BLUE DOT: a premium ground graphic (soft disc, crisp ring, gentle light)
  const dot = new THREE.Group(); G.add(dot);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0x3fb8e0, transparent: true, opacity: 0.18, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.2; dot.add(disc);
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 96), new THREE.MeshBasicMaterial({ color: 0x5fd0f0, transparent: true, opacity: 0.85, depthWrite: false })); edge.rotation.x = -Math.PI / 2; edge.position.y = 0.205; dot.add(edge);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x2a9ad8, emissive: 0x1a8ad0, emissiveIntensity: 0.9, roughness: 0.3 })); core.position.y = 0.24; dot.add(core);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.07, 16, 64), new THREE.MeshStandardMaterial({ color: 0xf0f2f4, roughness: 0.25, metalness: 0.1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.26; dot.add(rim);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 96), new THREE.MeshBasicMaterial({ color: 0x5fd0f0, transparent: true, opacity: 0.5, depthWrite: false })); pulse.rotation.x = -Math.PI / 2; pulse.position.y = 0.21; dot.add(pulse);
  dot.at = (x, z, acc, t = 0) => { dot.position.set(x, 0, z); disc.scale.set(acc, acc, 1); edge.scale.set(acc, acc, 1); const ph = (t * 0.6) % 1; pulse.scale.setScalar(0.5 + ph * 1.6); pulse.material.opacity = 0.5 * (1 - ph); };
  dot.at(-8, -8.6, 3);
  // signals from the sky: thin cyan threads with travelling sparks
  const beams = []; const skyPts = [V3(-160, 260, -220), V3(140, 300, -260), V3(220, 240, 120), V3(-240, 200, 160)];
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x6ad8f0, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false })); G.add(m); const sp = SP(0.22, glowT(0x8fe8ff, 1.25), 0, 0, 0, G, 16); beams.push({ m, sp }); }
  const showBeams = (on, t = 0, to = dot.position) => beams.forEach((b, i) => { b.m.visible = b.sp.visible = on; if (!on) return; const A = skyPts[i], B = to.clone().setY(1.2); const d = B.clone().sub(A); b.m.position.copy(A).add(B).multiplyScalar(0.5); b.m.scale.set(1, d.length(), 1); b.m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); b.sp.position.copy(A).lerp(B, 0.6 + 0.4 * ((t * 0.5 + i * 0.27) % 1)); });
  showBeams(false);
  const oneBeam = (i, f, to = dot.position) => { showBeams(true, 0, to); beams.forEach((b, j) => { if (j !== i) b.m.visible = b.sp.visible = false; }); const b = beams[i]; const A = skyPts[i], B = to.clone().setY(1.2); b.sp.position.copy(A).lerp(B, f); const d = B.clone().sub(A); const E = A.clone().lerp(B, f); b.m.position.copy(A).add(E).multiplyScalar(0.5); b.m.scale.set(1, Math.max(0.01, d.length() * f), 1); };
  // the phone, resting on the bench, its map live
  // a small cafe table on the sidewalk; the phone lies on it, map up
  const phone = makeMapPhone(mPhone, G, 0.16); phone.g.position.set(-15.12, 0.766, -10.52); phone.g.rotation.set(-Math.PI / 2, 0, 0.35 + Math.PI);
  // v2.8: four different tables, each seen from its own side; the chapter picks one, so the phone never sits in the same picture twice in a row
  const PT = (await import("./detail_sets.js")).phoneTable(G, phone.g.position, (parseInt((Q.get("ch") || "0").replace(/\D/g, "")) || 0) % 4); phone.g.rotation.z += PT; const PV = (x, y, z) => V3(x, y, z).applyAxisAngle(V3(0, 1, 0), PT);
  // v2.1 upgrade 1: soft #CFE0FF bounce under the corner awnings (fill only, no shadows), so storefronts and the sidewalk read under the sun + HDRI key
  for (const [x, z] of [[-14, -17.5], [-5, -17.5], [-14, 0.5]]) { const L = new THREE.PointLight(0xcfe0ff, 6, 11, 2); L.position.set(x, 3.0, z); G.add(L); }
  // ch17 horizon mask dome: the half of the sky a receiver at the corner can hear; the horizon ring marks where the Earth cuts it off
  const dome = new THREE.Group(); dome.position.set(-8, 0.05, -8.6); G.add(dome); dome.visible = false;
  { const hm = new THREE.Mesh(new THREE.SphereGeometry(16, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6ad8f0, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); dome.add(hm);
    const wf = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.SphereGeometry(16, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), 1), new THREE.LineBasicMaterial({ color: 0x8fe8ff, transparent: true, opacity: 0.22, toneMapped: false })); dome.add(wf);
    const hr = new THREE.Mesh(new THREE.TorusGeometry(16, 0.06, 6, 128), new THREE.MeshBasicMaterial({ color: 0x30c0d0, toneMapped: false })); hr.rotation.x = Math.PI / 2; dome.add(hr); }
  // the hero phone: held at chest height in front of the corner, screen angled to the lens; shown only on hero shots (st({ hero: 1 }))
  const hero = makeMapPhone(mPhone, G, 0.16); hero.g.position.set(-16.83, 1.53, -3.64); hero.g.lookAt(V3(-17.3, 1.62, -3.45)); hero.g.rotateZ(-0.2); hero.g.rotateX(-0.12); hero.g.visible = false;
  { const pm = phone.map; phone.map = (o) => { pm(o); hero.map(o); }; }
  const cams = {
    hero: { p: V3(-17.3, 1.62, -3.45), l: V3(-12.5, 0.9, -6.6), fov: 40 },
    stairs: { p: V3(SX + 3.4, -1.3, SZ), l: V3(SX - 6, 3.2, SZ), fov: 56 },
    corner: { p: V3(-17, 1.65, -3.8), l: V3(-8, 0.6, -8.4), fov: 42 },
    street: { p: V3(-60, 2.0, 3.5), l: V3(0, 4, -2), fov: 38 },
    crane: { p: V3(-34, 22, 16), l: V3(-8, 0, -8), fov: 40 },
    over: { p: V3(-3, 150, -2), l: V3(-8, 0, -8.6), fov: 16 },
    sky: { p: V3(-9, 1.5, -6), l: V3(-30, 40, -60), fov: 60, fixed: true },   // looking straight up: only a gentle push, never swung
    phone: { p: phone.g.position.clone().add(PV(-0.06, 0.17, -0.3)), l: phone.g.position.clone().add(PV(0, 0.01, 0.06)), fov: 44 },
    top: { p: V3(SX - 6.5, 1.7, SZ + 0.4), l: V3(SX + 1.5, -1.2, SZ), fov: 50 },
    aerial: { p: V3(-62, 42, 1), l: V3(-8, 0, -8), fov: 40 },
    tower: { p: towerTop.clone().add(V3(14, 4, 18)), l: towerTop.clone().add(V3(0, -3, 0)), fov: 40 },
    towerUp: { p: V3(host.position.x + 6, 1.6, -8.5), l: towerTop.clone(), fov: 46 },
  };
  return { S, G, dot, showBeams, oneBeam, skyPts, phone, hero, dome, cams, SX, SZ, TW, towerTop, host, W: (v) => v.clone() };
}
