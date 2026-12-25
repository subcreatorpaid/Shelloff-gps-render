/* Procedural PBR material sets (albedo variation + normal + roughness) for clean engineered surfaces, plus scanned Poly Haven sets. */
import { THREE, canvasTex } from "../look.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
// Merge every static opaque mesh under `root` into one mesh per material (and per shadow flag): hundreds of draw calls become a handful.
// minR drops parts smaller than that radius (far LOD); parts under noCastR stay visible but stop casting shadows.
export function mergeStatic(root, { minR = 0, noCastR = 0.06 } = {}) { if (new URLSearchParams(location.search).has('nomerge')) return 0;
  root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), groups = new Map(), kill = [], Mx = new THREE.Matrix4();
  const shown = (o) => { for (let a = o; a && a !== root; a = a.parent) if (!a.visible) return false; return true; };
  const walk = (o, f) => { f(o); for (const c of [...o.children]) if (!c.userData.noMerge) walk(c, f); };
  walk(root, (o) => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || o.material.transparent || o.material.isMeshBasicMaterial || o.userData.keep || !shown(o)) return;
    const g0 = o.geometry; if (!g0.attributes.normal || !g0.attributes.uv || g0.attributes.uv1 || g0.attributes.color) return; if (!g0.boundingSphere) g0.computeBoundingSphere();
    const r = g0.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); kill.push(o); if (r < minR) return;
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") g.deleteAttribute(k); g.morphAttributes = {}; g.clearGroups();
    Mx.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(Mx);
    if (Mx.determinant() < 0) for (const k of ["position", "normal", "uv"]) { const a = g.attributes[k], n = a.itemSize, arr = a.array; for (let i = 0; i < a.count; i += 3) for (let c = 0; c < n; c++) { const t = arr[(i + 1) * n + c]; arr[(i + 1) * n + c] = arr[(i + 2) * n + c]; arr[(i + 2) * n + c] = t; } }
    const cast = r >= noCastR, key = o.material.uuid + (cast ? "c" : "n"); if (!groups.has(key)) groups.set(key, { m: o.material, cast, gs: [] }); groups.get(key).gs.push(g); });
  for (const o of kill) { if (o.children.length) { const h = new THREE.Group(); h.position.copy(o.position); h.quaternion.copy(o.quaternion); h.scale.copy(o.scale); for (const c of [...o.children]) h.add(c); o.parent.add(h); } o.parent.remove(o); }
  for (const { m, cast, gs } of groups.values()) { const mg = mergeGeometries(gs, false); if (!mg) continue; const mesh = new THREE.Mesh(mg, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.userData.noCast = !cast; root.add(mesh); gs.forEach((g) => g.dispose()); }
  return kill.length; }
const N = 512; const hash = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const vnoise = (x, y, per, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const h = (a, b) => hash(((a % per) + per) % per, ((b % per) + per) % per, s);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; };
const fbm = (x, y, per, s, oct = 4) => { let a = 0, w = 0.5, t = 0; for (let o = 0; o < oct; o++) { a += w * vnoise(x * (1 << o), y * (1 << o), per * (1 << o), s + o * 13); t += w; w *= 0.5; } return a / t; };
function build(hf, { strength = 2, alb = [200, 255], rough = [0.3, 0.6], albFn, roughFn } = {}) { const H = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = hf(x, y);
  const mk = (fn, srgb) => { const t = canvasTex(N, N, (g) => { const im = g.createImageData(N, N), d = im.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = fn(x, y), i = (y * N + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } g.putImageData(im, 0, 0); }, srgb); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const at = (x, y) => H[((y + N) % N) * N + ((x + N) % N)];
  const normalMap = mk((x, y) => { const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1); return [(-dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255]; }, false);
  const map = mk((x, y) => { const k = albFn ? albFn(x, y, at(x, y)) : at(x, y); const v = alb[0] + (alb[1] - alb[0]) * k; return [v, v, v]; }, true);
  const roughnessMap = mk((x, y) => { const k = roughFn ? roughFn(x, y, at(x, y)) : at(x, y); const v = (rough[0] + (rough[1] - rough[0]) * k) * 255; return [0, v, 0]; }, false);
  return { map, normalMap, roughnessMap }; }
const cache = {}; const SETS = {
  cast: () => build((x, y) => 0.6 * fbm(x / 6, y / 6, N / 6, 1, 3) + 0.4 * hash(x, y, 3), { strength: 2.2, alb: [205, 255], rough: [0.42, 0.7] }),                                   // powder-coated / cast steel
  brushed: () => build((x, y) => 0.7 * vnoise(x / 90, y / 1.3, N / 1.3, 5) + 0.3 * vnoise(x / 30, y / 0.7, Math.round(N / 0.7), 9), { strength: 1.3, alb: [215, 255], rough: [0.28, 0.45] }),   // brushed metal: directional normals, roughness 0.28-0.45
  galv: () => { const pts = []; for (let i = 0; i < 150; i++) pts.push([hash(i, 1, 2) * N, hash(i, 2, 4) * N, hash(i, 3, 6)]); const cell = (x, y) => { let b = 1e9, v = 0; for (const p of pts) { let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const d = dx * dx + dy * dy; if (d < b) { b = d; v = p[2]; } } return v; };
    return build((x, y) => 0.75 * cell(x, y) + 0.25 * fbm(x / 20, y / 20, N / 20, 7, 3), { strength: 0.5, alb: [180, 250], rough: [0.3, 0.62] }); },                                    // galvanised spangle
  paint: () => build((x, y) => fbm(x / 14, y / 14, Math.round(N / 14), 11, 3), { strength: 0.9, alb: [240, 255], rough: [0.28, 0.4], albFn: (x, y) => 0.5 + 0.5 * fbm(x / 120, y / 120, 4, 3, 2) }),   // sprayed paint, orange peel
  rubber: () => build((x, y) => 0.5 * hash(x, y, 8) + 0.5 * fbm(x / 4, y / 4, N / 4, 2, 2), { strength: 1.6, alb: [170, 255], rough: [0.75, 0.98] }),
  copper: () => build((x, y) => 0.6 * vnoise(x / 60, y / 1.5, Math.round(N / 1.5), 4) + 0.4 * fbm(x / 40, y / 40, Math.round(N / 40), 6, 3), { strength: 1.0, alb: [170, 255], rough: [0.22, 0.55] }),
  braid: () => build((x, y) => 0.5 + 0.5 * Math.sin((x + y) * 0.39) * Math.sin((x - y) * 0.39), { strength: 2.6, alb: [150, 255], rough: [0.35, 0.6] }),   // braided steel hose
  plastic: () => build((x, y) => hash(x, y, 5) * 0.5 + 0.5 * fbm(x / 3, y / 3, Math.round(N / 3), 9, 2), { strength: 0.9, alb: [225, 255], rough: [0.4, 0.6] }),
};
export function tex(kind, rep = 1, repV = rep) { const base = (cache[kind] ??= SETS[kind]()); const o = {}; for (const k of ["map", "normalMap", "roughnessMap"]) { const t = base[k].clone(); t.repeat.set(rep, repV); t.needsUpdate = true; o[k] = t; } return o; }
// a physically based material with a procedural surface: color, kind, repeats, overrides
export function M(color, kind, rep = 1, o = {}, repV = rep) { const t = tex(kind, rep, repV), ns = { brushed: 0.10, cast: 0.16, galv: 0.2, copper: 0.15, paint: 0.25, plastic: 0.2, rubber: 0.4, braid: 0.8 }[kind] ?? 0.3; const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 1, metalness: 0.85, normalScale: new THREE.Vector2(ns, ns) }, t, o)); m.userData.kind = kind; return m; }
/* crevice / edge darkening without GTAO: box-like parts get an albedo whose borders fall off to ~62 % (one tile per face), while normal + roughness keep their own repeat.
   Call creviceBoxes(root) once after a set is built; it swaps the material on every box / rounded-box mesh that uses an M() material. */
