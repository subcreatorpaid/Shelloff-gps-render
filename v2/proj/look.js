/* Shell Off 3D - "The One Second After You Tap Pay" - the shared take 3 look for every chapter.
   Take 3 (approved 19 Dec 2026): blue hour outside, dark navy inside, brushed metal and warm grey instead of white,
   metal cut faces with a thin orange glowing border, white pill labels with leader lines, the house number cards.
   Low bloom, no glare, frame luma about 30-40.
   Pacing: a cut about every 4 s, one sentence per shot, the cut 3-4 frames before the sentence's first word. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Film, V3, canvasTex, rnd } from "/kit/lib/engine.js";
import { moveCam } from "./moves.js";
import { joinStill } from "./batch.js";
import { Q, FPS, W, H, OS, samples, overlay, clampHighlights, sharpTextures, finalGrade, contactShadows } from "./so.js";
export { THREE, V3, canvasTex, rnd, Q, FPS, W, H, OS, RoundedBoxGeometry };

export const C = { navy: "#0E1A30", panel: "#18243C", cyan: "#30C0D0", teal: "#205060", orange: "#FF7030", white: "#F2F2F0" };
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const span = (t, a, b) => clamp01((t - a) / (b - a));
export const ease = (k) => k * k * (3 - 2 * k);
export const sm = (a, b, t) => ease(span(t, a, b));
export const lerp = (a, b, k) => a + (b - a) * k;

/* ---------------- film + timing ---------------- */
const BLUR_K = Number(Q.get("blurk") ?? 0);   // v2.3: no depth-of-field blur (owner, 21 Dec: "remove the blurness")
export const ctx = {};
export async function setup(ch) {
  await Promise.all(["800 72px Inter", "700 22px Inter", "600 24px Inter", "800 120px Inter", "700 60px Inter"].map((f) => document.fonts.load(f))); await document.fonts.ready;
  const T = await fetch(`timing/${ch}.json`).then((r) => r.json());
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  // start time of a spoken word (first match at or after `after`)
  const wt = (w, after = 0) => { const ws = [].concat(w).map(norm); const x = T.words.find((o) => o.s >= after - 0.001 && ws.some((v) => norm(o.w).startsWith(v))); if (!x) throw new Error(`${ch}: word not found: ${w} after ${after}`); return x.s; };
  const we = (w, after = 0) => { const ws = [].concat(w).map(norm); const x = T.words.find((o) => o.s >= after - 0.001 && ws.some((v) => norm(o.w).startsWith(v))); if (!x) throw new Error(`${ch}: word not found: ${w}`); return x.e; };
  const L = T.lines.map((l) => ({ s: l[0], e: l[1], text: l[2] }));
  const DUR = Math.ceil((T.dur ?? T.words[T.words.length - 1].e + 1.1) * FPS) / FPS;
  const film = new Film({ canvas: document.getElementById("gl"), width: W, height: H, fps: FPS, duration: DUR,
    look: { samples, shutter: 0.08, bloom: 0.16, bloomThreshold: 0.95, vignette: 0.3, grain: 0.018, aberration: 0.0002 } });   // v2.3: shorter shutter, crisp motion
  if (!Q.has("aces")) film.renderer.toneMapping = THREE.AgXToneMapping;
  const loader = new GLTFLoader(); const cache = {};
  const load = (n) => (cache[n] ??= loader.loadAsync(`models/${n}/scene.gltf`));
  Object.assign(ctx, { ch, T, wt, we, L, DUR, film, scene: film.scene, load,
    cut: (i) => L[i].s - 0.12,                       // the cut for sentence i: 3-4 frames before its first word
    wcut: (w, after = 0) => wt(w, after) - 0.1 });   // a cut inside a sentence, on a word
  return ctx;
}

