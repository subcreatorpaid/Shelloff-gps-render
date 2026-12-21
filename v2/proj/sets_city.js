/* How GPS Finds Your Location - city sets (metres): street (the subway exit and the corner), canyon (tall buildings, bounced signals).
   Take 3 look: blue hour outside, warm windows and lamp pools, brushed metal and warm grey instead of white, cyan = signal / the dot. */
import { THREE, V3, canvasTex, rnd, C, ctx, std, glow, RB, BX, CY, SP, flat, tube, sprite, prop, place, rr, newSet, cutM, clamp01, span, sm, lerp,
  PL, glowT, nlights, spot, point, steel, warmGrey, ringM, skyM, facade, liveTex, textPlane, haze, beam, plate } from "./look.js";

/* ---------- shared city pieces ---------- */
/* oak2 is spec-gloss (the loader skips it): give it its own textures back, no emissive on the leaves (as in the Chip film) */
const fixed = new Set();
export function fixTree(m, name = "oak2") { if (fixed.has(m)) return m; fixed.add(m); const TL = new THREE.TextureLoader();
  const tx = (f) => { const t = TL.load(`models/${name}/textures/${f}`); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; };
  m.scene.traverse((o) => { if (!o.isMesh) return; const leaf = /branch|leaf|proj/i.test(o.material.name);
    o.material = new THREE.MeshStandardMaterial({ color: leaf ? 0x8aa87c : 0x9a8f84, map: tx(leaf ? "branches_projection_diffuse.png" : "bark_diffuse.jpeg"), roughness: 0.85, side: THREE.DoubleSide, alphaTest: leaf ? 0.45 : 0 }); });
  return m; }
/* the hatchback and the semi are spec-gloss too: put their diffuse maps back, hide the hatch's ground slab */
export function fixCars(mHatch, mSemi) { const TL = new THREE.TextureLoader(); const tx = (f) => { const t = TL.load(f); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; return t; };
  if (mHatch && !fixed.has(mHatch)) { fixed.add(mHatch); const body = tx("models/hatch/textures/HATCHBACK_1988_diffuse.jpeg");
    mHatch.scene.traverse((o) => { if (!o.isMesh) return; const n = o.material.name || "";
      if (/Concrete/i.test(n)) o.visible = false; else if (/MIRRORS/i.test(n)) o.material = new THREE.MeshStandardMaterial({ color: 0x3a4652, roughness: 0.15, metalness: 0.9 }); else if (/GLASS/i.test(n)) o.material = new THREE.MeshStandardMaterial({ color: 0x1a222c, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.85 });
      else if (/RIMS|MIRRORS/i.test(n)) o.material = steel(0x9aa1a8); else if (/bulb/i.test(n)) o.material = glowT(0xffd8a0, 0.9);
      else o.material = new THREE.MeshStandardMaterial({ map: body, color: 0x6f8aa0, roughness: 0.4, metalness: 0.35 }); }); }
  if (mSemi && !fixed.has(mSemi)) { fixed.add(mSemi); const d = tx("models/semi/textures/material_0_diffuse.png"); mSemi.scene.traverse((o) => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({ map: d, color: 0x9aa4ae, roughness: 0.5, metalness: 0.3 }); }); } }
