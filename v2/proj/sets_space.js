/* How GPS Finds Your Location - space sets.
   orbit: the Earth (radius 10 = 6,371 km, so 1 unit = 637 km) and the GPS constellation at 20,200 km up (radius 41.7), 6 planes at 55 degrees.
   satclose: one satellite up close, cut open, with its atomic clocks.   atmos: a slice through the sky above a city (layers exaggerated).
   Satellites are drawn far bigger than scale so they can be seen (said in the description). */
import { satMats, dressSat } from "./detail_sets.js";
import { THREE, V3, canvasTex, rnd, C, ctx, std, glow, RB, BX, CY, SP, flat, tube, sprite, prop, place, rr, newSet, cutM, clamp01, span, sm, lerp, Q,
  PL, glowT, nlights, spot, point, steel, warmGrey, ringM, textPlane, haze, brushedM } from "./look.js";

export const RE = 10, RG = 41.7, LON0 = 194;
import { DAY } from "./day.js";
export const ll = (lat, lon, r = RE) => { const la = lat * Math.PI / 180, lo = (lon + LON0) * Math.PI / 180; return V3(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)); };
export const HOME = [40.71, -74.0];          // the city in the story (a US city on the east coast)

/* ---------- textures ---------- */
const crinkleTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 60 + 140 * rnd(i * 1.7); g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.beginPath();
  const x = rnd(i * 2.3) * w, y = rnd(i * 4.1) * h, r = 8 + 40 * rnd(i * 5.9); g.moveTo(x, y); for (let k = 1; k < 5; k++) g.lineTo(x + r * Math.cos(k * 1.4 + i), y + r * Math.sin(k * 1.9 + i)); g.closePath(); g.fill(); } }, false);
const edgeGlow = new THREE.MeshBasicMaterial({ color: 0xff7030, transparent: true, opacity: 0.9, toneMapped: false });
const EARTH_C = new THREE.Vector3(-330, -560, -420);
const foilTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#8a6a2e"; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const v = rnd(i); g.fillStyle = `rgba(${200 + 40 * v},${150 + 40 * v},${60 + 30 * v},${0.15 + 0.2 * rnd(i * 3)})`; g.beginPath(); g.moveTo(rnd(i * 5) * w, rnd(i * 7) * h); for (let k = 0; k < 4; k++) g.lineTo(rnd(i * 11 + k) * w, rnd(i * 13 + k) * h); g.fill(); } });
const cellTex = canvasTex(512, 1024, (g, w, h) => { g.fillStyle = "#0e1830"; g.fillRect(0, 0, w, h); for (let a = 0; a < 8; a++) for (let b = 0; b < 16; b++) { g.fillStyle = `rgb(${24 + 8 * rnd(a + b * 9)},${42 + 10 * rnd(a * 3 + b)},${86 + 16 * rnd(a + b)})`; g.fillRect(a * 64 + 3, b * 64 + 3, 58, 58); g.fillStyle = "rgba(160,180,210,.18)"; g.fillRect(a * 64 + 3, b * 64 + 30, 58, 2); } });
export const starsTex = canvasTex(2048, 1024, (g, w, h) => { const gr = g.createRadialGradient(w * 0.35, h * 0.45, 20, w * 0.4, h * 0.5, w * 0.6); gr.addColorStop(0, "#1c2e50"); gr.addColorStop(0.5, "#0f1c34"); gr.addColorStop(1, "#070c18"); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = rnd(i * 3); g.fillStyle = `rgba(${200 + 55 * v},${210 + 45 * v},255,${0.25 + 0.6 * rnd(i * 7) ** 3})`; const s = rnd(i * 11) < 0.04 ? 2.2 : 1.1; g.fillRect(rnd(i) * w, rnd(i * 5) * h, s, s); } });

/* ---------- a GPS satellite (Block III-like: gold-foil bus, two solar wings, an Earth-facing antenna panel) ----------
   local units: bus 1 = 2.5 m. Earth-facing side is -y. open: cut the side panel to show the clocks. */
