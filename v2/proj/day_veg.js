/* v2.3 PREMIUM COUNTRYSIDE (daylight only) - our own lush grass, hedgerows, rounded tree lines, bushes and soft distant hills.
   Everything is generated here (canvas textures + instanced alpha cards), so it is original, free and light on the T500:
   one InstancedMesh per kind, shared materials, 1K/2K canvases. */
import { BIOMES, groundGLSL, sward } from "./environment_presets_kit.js";
import { THREE, V3, canvasTex, rnd, ctx } from "./look.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"; import { forest, woods, meadow, LEAF, fbm } from "./scenery.js"; LEAF.value = 0.62;   // GPS daylight exposure is higher than the maglev film's
const GLL = new GLTFLoader(); const GC = {}; const phm = (id) => (GC[id] ??= GLL.loadAsync(`ph/${id}/${id}.gltf`));

const TAU = Math.PI * 2;
let R = 1; const rr = () => ((R = (R * 16807) % 2147483647) / 2147483647);

/* ---------- textures ---------- */
const T = {};
// lush meadow grass seen from above/at an angle: dense blades in layered greens, like a mown-but-thick field
function grassTex() { if (T.grass) return T.grass; R = 7; const S = 1024;
  const t = canvasTex(S, S, (g, w, h) => { g.fillStyle = "#33491a"; g.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 26000; i++) { const x = rr() * w, y = rr() * h, L = 10 + rr() * 26, a = -0.9 + rr() * 0.5 + (rr() - 0.5) * 0.3;
      const v = rr(), lt = layer === 2 ? 0.55 + 0.45 * v : 0.25 + 0.5 * v; const r = Math.round(44 + 78 * lt), gg = Math.round(66 + 92 * lt), b = Math.round(16 + 34 * lt);
      g.strokeStyle = `rgba(${r},${gg},${b},${0.55 + 0.4 * rr()})`; g.lineWidth = 1 + rr() * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 3, y - L * 0.55, x + Math.cos(a) * L, y - Math.sin(-a) * 0 - L);
      g.stroke(); }
    // soft shadow pockets so it never reads flat
    for (let i = 0; i < 300; i++) { const x = rr() * w, y = rr() * h, r = 8 + rr() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(20,34,8,0.35)"); gr.addColorStop(1, "rgba(20,34,8,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return (T.grass = t); }
// a leaf cluster with alpha: dozens of small leaves, darker inside, sunlit rim at the top
function leafTex(hue = 0) { const k = "leaf" + hue; if (T[k]) return T[k]; R = 11 + hue * 5;
  const t = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * 0.46; const x = w / 2 + Math.cos(a) * d * w, y = h / 2 + Math.sin(a) * d * h; const up = 1 - y / h;
      const lt = 0.18 + 0.55 * up * (0.6 + 0.4 * rr()) + 0.15 * d; const r = Math.round((26 + hue * 9) + 58 * lt), gg = Math.round(44 + 88 * lt), b = Math.round(16 + 26 * lt);
      g.save(); g.translate(x, y); g.rotate(rr() * TAU); g.fillStyle = `rgb(${r},${gg},${b})`; g.beginPath(); g.ellipse(0, 0, 9 + rr() * 6, 4 + rr() * 3, 0, 0, TAU); g.fill(); g.restore(); } });
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (T[k] = t); }