import { DAY, phTex } from "./day.js";
export const asphaltTex = (rep = 8) => { if (DAY) return phTex("asphalt_02", rep * 2); const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#2b2e33"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 36 + 26 * rnd(i); g.fillStyle = `rgba(${v},${v + 2},${v + 5},.5)`; g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 2, 2); } }); t.repeat.set(rep, rep); return t; };
export const paveTex = (rep = 6) => { if (DAY) return phTex("square_concrete_pavers", rep); const t = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#5c5853"; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = `rgb(${86 + 10 * rnd(x + y * 3)},${82 + 9 * rnd(x * 2 + y)},${77 + 8 * rnd(x + y)})`; g.fillRect(x + 2, y + 2, 60, 60); } }); t.repeat.set(rep, rep); return t; };
export const mark = std(0x8c8a84, { roughness: 0.7 });        // road paint: pale warm grey, never white
export const amberMark = std(0x9a7a38, { roughness: 0.7 });
const glass = () => new THREE.MeshPhysicalMaterial({ color: 0x8aa0b8, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.35, depthWrite: false });

/* the blue dot made physical: a glowing cyan disc on the ground, a soft uncertainty disc, a thin beam */
export function dotMarker(p, { r = 0.6, acc = 4, beamH = 6 } = {}) {
  const g = new THREE.Group(); p.add(g);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.cyan).multiplyScalar(1.3), transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.03; g.add(disc);
  const edge = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 64), ringM(0.8)); edge.rotation.x = -Math.PI / 2; edge.position.y = 0.035; g.add(edge);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 40), glowT(0x4fdcf0, 1.3)); core.position.y = 0.05; g.add(core);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.16, 10, 48), std(0xcfd6dc, { roughness: 0.3, metalness: 0.4 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.06; g.add(rim);
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, beamH, 12, 1, true), new THREE.MeshBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); bm.position.y = beamH / 2; g.add(bm);
  const halo = sprite(C.cyan, r * 5, 0.5, true); halo.position.y = 0.2; g.add(halo);
  const pl = new THREE.PointLight(C.cyan, 6, r * 14, 2); pl.position.y = 0.6; g.add(pl);
  g.setAcc = (a) => { disc.scale.set(a, 1, a); edge.scale.set(a, a, 1); }; g.setAcc(acc);
  g.at = (x, z, a) => { g.position.set(x, 0, z); if (a != null) g.setAcc(a); return g; };
  return g;
}

/* a phone map screen: streets, blocks, the blue dot with its circle, a heading beam */
export function drawMap(tex, { dot = [0, 0], acc = 4, head = null, view = [0, 0], scale = 9, route = null, key = "", nosig = 0 } = {}) {
  tex.paint(`${dot}|${acc}|${head}|${view}|${scale}|${key}|${nosig}`, (g, w, h) => {
    const blank = key === "blank";   // a position with no map tiles behind it: the receiver did its job, the map is a different piece
    const X = (x) => w / 2 + (x - view[0]) * scale, Y = (z) => h * 0.46 + (z - view[1]) * scale;
    g.fillStyle = "#101a2a"; g.fillRect(0, 0, w, h);
    if (blank) { g.strokeStyle = "rgba(90,110,140,.18)"; g.lineWidth = 2; for (let k = 0; k < w; k += 60) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.stroke(); } for (let k = 0; k < h; k += 60) { g.beginPath(); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); } }
    if (!blank) {
    g.fillStyle = "#1a2638"; for (const [x0, z0, x1, z1] of [[-60, -60, -8, -8], [8, -60, 60, -8], [-60, 8, -8, 60], [8, 8, 60, 60]]) { rr(g, X(x0) + 4, Y(z0) + 4, (x1 - x0) * scale - 8, (z1 - z0) * scale - 8, 10); g.fill(); }
    g.fillStyle = "#223249"; for (let i = 0; i < 18; i++) { const x = -56 + (i % 6) * 18 + (i % 6 > 2 ? 10 : 0), z = -56 + Math.floor(i / 6) * 40; if (Math.abs(x) < 10 || Math.abs(z) < 10) continue; g.fillRect(X(x), Y(z), 12 * scale, 14 * scale); }
    g.fillStyle = "#3a4656"; g.fillRect(0, Y(-7), w, 14 * scale); g.fillRect(X(-6), 0, 12 * scale, h);
    g.fillStyle = "#56637a"; g.fillRect(0, Y(-0.25), w, 0.5 * scale);
    g.fillStyle = "#26492f"; rr(g, X(20), Y(14), 26 * scale, 22 * scale, 14); g.fill();
    g.fillStyle = "#9aa6b4"; g.font = "600 26px Inter"; g.fillText("MAIN AVE", X(-48), Y(2.5)); g.save(); g.translate(X(3), Y(-40)); g.rotate(Math.PI / 2); g.fillText("5TH ST", 0, 0); g.restore();
    }
    if (route) { g.strokeStyle = C.cyan; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); route.forEach(([x, z], i) => (i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)))); g.stroke(); }
    const dx = X(dot[0]), dy = Y(dot[1]);
    g.fillStyle = "rgba(48,192,208,.22)"; g.beginPath(); g.arc(dx, dy, acc * scale, 0, 7); g.fill(); g.strokeStyle = "rgba(48,192,208,.6)"; g.lineWidth = 3; g.stroke();
    if (head != null) { const gr = g.createRadialGradient(dx, dy, 10, dx, dy, 120); gr.addColorStop(0, "rgba(48,192,208,.55)"); gr.addColorStop(1, "rgba(48,192,208,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(dx, dy); g.arc(dx, dy, 120, head - 0.45, head + 0.45); g.closePath(); g.fill(); }
    g.fillStyle = "#e9edf0"; g.beginPath(); g.arc(dx, dy, 22, 0, 7); g.fill(); g.fillStyle = "#2a9ad8"; g.beginPath(); g.arc(dx, dy, 16, 0, 7); g.fill();
    g.fillStyle = "rgba(11,19,34,.92)"; g.fillRect(0, 0, w, 120); g.fillStyle = "#d8dee4"; g.font = "600 34px Inter"; g.fillText("9:41", 40, 70);
    if (nosig) { g.fillStyle = "#c9d3dc"; g.font = "600 28px Inter"; g.textAlign = "right"; g.fillText("No service", w - 40, 70); g.textAlign = "left";   // upgrade 4: clean no-signal state
      g.fillStyle = "#18243c"; rr(g, 30, h - 210, w - 60, 160, 30); g.fill(); g.fillStyle = "#e9edf0"; g.font = "700 34px Inter"; g.fillText("NO CELL SIGNAL", 70, h - 142); g.fillStyle = "#30C0D0"; g.font = "700 28px Inter"; g.fillText("SATELLITE FIX ONLY", 70, h - 92); }
    else { g.fillStyle = "#18243c"; rr(g, 30, h - 210, w - 60, 160, 30); g.fill(); g.fillStyle = "#e9edf0"; g.font = "700 40px Inter"; g.fillText("Walk  4 min", 70, h - 140); g.fillStyle = "#a9b4be"; g.font = "500 30px Inter"; g.fillText("to Bakery, 5th St", 70, h - 90); }
  }); }