export function buildSat(p, { s = 1, open = false, wings = 1, v2 = false } = {}) {
  const g = new THREE.Group(); g.scale.setScalar(s); p.add(g);
  const foil = v2 ? satMats().foil : std(0xffffff, { map: foilTex, roughness: 0.35, metalness: 0.85 }), dark = std(0x1c2128, { roughness: 0.5, metalness: 0.4 });
  const bus = new THREE.Group(); g.add(bus);
  if (!open) RB(1.0, 1.1, 1.0, foil, 0, 0, 0, bus, 0.04);
  else { const wall = (...a) => { const m = RB(...a), P = m.geometry.attributes.position, N = m.geometry.attributes.normal, U = m.geometry.attributes.uv; for (let i = 0; i < P.count; i++) { const x = Math.abs(N.getX(i)), y = Math.abs(N.getY(i)), z = Math.abs(N.getZ(i)); const [u, v] = z >= x && z >= y ? [P.getX(i), P.getY(i)] : x >= y ? [P.getZ(i), P.getY(i)] : [P.getX(i), P.getZ(i)]; U.setXY(i, u + 0.5, v + 0.5); } return m; };   // v2.9: foil keeps its real size on every side (it was stretched into streaks on the thin walls)
    wall(1.0, 1.1, 0.06, foil, 0, 0, -0.47, bus, 0.02); wall(0.06, 1.1, 1.0, foil, -0.47, 0, 0, bus, 0.02); wall(1.0, 0.06, 1.0, foil, 0, 0.52, 0, bus, 0.02); wall(1.0, 0.06, 1.0, foil, 0, -0.52, 0, bus, 0.02);
    const eg = glowT(C.orange, 1.6); for (const [w, h, d, x, y, z] of [[0.02, 1.1, 0.02, 0.5, 0, 0.5], [0.02, 1.1, 0.02, 0.5, 0, -0.5], [0.02, 1.1, 0.02, -0.5, 0, 0.5], [0.02, 0.02, 1.0, 0.5, 0.55, 0], [0.02, 0.02, 1.0, 0.5, -0.55, 0], [1.0, 0.02, 0.02, 0, 0.55, 0.5], [1.0, 0.02, 0.02, 0, -0.55, 0.5]]) BX(w, h, d, eg, x, y, z, bus);
    BX(0.9, 0.9, 0.9, std(0x141a24, { roughness: 0.8, side: THREE.BackSide }), 0, 0, 0, bus); }
  BX(0.9, 0.05, 0.9, steel(0x7d848c), 0, 0.58, 0, bus);
  // radiator panels (brushed metal, not white)
  for (const z of [-0.505, 0.505]) if (!open || z < 0) BX(0.7, 0.8, 0.012, v2 ? satMats().osr : brushedM(0x9aa0a8, { roughness: 0.62, metalness: 0.45 }), 0, 0.05, z, bus);
  // Earth-facing antenna panel: 12 helix elements in two rings
  const ant = new THREE.Group(); ant.position.y = -0.58; g.add(ant); BX(0.95, 0.04, 0.95, dark, 0, 0, 0, ant);
  const helixM = steel(0xc8ccd0, { roughness: 0.3 });
  for (let i = 0; i < 12; i++) { const r = i < 4 ? 0.14 : 0.34, a = (i < 4 ? i / 4 : (i - 4) / 8) * Math.PI * 2 + (i < 4 ? 0.4 : 0); const hx = Math.cos(a) * r, hz = Math.sin(a) * r;
    const pts = []; for (let k = 0; k <= 40; k++) { const t = k / 40; pts.push(V3(hx + Math.cos(t * 30) * 0.035, -0.02 - t * 0.22, hz + Math.sin(t * 30) * 0.035)); } tube(pts, 0.006, helixM, ant); CY(0.045, 0.01, dark, hx, -0.02, hz, ant, 16); }
  // small dish + boom
  CY(0.02, 0.25, steel(), 0.38, 0.7, 0.3, g, 8); const dish = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 8, 0, Math.PI * 2, 0, 0.9), std(0x9aa0a6, { roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide })); dish.position.set(0.38, 0.86, 0.3); dish.rotation.x = Math.PI; g.add(dish);
  // solar wings on a boom (along x)
  const cell = v2 ? satMats().cell : std(0xffffff, { map: cellTex, roughness: 0.55, metalness: 0.35 });
  const wingG = new THREE.Group(); g.add(wingG);
  for (const sx of [-1, 1]) { if (!(v2 && open && sx > 0)) CY(0.025, 0.7, steel(), sx * 0.85, 0, 0, wingG, 8).rotation.z = Math.PI / 2;
    for (let k = 0; k < 3; k++) { const x = sx * (1.3 + k * 0.95); BX(0.9, 0.02, 1.7, cell, x, 0, 0, wingG); BX(0.92, 0.03, 0.03, steel(0x8d949c), x, 0, 0.86, wingG); BX(0.92, 0.03, 0.03, steel(0x8d949c), x, 0, -0.86, wingG); } }
  if (v2) dressSat(g, wingG, ant, open);   // v2.8
  wingG.scale.x = wings;
  // the clocks (shown when open): three physics packages and a timing unit
  const clocks = new THREE.Group(); g.add(clocks); clocks.visible = open;
  if (open) { const can = v2 ? steel(0x9aa3ad, { roughness: 0.35, metalness: 0.85 }) : steel(0x6e757d, { roughness: 0.45 }); const M = {};
    for (let i = 0; i < 3; i++) { const z = -0.28 + i * 0.28; const c = CY(0.085, 0.36, can, 0.12, 0.12, z, clocks, 28); c.rotation.z = Math.PI / 2; BX(0.05, 0.2, 0.2, dark, -0.1, 0.12, z, clocks);
      if (v2) { const cap = CY(0.07, 0.012, steel(0x5d646c, { roughness: 0.4, metalness: 0.85 }), 0.305, 0.12, z, clocks, 28); cap.rotation.z = Math.PI / 2;   // v2: brushed end cap with a thin cyan status ring
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.005, 8, 48), glowT(0x30c0d0, 0.6)); ring.position.set(0.313, 0.12, z); ring.rotation.y = Math.PI / 2; clocks.add(ring); }
      else { const glw = CY(0.05, 0.02, glowT(0x9a70ff, 0.6), 0.31, 0.12, z, clocks, 20); glw.rotation.z = Math.PI / 2; }
      M["clock" + i] = V3(0.2, 0.12, z); }
    RB(0.5, 0.18, 0.6, dark, 0.05, -0.25, 0, clocks, 0.02); const scr = textPlane("10.23 MHz", 0.06, { color: "#30C0D0" }); scr.position.set(0.31, -0.25, 0.05); scr.rotation.y = Math.PI / 2; clocks.add(scr); M.gen = V3(0.25, -0.25, 0);
    tube([V3(0.0, -0.16, 0), V3(0.0, -0.4, 0), V3(0, -0.55, 0)], 0.012, std(0xb87333, { metalness: 0.9, roughness: 0.35 }), clocks); g.userData.M = M;
    point(clocks, 0xffd8b0, 0.6, [0.6, 0.3, 0.4], 2); }
  // broadcast: expanding rings beneath the antenna, and a glow
  const rings = []; for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 64), ringM(0)); r.rotation.x = Math.PI / 2; g.add(r); rings.push(r); }
  g.broadcast = (t, on = 1, speed = 0.6, reach = 3) => rings.forEach((r, k) => { const ph = (t * speed + k / 4) % 1; r.position.y = -0.8 - ph * reach * 0.6; r.scale.setScalar(0.3 + ph * reach); r.material.opacity = on * 0.7 * (1 - ph) ** 1.5; });
  g.broadcast(0, 0);
  return g;
}