/* ---------------- building helpers (take 3) ---------------- */
export const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7, metalness: 0 }, o));
export const glow = (color, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i), toneMapped: false });
export const RB = (w, h, d, mat, x = 0, y = 0, z = 0, p, r) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r ?? Math.min(w, h, d) * 0.12), mat); m.position.set(x, y, z); if (p) p.add(m); return m; };
export const BX = (w, h, d, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (p) p.add(m); return m; };
export const CY = (r, h, mat, x = 0, y = 0, z = 0, p, seg = 40, r2) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, h, seg), mat); m.position.set(x, y, z); if (p) p.add(m); return m; };
export const SP = (r, mat, x = 0, y = 0, z = 0, p, seg = 32) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), mat); m.position.set(x, y, z); if (p) p.add(m); return m; };
export const flat = (w, d, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); if (p) p.add(m); return m; };
export const shadows = (o, cast = true, rec = true) => o.traverse((x) => { if (x.isMesh && !x.material.isMeshBasicMaterial) { x.castShadow = cast; x.receiveShadow = rec; } });
export const fitTo = (obj, size, axis = "x") => { const b = new THREE.Box3().setFromObject(obj), s = b.getSize(V3()); obj.scale.multiplyScalar(size / s[axis]); obj.updateMatrixWorld(true); };
export const place = (obj, x, y, z) => { obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(V3()); obj.position.x += x - c.x; obj.position.z += z - c.z; obj.position.y += y - b.min.y; obj.updateMatrixWorld(true); };
export const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
export const add = (p, m) => { p.add(m); return m; };
export function lights(G, { sky = 0xeef3f8, ground = 0x8a8680, hemi = 1.1, sun = 2.0, sunPos = [4, 8, 5], ext = 5, amb = 0.25, sunColor = 0xffffff, map = 2048, shadow = true } = {}) {
  G.add(new THREE.HemisphereLight(sky, ground, hemi)); if (amb) G.add(new THREE.AmbientLight(0xffffff, amb));
  const d = new THREE.DirectionalLight(sunColor, sun); d.position.set(...sunPos); d.castShadow = shadow; d.shadow.mapSize.set(map, map);
  Object.assign(d.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 0.01, far: Math.hypot(...sunPos) * 3 }); d.shadow.bias = -0.0003; d.shadow.normalBias = 0.02; d.shadow.radius = 6;
  G.add(d, d.target); return d;
}
// the Shell Off mark: navy disc, cyan gear, white "S"
export function drawLogo(g, cx, cy, r) { g.save(); g.fillStyle = C.navy; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.fillStyle = C.cyan; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62); g.rotate(a); g.fillRect(-r * 0.09, -r * 0.07, r * 0.18, r * 0.14); g.restore(); }
  g.lineWidth = r * 0.12; g.strokeStyle = C.cyan; g.beginPath(); g.arc(cx, cy, r * 0.55, 0, 7); g.stroke();
  g.fillStyle = C.white; g.font = `800 ${Math.round(r * 0.85)}px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("S", cx, cy + r * 0.04); g.restore(); }
export const logoTex = (wordmark = true, bg = "#f2f2f0", fg = C.navy) => canvasTex(wordmark ? 1024 : 512, 512, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); drawLogo(g, 256, 256, 200);
  if (wordmark) { g.fillStyle = fg; g.font = "800 112px Inter"; g.textBaseline = "middle"; g.fillText("SHELL", 500, 196); g.fillText("OFF", 500, 316); } });
export const decal = (tex, w, h, p, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std(0xffffff, { map: tex, roughness: 0.6, transparent: true })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); p.add(m); return m; };
// a word chip (cyan tile, navy bold word): words live in the world
export const chip = (text, bg = C.cyan, fg = C.navy, hgt = 0.05) => { const t = canvasTex(80 + 46 * text.length, 110, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = bg; rr(g, 4, 4, w - 8, h - 8, 22); g.fill();
  g.fillStyle = "rgba(14,26,48,.18)"; g.fillRect(14, h - 18, w - 28, 5); g.fillStyle = fg; g.font = "800 64px Inter"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 2); });
  const a = t.image.width / t.image.height; return new THREE.Mesh(new THREE.PlaneGeometry(hgt * a, hgt), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, toneMapped: false })); };
// a sign in the world: a dark plate with bold text (dates, numbers that belong to an object)
export const plate = (text, { hgt = 0.1, bg = "#18243C", fg = "#F2F2F0", bar = "#FF7030", font = 800 } = {}) => { const t = canvasTex(Math.max(256, 60 + 52 * text.length), 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = bar; g.fillRect(0, h - 10, w, 10);
  g.fillStyle = fg; g.font = `${font} 72px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 - 3); });
  const a = t.image.width / t.image.height; return new THREE.Mesh(new THREE.PlaneGeometry(hgt * a, hgt), std(0xffffff, { map: t, roughness: 0.6 })); };
export const softTex = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
export const sprite = (color, size, opacity = 1, additive = false) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !additive })); s.scale.setScalar(size); return s; };
export const tube = (pts, r, mat, p, closed = false) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, "catmullrom", 0.1), Math.max(16, pts.length * 12), r, 12, closed), mat); p.add(m); return m; };
// stylised person (cleanroom suit or hi-vis), 1.75 m, at x,z facing ry - scale and job markers only
export function person(p, x, z, ry = 0, { suit = 0xd9dde2, trim = 0x3d7bd8, visor = 0x14202e, pose = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g);
  const S = std(suit, { roughness: 0.85 }), T = std(trim, { roughness: 0.6 }), V = std(visor, { roughness: 0.2, metalness: 0.3 });
  const cap = (r, l, m, px, py, pz, rx = 0, rz = 0) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 6, 16), m); c.position.set(px, py, pz); c.rotation.set(rx, 0, rz); g.add(c); return c; };
  cap(0.075, 0.62, S, -0.1, 0.42, 0); cap(0.075, 0.62, S, 0.1, 0.42, 0);
  RB(0.17, 0.12, 0.27, T, -0.1, 0.06, 0.04, g, 0.04); RB(0.17, 0.12, 0.27, T, 0.1, 0.06, 0.04, g, 0.04);
  cap(0.19, 0.42, S, 0, 1.14, 0);
  cap(0.06, 0.48, S, -0.27, 1.12, 0.02 + pose * 0.1, -pose * 0.6, 0.12); cap(0.06, 0.48, S, 0.27, 1.12, 0.02, 0, -0.12);
  SP(0.065, T, -0.3, 0.83, 0.04 + pose * 0.3); SP(0.065, T, 0.3, 0.83, 0.04);
  const head = SP(0.15, S, 0, 1.62, 0, g); head.scale.set(1, 1.12, 1.05);
  const vz = new THREE.Mesh(new THREE.SphereGeometry(0.152, 32, 16, -0.75, 1.5, 1.15, 0.6), V); vz.position.set(0, 1.62, 0); vz.rotation.y = Math.PI / 2; vz.scale.set(1, 1.12, 1.07); g.add(vz);
  shadows(g); return g;
}
// the metal cut face with a thin orange glowing border (take 3's signature)
const cutTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#7f8790"; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 105 + 50 * rnd(i); g.fillStyle = `rgba(${v},${v + 3},${v + 8},.35)`; g.fillRect(0, rnd(i * 3) * h, w, 1); }
  g.strokeStyle = "#ff7030"; g.lineWidth = 22; g.strokeRect(0, 0, w, h); });