export function makeMapPhone(mPhone, p, len = 0.147) {
  const ph = mPhone.scene.clone(true); const g = new THREE.Group(); p.add(g); g.add(ph);
  { const b = new THREE.Box3().setFromObject(ph), s = b.getSize(V3()); ph.scale.multiplyScalar(len / Math.max(s.x, s.y, s.z)); const c = new THREE.Box3().setFromObject(ph).getCenter(V3()); ph.position.sub(c); }
  const tex = liveTex(540, 1170); tex.repeat.set(2.0, 1); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  ph.traverse((o) => { if (o.isMesh && /Screen/i.test(o.material.name || o.name)) o.material = glowT(0xffffff, 0.75, { map: tex }); });
  drawMap(tex, {}); return { g, tex, map: (o) => drawMap(tex, o) };
}

function trafficLight(p, x, z, ry = 0, H = 4.6) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const m = std(0x2a2e34, { roughness: 0.5, metalness: 0.4 });
  CY(0.09, H, m, 0, H / 2, 0, g, 16); BX(0.06, 0.06, 3.2, m, 0, H - 0.2, 1.6, g); const box = RB(0.34, 0.95, 0.3, m, 0, H - 0.75, 3.0, g, 0.04);
  [[0x3a1010, 0.25], [0x3a2a08, 0], [0x0e3a30, -0.25]].forEach(([c, y], i) => { const l = CY(0.1, 0.05, i === 2 ? glowT(0x40e0b0, 1.2) : std(c, { roughness: 0.4 }), 0, H - 0.75 + y, 3.16, g, 20); l.rotation.x = Math.PI / 2; });
  return g; }
function bench(p, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const w = std(0x5a4636, { roughness: 0.7 }), m = steel(0x3c4148);
  for (let i = 0; i < 4; i++) BX(1.8, 0.04, 0.1, w, 0, 0.45, -0.18 + i * 0.12, g); for (let i = 0; i < 2; i++) BX(1.8, 0.1, 0.04, w, 0, 0.65 + i * 0.13, -0.28, g); for (const sx of [-0.75, 0.75]) BX(0.06, 0.45, 0.5, m, sx, 0.22, -0.05, g); return g; }