/* translucent range sphere with a cyan rim */
export function rangeSphere(p, r, { col = C.cyan, op = 0.05 } = {}) {
  const g = new THREE.Group(); p.add(g);
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(0.9), transparent: true, opacity: op, depthWrite: false, side: THREE.FrontSide, toneMapped: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(m);
  const lat = []; for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; const l = new THREE.Mesh(new THREE.TorusGeometry(Math.sin(a), 0.0012, 4, 128), ringM(0.08, col)); l.position.y = Math.cos(a); l.rotation.x = Math.PI / 2; g.add(l); lat.push(l); }
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(1, 0.0012, 4, 128), ringM(0.08, col)); l.rotation.y = (i / 6) * Math.PI; g.add(l); }
  g.scale.setScalar(r); g.setR = (rr) => g.scale.setScalar(rr); g.setOp = (o) => { m.material.opacity = op * o; g.children.forEach((c) => { if (c !== m) c.material.opacity = 0.08 * o; }); };
  return g;
}
const tubeBetween = (a, b, r, mat, p) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10, 1, true), mat); m.userData.r = r; p.add(m); m.set = (A, B) => { const d = B.clone().sub(A); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return m; }; return m.set(a, b); };
export { tubeBetween };

function earth(G, mEarth, emissive = 0.35) {
  const E = mEarth.scene.clone(true); G.add(E);
  E.traverse((o) => { if (!o.isMesh) return; const nm = o.name + (o.parent && o.parent.name); if (/atmos|cloud/i.test(nm)) o.visible = false; else { o.material = o.material.clone(); if (o.material.emissive) o.material.emissiveIntensity = emissive; o.material.roughness = 0.75; } });
  E.updateMatrixWorld(true); let surf = null; E.traverse((o) => { if (o.isMesh && !surf && /surface/i.test(o.name + (o.parent && o.parent.name))) surf = o; });
  const b0 = new THREE.Box3().setFromObject(surf || E); E.scale.multiplyScalar((2 * RE) / b0.getSize(V3()).y); E.updateMatrixWorld(true);
  const b1 = new THREE.Box3().setFromObject(surf || E); E.position.sub(b1.getCenter(V3())); E.updateMatrixWorld(true);
  // a thin atmosphere rim
  const atm = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.018, 96, 48), new THREE.MeshBasicMaterial({ color: 0x4f86d0, transparent: true, opacity: 0.12, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); G.add(atm);
  return E;
}


/* PREMIUM EARTH (21 Dec, daylight build): day map, night lights only on the night side, glossy oceans, a real cloud layer with soft shadows-feel, a fresnel atmosphere that glows on the sun side */
export const SUN_DIR = new THREE.Vector3(120, 40, 90).normalize();
const TXC = {};   // texture cache: the 8K Earth maps load once, shared by orbit and satclose
/* v2.9: the model's globe has 2,357 points, too few near the poles, which bent the clouds into zigzags. Same size, same map layout (pole on local z), 384 x 192 */
let GLOBE; const fineGlobe = () => (GLOBE ??= (() => { const g = new THREE.SphereGeometry(636, 384, 192), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; const nx = 384, ny = 192;
  for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, k++) { const la = Math.PI * (0.5 - j / ny), lo = (i / nx - 0.5) * 2 * Math.PI, x = Math.cos(la) * Math.cos(lo), y = Math.cos(la) * Math.sin(lo), z = Math.sin(la); P.setXYZ(k, x * 636, y * 636, z * 636); N.setXYZ(k, x, y, z); U.setXY(k, i / nx + (j === 0 || j === ny ? 0.5 / nx : 0), 0.5 + la / Math.PI); }
  g.computeBoundingSphere(); g.computeBoundingBox(); return g; })());
