/* v2.4 PREMIUM SURVEY GEAR + HARBOUR BRIDGE (daylight only), to the pilot hero standard. No brands.
   Survey: an aluminium/composite survey tripod with leg clamps and steel shoes, a tribrach with a bubble, a GNSS receiver dome
   (grey radome over a dark band, rubber bumper), a UHF radio whip, a field radio on the leg; the rover: a two-piece pole with a
   bipod, a controller in a cradle and the same receiver.
   Bridge: an H-pylon of board-marked concrete on a pier with fenders, a box-girder deck with parapets and lamp posts, a fan of
   stay cables with anchor sleeves, a stone quay with bollards, and water with moving ripples that reflects the sky. */
import { THREE, V3, BX, CY, SP, steel, std, canvasTex, lerp } from "./look.js";
import { pbr, wbox } from "./day_street.js";

const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
function rod(a, b, r, m, p, seg = 12) { const d = b.clone().sub(a), L = d.length(); const c = sh(CY(r, L, m, 0, 0, 0, p, seg)); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); return c; }

const M = {}; function mats() { if (M.ok) return M; M.ok = 1;
  M.alu = steel(0xb8bec4, { roughness: 0.32, metalness: 0.9 }); M.blk = std(0x1c1f23, { roughness: 0.45, metalness: 0.2 }); M.rub = std(0x2a2c2e, { roughness: 0.85 });
  M.yel = std(0xe0b21c, { roughness: 0.45, metalness: 0.1 }); M.dome = std(0xd9dcdf, { roughness: 0.35, metalness: 0.05 }); M.band = std(0x3a3f45, { roughness: 0.4, metalness: 0.3 });
  M.leg = std(0xc49a5a, { roughness: 0.55 }); M.red = std(0xb8342a, { roughness: 0.5 }); M.glass = std(0x0c1218, { roughness: 0.05, metalness: 0.6 }); return M; }

// the GNSS receiver: grey radome, dark band with a status window, rubber bumper ring, 5/8" mount
function receiver(p, y) { const g = new THREE.Group(); g.position.y = y; p.add(g);
  sh(CY(0.03, 0.05, M.alu, 0, -0.03, 0, g, 16)); sh(CY(0.095, 0.06, M.band, 0, 0.02, 0, g, 40)); { const bm = sh(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 10, 48), M.rub)); bm.rotation.x = Math.PI / 2; g.add(bm); }
  const d = sh(SP(0.093, M.dome, 0, 0.05, 0, g, 40)); d.scale.y = 0.62; const sw = BX(0.03, 0.012, 0.004, std(0x2bd07a, { emissive: 0x1a8a50, emissiveIntensity: 1.2 }), 0, 0.02, 0.096, g); return g; }
// survey tripod with the receiver, a radio and its whip
export function premiumTripod(G, x, z, H = 1.55) { mats(); const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g);
  const head = V3(0, H, 0);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.3, foot = V3(Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72);
    // two-section leg: wooden upper twin rails, aluminium lower slide, clamp, steel shoe
    const mid = head.clone().lerp(foot, 0.58); const side = V3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.025);
    rod(head.clone().add(side), mid.clone().add(side), 0.014, M.leg, g); rod(head.clone().sub(side), mid.clone().sub(side), 0.014, M.leg, g);
    rod(mid, foot.clone().add(V3(0, 0.06, 0)), 0.016, M.alu, g); const cl = sh(BX(0.07, 0.05, 0.05, M.blk, 0, 0, 0, g)); cl.position.copy(mid); cl.lookAt(head);
    rod(foot.clone().add(V3(0, 0.06, 0)), foot, 0.008, steel(0x6a6e72), g, 6); }
  sh(CY(0.09, 0.035, M.alu, 0, H + 0.015, 0, g, 32)); sh(CY(0.07, 0.03, M.yel, 0, H + 0.05, 0, g, 3));   // head plate + tribrach (yellow, 3-screw)
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; sh(CY(0.012, 0.03, M.blk, Math.cos(a) * 0.055, H + 0.03, Math.sin(a) * 0.055, g, 10)); }
  sh(CY(0.012, 0.22, M.alu, 0, H + 0.18, 0, g, 12)); const ant = receiver(g, H + 0.32);
  // field radio hanging on a leg + its whip antenna on a short mast
  const rad = sh(BX(0.16, 0.22, 0.07, M.blk, 0.22, 0.95, 0.12, g)); rad.rotation.y = -0.4; sh(BX(0.12, 0.05, 0.072, M.band, 0.22, 1.02, 0.12, g)).rotation.y = -0.4;
  rod(V3(0.24, 1.06, 0.12), V3(0.25, 1.55, 0.12), 0.005, M.blk, g, 6); rod(V3(0.25, 1.55, 0.12), V3(0.25, 1.75, 0.12), 0.003, M.blk, g, 6);
  return { g, ant }; }