/* a city block: facade towers with lit storefronts on the ground floor, awnings, rooftop units */
function block(G, x0, z0, x1, z1, seed, { minH = 12, maxH = 30, mHvac, face = "all" } = {}) {
  const W = x1 - x0, D = z1 - z0; const n = Math.max(2, Math.round(Math.max(W, D) / 9));
  const along = W >= D;
  for (let i = 0; i < n; i++) {
    const hh = minH + (maxH - minH) * rnd(seed + i * 3.7), cols = 5 + Math.floor(3 * rnd(seed + i));
    const bw = (along ? W : D) / n; const cx = along ? x0 + bw * (i + 0.5) : (x0 + x1) / 2, cz = along ? (z0 + z1) / 2 : z0 + bw * (i + 0.5);
    const sx = along ? bw - 0.3 : W, sz = along ? D : bw - 0.3;
    BX(sx, hh, sz, facade(seed * 13 + i * 31, cols, Math.max(4, Math.round(hh / 3)), 0.42), cx, hh / 2 + 4, cz, G);
    BX(sx + 0.05, 4, sz + 0.05, warmGrey(0x4a4540), cx, 2, cz, G);
    // storefront glass + warm interior glow on the street sides
    const shop = std(0x2a2018, { emissive: 0xffb070, emissiveIntensity: 0.45, roughness: 0.3 });
    const sides = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (const [ax, az] of sides) { const wdt = ax ? sz : sx; const px = cx + ax * (sx / 2 + 0.03), pz = cz + az * (sz / 2 + 0.03);
      const m = PL(wdt * 0.8, 2.6, shop, px, 1.7, pz, G); m.rotation.y = ax ? (ax > 0 ? Math.PI / 2 : -Math.PI / 2) : (az > 0 ? 0 : Math.PI);
      if (rnd(seed + i + ax * 3 + az * 5) < 0.6) { const aw = BX(ax ? 1.2 : wdt * 0.82, 0.12, ax ? wdt * 0.82 : 1.2, std(rnd(seed + i) < 0.5 ? 0x1f3a48 : 0x4a2a22, { roughness: 0.8 }), px + ax * 0.6, 3.3, pz + az * 0.6, G); aw.rotation[ax ? "z" : "x"] = (ax || az) * 0.18 * (ax ? -1 : 1); } }
    BX(sx + 0.3, 0.35, sz + 0.3, warmGrey(0x3c3a37), cx, hh + 4.15, cz, G);
    if (mHvac && rnd(seed + i * 7) < 0.7) prop(mHvac, 2.2, cx + (rnd(i) - 0.5) * sx * 0.4, cz + (rnd(i * 3) - 0.5) * sz * 0.4, rnd(i) * 3, G, hh + 4.3);
  }
}

/* =========================== STREET (metres) ===========================
   Main Ave runs along x (kerb at z = +-7), 5th St along z (kerb at x = +-6); sidewalks 5 m. The subway stairs come up on
   the north sidewalk of Main Ave at x = -24; "the corner" is the NW corner (-8, -8.5). */