function premiumEarth(G, mEarth) {
  const E = mEarth.scene.clone(true); G.add(E); E.traverse((o) => { if (o.isMesh) o.geometry = fineGlobe(); }); const TLd = new THREE.TextureLoader(); const tx = (f, srgb) => { if (TXC[f]) return TXC[f]; const t = TXC[f] = TLd.load(f); t.flipY = false; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const day = tx("models/earth/textures/Material.001_baseColor.png", true), night = tx("models/earth/textures/Material.001_emissive.png", true), rough = tx("ph/earth_rough.jpg"), cloud = tx("models/earth/textures/Material.003_baseColor.png");
  const sunU = { value: SUN_DIR.clone() };
  E.traverse((o) => { if (!o.isMesh) return; const nm = o.name + (o.parent && o.parent.name);
    if (/surface/i.test(nm)) { const m = new THREE.MeshStandardMaterial({ map: day, roughnessMap: rough, roughness: 1, metalness: 0, emissiveMap: night, emissive: 0xffc890, emissiveIntensity: 1.6 }); m.userData.noclamp = true;
      m.onBeforeCompile = (sh) => { sh.uniforms.sunW = sunU; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vNW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvNW = normalize(mat3(modelMatrix) * objectNormal);");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 sunW; varying vec3 vNW;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance *= smoothstep(0.08, -0.18, dot(normalize(vNW), sunW));"); };
      o.material = m; o.renderOrder = 0; }
    else if (/atmos_|^atmos$/i.test(o.name) || (/atmos/i.test(nm) && !/001/.test(nm))) { o.material = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, alphaMap: cloud, transparent: true, depthWrite: false, roughness: 0.9, metalness: 0 }); o.material.userData.noclamp = true; o.scale.multiplyScalar(1.0); o.renderOrder = 1; }
    else o.visible = false; });
  E.updateMatrixWorld(true); let surf = null; E.traverse((o) => { if (o.isMesh && !surf && /surface/i.test(o.name + (o.parent && o.parent.name))) surf = o; });
  const b0 = new THREE.Box3().setFromObject(surf), sz = b0.getSize(V3()).y; E.scale.multiplyScalar((2 * RE) / sz); E.updateMatrixWorld(true);
  const b1 = new THREE.Box3().setFromObject(surf); E.position.sub(b1.getCenter(V3())); E.updateMatrixWorld(true);
  // atmosphere: fresnel glow, brighter toward the sun, thin blue on the day limb
  const atmM = new THREE.ShaderMaterial({ uniforms: { sunW: sunU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = normalize(w.xyz); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform vec3 sunW; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float f = pow(clamp(1.0 + dot(vV, vN), 0., 1.), 2.2); float rim = pow(1.0 - abs(dot(vV, vN)), 5.0); float sun = smoothstep(-0.35, 0.6, dot(vW, sunW)); vec3 c = mix(vec3(0.20,0.45,0.95), vec3(0.55,0.75,1.0), sun); gl_FragColor = vec4(c * (0.15 + 1.1 * sun) * (rim * 1.4), 1.0); }" });
  G.add(new THREE.Mesh(new THREE.SphereGeometry(RE * 1.035, 128, 64), atmM));
  const hazeM = new THREE.ShaderMaterial({ uniforms: { sunW: sunU }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = normalize(w.xyz); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform vec3 sunW; varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ float f = pow(1.0 - max(dot(vV, vN), 0.), 3.0); float sun = smoothstep(-0.2, 0.5, dot(vW, sunW)); gl_FragColor = vec4(vec3(0.35,0.6,1.0) * f * sun * 0.9, 1.0); }" });
  G.add(new THREE.Mesh(new THREE.SphereGeometry(RE * 1.012, 128, 64), hazeM));
  return E; }
// real stars: thousands of tiny points of different brightness on a near-black navy sky
function starPoints(G, R = 880, n = 6000) { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = rnd(i * 3.1) * 2 - 1, a = rnd(i * 7.7) * Math.PI * 2, s = Math.sqrt(1 - u * u); pos.set([R * s * Math.cos(a), R * u, R * s * Math.sin(a)], i * 3); const b = 0.25 + 0.75 * rnd(i * 1.3) ** 3; const w = rnd(i * 9.9); col.set([b * (0.85 + 0.15 * w), b * 0.92, b * (1.05 - 0.15 * w)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  G.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, toneMapped: false, fog: false, depthWrite: false }))); }