const edgeCache = {}; function edgeMap(kind) { if (edgeCache[kind]) return edgeCache[kind]; const src = (cache[kind] ??= SETS[kind]()).map.image; const t = canvasTex(N, N, (g) => { g.drawImage(src, 0, 0);
    const im = g.getImageData(0, 0, N, N), d = im.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const e = Math.min(x, y, N - 1 - x, N - 1 - y) / (N * 0.07), k = 0.62 + 0.38 * Math.min(1, e) ** 0.7, i = (y * N + x) * 4; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } g.putImageData(im, 0, 0); }); t.anisotropy = 8; return (edgeCache[kind] = t); }
const variant = new Map(); export function creviceBoxes(root) { let n = 0; root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return; const gt = o.geometry.type, m = o.material; if ((gt !== "BoxGeometry" && gt !== "RoundedBoxGeometry") || !m.userData.kind || m.transparent) return;
    const p = o.geometry.parameters; if (Math.max(p.width, p.height, p.depth) > 8) return; if (!variant.has(m)) { const c = m.clone(); c.map = edgeMap(m.userData.kind); c.userData.kind = null; c.userData.src = m.userData.kind; variant.set(m, c); } o.material = variant.get(m); n++; }); return n; }
// low-frequency world-space value variation so long concrete runs never show a repeat (multiply after the map)
export function macroVar(m, scale = 0.06, amt = 0.26) { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r);
  sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
  sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
    varying vec3 vWp; float mvH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float mvN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mvH(i), mvH(i + vec2(1, 0)), f.x), mix(mvH(i + vec2(0, 1)), mvH(i + vec2(1, 1)), f.x), f.y); }`).replace("#include <map_fragment>", `#include <map_fragment>
    { vec2 q = vWp.xz + vWp.y * vec2(0.7, 0.4); float mv = 0.6 * mvN(q * ${scale.toFixed(4)}) + 0.3 * mvN(q * ${(scale * 3.7).toFixed(4)}) + 0.1 * mvN(q * ${(scale * 17).toFixed(4)}); diffuseColor.rgb *= ${(1 - amt / 2).toFixed(3)} + ${amt.toFixed(3)} * mv; }`); };
  m.customProgramCacheKey = () => "macro" + scale + "_" + amt + (prev ? "p" : ""); return m; }
// scanned Poly Haven set, repeated `rep` times across each face
const TL = new THREE.TextureLoader(), pc = {};
export function scan(id, color = 0xffffff, rep = 1, o = {}, repV = rep) { const ld = (f, srgb) => { const t = (pc[id + f] ??= TL.load(`ph/${id}/${f}.jpg`)).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, repV); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return new THREE.MeshStandardMaterial(Object.assign({ color, map: ld("diff", 1), normalMap: ld("nor"), roughnessMap: ld("rough"), roughness: 1, metalness: 0 }, o)); }