export async function street(name = "street") {
  const S = newSet(name, { bg: 0x101a2c, fog: [0x1a2840, 40, 190], env: 0.3, exp: 1.6, far: 400 }); const G = S.g;
  const [mLamp, mSedan, mHatch, mOak, mHvac, mPhone, mManhole, mSemi] = await Promise.all(["streetlamp", "sedan", "hatch", "oak2", "hvac", "phone", "manhole", "semi"].map(ctx.load)); fixTree(mOak); fixCars(mHatch, mSemi);
  flat(400, 400, std(0xffffff, { map: asphaltTex(40), roughness: 0.55, metalness: 0.15 }), 0, 0, 0, G);
  // sidewalks (raised 15 cm) in the four corners
  const pv = std(0xffffff, { map: paveTex(14), roughness: 0.75 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x0 = sx < 0 ? -110 : 6, x1 = sx < 0 ? -6 : 110, z0 = sz < 0 ? -110 : 7, z1 = sz < 0 ? -7 : 110;
    if (sx < 0 && sz < 0) { const hx0 = -27.7, hx1 = -20.4, hz0 = -11.8, hz1 = -8.6;   // the stairwell opening
      for (const [a0, a1, b0, b1] of [[x0, x1, z0, hz0], [x0, x1, hz1, z1], [x0, hx0, hz0, hz1], [hx1, x1, hz0, hz1]]) BX(a1 - a0, 0.15, b1 - b0, pv, (a0 + a1) / 2, 0.075, (b0 + b1) / 2, G); }
    else BX(x1 - x0, 0.15, z1 - z0, pv, (x0 + x1) / 2, 0.075, (z0 + z1) / 2, G);
    BX(x1 - x0, 0.16, 0.25, warmGrey(0x77736d), (x0 + x1) / 2, 0.08, sz < 0 ? -7.1 : 7.1, G); BX(0.25, 0.16, z1 - z0, warmGrey(0x77736d), sx < 0 ? -6.1 : 6.1, 0.08, (z0 + z1) / 2, G); }
  // lane markings and crosswalks (pale warm grey)
  for (let x = -110; x < 110; x += 6) if (Math.abs(x) > 12) BX(3, 0.01, 0.16, amberMark, x, 0.006, -0.15, G), BX(3, 0.01, 0.16, amberMark, x, 0.006, 0.15, G);
  for (let z = -110; z < 110; z += 6) if (Math.abs(z) > 13) BX(0.16, 0.01, 3, mark, 0, 0.006, z, G);
  for (let k = -5; k <= 5; k++) { BX(0.6, 0.012, 3.2, mark, k * 1.15, 0.007, -9.2 + 0, G); BX(0.6, 0.012, 3.2, mark, k * 1.15, 0.007, 9.2, G); BX(3.2, 0.012, 0.6, mark, -8.3, 0.007, k * 1.15, G); BX(3.2, 0.012, 0.6, mark, 8.3, 0.007, k * 1.15, G); }
  // buildings
  block(G, -110, -60, -11, -12, 1, { mHvac }); block(G, 11, -60, 110, -12, 7, { mHvac }); block(G, -110, 12, -11, 60, 13, { mHvac }); block(G, 11, 12, 110, 60, 19, { mHvac, maxH: 22 });
  block(G, -110, -130, -11, -66, 23, { mHvac, minH: 20, maxH: 45 }); block(G, 11, -130, 110, -66, 29, { mHvac, minH: 20, maxH: 45 });
  PL(600, 160, skyM, 0, 60, -170, G); { const b = PL(600, 160, skyM, -170, 60, 0, G); b.rotation.y = Math.PI / 2; const c = PL(600, 160, skyM, 170, 60, 0, G); c.rotation.y = -Math.PI / 2; const d = PL(600, 160, skyM, 0, 60, 170, G); d.rotation.y = Math.PI; }
  // subway entrance: an opening with stairs going down, steel railings, a sign
  const SX = -24, SZ = -10.2;
  const stairs = new THREE.Group(); stairs.position.set(SX, 0, SZ); G.add(stairs);
  BX(7.2, 0.18, 0.25, steel(0x5a6068), 0, 0.15, -1.55, stairs); BX(7.2, 0.18, 0.25, steel(0x5a6068), 0, 0.15, 1.55, stairs);
  for (let i = 0; i < 17; i++) { const top = 0.15 - i * 0.18; BX(0.42, top + 3.0, 2.9, warmGrey(0x5a5650), 3.4 - i * 0.42, (top - 3.0) / 2, 0, stairs); }
  BX(1.6, 0.2, 3.1, warmGrey(0x4a4743), -2.9, -3.0, 0, stairs);
  BX(7.2, 3.2, 0.2, warmGrey(0x3a3936), 0, -1.6, -1.6, stairs); BX(7.2, 3.2, 0.2, warmGrey(0x3a3936), 0, -1.6, 1.6, stairs); BX(0.2, 3.4, 3.2, warmGrey(0x2e2d2b), -3.7, -1.6, 0, stairs);
  for (const z of [-1.5, 1.5]) { tube([V3(3.6, 1.05, z), V3(-3.4, 1.05, z)], 0.04, steel(0x9aa1a8), stairs); for (let i = 0; i < 6; i++) CY(0.025, 1.0, steel(0x9aa1a8), 3.4 - i * 1.35, 0.55, z, stairs, 10); }
  tube([V3(3.6, 1.05, -1.5), V3(3.6, 1.05, 1.5)], 0.04, steel(0x9aa1a8), stairs);
  { const post = CY(0.08, 3.2, steel(0x4a5058), 3.9, 1.6, 1.9, stairs, 16); const sgn = plate("SUBWAY", { hgt: 0.55, bg: "#18243C", bar: "#30C0D0" }); sgn.position.set(3.9, 3.05, 1.9); sgn.rotation.y = Math.PI / 2; stairs.add(sgn);
    const sgn2 = sgn.clone(); sgn2.rotation.y = -Math.PI / 2; sgn2.position.x = 3.92; stairs.add(sgn2); point(stairs, 0x9fd8ff, 4, [3.9, 3.0, 1.9], 6); }
  point(stairs, 0xffc890, 10, [-2.5, -1.2, 0], 7);
  // street furniture: lamps, trees, traffic lights, cars, a bench, a manhole
  const lampLights = [];
  for (const [x, z, ry] of [[-38, -8.0, 0], [-18, -8.0, 0], [16, -8.0, 0], [36, -8.0, 0], [-30, 8.0, Math.PI], [-10, 8.0, Math.PI], [24, 8.0, Math.PI], [-7.2, -30, Math.PI / 2], [7.2, 30, -Math.PI / 2], [7.2, -34, -Math.PI / 2]]) {
    const lp = prop(mLamp, 7, x, z, ry + Math.PI / 2, G, 0.15, "y"); const b = new THREE.Box3().setFromObject(lp); const c = b.getCenter(V3());
    const hx = c.x + (Math.abs(z) < 10 ? 0 : (x < 0 ? 1.2 : -1.2)), hz = Math.abs(z) < 10 ? (z < 0 ? -6.3 : 6.3) : c.z;
    const s = sprite(0xffb060, 1.6, 0.75, true); s.position.set(hx, b.max.y - 0.35, hz); G.add(s); lampLights.push(point(G, 0xffa050, 40, [hx, b.max.y - 0.6, hz], 18)); }
  for (const [x, z] of [[-34, -9.5], [-14, -9.5], [20, -9.5], [40, -9.5], [-40, 9.5], [-20, 9.5], [14, 9.5], [-9, -40], [9, 22]]) prop(mOak, 6.5, x, z, rnd(x) * 6, G, 0.15, "y");
  trafficLight(G, -6.6, -7.6, Math.PI / 2); trafficLight(G, 6.6, 7.6, -Math.PI / 2); trafficLight(G, 6.6, -7.6, Math.PI);
  prop(mSedan, 4.7, -40, -4.4, Math.PI / 2, G); prop(mHatch, 3.9, -12, 4.2, -Math.PI / 2, G); prop(mSedan, 4.7, 3.2, -26, 0, G); prop(mHatch, 3.9, 30, -4.2, Math.PI / 2, G);
  prop(mSemi, 15, 34, 3.8, -Math.PI / 2, G);
  bench(G, -30, -11.5, 0); prop(mManhole, 0.9, -2.5, 3.5, 0, G, 0.005);
  // the blue dot (physical) and the phone
  const dot = dotMarker(G, { r: 0.5, acc: 5 }); dot.at(-8, -8.6, 3);
  const phone = makeMapPhone(mPhone, G, 0.16); phone.g.position.set(-8.2, 1.35, -9.4); phone.g.rotation.set(-0.55, 0.65, 0.05);
  // light: blue hour sky, warm lamps, soft cool fill
  nlights(G, { sky: 0x6f8ac0, ground: 0x3a2e24, hemi: 0.85, sun: 0.55, sunPos: [-60, 50, -80], ext: 60, amb: 0.1, map: 2048 });
  spot(G, 0x9ab8f0, 6, [-20, 18, 14], [-14, 0, -8], { angle: 0.9, pen: 1 });
  haze(G, 24, [-90, 90, 2, 18, -60, 60], 0x8fa6c8, 26, 0.035);
  const cams = {
    stairs: { p: V3(SX - 3.1, -1.25, SZ + 0.2), l: V3(SX + 5, 2.4, SZ - 0.1), fov: 55 },          // looking up the stairs into the city
    top: { p: V3(SX + 5.5, 1.6, SZ - 0.8), l: V3(SX - 1, 0.4, SZ + 0.2), fov: 48 },              // the top of the stairs
    corner: { p: V3(-16, 2.2, -4), l: V3(-8, 1.0, -9), fov: 46 },                                // the NW corner with the dot
    aerial: { p: V3(-40, 30, 6.5), l: V3(-12, 0, -6), fov: 44 },                                  // the intersection from above
    over: { p: V3(-8, 70, -6), l: V3(-8, 0, -7.5), fov: 40 },                                    // straight down: dots on the map of the city
    phone: null,                       // the phone screen
    street: { p: V3(-60, 3.2, 1), l: V3(0, 3, -4), fov: 40 },                                    // down Main Ave
    sky: { p: V3(-10, 1.4, -6), l: V3(-6, 30, -40), fov: 60 },                                   // looking up at the sky between buildings
  };
  { const n = V3(0, 0, 1).applyEuler(phone.g.rotation); cams.phone = { p: phone.g.position.clone().add(n.multiplyScalar(0.34)).add(V3(0, 0.02, 0)), l: phone.g.position.clone(), fov: 36 }; }
  return { S, G, dot, phone, stairs, cams, SX, SZ, W: (v) => v.clone() };
}