const cutEm = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.strokeStyle = "#ff7030"; g.lineWidth = 22; g.strokeRect(0, 0, w, h); });
export const cutM = new THREE.MeshStandardMaterial({ map: cutTex, emissive: 0xffffff, emissiveMap: cutEm, emissiveIntensity: 1.6, metalness: 0.75, roughness: 0.38 });
export const whiteM = std(0x9ca3ab, { roughness: 0.38, metalness: 0.6 }), greyM = std(0x7c838b, { roughness: 0.45, metalness: 0.5 }), darkM = std(0x1d232c, { roughness: 0.55 });
export const shellM = std(0xa4abb3, { roughness: 0.32, metalness: 0.65 });
// brushed metal texture for big panels
export const brushedTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#8b9199"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const v = 120 + 50 * rnd(i * 1.7); g.fillStyle = `rgba(${v},${v + 2},${v + 6},.3)`; g.fillRect(0, rnd(i * 3.1) * h, w, 1); } });
export const brushedM = (c = 0xffffff, o = {}) => std(c, Object.assign({ map: brushedTex, roughness: 0.4, metalness: 0.6 }, o));
// a real model: clone, fit its longest side (or axis), stand it on y
export function prop(m, size, x, z, ry = 0, p, y = 0, axis) { const o = m.scene.clone(true); const b = new THREE.Box3().setFromObject(o), s = b.getSize(V3());
  o.scale.multiplyScalar(size / (axis ? s[axis] : Math.max(s.x, s.z))); o.rotation.y = ry; p.add(o); place(o, x, y, z); return o; }
export function pcbTex(seed = 1) { return canvasTex(2048, 2048, (g, w, h) => { g.fillStyle = "#2f7a4c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(20,70,40,${0.2 * rnd(i * seed)})`; g.fillRect(rnd(i * 3) * w, rnd(i * 5) * h, 3, 3); }
  g.strokeStyle = "#5fae78"; g.lineCap = "round"; for (let i = 0; i < 160; i++) { g.lineWidth = 3 + 4 * rnd(i * 7); let x = rnd(i * 11 + seed) * w, y = rnd(i * 13 + seed) * h; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { if (k % 2) x += (rnd(i + k) - 0.5) * 500; else y += (rnd(i * k + 3) - 0.5) * 500; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = "#d7b98a"; for (let i = 0; i < 300; i++) { g.beginPath(); g.arc(rnd(i * 17) * w, rnd(i * 19) * h, 5, 0, 7); g.fill(); } }); }
// a navy studio void with a soft radial glow (for diagrams that live in 3D)
export function voidRoom(G, { r = 400, floorY = 0, c0 = "#1e3050", c1 = "#070c16", floor = 0x0b1220 } = {}) {
  const bgT = canvasTex(1024, 1024, (g, w, h) => { const gr = g.createRadialGradient(512, 420, 40, 512, 512, 720); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  G.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: bgT, side: THREE.BackSide })));
  const f = flat(r * 1.5, r * 1.5, std(floor, { roughness: 0.35, metalness: 0.2 }), 0, floorY, 0, G); f.receiveShadow = true; return f;
}
// a wafer texture: dies in a disc with the rainbow sheen
export function waferTex(n = 2048, { base = "#2a3346", sheen = 1 } = {}) { return canvasTex(n, n, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const R = w * 0.488, cx = w / 2, cy = h / 2, dw = w * 0.044, dh = w * 0.055;
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  for (let x = cx - 12 * dw; x < cx + 12 * dw; x += dw) for (let y = cy - 10 * dh; y < cy + 10 * dh; y += dh) { const k = rnd(x * 0.01 + y * 0.3); const hue = 205 + 45 * sheen * Math.sin(x * 4 / w * 2 + y * 3 / h * 2) + 20 * k;
    g.fillStyle = `hsl(${hue},38%,${36 + 8 * k}%)`; g.fillRect(x + 2, y + 2, dw - 4, dh - 4); g.fillStyle = `hsla(${hue + 30},40%,55%,.35)`; g.fillRect(x + dw * 0.13, y + dh * 0.13, dw * 0.74, dh * 0.2); g.fillRect(x + dw * 0.13, y + dh * 0.45, dw * 0.45, dh * 0.36); }
  g.restore(); g.strokeStyle = "#8b97a8"; g.lineWidth = w * 0.005; g.beginPath(); g.arc(cx, cy, R - 2, 0, 7); g.stroke(); }); }