/* =========================== ORBIT =========================== */
export async function orbit(name = "orbit") {
  const S = newSet(name, { bg: 0x03060d, fog: null, env: 0.2, exp: 2.7, far: 2000, aoK: 0 }); const G = S.g;
  const [mEarth] = await Promise.all(["earth"].map(ctx.load));
  const E = DAY ? premiumEarth(G, mEarth) : earth(G, mEarth, 0.8);
  G.add(new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.MeshBasicMaterial({ map: starsTex, side: THREE.BackSide, fog: false, color: DAY ? 0x2a2f3a : 0xffffff })));
  if (DAY) { starPoints(G); S.view.exp = 1.15; S.view.env = 0.05; }
  // light: the sun from the side, a soft cool fill so the night side still reads
  if (DAY) { const sun = new THREE.DirectionalLight(0xfff4e6, 4.2); sun.position.copy(SUN_DIR).multiplyScalar(300); G.add(sun, sun.target); G.add(new THREE.HemisphereLight(0x5a7ab8, 0x0e1830, 0.12)); }
  else nlights(G, { sky: 0x5a7ab8, ground: 0x18243c, hemi: 0.75, sun: 2.4, sunPos: [120, 40, 90], ext: 60, amb: 0.06, sunColor: 0xfff2e0, shadow: false });
  // orbits: six planes at 55 degrees, four satellites each
  const planes = []; const sats = [];
  const orbitM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3f7f95), transparent: true, opacity: 0.45, toneMapped: false, depthWrite: false });
  for (let pI = 0; pI < 6; pI++) { const pl = new THREE.Group(); pl.rotation.y = (pI / 6) * Math.PI * 2; const tilt = new THREE.Group(); tilt.rotation.x = (55 * Math.PI) / 180; pl.add(tilt); G.add(pl); planes.push(tilt);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(RG, 0.035, 6, 256), orbitM); ring.rotation.x = Math.PI / 2; tilt.add(ring);
    for (let k = 0; k < 4; k++) { const holder = new THREE.Group(); tilt.add(holder); const sat = buildSat(holder, { s: 0.9 }); const a0 = (k / 4) * Math.PI * 2 + pI * 0.45;
      sats.push({ holder, sat, a0, plane: pI }); } }
  const satPos = (i, t = 0) => { const s = sats[i]; const a = s.a0 + t * 0.004; s.holder.position.set(Math.cos(a) * RG, 0, Math.sin(a) * RG); s.holder.updateMatrixWorld(true); const w = s.holder.getWorldPosition(V3()); return w; };
  const aimAll = (t = 0) => sats.forEach((s, i) => { const w = satPos(i, t); s.sat.up.set(0, 1, 0); const m = new THREE.Matrix4().lookAt(w, V3(0, 0, 0), V3(0, 1, 0)); const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const par = new THREE.Quaternion(); s.holder.parent.getWorldQuaternion(par); s.sat.quaternion.copy(par.invert().multiply(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)))); });
  aimAll(0);
  // the receiver on the ground (the city) and links
  const home = ll(...HOME, RE * 1.002);
  const rx = new THREE.Group(); G.add(rx); rx.position.copy(home); SP(0.09, glowT(0xd8fbff, 1.6), 0, 0, 0, rx, 16); const rxg = sprite(C.cyan, 1.5, 0.9, true); rx.add(rxg);
  const linkM = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.cyan).multiplyScalar(1.3), transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const extraM = new THREE.MeshBasicMaterial({ color: new THREE.Color(C.orange).multiplyScalar(1.4), transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false });
  const links = []; for (let i = 0; i < 10; i++) { const l = tubeBetween(V3(), V3(0, 1, 0), 0.04, linkM, G); const x = tubeBetween(V3(), V3(0, 1, 0), 0.07, extraM, G); l.visible = x.visible = false; links.push({ l, x }); }
  // which satellites are above the city's horizon
  const up = home.clone().normalize();
  const visible = () => sats.map((s, i) => ({ i, p: satPos(i) })).filter((o) => o.p.clone().sub(home).normalize().dot(up) > 0.12);
  // range spheres
  const spheres = [0, 1, 2, 3].map(() => { const r = rangeSphere(G, 10); r.visible = false; return r; });
  const ringI = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.orange).multiplyScalar(1.5), toneMapped: false })); G.add(ringI); ringI.visible = false;
  const pins = [0, 1].map(() => { const g = new THREE.Group(); G.add(g); SP(0.16, glowT(0xffb080, 1.6), 0, 0, 0, g, 16); const s = sprite(C.orange, 2.2, 0.9, true); g.add(s); g.visible = false; return g; });
  const pulses = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(); SP(0.12, glowT(0xd8fbff, 1.6), 0, 0, 0, g, 12); const s = sprite(C.cyan, 1.4, 0.9, true); g.add(s); G.add(g); g.visible = false; pulses.push(g); }
  // state helpers for the chapters
  const pick = (n = 4) => { const v = visible().sort((a, b) => a.p.clone().sub(home).normalize().dot(up) < b.p.clone().sub(home).normalize().dot(up) ? 1 : -1); const out = [v[0]]; // spread: greedy farthest
    while (out.length < Math.min(n, v.length)) { let best = null, bd = -1; for (const o of v) { if (out.includes(o)) continue; const d = Math.min(...out.map((q) => q.p.distanceTo(o.p))); if (d > bd) { bd = d; best = o; } } out.push(best); } return out.map((o) => o.i); };
  const showLinks = (ids, { extra = 0, pulse = null, op = 1 } = {}) => { links.forEach((L, k) => { const i = ids[k]; L.l.visible = L.x.visible = false; pulses[k].visible = false; if (i == null) return;
    const a = satPos(i); const d = a.distanceTo(home); const dir = home.clone().sub(a).normalize(); L.l.visible = true; L.l.material.opacity = 0.8 * op; L.l.set(a, home);
    if (extra > 0) { L.x.visible = true; L.x.set(home, home.clone().add(dir.clone().multiplyScalar(extra))); }
    if (pulse != null) { pulses[k].visible = true; pulses[k].position.copy(a.clone().lerp(home, (pulse + k * 0.13) % 1)); } }); };
  const showSpheres = (ids, { extra = 0, op = 1 } = {}) => spheres.forEach((sp, k) => { const i = ids[k]; sp.visible = i != null; if (i == null) return; const a = satPos(i); sp.position.copy(a); sp.setR(a.distanceTo(home) + extra); sp.setOp(op); });
  const showRing = (i, j, on = true) => { ringI.visible = on; if (!on) return; const a = satPos(i), b = satPos(j); const ra = a.distanceTo(home), rb = b.distanceTo(home); const d = a.distanceTo(b); const x = (d * d + ra * ra - rb * rb) / (2 * d); const r = Math.sqrt(Math.max(0, ra * ra - x * x));
    const n = b.clone().sub(a).normalize(); ringI.position.copy(a.clone().add(n.clone().multiplyScalar(x))); ringI.quaternion.setFromUnitVectors(V3(0, 0, 1), n); ringI.scale.set(r, r, 1); };
  const showPins = (on, far = null) => { pins[0].visible = on; pins[0].position.copy(home); pins[1].visible = on && !!far; if (far) pins[1].position.copy(far); };
  const broadcast = (t, ids = null, on = 1) => sats.forEach((s, i) => s.sat.broadcast(t + i * 0.37, ids && !ids.includes(i) ? 0 : on, 0.6, 4));
  const hideAll = () => { showLinks([]); showSpheres([]); ringI.visible = false; showPins(false); broadcast(0, [], 0); };
  hideAll();
  // cameras
  const camOn = (dist, lat, lon, look = V3(0, 0, 0), fov = 40) => ({ p: ll(lat, lon, dist), l: look, fov });
  const cams = {
    wide: camOn(112, 22, -62, V3(0, 0, 0), 42), high: camOn(105, 58, -80, V3(0, 0, 0), 44), home: camOn(32, 30, -78, home.clone().multiplyScalar(0.7), 44),
    low: { p: ll(18, -104, RE * 1.7), l: ll(44, -70, RE * 1.5), fov: 56 }, side: camOn(120, 5, -10, V3(0, 0, 0), 38), close: camOn(60, 35, -95, home.clone().multiplyScalar(1.6), 46) };
  return { S, G, E, sats, satPos, aimAll, home, rx, visible, pick, showLinks, showSpheres, showRing, showPins, broadcast, hideAll, spheres, ringI, pins, links, pulses, cams, camOn, planes };
}