// the rover: pole with bubble, bipod, controller cradle, receiver on top
export function premiumRover(G, x, z, H = 2.0) { mats(); const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g);
  sh(CY(0.016, H * 0.5, std(0xd8dadc, { roughness: 0.3 }), 0, H * 0.25, 0, g, 16)); sh(CY(0.016, H * 0.5, M.red, 0, H * 0.75, 0, g, 16)); sh(CY(0.02, 0.04, M.alu, 0, H * 0.5, 0, g, 16));
  for (let k = 0; k < 6; k++) sh(BX(0.034, 0.004, 0.034, std(0x101214), 0, 0.15 + k * 0.3, 0, g));   // graduation bands
  sh(CY(0.004, 0.04, steel(0x6a6e72), 0, 0.02, 0, g, 6)); sh(CY(0.022, 0.03, M.blk, 0.03, 1.35, 0, g, 16)); sh(CY(0.016, 0.004, std(0x7fe0a0, { roughness: 0.1 }), 0.03, 1.367, 0, g, 16));   // bubble vial
  for (const a of [0.55, -0.55]) { rod(V3(0, 1.25, 0), V3(Math.sin(a) * 0.9, 0.02, 0.62), 0.011, M.alu, g, 8); sh(BX(0.05, 0.03, 0.03, M.blk, 0, 1.25, 0, g)); }
  // controller in a cradle: dark housing, glass screen with a map, keypad strip
  const cg = new THREE.Group(); cg.position.set(0.06, 1.3, 0.06); cg.rotation.set(-0.5, 0.3, 0); g.add(cg); sh(BX(0.11, 0.2, 0.035, M.blk, 0, 0, 0, cg));
  const scr = canvasTex(256, 384, (c, w, h) => { c.fillStyle = "#0e1a30"; c.fillRect(0, 0, w, h); c.strokeStyle = "#30c0d0"; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 300); c.lineTo(90, 200); c.lineTo(170, 230); c.lineTo(230, 120); c.stroke(); c.fillStyle = "#30c0d0"; c.beginPath(); c.arc(170, 230, 9, 0, 7); c.fill(); c.fillStyle = "#e9edf0"; c.font = "700 28px Inter"; c.fillText("FIX  RTK", 20, 40); c.font = "600 22px Inter"; c.fillText("H 0.012  V 0.019", 20, 360); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.13), new THREE.MeshStandardMaterial({ map: scr, emissiveMap: scr, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.15 })); sp.position.set(0, 0.025, 0.019); cg.add(sp);
  sh(BX(0.09, 0.04, 0.004, M.band, 0, -0.075, 0.019, cg)); rod(V3(0, 1.22, 0), V3(0.05, 1.28, 0.05), 0.008, M.alu, g, 6);
  const ant = receiver(g, H + 0.05); return { g, ant }; }

/* ---------------- harbour bridge ---------------- */
function waterMat() { const T = []; let sd = 7; const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 14; k++) { const a = rr() * 6.283, f = 2 + Math.floor(rr() * 14); T.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), rr() * 6.283, 1 / (1 + f * 0.25)]); }
  const nt = canvasTex(512, 512, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * 6.283, v = y / h * 6.283; let dx = 0, dy = 0;
      for (const [a, b, p, A] of T) { const s = -Math.sin(a * u + b * v + p) * A; dx += s * a * 0.08; dy += s * b * 0.08; }
      const i = (y * w + x) * 4; im.data[i] = 128 + dx * 60; im.data[i + 1] = 128 + dy * 60; im.data[i + 2] = 255; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); });
  nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.set(24, 30); nt.colorSpace = THREE.NoColorSpace;
  const m = new THREE.MeshStandardMaterial({ color: 0x1a3644, roughness: 0.1, metalness: 0.15, normalMap: nt, normalScale: new THREE.Vector2(0.22, 0.22), envMapIntensity: 0.85 }); m.userData.noclamp = true; m.userData.nt = nt; return m; }