// instanced boxes helper
export function instBoxes(geo, mat, list, p) { const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3();
  list.forEach((o, i) => { e.set(o.rx || 0, o.ry || 0, o.rz || 0); q.setFromEuler(e); s.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1); m4.compose(V3(o.x, o.y, o.z), q, s); im.setMatrixAt(i, m4); }); im.count = list.length; p.add(im); return im; }

/* ---------------- overlays: house cards + pill labels with leader lines ---------------- */
let O, LB, svg; const labels = [];
function initOverlay() {
  O = overlay();
  LB = document.createElement("div"); LB.style.cssText = `position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:scale(${OS});pointer-events:none;font-family:Inter,Arial,sans-serif`;
  document.getElementById("root").appendChild(LB);
  svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("width", 1920); svg.setAttribute("height", 1080); svg.style.cssText = "position:absolute;left:0;top:0"; LB.appendChild(svg);
}
// card on the number: lands 6-9 frames after the number starts (house card: left-flush, #0F1825, #5BB4D6 bar)
export const card = (n, s, t0, t1, count) => O.card(n, s, t0 + 0.25, t1, count);
// label(text, getP (V3 or fn), dx, dy, t0, t1): pill leads its noun by 6-12 frames, fades over 3 frames
export function label(text, getP, dx, dy, t0, t1) { const el = document.createElement("div"); el.textContent = text;
  el.style.cssText = "position:absolute;padding:9px 18px 10px;background:rgba(242,242,240,.96);color:#0E1A30;font-weight:700;font-size:24px;border-radius:22px;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.3);opacity:0";
  LB.appendChild(el); const ln = document.createElementNS("http://www.w3.org/2000/svg", "line"); ln.setAttribute("stroke", "#f2f2f0"); ln.setAttribute("stroke-width", "2.5"); svg.appendChild(ln);
  const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle"); dot.setAttribute("r", "6"); dot.setAttribute("fill", "#30c0d0"); dot.setAttribute("stroke", "#f2f2f0"); dot.setAttribute("stroke-width", "2"); svg.appendChild(dot);
  labels.push({ el, ln, dot, getP: typeof getP === "function" ? getP : () => getP, dx, dy, t0, t1 }); }
/* clock-bias dial (v2.1 upgrade 3): a restrained navy/cyan dial on the right, inside the 6% safe area, clear of the left cards and the handle.
   The needle runs from v0 to v1 (microseconds) over the shot; the same eased value shrinks the range spheres in story_tab (ob shrink). */
const dials = [];
export const dialK = (k) => { const u = Math.min(1, Math.max(0, (k - 0.15) / 0.7)); return u * u * (3 - 2 * u); };   // shared by the dial needle and the sphere shrink
export function dial(t0, t1, v0, v1) { const el = document.createElement("div");
  el.style.cssText = "position:absolute;left:1510px;top:330px;width:260px;height:300px;background:rgba(15,24,37,.95);border-top:6px solid #5bb4d6;opacity:0;box-shadow:0 10px 30px rgba(0,0,0,.35)";
  el.innerHTML = `<svg width="260" height="210" style="position:absolute;left:0;top:14px"><circle cx="130" cy="112" r="82" fill="none" stroke="#205060" stroke-width="10"/>
    <circle class="arc" cx="130" cy="112" r="82" fill="none" stroke="#30C0D0" stroke-width="10" stroke-linecap="butt" transform="rotate(-90 130 112)" stroke-dasharray="0 999"/>
    <line class="nd" x1="130" y1="112" x2="130" y2="44" stroke="#F2F2F0" stroke-width="4"/><circle cx="130" cy="112" r="7" fill="#F2F2F0"/></svg>
    <div class="v" style="position:absolute;left:0;right:0;top:214px;text-align:center;color:#F2F2F0;font:800 40px Inter,Arial,sans-serif;font-variant-numeric:tabular-nums"></div>
    <div style="position:absolute;left:0;right:0;top:262px;text-align:center;color:#5bb4d6;font:700 17px Inter,Arial,sans-serif;letter-spacing:2.4px">CLOCK BIAS</div>`;
  LB.appendChild(el); dials.push({ el, t0, t1, v0, v1, arc: el.querySelector(".arc"), nd: el.querySelector(".nd"), v: el.querySelector(".v") }); }
function updateDials(t) { for (const D of dials) { const a = t < D.t0 || t > D.t1 ? 0 : Math.min(span(t, D.t0, D.t0 + 8 / FPS), 1 - span(t, D.t1 - 8 / FPS, D.t1)); D.el.style.opacity = a.toFixed(3);
  D.el.style.transform = `translateX(${((1 - Math.min(1, span(t, D.t0, D.t0 + 8 / FPS))) * 40).toFixed(1)}px)`; if (a <= 0) continue;
  const v = D.v0 + (D.v1 - D.v0) * dialK((t - D.t0) / (D.t1 - D.t0)), f = Math.min(1, Math.abs(v) / Math.max(Math.abs(D.v0), Math.abs(D.v1), 1e-6)), C2 = 2 * Math.PI * 82;
  D.arc.setAttribute("stroke-dasharray", `${(f * C2 * 0.75).toFixed(1)} 999`); D.nd.setAttribute("transform", `rotate(${(f * 270).toFixed(1)} 130 112)`);
  D.v.textContent = `${v >= 0.05 ? "+" : ""}${v.toFixed(1)} µs`; } }
