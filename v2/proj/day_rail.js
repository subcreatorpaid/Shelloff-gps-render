/* v2.4 PREMIUM RAIL CORRIDOR + TUNNEL PORTAL + TELECOM TOWER (daylight only), to the pilot hero standard.
   Poly Haven CC0 scanned surfaces with world-size UVs: dressed-stone portal with a voussoir arch, keystone and coping,
   splayed wing walls, a brick-lined bore that falls into darkness, a ballast shoulder, concrete sleepers and real rail profiles. */
import { THREE, V3, BX, CY, steel, std } from "./look.js";
import { pbr, wbox, telecomTower } from "./day_street.js";

const sh = (m) => { m.castShadow = m.receiveShadow = true; return m; };
// a stone material whose UVs are in metres (ExtrudeGeometry/Shape UVs are already metres)
const metreMat = (id, tile, o = {}) => { const m = pbr(id, tile, o); for (const k of ["map", "normalMap", "roughnessMap", "aoMap"]) if (m[k]) { m[k] = m[k].clone(); m[k].repeat.set(1 / tile, 1 / tile); m[k].needsUpdate = true; } return m; };

/* the portal faces -x; tunnel axis along +x at (x0, z0); rail head at y ~ 0.5 */
export function premiumPortal(G, { x0 = 69.5, z0 = -20, W = 17, H = 11.5, r = 3.9, spring = 3.4, depth = 1.6 } = {}) {
  const g = new THREE.Group(); g.position.set(x0, 0, z0); G.add(g);
  const face = metreMat("rock_wall_08", 2.4, { color: 0xf2eee6 }), dress = metreMat("rock_wall_08", 1.2, { color: 0xfffaf0 }), brick = metreMat("castle_brick_07", 1.6, { color: 0x9a8a80 });
  // portal wall with the arch cut out (shape in the z-y plane, extruded along +x)
  const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
  const hole = new THREE.Path(); hole.moveTo(-r, 0); hole.lineTo(-r, spring); hole.absarc(0, spring, r, Math.PI, 0, true); hole.lineTo(r, 0); hole.closePath(); s.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); fg.rotateY(-Math.PI / 2); const fm = sh(new THREE.Mesh(fg, face)); fm.position.x = depth; g.add(fm);
  // voussoir ring: dressed blocks proud of the face, a bigger keystone
  const n = 21; for (let i = 0; i < n; i++) { const a0 = Math.PI * (i / n), a1 = Math.PI * ((i + 1) / n), key = i === (n - 1) / 2;
    const vs = new THREE.Shape(); const R1 = r, R2 = r + (key ? 1.1 : 0.85); vs.moveTo(Math.cos(a0) * R1, Math.sin(a0) * R1); vs.lineTo(Math.cos(a0) * R2, Math.sin(a0) * R2); vs.lineTo(Math.cos(a1) * R2, Math.sin(a1) * R2); vs.lineTo(Math.cos(a1) * R1, Math.sin(a1) * R1); vs.closePath();
    const vg = new THREE.ExtrudeGeometry(vs, { depth: depth + (key ? 0.36 : 0.22), bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1 }); vg.rotateY(-Math.PI / 2); const vm = sh(new THREE.Mesh(vg, dress)); vm.position.set(depth + 0.02, spring, 0); g.add(vm); }
  // jambs (dressed quoins down both sides of the opening) and the impost blocks at the springing line
  for (const sz of [-1, 1]) { for (let k = 0; k < 5; k++) { const hgt = spring / 5, wq = k % 2 ? 0.7 : 1.0; const q = sh(new THREE.Mesh(new THREE.BoxGeometry(depth + 0.2, hgt - 0.03, wq), dress)); q.position.set(depth / 2 - 0.1, hgt * (k + 0.5), sz * (r + wq / 2)); g.add(q); }
    const im = sh(new THREE.Mesh(new THREE.BoxGeometry(depth + 0.35, 0.32, 1.2), dress)); im.position.set(depth / 2 - 0.17, spring, sz * (r + 0.5)); g.add(im); }
  // string course, coping and end pilasters
  { const c = sh(new THREE.Mesh(new THREE.BoxGeometry(depth + 0.5, 0.45, W + 0.8), dress)); c.position.set(depth / 2 - 0.25, H + 0.22, 0); g.add(c);
    const sc = sh(new THREE.Mesh(new THREE.BoxGeometry(depth + 0.25, 0.22, W), dress)); sc.position.set(depth / 2 - 0.12, H - 1.6, 0); g.add(sc);
    for (const sz of [-1, 1]) { const p = sh(new THREE.Mesh(new THREE.BoxGeometry(depth + 0.5, H + 0.2, 1.3), dress)); p.position.set(depth / 2 - 0.25, (H + 0.2) / 2, sz * (W / 2 - 0.4)); g.add(p); } }
  // splayed wing walls stepping down toward the line
  for (const sz of [-1, 1]) { const L = 8, ws = new THREE.Shape(); ws.moveTo(0, 0); ws.lineTo(L, 0); ws.lineTo(L, 1.2); ws.lineTo(0, H - 0.6); ws.closePath();
    const wg = new THREE.ExtrudeGeometry(ws, { depth: 1.0, bevelEnabled: false }); const wm = sh(new THREE.Mesh(wg, face)); wm.rotation.y = Math.PI + sz * 0.62; wm.position.set(0.2, 0, sz * (W / 2 - 0.2) + (sz > 0 ? 0 : -1.0) * 0); g.add(wm);
  }
  // the bore: brick lining (walls + vault), fading into darkness, a black end cap far inside
  { const L = 46; const bore = new THREE.Group(); bore.position.x = depth; g.add(bore);
    const vault = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.02, r - 0.02, L, 40, 1, true, 0, Math.PI), brick.clone()); vault.material.side = THREE.BackSide; vault.rotation.z = Math.PI / 2; vault.position.set(L / 2, spring, 0);
    // darken with depth: a vertex colour ramp along the bore
    const rampC = (geo, axis) => { const P = geo.attributes.position, col = new Float32Array(P.count * 3); for (let k = 0; k < P.count; k++) { const u = (P.getComponent(k, axis) + L / 2) / L; const v = Math.max(0.03, Math.pow(1 - u, 2.4)); col.set([v, v, v], k * 3); } geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); };
    rampC(vault.geometry, 1); vault.material.vertexColors = true; vault.material.uvTransform; bore.add(vault);
    for (const sz of [-1, 1]) { const wg = new THREE.PlaneGeometry(L, spring); rampC(wg, 0); const wm = new THREE.Mesh(wg, brick.clone()); wm.material.vertexColors = true; wm.rotation.y = sz > 0 ? Math.PI : 0; wm.position.set(L / 2, spring / 2, sz * (r - 0.02)); bore.add(wm); }
    const end = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, spring + r), new THREE.MeshBasicMaterial({ color: 0x010203 })); end.rotation.y = -Math.PI / 2; end.position.set(L - 0.1, (spring + r) / 2, 0); bore.add(end); }
  return g; }