/* ---------- materials ---------- */
export function grassMat(tileM = 3) { const m = new THREE.MeshStandardMaterial({ map: grassTex(), color: 0xa6ae96, roughness: 0.92, metalness: 0 }); m.userData.tile = tileM;
  // break the tiling with a second, rotated, larger sample and a slow light/dark drift (mown stripes and patches)
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <map_fragment>", `
      vec2 uA = vWP.xz / ${tileM.toFixed(2)}; vec2 uB = mat2(0.8,-0.6,0.6,0.8) * vWP.xz / ${(tileM * 2.7).toFixed(2)} + 0.31;
      vec4 tA = texture2D(map, uA), tB = texture2D(map, uB);
      float n = sin(vWP.x * 0.021 + sin(vWP.z * 0.017) * 2.0) * 0.5 + 0.5; float n2 = sin(vWP.z * 0.06 + vWP.x * 0.013) * 0.5 + 0.5;
      vec4 sampledDiffuseColor = mix(tA, tB, 0.42); sampledDiffuseColor.rgb *= 0.84 + 0.26 * n + 0.08 * n2; sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sampledDiffuseColor.rgb * vec3(1.08, 1.02, 0.85), n2 * 0.35);
      diffuseColor *= sampledDiffuseColor;`); };
  m.customProgramCacheKey = () => "lushgrass" + tileM; return m; }
const leafMat = (hue) => new THREE.MeshStandardMaterial({ map: leafTex(hue), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 });
// leaf-shaped shadows: the shadow pass uses the same alpha cut-out as the leaves (otherwise every card casts a square)
const leafDepth = (hue) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex(hue), alphaTest: 0.5, side: THREE.DoubleSide });

/* ---------- geometry: crowns made of leaf cards ---------- */
// N crossed alpha cards scattered over an ellipsoid (rx, ry, rz) centred at c, merged into one BufferGeometry
function cardBlob(cards, c, rx, ry, rz, size) { const geos = [];
  for (let i = 0; i < cards; i++) { const u = rr() * TAU, v = Math.acos(2 * rr() - 1), s = 0.55 + 0.45 * Math.cbrt(rr());
    const p = V3(Math.sin(v) * Math.cos(u) * rx * s, Math.cos(v) * ry * s, Math.sin(v) * Math.sin(u) * rz * s).add(c);
    const q = new THREE.PlaneGeometry(size * (0.8 + 0.4 * rr()), size * (0.8 + 0.4 * rr())); q.rotateZ(rr() * TAU); q.rotateY(rr() * TAU); q.rotateX((rr() - 0.5) * 1.2); q.translate(p.x, p.y, p.z);
    // normals point out of the crown so lighting is soft and round, not flat cards
    const n = q.attributes.normal, P = q.attributes.position; for (let k = 0; k < n.count; k++) { const d = V3(P.getX(k) - c.x, (P.getY(k) - c.y) * 1.2, P.getZ(k) - c.z).normalize(); n.setXYZ(k, d.x, d.y, d.z); }
    geos.push(q); }
  return geos; }
function merge(geos) { let nv = 0, ni = 0; for (const g of geos) { nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni); let ov = 0, oi = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3); uv.set(g.attributes.uv.array, ov * 2); const I = g.index.array; for (let k = 0; k < I.length; k++) idx[oi + k] = I[k] + ov; ov += g.attributes.position.count; oi += I.length; g.dispose(); }
  const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); m.setIndex(new THREE.BufferAttribute(idx, 1)); return m; }
// a broadleaf tree template (unit ~ 10 m tall): a few lobes forming a rounded crown, plus trunk/limb geometry
function treeTemplate(seed, H = 10) { R = 100 + seed * 37; const geos = []; const lobes = 6 + Math.floor(rr() * 4); const cw = H * (0.34 + rr() * 0.1);
  for (let i = 0; i < lobes; i++) { const a = rr() * TAU, d = rr() * cw * 0.55; const c = V3(Math.cos(a) * d, H * (0.58 + rr() * 0.28), Math.sin(a) * d); const r = cw * (0.45 + rr() * 0.25); geos.push(...cardBlob(60, c, r, r * 0.8, r, H * 0.2)); }
  geos.push(...cardBlob(70, V3(0, H * 0.66, 0), cw, cw * 0.72, cw, H * 0.22));
  const crown = merge(geos); const trunk = new THREE.CylinderGeometry(H * 0.022, H * 0.04, H * 0.62, 8); trunk.translate(0, H * 0.31, 0); return { crown, trunk }; }
function bushTemplate(seed) { R = 300 + seed * 17; return merge(cardBlob(46, V3(0, 0.55, 0), 1.0, 0.7, 1.0, 0.75)); }
// a 6 m hedgerow piece: lumpy, slightly uneven top
function hedgeTemplate(seed) { R = 500 + seed * 13; const geos = []; for (let i = 0; i < 6; i++) { const x = -3 + i * 1.2 + rr() * 0.3, hh = 1.2 + rr() * 0.5; geos.push(...cardBlob(32, V3(x, hh * 0.6, 0), 0.95, hh * 0.62, 0.85, 0.7)); } return merge(geos); }

/* ---------- placement ---------- */
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S3 = V3(), P3 = V3();
function instanced(geo, mat, list, p, shadow = true) { const I = new THREE.InstancedMesh(geo, mat, list.length); if (mat.alphaTest > 0 && mat.map) I.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: mat.alphaTest, side: THREE.DoubleSide }); list.forEach(([x, y, z, s, ry, sy = s], i) => { Q.setFromAxisAngle(V3(0, 1, 0), ry); S3.set(s, sy, s); P3.set(x, y, z); M4.compose(P3, Q, S3); I.setMatrixAt(i, M4); }); I.castShadow = shadow; I.receiveShadow = true; p.add(I); return I; }
const inside = (x, z, rects) => rects.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

/* countryside(G, opts)
   clear:  [[x0,z0,x1,z1], ...] world rects kept free of trees/hedges/blades (yards, roads, buildings)
   hedges: [[[x,z],[x,z],...], ...] polylines along field edges
   trees:  [[x,z], ...] specimen trees; belts: [[[x,z],[x,z]], ...] dense tree lines
   blades: [[x0,z0,x1,z1,count], ...] patches of 3D grass blades near cameras
   hills:  true for a soft hill ring on the horizon */
export function countryside(G, { clear = [], hedges = [], trees = [], belts = [], bushes = [], blades = [], rocks = [], hills = true, ground = true, groundY = -0.005, seed = 1, yAt = () => 0 } = {}) {
  const g = new THREE.Group(); G.add(g);
  if (ground) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), grassMat(3.2)); m.rotation.x = -Math.PI / 2; m.position.y = groundY; m.receiveShadow = true; g.add(m); }
  const LM = [leafMat(0), leafMat(1), leafMat(2)], bark = new THREE.MeshStandardMaterial({ color: 0x4a3f34, roughness: 0.9 });
  // trees: 3 templates, each instanced
  const TT = [0, 1, 2].map((k) => treeTemplate(k + seed * 3)); const lists = [[], [], []]; R = 900 + seed;
  const addTree = (x, z, s, y) => { if (inside(x, z, clear)) return; const k = Math.floor(rr() * 3); lists[k].push([x, (y ?? yAt(x, z) ?? 0) - 0.2, z, s, rr() * TAU, s * (0.9 + rr() * 0.25)]); };
  trees.forEach(([x, z, s, y]) => addTree(x, z, s ?? 0.9 + rr() * 0.5, y));
  belts.forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 6.5); for (let i = 0; i <= n; i++) { const u = i / n; addTree(a[0] + (b[0] - a[0]) * u + (rr() - 0.5) * 4, a[1] + (b[1] - a[1]) * u + (rr() - 0.5) * 5, 0.85 + rr() * 0.75); } });
  lists.forEach((l, k) => { if (!l.length) return; instanced(TT[k].crown, LM[k], l, g); instanced(TT[k].trunk, bark, l, g); });
  // hedgerows
  const HT = hedgeTemplate(seed), hl = []; if (false) hedges.forEach((pl) => { for (let j = 0; j < pl.length - 1; j++) { const [ax, az] = pl[j], [bx, bz] = pl[j + 1]; const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 5.4), ry = -Math.atan2(bz - az, bx - ax);
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (!inside(x, z, clear)) hl.push([x, (yAt(x, z) ?? 0) - 0.1, z, 0.95 + rr() * 0.2, ry + (rr() - 0.5) * 0.1, 0.85 + rr() * 0.45]); }
    for (let i = 0; i < n; i += 4) { const u = rr(), x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (rr() < 0.5 && !inside(x, z, clear)) addTreeLate.push([x, z]); } } });
  if (hl.length) instanced(HT, LM[1], hl, g);
  // bushes
  const BT = bushTemplate(seed), bl = []; bushes.forEach(([x, z, s = 1, y]) => { if (!inside(x, z, clear)) bl.push([x, (y ?? yAt(x, z) ?? 0) - 0.15, z, s * (0.8 + rr() * 0.6), rr() * TAU, s * (0.7 + rr() * 0.5)]); });
  if (bl.length) instanced(BT, LM[2], bl, g);
  // 3D grass blades near the cameras
  if (blades.length) { const bg = new THREE.PlaneGeometry(0.05, 0.32, 1, 3); bg.translate(0, 0.16, 0); { const P = bg.attributes.position; for (let k = 0; k < P.count; k++) { const y = P.getY(k); P.setX(k, P.getX(k) * (1 - y / 0.34)); P.setZ(k, 0.06 * (y / 0.32) ** 2); } bg.computeVertexNormals(); }
    { const P = bg.attributes.position, col = new Float32Array(P.count * 3); for (let k = 0; k < P.count; k++) { const u = P.getY(k) / 0.32; col.set([0.16 + 0.22 * u, 0.25 + 0.3 * u, 0.06 + 0.08 * u], k * 3); } bg.setAttribute("color", new THREE.BufferAttribute(col, 3)); }
    const bm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
    const bls = []; blades.forEach(([x0, z0, x1, z1, n, y]) => { for (let i = 0; i < n; i++) { const x = x0 + rr() * (x1 - x0), z = z0 + rr() * (z1 - z0); if (!inside(x, z, clear)) bls.push([x, y ?? 0, z, 0.7 + rr() * 0.9, rr() * TAU, 0.6 + rr() * 1.0]); } });
    instanced(bg, bm, bls, g, false); }
  // soft hills on the horizon: a ring of low rolling terrain the fog turns blue
  if (hills) { const geo = new THREE.RingGeometry(650, 2400, 160, 12); const P = geo.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), r = Math.hypot(x, y), a = Math.atan2(y, x);
      const h = (Math.sin(a * 5 + 1.3) * 0.5 + 0.5) * 55 + (Math.sin(a * 13 + 0.4) * 0.5 + 0.5) * 22 + (Math.sin(a * 29) * 0.5 + 0.5) * 8; P.setZ(k, h * Math.min(1, (r - 650) / 500) * (r > 1900 ? (2400 - r) / 500 : 1)); }
    geo.computeVertexNormals(); const hm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x5a7448, roughness: 1 })); hm.rotation.x = -Math.PI / 2; hm.position.y = -0.5; g.add(hm);
    // distant tree band along the first hill line
    const far = []; for (let i = 0; i < 520; i++) { const a = rr() * TAU, r = 620 + rr() * 260; far.push([Math.cos(a) * r, 0, Math.sin(a) * r, 2.0 + rr() * 1.6, rr() * TAU, 1.6 + rr() * 1.2]); }
    instanced(TT[0].crown, LM[0], far, g, false); }
  // stones: three mossy rock templates, instanced, half-sunk in the grass
  if (rocks.length) { const RT = [0, 1, 2].map((k) => rockTemplate(k + seed)); const rl = [[], [], []]; const rm = rockMat();
    rocks.forEach(([x, z, s = 1, y = 0]) => { if (inside(x, z, clear)) return; const k = Math.floor(rr() * 3); rl[k].push([x, y - 0.12 * s, z, s * (0.5 + rr() * 0.9), rr() * TAU, s * (0.35 + rr() * 0.45)]); });
    rl.forEach((l, k) => l.length && instanced(RT[k], rm, l, g)); }
  if (addTreeLate.length) { const l = []; addTreeLate.splice(0).forEach(([x, z]) => l.push([x, (yAt(x, z) ?? 0) - 0.2, z, 0.8 + rr() * 0.6, rr() * TAU, 0.9 + rr() * 0.3])); instanced(TT[1].crown, LM[1], l, g); instanced(TT[1].trunk, bark, l, g); }
  return g; }
const addTreeLate = [];

function rockTemplate(seed) { R = 700 + seed * 29; const geo = new THREE.IcosahedronGeometry(1, 3); const P = geo.attributes.position; const f = [V3(rr(), rr(), rr()), V3(rr(), rr(), rr()), V3(rr(), rr(), rr())].map((v) => v.multiplyScalar(TAU));
  const col = new Float32Array(P.count * 3);
  for (let k = 0; k < P.count; k++) { const v = V3(P.getX(k), P.getY(k), P.getZ(k)); const n = 0.22 * Math.sin(v.x * 2.3 + f[0].x) * Math.sin(v.z * 2.1 + f[0].z) + 0.12 * Math.sin(v.y * 4.7 + f[1].y) + 0.07 * Math.sin((v.x + v.z) * 7.3 + f[2].x);
    v.multiplyScalar(1 + n); v.x = Math.round(v.x * 3.2) / 3.2 * 0.35 + v.x * 0.65; P.setXYZ(k, v.x, v.y, v.z);
    const moss = Math.max(0, Math.min(1, (v.y - 0.1) * 1.6 + 0.3 * Math.sin(v.x * 5 + v.z * 3))); const gr = 0.55 + 0.25 * Math.sin(v.x * 9 + v.y * 7);
    col.set([gr * (1 - moss) + 0.36 * moss, gr * (1 - moss) + 0.42 * moss, gr * (1 - moss) * 0.97 + 0.2 * moss], k * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo; }
let RM; function rockMat() { if (RM) return RM; const L = new THREE.TextureLoader(); const ld = (f, s) => { const t = L.load(`ph/rocky_trail/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); if (s) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return (RM = new THREE.MeshStandardMaterial({ map: ld("diff", 1), normalMap: ld("nor"), roughnessMap: ld("rough"), vertexColors: true, color: 0xb8b4aa, roughness: 1, metalness: 0 })); }