function updateLabels(t) { updateDials(t); const cam = ctx.film.camera; cam.updateMatrixWorld(true);
  for (const L of labels) { const a = t < L.t0 || t > L.t1 ? 0 : Math.min(span(t, L.t0, L.t0 + 3 / FPS), 1 - span(t, L.t1 - 3 / FPS, L.t1));
    for (const e of [L.el, L.ln, L.dot]) e.style.opacity = a.toFixed(3); if (a <= 0) continue;
    const p = L.getP().clone().project(cam), x = (p.x * 0.5 + 0.5) * 1920, y = (-p.y * 0.5 + 0.5) * 1080; let lx = x + L.dx, ly = y + L.dy;
    if (p.z > 1 || x < 40 || x > 1880 || y < 40 || y > 1040) { for (const e of [L.el, L.ln, L.dot]) e.style.opacity = "0"; continue; }   // anchor off screen (e.g. early in a take): no pill pointing at nothing
    { const w = L.el.offsetWidth || 300, h = L.el.offsetHeight || 46;   // v2.1: keep every pill inside the 6% safe area and clear of the handle; the leader line still finds its point
      const x0 = L.dx < 0 ? lx - w : lx; const nx0 = Math.min(Math.max(x0, 116), 1804 - w); lx += nx0 - x0; ly = Math.min(Math.max(ly, 66 + h / 2), 990 - h / 2); }
    L.el.style.left = `${lx}px`; L.el.style.top = `${ly}px`; L.el.style.transform = `translate(${L.dx < 0 ? "-100%" : "0"},-50%)`;
    L.ln.setAttribute("x1", x); L.ln.setAttribute("y1", y); L.ln.setAttribute("x2", lx); L.ln.setAttribute("y2", ly); L.dot.setAttribute("cx", x); L.dot.setAttribute("cy", y); } }

/* ---------------- sets and shots ----------------
   A set: { g: THREE.Group, view: { bg, fog:[c,near,far]|null, env, exp, far }, anim?(t, shot) }
   A shot: { t: start, set, a:{p,l,fov}, b:{p,l,fov} (camera eases a->b over the shot), blur, move: "drift"|"take", do?(t,k) }
   "take" shots ease in/out (the one-take moves); "drift" shots move almost linearly so cuts never land on a still camera. */