/* ballast shoulder, concrete sleepers, real rail profiles; from xa to xb along x at z0 */
export function premiumTrack(G, { xa = -170, xb = 112, z0 = -20 } = {}) { const g = new THREE.Group(); G.add(g); const L = xb - xa, cx = (xa + xb) / 2;
  const ballast = pbr("gravel_floor", 1.4, { color: 0x8a8682 });
  { const s = new THREE.Shape(); s.moveTo(-2.9, 0); s.lineTo(-1.75, 0.42); s.lineTo(1.75, 0.42); s.lineTo(2.9, 0); s.closePath(); const bg = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false });
    const uv = bg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.4, uv.getY(i) / 1.4); bg.rotateY(Math.PI / 2); const b = new THREE.Mesh(bg, ballast); b.position.set(xa, 0, z0); b.receiveShadow = true; g.add(b); }
  const conc = pbr("concrete_floor_02", 1.2, { color: 0xb8b4ac }); const sg = new THREE.BoxGeometry(0.28, 0.2, 2.6); const n = Math.floor(L / 0.65);
  const I = new THREE.InstancedMesh(sg, conc, n); const M4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { M4.makeTranslation(xa + 0.3 + i * 0.65, 0.5, z0); I.setMatrixAt(i, M4); } I.castShadow = I.receiveShadow = true; g.add(I);
  // flat-bottom rail: foot, web, head (metres)
  const rs = new THREE.Shape(); rs.moveTo(-0.075, 0); rs.lineTo(0.075, 0); rs.lineTo(0.075, 0.012); rs.lineTo(0.012, 0.03); rs.lineTo(0.009, 0.12); rs.lineTo(0.036, 0.13); rs.lineTo(0.036, 0.172); rs.lineTo(-0.036, 0.172); rs.lineTo(-0.036, 0.13); rs.lineTo(-0.009, 0.12); rs.lineTo(-0.012, 0.03); rs.lineTo(-0.075, 0.012); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: L, bevelEnabled: false }); rg.rotateY(Math.PI / 2);
  const railM = steel(0x6e6660, { roughness: 0.55, metalness: 0.85 }), headM = steel(0xc4c8cc, { roughness: 0.22, metalness: 0.95 });
  for (const dz of [-0.7175, 0.7175]) { const r = sh(new THREE.Mesh(rg, railM)); r.position.set(xa, 0.6, z0 + dz); g.add(r); const hd = sh(BX(L, 0.006, 0.068, headM, cx, 0.775, z0 + dz, g)); }
  // rail clips at every sleeper (instanced)
  const clip = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.04, 0.05), std(0x3a3e42, { roughness: 0.5, metalness: 0.6 }), n * 4); let k = 0;
  for (let i = 0; i < n; i++) for (const dz of [-0.81, -0.625, 0.625, 0.81]) { M4.makeTranslation(xa + 0.3 + i * 0.65, 0.62, z0 + dz); clip.setMatrixAt(k++, M4); } g.add(clip);
  return g; }

/* the timing site's tower to the pilot standard: galvanised 3-leg angle-iron lattice with sector antennas and dishes, on concrete pads */
export function premiumTower(G, x, z, H = 36) { const t = telecomTower(G, x, 0, z, H, 4.6); const conc = pbr("concrete_floor_02", 1.5, { color: 0xc8c4bc });
  for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.52, rr = 4.6 / Math.sqrt(3); wbox(1.4, 0.5, 1.4, conc, x + Math.cos(a) * rr, 0.25, z + Math.sin(a) * rr, G); }
  return t; }