/* autoDress(S, h): every other daylight outdoor set. Swaps the old grass for the lush grass, swaps the old oak props for our trees at the
   same spots, and scatters hedgerows, belts, bushes, stones and 3D blades only where a downward ray lands on grass. */
export async function autoDress(S, h, { seed = 3, oaks = [] } = {}) { const G = S.g; if (S.dressed) return; S.dressed = true; G.updateMatrixWorld(true); const T0 = performance.now();
  const gm = photoGrass(), grassMeshes = [];
  G.traverse((o) => { if (o.isMesh && o.material && o.material.map && o.material.map.userData && o.material.map.userData.grass) { o.material = o.userData.cutBore ? boreCut(gm) : gm; grassMeshes.push(o); } });
  if (!grassMeshes.length) return;
  const all = []; G.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && o.visible && !(o.material && o.material.transparent && o.material.opacity < 0.5)) all.push(o); });
  const rc = new THREE.Raycaster(); const down = V3(0, -1, 0);
  const onGrass = (x, z) => { rc.set(V3(x, 80, z), down); rc.far = 200; const hits = rc.intersectObjects(all, false); const gh = hits.find((q) => grassMeshes.includes(q.object)); if (!gh) return null;
    // reject if anything else (road, lot, kerb, building) sits on or just under/over the grass here
    return hits.some((q) => !grassMeshes.includes(q.object) && q.point.y > gh.point.y - 0.6) ? null : gh.point.y; };
  R = 4000 + seed; const blades = [], bushes = [], rocks = [], trees = [];
  // 3D blades and stones in front of every camera, out to ~45 m
  const cams = Object.values(h.cams || {}).filter((c) => c && c.p && c.l);
  // keep every camera's view line clear: nothing tall within 7 m of the segment from the camera to what it looks at
  const segD = (x, z, c) => { const ax = c.p.x, az = c.p.z, bx = c.l.x, bz = c.l.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); return Math.hypot(x - ax - t * dx, z - az - t * dz); };
  const clearOf = (x, z, r) => cams.every((c) => segD(x, z, c) > r);
  for (const c of cams) { const f = c.l.clone().sub(c.p); f.y = 0; if (f.lengthSq() < 1e-6) continue; f.normalize(); const sd = V3(-f.z, 0, f.x);
    for (let i = 0; i < 480; i++) { const d = 1 + rr() ** 1.6 * 44, s = (rr() - 0.5) * d * 1.3; const x = c.p.x + f.x * d + sd.x * s, z = c.p.z + f.z * d + sd.z * s; const y = onGrass(x, z); if (y === null) continue;
      if (!MINVEG && d < 28 && [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].every(([ox, oz]) => onGrass(x + ox, z + oz) !== null)) blades.push([x - 1.4, z - 1.4, x + 1.4, z + 1.4, 70, y]); if (rr() < 0.035 && clearOf(x, z, 4)) rocks.push([x, z, 0.4 + rr() * 0.8, y]); if (rr() < 0.02 && d > 12 && clearOf(x, z, 6)) bushes.push([x, z, 0.9 + rr() * 0.5, y]); } }
  // hedgerows: a field grid of lines every ~70 m out to 260 m, kept only where they land on grass
  const hedges = [], belts = [];
  if (!MINVEG) for (let k = -3; k <= 3; k++) for (const ax of [0, 1]) { const seg = []; let run = [];   // v2.5g: hedges/blades are unused in MINVEG, skip their raycasts (ch28 load time)
    for (let t = -260; t <= 260; t += 5.4) { const x = ax ? k * 72 + 9 : t, z = ax ? t : k * 72 + 13; const y = onGrass(x, z); if (y !== null && Math.hypot(x, z) > 28) run.push([x, z]); else { if (run.length > 2) seg.push(run); run = []; } }
    if (run.length > 2) seg.push(run); seg.forEach((r) => { let cur = []; for (const q of r) { if (clearOf(q[0], q[1], 5)) cur.push(q); else { if (cur.length > 2) hedges.push([cur[0], cur[cur.length - 1]]); cur = []; } } if (cur.length > 2) hedges.push([cur[0], cur[cur.length - 1]]); }); }
  for (const [x, z, s] of oaks) if (clearOf(x, z, 9)) trees.push([x, z, s]);
  for (let i = 0; i < 90; i++) { const a = rr() * TAU, r = 170 + rr() * 130; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (clearOf(x, z, 9) && onGrass(x, z) !== null) trees.push([x, z, 0.9 + rr() * 0.8]); }
  for (let i = 0; i < 50; i++) { const a = rr() * TAU, r = 30 + rr() * 140; const x = Math.cos(a) * r, z = Math.sin(a) * r; const y = onGrass(x, z); if (y !== null && clearOf(x, z, 6)) { rr() < 0.5 ? bushes.push([x, z, 1.2, y]) : rocks.push([x, z, 0.6 + rr(), y]); } }
  console.log("VEGT autodress-scatter", ((performance.now() - T0) / 1000).toFixed(1));
  const minY = Math.min(0, ...grassMeshes.map((m) => new THREE.Box3().setFromObject(m).min.y));
  return countryside2(G, { S, grass: grassMeshes, seed, hedges: hedges.map(([a, b]) => [a, b]), trees, bushes, rocks: rocks.map(([x, z, s, y]) => [x, z, s * 0.7, y]), blades, hills: !S.noHills, ground: true, groundY: minY - 0.4, yAt: (x, z) => onGrass(x, z), cams }); }