const SETS = {}; let order = [];
export function newSet(name, view) { const g = new THREE.Group(); g.visible = false; ctx.scene.add(g); SETS[name] = { g, view: Object.assign({ bg: 0x0e1420, fog: null, env: 0.3, exp: 1.25, far: 400 }, view), anims: [] }; return SETS[name]; }
export const set = (name) => SETS[name];
export const onFrame = (name, fn) => SETS[name].anims.push(fn);
export const cam = (p, l, fov = 40) => ({ p: Array.isArray(p) ? V3(...p) : p, l: Array.isArray(l) ? V3(...l) : l, fov });
let dark = () => 0;
export const darkness = (fn) => (dark = fn);
export function run(shots, { grade = { cool: 0.02, contrast: 0.05 }, extra, sfx = [], beds = {} } = {}) {
  order = shots.slice().sort((a, b) => a.t - b.t); order[0].t = Math.min(order[0].t, 0);
  for (let i = 0; i < order.length; i++) order[i].t1 = i + 1 < order.length ? order[i + 1].t : ctx.DUR;
  if (!Q.has("nojoin")) for (const s of Object.values(SETS)) joinStill(s.g);   // v2.9: building parts drawn together
  for (const s of Object.values(SETS)) shadows(s.g);
  clampHighlights(ctx.scene, 0.18); sharpTextures(ctx.scene, ctx.film.renderer); finalGrade(ctx.film, !Q.has("aces") ? { cool: 0.018, contrast: 0.85 } : grade);
  const scene = ctx.scene, film = ctx.film; let cur = null;
  // v2.9 speed, no change to the picture: the depth-of-field pass has had zero blur since v2.3 but still drew the whole scene; shadows are drawn once per frame, not once per shutter sample
  if (!BLUR_K) film.dof.enabled = false; film.renderer.shadowMap.autoUpdate = false;
  // scanned trees: every shot uses the full or the light version for its whole length, picked from the closest the camera gets
  const lodW = new THREE.Vector3(); function setLod(S, s) { S.lods ??= (() => { const L = []; S.g.traverse((o) => { if (o.userData.lod) L.push(o); }); return L; })(); if (!S.lods.length) return;
    const pts = [s.a.p, (s.b || s.a).p]; if (s.mv) for (const k of [0, 0.25, 0.5, 0.75, 1]) pts.push(moveCam(s.mv, s.a, k, s.mo || {}).p); const reach = s.do || s.mv === "take" ? 48 : 26;
    for (const o of S.lods) { o.getWorldPosition(lodW); const near = Math.min(...pts.map((p) => Math.hypot(p.x - lodW.x, p.y - lodW.y - 3, p.z - lodW.z))) < reach; o.children[0].visible = near; o.children[1].visible = !near; } }
  let lodS = null; const ao = Q.has("noao") ? null : contactShadows(film, { strength: 1.1 });   // v2.8: the car film's contact shadows
  function setScene(t) {
    let i = order.length - 1; while (i > 0 && order[i].t > t) i--; const s = order[i], S = SETS[s.set];
    if (cur !== S) { for (const x of Object.values(SETS)) x.g.visible = x === S; cur = S; }
    if (lodS !== s) { lodS = s; setLod(S, s); }
    const v = Object.assign({}, S.view, s.view || {});
    scene.background = new THREE.Color(v.bg); scene.fog = v.fog ? new THREE.Fog(...v.fog) : null; scene.environmentIntensity = v.env; film.renderer.toneMappingExposure = v.exp * (Q.has("aces") ? 1 : v.fog || v.dayBg ? 1.12 : 1.1);
    const lk = span(t, s.t, s.t1), k = s.move === "take" ? ease(lk) : s.move === "hold" ? 0 : 0.55 * lk + 0.45 * ease(lk);
    const b = s.b || s.a; let c = { p: s.a.p.clone().lerp(b.p, k), l: s.a.l.clone().lerp(b.l, k), fov: lerp(s.a.fov, b.fov, k) }, fk = null;
    // v2.3 (owner, 21 Dec): a phone close-up holds still for its first ~40%, then the move starts
    const PH = /^(hero|phone|dash|screen|hand)$/.test(s.ck || "") && s.mv !== "take"; const lkm = PH ? Math.max(0, (lk - 0.4) / 0.6) : lk;
    if (s.mv) { const m = moveCam(s.mv, s.a, lkm, s.mo || {}); c = { p: m.p, l: m.l, fov: m.fov, roll: m.roll }; fk = m.focusK; }   // v2 camera grammar
    if (s.orbit) { const ang = lerp(s.orbit[0], s.orbit[1], k); c.p.sub(c.l).applyAxisAngle(V3(0, 1, 0), ang).add(c.l); }
    for (const fn of S.anims) fn(t, s, k);
    if (s.do) s.do(t, k, c);
    if (scene.fog && S.day) { const up = Math.max(0, c.p.y - 12); scene.fog.near += up; scene.fog.far += up; }   // haze lies along the ground: a look straight down stays clear
    const f = film.aim(c, { maxFar: v.far });
    for (const fn of S.late ?? []) fn(t, s);   // v2.5: camera-following meadow grass updates after the camera moves
    if (ao) ao(f, v.aoK ?? 0.10);
    const ff = fk == null ? f : c.p.distanceTo(c.l) * (0.45 + 0.55 * fk);
    return { focus: s.focus ?? ff, blur: (fk == null ? (s.blur ?? 0.0006) : 0.0024) * BLUR_K };   // owner: less blur (19 Dec)
  }
  window.GUI = { fps: FPS, duration: ctx.DUR, width: W, height: H, ready: false, audio: { shots: order.map((s) => ({ t: s.t, t1: s.t1, set: s.set, bed: s.bed })), sfx, beds, mp3: ctx.T.mp3 },
    seek: async (t) => { film.renderer.shadowMap.needsUpdate = film.aoFresh = true; film.frame(t, setScene); setScene(t); O.update(t, dark(t)); updateLabels(t); if (extra) extra(t); },
    // v2.1 pre-4K gate: camera + overlays only (no render), returns the boxes of every visible pill, card and the handle in 1920x1080 px
    probe: (t) => { setScene(t); O.update(t, dark(t)); updateLabels(t); const R = (e) => { const r = e.getBoundingClientRect(), z = e.closest(".so, #lb") ? 1 : 1; return [r.left * z, r.top * z, r.right * z, r.bottom * z]; };
      const vis = (e) => +getComputedStyle(e).opacity > 0.5 && e.getBoundingClientRect().width > 0;
      return { pills: [...labels.filter((L) => vis(L.el)).map((L) => ({ text: L.el.textContent, r: R(L.el) })), ...dials.filter((D) => vis(D.el)).map((D) => ({ text: "clock-bias dial", r: R(D.el) }))], cards: [...document.querySelectorAll(".so-card")].filter(vis).map((e) => ({ text: e.textContent, r: R(e) })),
        handle: [...document.querySelectorAll(".so-handle")].map((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })[0],
        frame: (() => { const e = document.querySelector(".so"); const r = e ? e.getBoundingClientRect() : { width: innerWidth, height: innerHeight }; return [r.width, r.height]; })() }; } };
  return GUI;
}
export async function start(build) { initOverlay(); await build(ctx); await GUI.seek(Math.min(0.5, ctx.DUR / 2)); GUI.ready = true; }