export function premiumHarbour(G, { qx = 40, py = V3(80, 0, -10) } = {}) { mats(); const g = new THREE.Group(); G.add(g);
  const wm = waterMat(); const water = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1500), wm); water.rotation.x = -Math.PI / 2; water.position.set(qx + 600, -0.3, 0); water.receiveShadow = true; g.add(water);
  const conc = pbr("plastered_wall_03", 3, { color: 0xc4c8cc, roughness: 0.85 }), pier = pbr("concrete_floor_02", 2.2, { color: 0x8c8882 }), stone = pbr("rock_wall_08", 2.2, { color: 0xe8e2d8 }), asph = pbr("asphalt_02", 3, { color: 0x8a8c90 });
  // quay: stone wall face, coping, bollards, a ladder
  wbox(3, 3.2, 600, stone, qx - 0.5, -1.4, 0, g); wbox(3.4, 0.35, 600, conc, qx - 0.3, 0.18, 0, g);
  for (let z = -120; z <= 120; z += 18) { sh(CY(0.22, 0.55, std(0x2a2c30, { roughness: 0.5, metalness: 0.5 }), qx + 0.5, 0.55, z, g, 20)); sh(SP(0.26, std(0x2a2c30, { roughness: 0.5, metalness: 0.5 }), qx + 0.5, 0.85, z, g, 16)).scale.y = 0.45; }
  // pier + fenders, H-pylon (two tapering legs, two crossbeams), anchor heads
  wbox(22, 4, 8, pier, py.x, -1.2, py.z, g); for (let k = -6; k <= 6; k++) sh(BX(0.3, 1.6, 0.5, std(0x1c1e20, { roughness: 0.9 }), py.x + k * 1.6, 0.2, py.z + 4.1, g));
  const leg = (sz) => { const geo = new THREE.BoxGeometry(1, 1, 1, 1, 8, 1); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 0.5; const w = lerp(4.2, 2.4, y), d = lerp(3.6, 2.2, y); P.setZ(i, P.getZ(i) * d); P.setX(i, P.getX(i) * w * 0.8 + sz * lerp(9.6, 4.6, y)); P.setY(i, y * 74); }
    geo.computeVertexNormals(); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.2, uv.getY(i) * 24); const m = sh(new THREE.Mesh(geo, conc)); m.position.set(py.x, 0.6, py.z); g.add(m); };
  leg(-1); leg(1); wbox(18, 2.4, 3, conc, py.x, 24.4, py.z, g); wbox(11.6, 2.0, 2.4, conc, py.x, 66, py.z, g);
  // box-girder deck (along z), asphalt, kerbs, parapets with a rail, lamp posts
  const deckY = 26.4, half = 300; wbox(13, 2.2, half * 2, conc, py.x, deckY, 0, g); const sof = wbox(9, 0.6, half * 2, conc, py.x, deckY - 1.35, 0, g);
  wbox(9.4, 0.06, half * 2, asph, py.x, deckY + 1.13, 0, g);
  for (const sx of [-1, 1]) { wbox(0.5, 0.9, half * 2, conc, py.x + sx * 6.2, deckY + 1.55, 0, g); sh(BX(0.08, 0.08, half * 2, M.alu, py.x + sx * 6.2, deckY + 2.1, 0, g));
    for (let z = -half; z <= half; z += 30) { sh(CY(0.09, 8, std(0x5a5e64, { roughness: 0.4, metalness: 0.7 }), py.x + sx * 6.0, deckY + 5.2, z, g, 10)); sh(BX(1.2, 0.18, 0.4, std(0x3a3e44, { metalness: 0.6, roughness: 0.4 }), py.x + sx * 5.5, deckY + 9.1, z, g)); } }
  // stay cables: a semi-fan from each leg to both deck edges, with anchor sleeves at the deck
  const cab = steel(0xc4c8cc, { roughness: 0.3, metalness: 0.9 }), slv = std(0x6a6e74, { roughness: 0.4, metalness: 0.6 });
  for (const sx of [-1, 1]) for (let k = 1; k <= 9; k++) for (const sz of [-1, 1]) { const top = V3(py.x + sx * 4.6, 72.5 - k * 2.4, py.z), bot = V3(py.x + sx * 5.6, deckY + 1.2, py.z + sz * (12 + k * 13));
      rod(top, bot, 0.075, cab, g, 8); rod(bot, bot.clone().lerp(top, 0.04), 0.16, slv, g, 10); }
  return { water, wm }; }