/* =========================== SATCLOSE: one satellite up close, Earth below =========================== */
export async function satclose(name = "satclose") {
  const S = newSet(name, { bg: 0x03060d, fog: null, env: 0.2, exp: 1.5, far: 4000 }); const G = S.g;
  const [mEarth] = await Promise.all(["earth"].map(ctx.load));
  const EG = new THREE.Group(); G.add(EG); let E;
  if (DAY) { E = premiumEarth(EG, mEarth); const R = 520 / RE; EG.scale.setScalar(R); EG.position.copy(EARTH_C); }   // v2: Earth's limb fills the lower frame behind the satellite
  else { E = earth(EG, mEarth, 0.4); EG.scale.setScalar(60); EG.position.set(0, -700, 0); EG.rotation.set(0.3, 2.4, 0.1); }
  G.add(new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), new THREE.MeshBasicMaterial({ map: starsTex, side: THREE.BackSide, fog: false, color: DAY ? 0x2a2f3a : 0xffffff })));
  if (DAY) starPoints(G, 1700, 5000);
  const sat = buildSat(G, { s: 1, v2: DAY }); sat.position.set(0, 0, 0);
  const cut = buildSat(G, { s: 1, open: true, v2: DAY }); cut.position.set(0, 0, 0); cut.visible = false;
  if (DAY) {   // v2 light ratio about 4:1: raking sun key, raised cool fill, cyan rim from behind
    const key = new THREE.DirectionalLight(0xfff4e6, 4.2); key.position.set(6, 2.2, -1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const kc = key.shadow.camera; kc.left = kc.bottom = -6; kc.right = kc.top = 6; G.add(key, key.target);
    G.add(new THREE.HemisphereLight(0x5a7ab8, 0x0e1830, 0.25));
    const rim = new THREE.DirectionalLight(0x6ad8f0, 0.6); rim.position.set(-4, 3, -5); G.add(rim, rim.target);
    S.view.exp = 1.15; S.view.env = 0.25; }
  else { nlights(G, { sky: 0x5a78b0, ground: 0x203048, hemi: 0.45, sun: 2.4, sunPos: [6, 3, 5], ext: 6, amb: 0.08, sunColor: 0xfff0dc, map: 2048 });
    spot(G, 0x9ab8f0, 6, [-4, 2, 3], [0, 0, 0], { angle: 0.5, pen: 1 }); }
  // peel: a foil door on the +z face, hinged at its -x edge, with the thin orange edge glow
  const door = new THREE.Group(); door.position.set(-0.5, 0, 0.51); cut.add(door); door.visible = false;
  { const dm = satMats().foil; const pnl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.03), dm); pnl.position.x = 0.5; door.add(pnl);
    for (const [w, h, x, y] of [[1.0, 0.012, 0.5, 0.55], [1.0, 0.012, 0.5, -0.55], [0.012, 1.1, 1.0, 0], [0.012, 1.1, 0.0, 0]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.034), edgeGlow); e.position.set(x, y, 0); door.add(e); } }   // thin orange glow on the cut edges only
  const setPeel = (k) => { door.visible = k > 0 && k < 1; door.rotation.y = -1.9 * k; };
  // the signal leaving: rings going down toward Earth, a cone of light
  const cone = new THREE.Mesh(new THREE.ConeGeometry(14, 40, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(C.cyan) } }, vertexShader: "varying vec3 n, v; varying float h; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -q.xyz; h = uv.y; gl_Position = projectionMatrix * q; }", fragmentShader: "varying vec3 n, v; varying float h; uniform vec3 c; void main(){ float f = abs(dot(normalize(n), normalize(v))); float a = .34 * smoothstep(0., .30, f) * (.35 + .65 * f) * smoothstep(0., .8, h) * smoothstep(1., .93, h) * smoothstep(.3, 3., length(v)); gl_FragColor = vec4(c * a, a); }" })); cone.position.y = -20.8; G.add(cone);
  const setOpen = (o, k = 1) => { sat.visible = !o; cut.visible = o; setPeel(o ? k : 0); };
  const cams = { hero: { p: V3(3.6, 1.2, 4.2), l: V3(0, -0.2, 0), fov: 40 }, under: { p: V3(1.2, -3.2, 2.4), l: V3(0, -0.3, 0), fov: 46 }, wide: { p: V3(9, 3, 11), l: V3(0, -1.5, 0), fov: 40 },
    inside: { p: V3(1.9, 0.35, 0.9), l: V3(0.15, 0.05, 0), fov: 38 }, clocks: { p: V3(1.15, 0.3, 0.55), l: V3(0.15, 0.1, -0.05), fov: 36 }, earthward: { p: V3(0.8, 1.8, 1.4), l: V3(-0.2, -8, -1), fov: 52 },
    hero2: { p: V3(2.8, -0.6, 3.4), l: V3(0, 0.1, 0), fov: 38 }, clocks2: { p: V3(1.35, 0.4, 0.95), l: V3(0.15, 0.1, -0.05), fov: 34 }, beam: { p: V3(-1.6, -2.4, 1.2), l: V3(0, -6, 0), fov: 48 }, peel: { p: V3(1.8, 0.6, 2.0), l: V3(0.15, 0.05, 0), fov: 36 } };
  if (DAY) { cams.hero = cams.hero2; cams.clocks = cams.clocks2; cams.earthward = { p: V3(2.9, 1.5, 3.7), l: V3(0.1, -2.3, -0.2), fov: 48 }; cams.inside = cams.peel;
    cams.under = { p: V3(3.0, 0.1, 3.9), l: V3(-0.3, -0.6, 0), fov: 46 };   // v2.4: tilted down so the limb fills the lower half   // v2.3: from below-side so Earth's limb fills the back of the frame, never a black void
    cams.wide = { p: V3(5.4, 1.4, 6.6), l: V3(0, -1.2, 0), fov: 40 }; }   // v2.3: closer, the satellite reads bigger over the planet
  return { S, G, sat, cut, setOpen, setPeel, cone, cams, M: cut.userData.M, W: (v) => cut.localToWorld(v.clone()) };
}