/* ================= v2.4: PHOTO-SCANNED VEGETATION (Poly Haven CC0) =================
   Real scanned trees, shrubs, grass clumps and mossy rocks. Near the cameras the real meshes are used; further out each model is
   replaced by an impostor: the real model rendered once, from 4 sides, into a texture atlas, drawn on a billboard that turns to face
   the camera (and the sun, in the shadow pass, so the shadow is the real silhouette). Premium look at a fraction of the triangles. */
const IMP = {};
async function bake(id, px = 512, gain = 1) { if (IMP[id]) return IMP[id];
  // pre-baked atlas shipped with the project (tools/bake_imp.mjs): no 100 MB scans to load at render time
  try { const meta = await fetch(`ph/imp/${id}.json`).then((r) => (r.ok ? r.json() : null)); if (meta) { const tex = await new THREE.TextureLoader().loadAsync(`ph/imp/${id}.png`); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return (IMP[id] = Object.assign(meta, { tex })); } } catch (e) {}
  let src;
  if (id === "grass_tuft") { // a dense meadow tuft built from the scanned bermuda-grass clumps, baked like any other model
    const gb = await phm("grass_bermuda_01"); gb.scene.updateMatrixWorld(true); const ms = []; gb.scene.traverse((o) => o.isMesh && ms.push(o)); src = new THREE.Group(); R = 77;
    for (let i = 0; i < 260; i++) { const o = ms[i % ms.length]; const m = new THREE.Mesh(o.geometry, o.material); m.applyMatrix4(o.matrixWorld); const a = rr() * 6.283, d = Math.sqrt(rr()) * 0.07;
      const w = new THREE.Group(); w.add(m); w.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); w.rotation.y = rr() * 6.283; w.scale.setScalar(2.2 + rr() * 2.2); src.add(w); }
    src.updateMatrixWorld(true); }
  else { const g = await phm(id); src = g.scene; }
  const box = new THREE.Box3().setFromObject(src), size = box.getSize(V3()), ctr = box.getCenter(V3()); const W = Math.max(size.x, size.z), H = size.y;
  const r = ctx.film.renderer, rt = new THREE.WebGLRenderTarget(px * 2, px * 2 * (H / W > 1.2 ? 1 : 1), { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(); const m = src.clone(true); sc.add(m);
  sc.add(new THREE.HemisphereLight(0xdfe8ff, 0x5a5040, 1.3 * gain)); const d = new THREE.DirectionalLight(0xfff1de, 2.4 * gain); d.position.set(-2, 4, 3); sc.add(d); const d2 = new THREE.DirectionalLight(0xcfe0ff, 0.6); d2.position.set(3, 2, -2); sc.add(d2);
  const half = Math.max(W, H) * 0.52; const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.01, 100 * half);
  const prevT = r.getRenderTarget(), prevC = r.getClearColor(new THREE.Color()), prevA = r.getClearAlpha(), prevTM = r.toneMapping, prevSM = r.shadowMap.enabled; r.toneMapping = THREE.NoToneMapping;
  r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.setScissorTest(true);
  for (let v = 0; v < 4; v++) { const a = (v / 4) * Math.PI * 2; cam.position.set(ctr.x + Math.sin(a) * half * 20, ctr.y, ctr.z + Math.cos(a) * half * 20); cam.lookAt(ctr.x, ctr.y, ctr.z); cam.updateMatrixWorld();
    // keep the key light at the same side of the view, so every face reads lit from the upper left
    d.position.copy(cam.position).sub(ctr).normalize().applyAxisAngle(V3(0, 1, 0), 0.7).multiplyScalar(5).add(V3(0, 4, 0));
    const vx = (v % 2) * px, vy = Math.floor(v / 2) * px; r.setViewport(vx, vy, px, px); r.setScissor(vx, vy, px, px); r.render(sc, cam); }
  r.setScissorTest(false); r.setRenderTarget(prevT); r.setClearColor(prevC, prevA); r.toneMapping = prevTM; r.setViewport(0, 0, r.domElement.width, r.domElement.height);
  if (id !== "rock_moss_set_01" && id !== "grass_tuft") { src.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"]) if (o.material[k]) o.material[k].dispose(); } }); delete GC[id]; }   // the scan is only needed for the bake: free the T500's memory
  // where the model sits in its square: bottom of the bbox relative to the square
  const info = { tex: rt.texture, size: half * 2, base: (box.min.y - (ctr.y - half)) / (half * 2), W, H, ctrOff: 0, rt, px };
  return (IMP[id] = info); }
const BBV = `
  vec4 bbC = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float bbSX = length(instanceMatrix[0].xyz), bbSY = length(instanceMatrix[1].xyz);
  vec3 bbR = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); bbR.y = 0.0; bbR = normalize(bbR + vec3(1e-5, 0.0, 0.0));
  vec3 bbW = bbC.xyz + bbR * position.x * bbSX + vec3(0.0, 1.0, 0.0) * position.y * bbSY;
  vec4 mvPosition = viewMatrix * vec4(bbW, 1.0); gl_Position = projectionMatrix * mvPosition;`;
const BBUV = `
  { vec4 c0 = modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0); vec3 camW = cameraPosition; vec2 dd = camW.xz - c0.xz;
    float yaw = atan(instanceMatrix[0].z, instanceMatrix[0].x); float a = atan(dd.x, dd.y) + yaw; float vi = mod(floor(a / 6.2831853 * 4.0 + 0.5), 4.0);
    vMapUv = uv * 0.5 + vec2(mod(vi, 2.0) * 0.5, floor(vi / 2.0) * 0.5); }`;
function impMat(info, tint = 0xffffff, glow = 0.3, gcol = [1, 1, 0.9]) { const m = new THREE.MeshStandardMaterial({ map: info.tex, emissiveMap: info.tex, emissive: new THREE.Color(glow * gcol[0], glow * gcol[1], glow * gcol[2]), alphaTest: 0.5, color: tint, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });   // a little light through the leaves
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", BBV).replace("#include <uv_vertex>", "#include <uv_vertex>" + BBUV + "\n#ifdef USE_EMISSIVEMAP\n vEmissiveMapUv = vMapUv;\n#endif").replace("#include <defaultnormal_vertex>", "vec3 transformedNormal = normalize(vec3(0.0, 0.35, 1.0));"); };
  m.customProgramCacheKey = () => "imp"; return m; }
function impDepth(info) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: info.tex, alphaTest: 0.5, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <project_vertex>", BBV).replace("#include <uv_vertex>", "#include <uv_vertex>" + BBUV); }; m.customProgramCacheKey = () => "impd"; return m; }
// list: [x, y, z, height, yaw]
function impostors(info, list, p, { tint, shadow = true, glow = 0.3, gcol } = {}) { if (!list.length) return; const q = new THREE.PlaneGeometry(1, 1); q.translate(0, 0.5 - info.base, 0);
  const I = new THREE.InstancedMesh(q, impMat(info, tint, glow, gcol), list.length); const k = 1 / (info.H / info.size);
  list.forEach(([x, y, z, h, ry], i) => { const s = h * k / info.size * info.size; Q.setFromAxisAngle(V3(0, 1, 0), ry); S3.set(s, s, s); P3.set(x, y, z); M4.compose(P3, Q, S3); I.setMatrixAt(i, M4); });
  I.customDepthMaterial = impDepth(info); I.castShadow = shadow; I.receiveShadow = false; I.frustumCulled = false; p.add(I); return I; }
// the real meshes of a model, instanced (every mesh of the glTF becomes one InstancedMesh). list: [x, y, z, scale, yaw]
async function realInst(id, list, p, { shadow = true, scaleTo } = {}) { if (!list.length) return; const g = await phm(id); g.scene.updateMatrixWorld(true);
  let k = 1; if (scaleTo) { const b = new THREE.Box3().setFromObject(g.scene); k = scaleTo / b.getSize(V3()).y; }
  g.scene.traverse((o) => { if (!o.isMesh) return; const I = new THREE.InstancedMesh(o.geometry, o.material, list.length); const L = o.matrixWorld;
    list.forEach(([x, y, z, s, ry], i) => { Q.setFromAxisAngle(V3(0, 1, 0), ry); S3.setScalar(s * k); P3.set(x, y, z); M4.compose(P3, Q, S3).multiply(L); I.setMatrixAt(i, M4); });
    I.castShadow = shadow; I.receiveShadow = true; p.add(I); }); }
// one-mesh-at-a-time real instancing for sets of separate rocks / clumps: each list entry picks one sub-mesh
async function realPick(id, list, p, { shadow = true, scale = 1, tint } = {}) { if (!list.length) return; const g = await phm(id); g.scene.updateMatrixWorld(true); const ms = []; g.scene.traverse((o) => o.isMesh && ms.push(o));
  const per = ms.map(() => []); list.forEach((e, i) => per[i % ms.length].push(e));
  ms.forEach((o, j) => { const l = per[j]; if (!l.length) return; o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(V3()), mn = o.geometry.boundingBox.min.y;
    const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); geo.computeBoundingBox(); const bb = geo.boundingBox; geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
    const mat = tint ? o.material.clone() : o.material; if (tint) mat.color.setHex(tint); const I = new THREE.InstancedMesh(geo, mat, l.length); l.forEach(([x, y, z, s, ry], i) => { Q.setFromAxisAngle(V3(0, 1, 0), ry); S3.setScalar(s * scale); P3.set(x, y, z); M4.compose(P3, Q, S3); I.setMatrixAt(i, M4); });
    I.castShadow = shadow; I.receiveShadow = true; p.add(I); }); }