/* ================= Tap to Pay additions (20 Dec 2026) ================= */
export const PL = (w, h, mat, x = 0, y = 0, z = 0, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); if (p) p.add(m); return m; };
export const glowT = (color, i = 1, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(color).multiplyScalar(i), toneMapped: false }, o));
// navy-night lights (hemi + soft directional key)
export function nlights(G, { sky = 0x6f86b0, ground = 0x2a2018, hemi = 0.5, sun = 0.8, sunPos = [4, 8, 5], ext = 5, amb = 0.05, sunColor = 0x9fb4e0, map = 2048, shadow = true } = {}) {
  return lights(G, { sky, ground, hemi, sun, sunPos, ext, amb, sunColor, map, shadow }); }
export const spot = (G, color, I, pos, tgt, { dist = 0, angle = 0.6, pen = 0.8, shadow = false } = {}) => { const s = new THREE.SpotLight(color, I, dist, angle, pen, 2); s.position.set(...pos); s.target.position.set(...tgt);
  if (shadow) { s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0002; s.shadow.radius = 5; } G.add(s, s.target); return s; };
export const point = (G, color, I, pos, dist = 0) => { const l = new THREE.PointLight(color, I, dist, 2); l.position.set(...pos); G.add(l); return l; };
export const brushedR = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#808080"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 100 + 70 * rnd(i); g.fillStyle = `rgba(${v},${v},${v},${0.2 + 0.4 * rnd(i * 5)})`; g.fillRect(0, rnd(i * 3) * h, w, 1 + 1.5 * rnd(i * 7)); } }, false);
export const steel = (color = 0x8d949c, o = {}) => std(color, Object.assign({ metalness: 0.8, roughness: 0.42, roughnessMap: brushedR }, o));
export const warmGrey = (color = 0x8a8580, o = {}) => std(color, Object.assign({ roughness: 0.75 }, o));
export const edgeGlow = glowT(C.orange, 1.6);
export const ringM = (o, col = C.cyan) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.4), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
export const skyTex = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0b1630"); gr.addColorStop(0.45, "#1d3560"); gr.addColorStop(0.78, "#3f5f92"); gr.addColorStop(1, "#7a7f9a"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
export const skyM = new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: true, fog: false, color: 0xbfc8d8 });
export function facade(seed, cols = 6, rows = 8, lit = 0.45) { const draw = (em) => (g, w, h) => { g.fillStyle = em ? "#000" : "#3a3f48"; g.fillRect(0, 0, w, h);
  const cw = w / cols, chh = h / rows; for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) { const on = rnd(seed + a * 7 + b * 13) < lit; g.fillStyle = em ? (on ? (rnd(seed + a + b * 3) < 0.25 ? "#7fb0d8" : "#d8a060") : "#000") : (on ? "#c9a87a" : "#20252c"); g.fillRect(a * cw + cw * 0.18, b * chh + chh * 0.22, cw * 0.64, chh * 0.5); } };
  return std(0xffffff, { map: canvasTex(256, 512, draw(false)), emissive: 0xffffff, emissiveMap: canvasTex(256, 512, draw(true)), emissiveIntensity: 0.7, roughness: 0.8 }); }
// a canvas texture that can be redrawn: tex.draw(fn) repaints only when key changes
export function liveTex(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; let last = null;
  t.paint = (key, fn) => { if (key === last) return; last = key; const g = c.getContext("2d"); g.clearRect(0, 0, w, h); fn(g, w, h); t.needsUpdate = true; }; return t; }
/* the payment: one small cyan packet of light (core + halo + short trail). pk.at(pos) moves it; pk.show(on) */
export function packet(p, size, { trail = 6, dir = V3(-1, 0, 0), col = C.cyan } = {}) {
  const g = new THREE.Group(); p.add(g);
  SP(size * 0.35, glowT(0xd8fbff, 1.5), 0, 0, 0, g, 16);
  const h1 = sprite(col, size * 3.0, 0.9, true); g.add(h1); const h2 = sprite(col, size * 6.5, 0.22, true); g.add(h2);
  let tr = null; if (trail) { const pts = []; for (let i = 0; i <= 8; i++) pts.push(V3(-i * size * trail / 8, 0, 0)); tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, size * 0.12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.2), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.add(tr); }
  const pt = new THREE.PointLight(col, 0, size * 30, 2); g.add(pt);
  g.userData.size = size;
  g.at = (pos, d) => { g.position.copy(pos); if (d && tr) { const q = new THREE.Quaternion().setFromUnitVectors(V3(1, 0, 0), d.clone().normalize()); g.quaternion.copy(q); } return g; };
  g.show = (on = true) => { g.visible = on; return g; };
  g.light = (I) => { pt.intensity = I; return g; };
  if (dir) g.at(g.position, dir);
  return g; }