/* =========================== ATMOS: a cut slab of sky over a city (heights exaggerated, layers labelled by chapters) ===========================
   x across (80), z depth (24); ground top at y = 0; lower atmosphere 0-4; ionosphere 10-17; the satellite at the top left. */
const dotTex = () => canvasTex(64, 64, (g, w, h) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 31); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,.9)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.clearRect(0, 0, w, h); g.fillStyle = r; g.fillRect(0, 0, w, h); });
export async function atmos(name = "atmos") {
  const S = newSet(name, { bg: 0x070d1a, fog: null, env: 0.25, exp: 2.2, far: 600 }); const G = S.g;
  G.add(new THREE.Mesh(new THREE.SphereGeometry(330, 48, 24), new THREE.MeshBasicMaterial({ color: 0x08111f, side: THREE.BackSide, fog: false })));
  { const q = [], c = []; for (let i = 0; i < 2600; i++) { const u = rnd(i * 1.7) * 2 - 1, a = rnd(i * 3.9) * 6.2832, r = Math.sqrt(1 - u * u), b = 0.25 + 0.75 * rnd(i * 7.7) ** 4; q.push(310 * r * Math.cos(a), 310 * u, 310 * r * Math.sin(a)); c.push(b, b, b * 1.05); } const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); sg.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); G.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.75, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false }))); }
  const Wd = 80, Dp = 24;
  // ground block: city at night on top, strata on the cut faces with the orange glowing edge
  const cityTex = canvasTex(2048, 616, (g, w, h) => { g.fillStyle = "#1c2230"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const x = rnd(i) * w, y = rnd(i * 3) * h; const d = Math.exp(-(((x - w * 0.5) / (w * 0.22)) ** 2) - (((y - h * 0.5) / (h * 0.6)) ** 2)); if (rnd(i * 7) > d * 1.2) continue; g.fillStyle = rnd(i * 5) < 0.8 ? "rgba(255,190,110,.9)" : "rgba(160,200,255,.9)"; g.fillRect(x, y, 2, 2); }
    g.strokeStyle = "rgba(255,180,100,.35)"; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(rnd(i * 9) * w, 0); g.lineTo(rnd(i * 13) * w, h); g.stroke(); } });
  const strata = canvasTex(1024, 256, (g, w, h) => { const cs = ["#3a3530", "#4a4038", "#5a4a3c", "#3e3a36"]; let y = 0; for (let i = 0; y < h; i++) { const t = 30 + 50 * rnd(i); g.fillStyle = cs[i % 4]; g.fillRect(0, y, w, t); y += t; } g.strokeStyle = "#ff7030"; g.lineWidth = 10; g.strokeRect(0, 0, w, h); });
  const DT = await import("./detail_sets.js"); const T = DT.townSlab(G, Wd, Dp);   // v2.8: land, river, town, cut faces
  DT.cutFace(G, Wd, 6, (x) => T.hum(x, Dp / 2), (m) => m.position.set(0, 0, Dp / 2)); DT.cutFace(G, Dp, 6, (u) => T.hum(Wd / 2, -u), (m) => { m.position.set(Wd / 2, 0, 0); m.rotation.y = Math.PI / 2; }); DT.cutFace(G, Dp, 6, (u) => T.hum(-Wd / 2, u), (m) => { m.position.set(-Wd / 2, 0, 0); m.rotation.y = -Math.PI / 2; });
  // layers: glassy volumes with soft colour; cloud puffs low, charged particles high
  const vol = (y0, y1, col, op) => { const m = new THREE.Mesh(new THREE.BoxGeometry(Wd, y1 - y0, Dp), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, toneMapped: false })); m.position.y = (y0 + y1) / 2; G.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 })); e.position.copy(m.position); G.add(e); return m; };
  const tropo = vol(0.02, 4, 0x4a78b8, 0.10), iono = vol(10, 17, 0x2f8f98, 0.10);
  DT.cloudBox(G, Wd - 1, 1.7, 3.9, Dp - 1, { sun: V3(40, 60, 50) });
  const pts = []; for (let i = 0; i < 2600; i++) pts.push((rnd(i * 7) - 0.5) * Wd, 10 + 7 * rnd(i * 13), (rnd(i * 11) - 0.5) * Dp);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); G.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffb070, size: 0.15, map: dotTex(), transparent: true, opacity: 0.85, depthWrite: false })));
  nlights(G, { sky: 0x6a88c0, ground: 0x18202c, hemi: 0.8, sun: 1.2, sunPos: [40, 60, 50], ext: 50, amb: 0.08 });
  const sat = buildSat(G, { s: 1.6, v2: true }); sat.position.set(-26, 27, -2); sat.rotation.set(0, 0.6, -0.35);
  // two signals from the satellite (L1 cyan, L5 orange), delayed differently in the ionosphere
  const from = V3(-25, 25.5, -2), city = V3(0, 0.3, 0);
  const ray = (col, bend, r) => { const pts = []; for (let k = 0; k <= 60; k++) { const t = k / 60; const p = from.clone().lerp(city, t); const inI = clamp01((p.y - 10) / 3.5) * clamp01((17 - p.y) / 3.5); p.x += bend * inI; p.z += bend * 0.3 * inI; pts.push(p); }
    return tube(pts, r, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.3), toneMapped: false, transparent: true, opacity: 0.95 }), G); };
  const r1 = ray(C.cyan, 0.4, 0.12), r2 = ray(C.orange, 1.4, 0.12);
  const rx = sprite(C.cyan, 2.2, 0.9, true); rx.position.copy(city); G.add(rx);
  const bounce = new THREE.Group(); G.add(bounce);
  const cams = { slice: { p: V3(40, 14, 44), l: V3(-5, 10, 0), fov: 40 }, iono: { p: V3(14, 15, 34), l: V3(-8, 13, 0), fov: 36 }, low: { p: V3(16, 4, 30), l: V3(-2, 3, 0), fov: 40 },
    ground: { p: V3(8, 1.5, 6.5), l: V3(-9, 8, -2), fov: 52 }, sat: { p: V3(-14, 30, 18), l: V3(-24, 22, -2), fov: 42 } };
  return { S, G, r1, r2, tropo, iono, sat, cams, from, city };
}