/* photo ground: the lush macro colour, with the scanned grass texture's detail, normal and roughness on top */
let PGM; export function photoGrass() { if (GRASS) return droneGround(); if (PGM) return PGM; const L = new THREE.TextureLoader(); const ld = (id, f, s) => { const t = L.load(`ph/${id}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.MeshStandardMaterial({ map: grassTex(), normalMap: ld("sparse_grass", "nor"), roughnessMap: ld("sparse_grass", "rough"), roughness: 1, metalness: 0, color: 0xa6ae96 }); const det = ld("sparse_grass", "diff", 1);
  m.onBeforeCompile = (sh) => { sh.uniforms.det = { value: det };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;").replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed,1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP; uniform sampler2D det;").replace("#include <map_fragment>", `
      vec2 uA = vWP.xz / 3.2; vec2 uB = mat2(0.8,-0.6,0.6,0.8) * vWP.xz / 8.6 + 0.31;
      vec4 tA = texture2D(map, uA), tB = texture2D(map, uB); vec3 dt = texture2D(det, vWP.xz / 2.4).rgb; float lum = dot(dt, vec3(0.333));
      float n = sin(vWP.x * 0.021 + sin(vWP.z * 0.017) * 2.0) * 0.5 + 0.5; float n2 = sin(vWP.z * 0.06 + vWP.x * 0.013) * 0.5 + 0.5;
      vec3 col = mix(tA.rgb, tB.rgb, 0.42) * (0.84 + 0.26 * n + 0.08 * n2); col *= 0.55 + 0.9 * lum; col = mix(col, dt * vec3(0.95, 1.05, 0.8), 0.18 + 0.2 * n2);
      diffuseColor *= vec4(col, 1.0);`).replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>").replace("vNormalMapUv", "(vWP.xz / 2.4)").replace("vRoughnessMapUv", "(vWP.xz / 2.4)"); };
  m.customProgramCacheKey = () => "photograss"; return (PGM = m); }

/* v2.6 (owner, 25 Dec: "I want the whole film grass to be changed"): the Drone film's ground and grass, unchanged numbers.
   environment_presets_kit.js is the Drone film's own file (BIOMES, groundGLSL, sward); droneGround() is the open-ground branch of its plains.js terrain
   shader (day: true, wild: true) on this film's flat grass meshes. ?grass=maglev brings back v2.5, ?grass=<biome> tries another preset. */
const GQ = new URLSearchParams(globalThis.location?.search ?? "").get("grass"), GRASS = GQ === "maglev" ? null : (GQ && BIOMES[GQ] ? GQ : "pasture");
const GAIN = 0.62;   // the one adaptation: this film's daylight is exposed higher than the Drone film's, same factor as its trees (LEAF)
let DGM; function droneGround() { if (DGM) return DGM; const b = BIOMES[GRASS], L = new THREE.TextureLoader(), ld = (f, s) => { const t = L.load(`ph/${b.tex}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ctx.aniso ?? 8; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, map: ld("diff", 1), normalMap: ld("nor") });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vW;
#define vWP vW
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); } float fb(vec2 p){ return .55*vn(p)+.3*vn(p*2.1+7.)+.15*vn(p*4.7+3.); }`)
      .replace("#include <map_fragment>", `vec2 p = vW.xz; float n = fb(p * .9), nb = fb(p / 13.), nc = fb(p / 90. + 3.); vec2 q2 = mat2(.8,-.6,.6,.8) * p; float dist = length(vW - cameraPosition);
        vec3 b = mix(texture2D(map, p / ${b.ts.toFixed(2)}).rgb, texture2D(map, q2 / ${(b.ts * 2.7).toFixed(2)}).rgb, .45);
        ${groundGLSL(b)} diffuseColor.rgb *= b * (.80 + .4 * nb) * ${GAIN.toFixed(3)};`)
      .replace("#include <normal_fragment_maps>", `{ vec3 nn = texture2D(normalMap, vW.xz / ${b.ts.toFixed(2)}).xyz * 2. - 1.; float fd = 1. - smoothstep(10., 60., length(vW - cameraPosition)); normal = normalize(normal + (viewMatrix * vec4(nn.x, 0., -nn.y, 0.)).xyz * 1.05 * fd); }`)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular *= .15; reflectedLight.indirectSpecular *= .15;"); };
  m.customProgramCacheKey = () => "droneground-" + GRASS; m.userData.noclamp = true; return (DGM = m); }

/* countryside2: same inputs as countryside, built from scanned assets. cams: [{p,l}] decide what is near (real meshes) and far (impostors). */
export async function countryside2(G, o = {}) { if (MINVEG) return countrysideMin(G, o); return countrysideFull(G, o); }

/* v2.5 (owner, 22 Dec: "use very minimal bushes trees", same process and amount as the maglev film): the maglev scenery kit.
   Scanned trees and bushes as 8-side sun-baked pictures with ground shadows (scenery.js forest, thinned to PLENTY), far woods on the hills,
   scanned 3D grass clumps placed around the camera each frame (meadow), only where a top-down render of the set says the top surface is grass. */
const MINVEG = globalThis.location?.search?.includes("oldveg") ? false : true;   // owner 22 Dec 11:02: "use minimal to none" - near trees and bushes cut to a few, far woods on the hills kept thin
function grassMask(G, grassSet, cx, cz, half, N = 2048) { const r = ctx.film.renderer;
  const vs = "varying float wy; void main(){ vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n vec4 w = modelMatrix * p; wy = w.y; gl_Position = projectionMatrix * viewMatrix * w; }";
  const mk = (f) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: `varying float wy; void main(){ gl_FragColor = vec4(${f}, wy, 0., 1.); }`, side: THREE.DoubleSide });
  const mG = mk("1."), mO = mk("0."), saved = [];
  G.traverse((o) => { if (!o.isMesh) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; const skip = !o.visible || (m && ((m.transparent && m.opacity < 0.5) || m.blending === THREE.AdditiveBlending || m.alphaTest > 0)) || o.isSprite;
    saved.push([o, o.material, o.visible]); if (skip) { o.visible = false; return; } o.material = grassSet.has(o) ? mG : mO; });
  const rt = new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, depthBuffer: true }); const cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 900); cam.position.set(cx, 400, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld();
  const vis = G.visible, prevRT = r.getRenderTarget(), cc = new THREE.Color(), ca = r.getClearAlpha(); r.getClearColor(cc); G.visible = true; r.setRenderTarget(rt); r.setClearColor(0x000000, 0); r.clear(); r.render(G, cam);
  const buf = new Float32Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, buf); r.setRenderTarget(prevRT); r.setClearColor(cc, ca); G.visible = vis; rt.dispose(); mG.dispose(); mO.dispose();
  for (const [o, m, v] of saved) { o.material = m; o.visible = v; }
  const px = (x, z) => { const u = Math.floor(((x - cx) / half * 0.5 + 0.5) * N), v = Math.floor(((cz - z) / half * 0.5 + 0.5) * N); if (u < 0 || v < 0 || u >= N || v >= N) return -1; return (v * N + u) * 4; };
  let n = 0; for (let i = 0; i < N * N; i++) if (buf[i * 4] > 0.5) n++; console.log("GRASSMASK", n, "of", N * N);
  return { ok: (x, z) => { const i = px(x, z); return i >= 0 && buf[i] > 0.5 && buf[i + 3] > 0.5; }, y: (x, z) => { const i = px(x, z); return i >= 0 && buf[i + 3] > 0.5 ? buf[i + 1] : null; } }; }
async function countrysideMin(G, { S, clear = [], hedges = [], trees = [], belts = [], bushes = [], rocks = [], hills = true, ground = true, groundY = -0.005, seed = 1, grass = [], cams = [] } = {}) {
  const g = new THREE.Group(); G.add(g); R = 1200 + seed; const grassSet = new Set(grass); const TT = performance.now(), lap = (k) => console.log("VEGT", k, ((performance.now() - TT) / 1000).toFixed(1));
  if (ground) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), photoGrass()); m.rotation.x = -Math.PI / 2; m.position.y = groundY; m.receiveShadow = true; g.add(m); grassSet.add(m); }
  const hillH = (x, z) => { const r = Math.hypot(x, z); if (r < 650 || r > 2400) return null; const a = Math.atan2(-z, x); const h = (Math.sin(a * 5 + 1.3) * 0.5 + 0.5) * 55 + (Math.sin(a * 13 + 0.4) * 0.5 + 0.5) * 22 + (Math.sin(a * 29) * 0.5 + 0.5) * 8; return h * Math.min(1, (r - 650) / 500) * (r > 1900 ? (2400 - r) / 500 : 1) - 0.5; };
  if (hills) { const geo = new THREE.RingGeometry(650, 2400, 160, 12); const P = geo.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k); P.setZ(k, (hillH(x, -y) ?? -0.5) + 0.5); }
    geo.computeVertexNormals(); const hm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x5a7046, roughness: 1 })); hm.rotation.x = -Math.PI / 2; hm.position.y = -0.5; g.add(hm); }
  // where grass grows: the top surface seen from straight above, over the area the cameras look at
  const pts = cams.flatMap((c) => [c.p, c.l]); const cx = pts.length ? pts.reduce((a, p) => a + p.x, 0) / pts.length : 0, cz = pts.length ? pts.reduce((a, p) => a + p.z, 0) / pts.length : 0;
  G.updateMatrixWorld(true); const MK = grassMask(G, grassSet, cx, cz, 230);
  lap("mask");
  const terr = (x, z) => MK.y(x, z) ?? hillH(x, z) ?? groundY; const ok = (x, z) => MK.ok(x, z) && !inside(x, z, clear);
  // owner 22 Dec 16:10: grass, bushes and trees in random patches, some big and some small, same overall amount
  const ss = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a))), hsh = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
  const patchP = (x, z) => Math.max(ss(0.56, 0.64, fbm(x / 45 + 11, z / 45 + 7)), ss(0.63, 0.69, fbm(x / 11 + 31, z / 11 + 3)));
  const inPatch = (x, z) => hsh(x, z) < patchP(x, z);
  let cov = 0; { let n = 0, k = 0; for (let i = 0; i < 6000; i++) { const x = cx + (rr() - 0.5) * 300, z = cz + (rr() - 0.5) * 300; if (!ok(x, z)) continue; n++; k += patchP(x, z); } cov = n ? Math.max(0.08, k / n) : 1; }
  const boost = 1 / cov; console.log("PATCH coverage", cov.toFixed(3));
  const okP = (x, z) => ok(x, z) && inPatch(x, z);
  lap("forest");
  const F = await forest(g, terr, { value: 0 }); let sd = 1;
  for (const [x, z, s] of trees) if (rr() < 0.075 * boost && inPatch(x, z) && !inside(x, z, clear) && (MK.y(x, z) === null || MK.ok(x, z))) F.tree(x, z, s ?? 1, seed * 1000 + sd++);
  belts.forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 6); for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u + (rr() - 0.5) * 4, z = a[1] + (b[1] - a[1]) * u + (rr() - 0.5) * 5; if (rr() < 0.075 * boost && okP(x, z)) F.tree(x, z, 0.85 + rr() * 0.6, seed * 1000 + sd++); } });
  if (false) hedges.forEach((pl) => { for (let j = 0; j < pl.length - 1; j++) { const [ax, az] = pl[j], [bx, bz] = pl[j + 1]; const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 4);
    for (let i = 0; i < n; i++) { const u = (i + rr() * 0.6) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (!ok(x, z)) continue; if (rr() < 0.12) F.tree(x, z, 0.8 + rr() * 0.4, seed * 1000 + sd++); else F.bush(x, z, 1.3 + rr() * 1.0, seed * 1000 + sd++); } } });
  bushes.forEach(([x, z, s = 1]) => { if (rr() < 0.045 * boost && okP(x, z)) F.bush(x, z, 1.1 * s * (0.8 + rr() * 0.6), seed * 1000 + sd++); });
  if (hills) woods(F, terr, () => 1e9, 2700, 650, 2300); F.plant();
  lap("meadow");
  if (GRASS) { sward(S || G.userData.S, g, terr, ok, BIOMES[GRASS]); g.traverse((o) => { if (o.isInstancedMesh && /^blade-/.test(o.material.customProgramCacheKey?.() ?? "")) o.material.color.setScalar(GAIN); }); }   // v2.6: Drone film grass at its own density, its own thin patches
  else await meadow(S || G.userData.S, g, terr, okP, { dens: Math.min(1, 0.42 * 0.15 * boost), hk: 0.42, color: 0x9ab27c });   // 11:56: shorter, and toned into the ground's green   // owner 22 Dec 11:30: "keep it 30%"
  // a few stones (fewer than before)
  const rk = rocks.filter(([x, z], i) => i % 16 === 0 && ok(x, z)); await realPick("rock_moss_set_01", rk.map(([x, z, s = 1]) => [x, terr(x, z) - 0.08 * s, z, s * (0.45 + rr() * 0.6), rr() * 6.28]), g, { tint: 0xc4c8bc });
  lap("end");
  console.log("MINVEG trees+bushes", F.n(), "rocks", rk.length); return g; }

async function countrysideFull(G, { clear = [], hedges = [], trees = [], belts = [], bushes = [], blades = [], rocks = [], hills = true, ground = true, groundY = -0.005, seed = 1, yAt = () => 0, cams = [] } = {}) {
  const g = new THREE.Group(); G.add(g); R = 1200 + seed;
  if (ground) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), photoGrass()); m.rotation.x = -Math.PI / 2; m.position.y = groundY; m.receiveShadow = true; g.add(m); }
  const segD = (x, z, c) => { const ax = c.p.x, az = c.p.z, bx = c.l.x, bz = c.l.z, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); return Math.hypot(x - ax - t * dx, z - az - t * dz); };
  const near = (x, z, r) => cams.some((c) => Math.hypot(x - c.p.x, z - c.p.z) < r);
  const TREES = ["jacaranda_tree", "tree_small_02", "jacaranda_tree"], SHR = ["searsia_lucida", "searsia_lucida", "grass_tuft"];
  const [ti, si] = await Promise.all([Promise.all(TREES.map((id) => bake(id, 1024))), Promise.all(SHR.map((id, k) => bake(id, 512, k === 2 ? 7.0 : 1.3)))]);
  // trees: impostors everywhere (with a few real scanned trees closest to a camera)
  const tl = [[], [], []], realT = [];
  const addTree = (x, z, s, y) => { if (inside(x, z, clear)) return; const yy = (y ?? yAt(x, z) ?? 0) - 0.15, h = 9 * s * (0.85 + rr() * 0.4), k = Math.floor(rr() * 3);
    if (false) realT.push([x, yy, z, h, rr() * 6.28]); else tl[k].push([x, yy, z, h, rr() * 6.28]); };
  trees.forEach(([x, z, s, y]) => addTree(x, z, s ?? 0.9 + rr() * 0.5, y));
  belts.forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 6); for (let i = 0; i <= n; i++) { const u = i / n; addTree(a[0] + (b[0] - a[0]) * u + (rr() - 0.5) * 4, a[1] + (b[1] - a[1]) * u + (rr() - 0.5) * 5, 0.85 + rr() * 0.75); } });
  
  if (realT.length) { const g0 = await phm(TREES[0]); const b = new THREE.Box3().setFromObject(g0.scene); const H0 = b.getSize(V3()).y; await realInst(TREES[0], realT.map(([x, y, z, h, ry]) => [x, y, z, h / H0, ry]), g); }
  // hedgerows: overlapping shrubs; real meshes near a camera, impostors further out
  const hr = [[], [], []], hi = [[], [], []];
  if (false) hedges.forEach((pl) => { for (let j = 0; j < pl.length - 1; j++) { const [ax, az] = pl[j], [bx, bz] = pl[j + 1]; const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 1.1);
    for (let i = 0; i < n; i++) { const u = (i + rr() * 0.6) / n, x = ax + (bx - ax) * u + (rr() - 0.5) * 0.6, z = az + (bz - az) * u + (rr() - 0.5) * 0.6; if (inside(x, z, clear)) continue; const y = (yAt(x, z) ?? 0) - 0.1, h = 1.9 + rr() * 1.1;
      hi[rr() < 0.75 ? 0 : 1].push([x, y, z, h, rr() * 6.28]); if (rr() < 0.08) tl[0].push([x, y - 0.1, z, 7 + rr() * 4, rr() * 6.28]); }
    for (let i = 0; i < n; i += 9) if (rr() < 0.45) { const u = rr(); addTreeLate.push([ax + (bx - ax) * u, az + (bz - az) * u]); } } });
  // bushes
  bushes.forEach(([x, z, s = 1, y]) => { if (inside(x, z, clear)) return; const yy = (y ?? yAt(x, z) ?? 0) - 0.1, h = 1.3 * s * (0.8 + rr() * 0.6); hi[0].push([x, yy, z, h, rr() * 6.28]); });
  impostors(si[0], hi[0], g, { tint: 0xd8e6c8 }); impostors(si[1], hi[1], g, { tint: 0xc8dcb8 });
  if (addTreeLate.length) addTreeLate.splice(0).forEach(([x, z]) => tl[1].push([x, (yAt(x, z) ?? 0) - 0.15, z, 7 + rr() * 5, rr() * 6.28]));
  tl.forEach((l, k) => impostors(ti[k], l, g, { tint: 0xe4f0d4 }));
  // 3D grass: real scanned bermuda clumps (about 40 triangles each) scaled to meadow height, dense near the cameras
  const bl = []; blades.forEach(([x0, z0, x1, z1, n, y]) => { for (let i = 0; i < n * 0.6; i++) { const x = x0 + rr() * (x1 - x0), z = z0 + rr() * (z1 - z0); if (!inside(x, z, clear)) bl.push([x, (y ?? 0) - 0.01, z, 3.2 + rr() * 3.2, rr() * 6.28]); } });
  while (bl.length > 60000) bl.pop();
  impostors(si[2], bl.map(([x, y, z, s, ry]) => [x, y - 0.02, z, 0.09 * s, ry]), g, { shadow: false, tint: 0xe8ffd8, glow: 0.9, gcol: [0.75, 1.15, 0.45] });
  // stones: the scanned mossy rock sets, one rock per entry
  await realPick("rock_moss_set_01", rocks.filter(([x, z]) => !inside(x, z, clear)).map(([x, z, s = 1, y]) => [x, (y ?? yAt(x, z) ?? 0) - 0.08 * s, z, s * (0.45 + rr() * 0.6), rr() * 6.28]), g, { tint: 0xc4c8bc });
  if (hills) { const geo = new THREE.RingGeometry(650, 2400, 160, 12); const P = geo.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), r = Math.hypot(x, y), a = Math.atan2(y, x);
      const h = (Math.sin(a * 5 + 1.3) * 0.5 + 0.5) * 55 + (Math.sin(a * 13 + 0.4) * 0.5 + 0.5) * 22 + (Math.sin(a * 29) * 0.5 + 0.5) * 8; P.setZ(k, h * Math.min(1, (r - 650) / 500) * (r > 1900 ? (2400 - r) / 500 : 1)); }
    geo.computeVertexNormals(); const hm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x5a7046, roughness: 1 })); hm.rotation.x = -Math.PI / 2; hm.position.y = -0.5; g.add(hm);
    const far = []; for (let i = 0; i < 700; i++) { const a = rr() * 6.2832, r = 600 + rr() * 300; far.push([Math.cos(a) * r, 0, Math.sin(a) * r, 14 + rr() * 10, rr() * 6.28]); } impostors(ti[0], far.slice(0, 350), g, { shadow: false }); impostors(ti[1], far.slice(350), g, { shadow: false }); }
  return g; }

// export every baked atlas as PNG + metadata (used once by tools/bake_imp.mjs to ship pre-baked impostors)
if (typeof window !== "undefined") window.__impExport = () => { const r = ctx.film.renderer, out = {};
  for (const [id, I] of Object.entries(IMP)) { if (!I.rt) continue; const w = I.rt.width, h = I.rt.height, buf = new Uint8Array(w * h * 4); r.readRenderTargetPixels(I.rt, 0, 0, w, h, buf);
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    g.putImageData(im, 0, 0); out[id] = { png: c.toDataURL("image/png"), meta: { size: I.size, base: I.base, W: I.W, H: I.H, ctrOff: 0, flipY: true } }; }
  return out; };

// the embankment must not cover the tunnel bore: discard hill fragments inside the bore (x > 69.4, |z + 20| < 3.95, y < 7.4)
function boreCut(base) { const m = base.clone(); const prev = base.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev(sh, r);
    sh.fragmentShader = sh.fragmentShader.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (vWP.x > 69.4 && abs(vWP.z + 20.0) < 3.95 && (vWP.y < 3.4 || length(vec2(vWP.z + 20.0, vWP.y - 3.4)) < 3.95)) discard;"); };
  m.customProgramCacheKey = () => "photograss-bore"; return m; }