// a path for packets: P = path([...V3]); P(k) -> point, P.dir(k) -> tangent
export function path(pts, closed = false) { const c = new THREE.CatmullRomCurve3(pts, closed, "catmullrom", 0.2); const f = (k) => c.getPointAt(clamp01(k)); f.dir = (k) => c.getTangentAt(clamp01(k)); f.curve = c; return f; }
// the in-world clock: terminal screen states
export function termScreen(tex, { ms = 0, mode = "pay", amount = "$4.50" } = {}) {
  const key = `${Math.round(ms)}|${mode}|${amount}`;
  tex.paint(key, (g, w, h) => { g.fillStyle = "#0c1626"; g.fillRect(0, 0, w, h);
    const msTxt = ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`;
    g.fillStyle = C.cyan; g.font = "800 60px Inter"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(msTxt, w / 2, 70); g.fillStyle = "rgba(48,192,208,.35)"; g.fillRect(22, 92, w - 44, 3);
    if (mode === "pay" || mode === "wait") { g.fillStyle = "#e9edf0"; g.font = "800 84px Inter"; g.fillText(amount, w / 2, 190);
      if (mode === "pay") { g.strokeStyle = C.cyan; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2 - 40, 290, 22 + i * 18, -0.75, 0.75); g.stroke(); }
        g.fillStyle = "#a9b4be"; g.font = "600 26px Inter"; g.textAlign = "left"; g.fillText("Hold near", w / 2 + 10, 285); g.fillText("reader", w / 2 + 10, 315); }
      else { g.fillStyle = "#a9b4be"; g.font = "600 30px Inter"; g.fillText("Processing", w / 2, 270); for (let i = 0; i < 3; i++) { g.fillStyle = (Math.floor(ms / 120) % 3) === i ? C.cyan : "#3a4a5c"; g.beginPath(); g.arc(w / 2 - 30 + i * 30, 312, 8, 0, 7); g.fill(); } } }
    else if (mode === "approved") { g.strokeStyle = "#3fd0a0"; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, 175, 52, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 24, 177); g.lineTo(w / 2 - 6, 196); g.lineTo(w / 2 + 28, 156); g.stroke();
      g.fillStyle = "#e9edf0"; g.font = "800 46px Inter"; g.fillText("APPROVED", w / 2, 285); g.fillStyle = "#a9b4be"; g.font = "600 30px Inter"; g.fillText(amount, w / 2, 325); }
    else if (mode === "declined") { g.strokeStyle = "#d0605a"; g.lineWidth = 14; g.beginPath(); g.arc(w / 2, 175, 52, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w / 2 - 22, 153); g.lineTo(w / 2 + 22, 197); g.moveTo(w / 2 + 22, 153); g.lineTo(w / 2 - 22, 197); g.stroke();
      g.fillStyle = "#e9edf0"; g.font = "800 46px Inter"; g.fillText("DECLINED", w / 2, 285); }
    else if (mode === "pin") { g.fillStyle = "#e9edf0"; g.font = "800 50px Inter"; g.fillText("ENTER PIN", w / 2, 175); for (let i = 0; i < 4; i++) { g.fillStyle = i < (amount === "$4.50" ? 0 : +amount) ? C.cyan : "#3a4a5c"; g.beginPath(); g.arc(w / 2 - 66 + i * 44, 255, 13, 0, 7); g.fill(); } }
    else if (mode === "batch") { g.fillStyle = "#e9edf0"; g.font = "800 44px Inter"; g.fillText("END OF DAY", w / 2, 180); g.fillStyle = "#a9b4be"; g.font = "600 30px Inter"; g.fillText("Sending batch", w / 2, 240); g.fillText("214 payments", w / 2, 285); }
  }); }
// a 3D text tile (big digits / words that live in the world)
export function textPlane(text, hgt, { color = "#e9edf0", font = 800, bg = null, pad = 30, w0 } = {}) { const W0 = w0 || Math.max(256, 40 + 70 * text.length);
  const t = canvasTex(W0, 160, (g, w, h) => { g.clearRect(0, 0, w, h); if (bg) { g.fillStyle = bg; rr(g, 4, 4, w - 8, h - 8, 18); g.fill(); } g.fillStyle = color; g.font = `${font} 110px Inter`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
  const a = t.image.width / t.image.height; return new THREE.Mesh(new THREE.PlaneGeometry(hgt * a, hgt), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false })); }
// haze: a few big soft sprites (low alpha) for air in a room
export function haze(G, n, box, col = 0x8fa8c8, size = 6, op = 0.05, seed = 1) { for (let i = 0; i < n; i++) { const s = sprite(col, size * (0.7 + 0.6 * rnd(i * 3 + seed)), op); s.position.set(box[0] + rnd(i + seed) * (box[1] - box[0]), box[2] + rnd(i * 5 + seed) * (box[3] - box[2]), box[4] + rnd(i * 7 + seed) * (box[5] - box[4])); s.material.fog = true; G.add(s); } }
// light cone (visible beam in haze) from a fixture downward
export function beam(G, pos, len, r, col = 0xffc890, op = 0.05) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, len, 32, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.position.set(pos[0], pos[1] - len / 2, pos[2]); G.add(m); return m; }
export const ms = (k) => k;   // readability
// shot camera helpers: K(c) = preset as a cam; K(c, [dx,dy,dz], dfov) = preset moved (for drift ends)
export const K = (c, off = [0, 0, 0], dfov = 0, loff = [0, 0, 0]) => cam(c.p.clone().add(V3(...off)), c.l.clone().add(V3(...loff)), c.fov + dfov);
// the terminal beep: one short real electronic beep from the recorded digital alarm
export const BEEP = (t, peak = 0.22) => ({ file: "alarm_digital", t, peak, maxdur: 0.2, hp: 600 });
