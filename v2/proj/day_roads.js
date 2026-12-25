/* v2.7 (owner, 25 Dec: "And improve the roads and car as well"): one road surface and one set of cars for every GPS scene.
   Cars: vehicles_kit.js, the Drone film's own file, unchanged. Asphalt: Poly Haven asphalt_02 (CC0) in real metres, with wear added in the shader. */
import { THREE, V3, RB, BX, CY, std, canvasTex } from "./look.js";
import { vehicle } from "./ch/vehicles_kit.js";

/* ---------- cars. dir = where the car drives: "E" +x, "W" -x, "S" +z, "N" -z. y = road surface under the tyres ---------- */
const DIR = { E: Math.PI / 2, W: -Math.PI / 2, S: 0, N: Math.PI };
export const PAINT = { navy: 0x1d2f4c, slate: 0x5b7186, silver: 0xa3abb2, white: 0xc9ccca, teal: 0x2b5c69, graphite: 0x33383f };
export function car(p, type, x, z, dir, { color = PAINT.slate, y = 0, q = 0.6, dust = 0.08 } = {}) {
  const g = vehicle(p, { type, color, q, dust }); g.position.set(x, y, z); g.rotation.y = DIR[dir]; return g; }

/* ---------- road surface ---------- */
const TL = new THREE.TextureLoader(), TC = {};
const tex = (id, f, srgb) => (TC[id + f] ??= (() => { const t = TL.load(`ph/${id}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; })());
const HEAD = `#include <common>
varying vec3 vRW;
float rh(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float rn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(rh(i), rh(i+vec2(1,0)), f.x), mix(rh(i+vec2(0,1)), rh(i+vec2(1,1)), f.x), f.y); }
float rf(vec2 p){ return .55*rn(p) + .3*rn(p*2.1+7.) + .15*rn(p*4.7+3.); }`;
const world = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRW;").replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\nvRW = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;\n#else\nvRW = (modelMatrix * vec4(position, 1.)).xyz;\n#endif"); };
const layer = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -2 * k; return m; };
/* axis "x" or "z" = the way the traffic runs; lanes = lane centres across; half = half width around centre c */
export function asphalt({ axis = "x", c = 0, half = 7, lanes = [], tone = 0.62, grit = 0.55, k = 2 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: tex("asphalt_02", "diff", 1), normalMap: tex("asphalt_02", "nor"), roughnessMap: tex("asphalt_02", "rough"), roughness: 1, metalness: 0 }); layer(m, k);
  const A = axis === "x" ? "vRW.x" : "vRW.z", C = axis === "x" ? "vRW.z" : "vRW.x", f = (v) => Number(v).toFixed(3);
  m.onBeforeCompile = (s) => { world(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", HEAD + "\nfloat rTrack = 0., rSeal = 0.;")
    .replace("#include <map_fragment>", `
      vec2 P = vRW.xz, Pt = mat2(.8,-.6,.6,.8) * P; float al = ${A}, ac = ${C} - (${f(c)}), px = length(fwidth(P));
      vec3 b = mix(texture2D(map, P / 3.1).rgb, texture2D(map, Pt / 7.3 + .37).rgb, .45); b = mix(b, texture2D(map, P / 3.1, 9.).rgb, .30 + .50 * smoothstep(.006, .05, px)); float lum = dot(b, vec3(.333));
      vec3 col = mix(vec3(lum), b, .35) * vec3(.93, .97, 1.03) * ${f(tone)};                                 // cool dark asphalt, the scan's own grain
      col *= .82 + .36 * rf(P / vec2(17., 11.));                                                       // slow drift, so no tile shows
      ${lanes.map((l) => `{ float d = abs(ac - (${f(l)})) + .10 * (rn(vec2(al / 9., ${f(l)})) - .5); rTrack = max(rTrack, exp(-pow((d - .80) / .30, 2.))); col *= 1. - .13 * exp(-pow(d / .30, 2.)); }`).join("\n")}
      col *= 1. - .17 * rTrack * (.6 + .5 * rn(vec2(al / 6., ac)));                                  // two wheel tracks and an oil line per lane
      ${lanes.length ? `{ vec2 g = vec2(floor(al / 23.), floor((ac + ${f(half)}) / 3.5)); g.y += ${f(c)} * 3.1; float r = rh(g + 3.7); if (r > .84) { vec2 q = vec2(fract(al / 23.) * 23. - 6. - 6. * rh(g + 9.), mod(ac + ${f(half)}, 3.5) - 1.75); vec2 e = abs(q) - vec2(1.6 + 2.6 * rh(g + 5.), 1.05); float d = max(e.x, e.y); float in1 = 1. - smoothstep(-.02, .02 + px, d); col *= mix(1., .85, in1); rSeal = max(rSeal, (1. - smoothstep(.02, .05 + px, abs(d))) * .8); } }` : ""}
      { float fd = 1. - smoothstep(.02, .10, px); float w = rf(P * .23 + 1.7 * vec2(rn(P * .7), rn(P * .7 + 9.))), on = smoothstep(.52, .62, rn(P / 13. + 4.)); rSeal = max(rSeal, fd * on * (1. - smoothstep(.0035, .0075 + px * .10, abs(w - .5)))); }
      col = mix(col, vec3(.018, .019, .021), rSeal * .8);                                               // cut patches and tar-sealed cracks
      { float e = ${f(half)} - abs(ac), g = (1. - smoothstep(0., .75, e + .5 * (rf(P * 1.3) - .5))); col = mix(col, vec3(.20, .185, .16) * (.7 + .6 * lum), g * ${f(grit)}); }   // dust and grit along the edge
      diffuseColor.rgb = col;`)
    .replace("#include <normal_fragment_maps>", `{ vec3 nn = texture2D(normalMap, vRW.xz / 3.1).xyz * 2. - 1.; float fd = 1. - smoothstep(12., 70., length(vRW - cameraPosition)); normal = normalize(normal + (viewMatrix * vec4(nn.x, 0., -nn.y, 0.)).xyz * .7 * fd); }`).replace("#include <roughnessmap_fragment>", `float roughnessFactor = clamp(.80 + .22 * texture2D(roughnessMap, vRW.xz / 3.1).g - .16 * rTrack - .22 * rSeal, .45, 1.);`); };
  m.customProgramCacheKey = () => ["road27", axis, c, half, tone, grit, lanes.join()].join("|"); return m; }
export function strip(p, w, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; m.userData.noCast = true; p.add(m); return m; }
/* a road that bends: pts = [[x, z], ...] */
export function ribbon(p, pts, w, mat, y) { const P = [], N = [], U = [], I = []; pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    for (const s of [-1, 1]) { P.push(x + nx * s * w / 2, y, z + nz * s * w / 2); N.push(0, 1, 0); U.push(x, z); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; p.add(m); return m; }
/* gravel verge with a ragged edge that dies into the grass. c = road centre line, half = asphalt half width, out = how far it reaches past it */
export function verge({ axis = "x", c = 0, half = 7, out = 1.2 } = {}) { const m = new THREE.MeshStandardMaterial({ map: tex("gravel_floor", "diff", 1), normalMap: tex("gravel_floor", "nor"), roughness: 1, metalness: 0, color: 0x7f8890 }); layer(m, 1); const C = axis === "x" ? "vRW.z" : "vRW.x";
  m.onBeforeCompile = (s) => { world(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", HEAD).replace("#include <map_fragment>", `{ float e = abs(${C} - (${c.toFixed(3)})) - ${half.toFixed(3)}, n = rf(vRW.xz * .55) * .6 + rn(vRW.xz * 5.) * .4; if (e > ${out.toFixed(3)} * (.30 + 1.05 * n)) discard; } diffuseColor.rgb *= mix(texture2D(map, vRW.xz / 1.7).rgb, texture2D(map, vRW.zx / 4.9).rgb, .4) * (.8 + .4 * rf(vRW.xz / 6.));`).replace("#include <normal_fragment_maps>", `{ vec3 nn = texture2D(normalMap, vRW.xz / 1.7).xyz * 2. - 1.; float fd = 1. - smoothstep(10., 50., length(vRW - cameraPosition)); normal = normalize(normal + (viewMatrix * vec4(nn.x, 0., -nn.y, 0.)).xyz * .9 * fd); }`); };
  m.customProgramCacheKey = () => ["verge27", axis, c, half, out].join("|"); return m; }
/* road paint, worn through where tyres cross it */
const PM = {}; export function paint(kind = "white", wear = 0.5) { const key = kind + wear; if (PM[key]) return PM[key]; const m = layer(new THREE.MeshStandardMaterial({ color: kind === "white" ? 0xbfc0ba : 0xb98a26, roughness: 0.72 }), 4);
  m.onBeforeCompile = (s) => { world(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", HEAD).replace("#include <map_fragment>", `{ float n = .55 * rn(vRW.xz * 9.) + .45 * rn(vRW.xz * 31.), big = rf(vRW.xz / 3.); float near = 1. - smoothstep(.01, .05, length(fwidth(vRW.xz))); if (near > .5 && n * (.55 + .9 * big) > ${(0.95 - 0.35 * wear).toFixed(3)}) discard; diffuseColor.rgb *= .74 + .36 * big; }`); };
  m.customProgramCacheKey = () => "paint27" + wear; return (PM[key] = m); }
/* flat paint strips merged per call list: [x, z, w, d] */
export function marks(p, mat, y, list) { list = list.flatMap(([x, z, w, d]) => { const n = Math.ceil(Math.max(w, d) / 30), k = w > d; return n < 2 ? [[x, z, w, d]] : Array.from({ length: n }, (_, i) => { const o = ((i + 0.5) / n - 0.5) * (k ? w : d); return k ? [x + o, z, w / n, d] : [x, z + o, w, d / n]; }); }); const one = new THREE.PlaneGeometry(1, 1); one.rotateX(-Math.PI / 2); const I = new THREE.InstancedMesh(one, mat, list.length), M = new THREE.Matrix4(); list.forEach(([x, z, w, d], i) => { M.makeScale(w, 1, d).setPosition(x, y, z); I.setMatrixAt(i, M); }); I.receiveShadow = true; I.frustumCulled = false; I.userData.noCast = true; p.add(I); return I; }
export const dashes = (from, to, len, gap, fn) => { const L = []; for (let v = from; v < to; v += len + gap) L.push(fn(v + len / 2, len)); return L; };
/* steel W-beam guardrail along x, with posts, spacers and small reflectors */
export function guardrail(p, x0, x1, z, face = -1) { const st = std(0x9aa2a8, { metalness: 0.75, roughness: 0.42 }), prof = [[0, .84], [.045, .80], [.045, .755], [0, .715], [0, .675], [.045, .635], [.045, .59], [0, .55]], sh = new THREE.Shape(); prof.forEach(([a, b], i) => (i ? sh.lineTo(a * face, b) : sh.moveTo(a * face, b))); [...prof].reverse().forEach(([a, b]) => sh.lineTo((a - 0.012) * face, b));
  const g = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.scale(1, 1, -1); const m = st.clone(); m.side = THREE.DoubleSide; const o = new THREE.Mesh(g, m); o.position.set(x0, 0, z); o.castShadow = o.receiveShadow = true; p.add(o); g.computeVertexNormals();
  const n = Math.floor((x1 - x0) / 3.8), M = new THREE.Matrix4(); for (const [w, h, d, y, dz, mt] of [[.10, .84, .13, .42, .19, st], [.12, .30, .13, .69, .08, st], [.02, .10, .06, .90, .05, std(0xd98a2a, { roughness: .3 })]]) { const I = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), mt, n); for (let i = 0; i < n; i++) I.setMatrixAt(i, M.makeTranslation(x0 + 1 + i * 3.8, y, z - face * dz)); I.castShadow = true; I.frustumCulled = false; p.add(I); } }
/* a finished cabin for the shots taken inside the car (type "suv" at q 1): soft dash, driver display, centre screen, vents, trim, mirror. Car space: front +z, driver +x */
export function cabin(g) { const soft = std(0x1d2126, { roughness: 0.88 }), low = std(0x3c434a, { roughness: 0.9 }), blk = std(0x16191d, { roughness: 0.35 }), alu = std(0xa4abb0, { metalness: 0.85, roughness: 0.38 }), c = new THREE.Group(); g.add(c);
  const S = new THREE.Shape(); [[0.42, 1.06], [0.46, 1.135], [0.56, 1.165], [0.80, 1.205], [0.985, 1.25], [0.985, 1.0], [0.52, 0.86], [0.45, 0.90]].forEach(([z, y], i) => (i ? S.lineTo(z, y) : S.moveTo(z, y))); const e = new THREE.ExtrudeGeometry(S, { depth: 1.56, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 4 }); e.rotateY(-Math.PI / 2); e.translate(0.78, 0, 0); c.add(new THREE.Mesh(e, soft));
  RB(1.50, 0.022, 0.012, alu, 0, 1.045, 0.408, c, 0.005);
  const lid = RB(0.36, 0.035, 0.20, soft, 0.40, 1.205, 0.53, c, 0.016); lid.rotation.x = 0.08;                                   // hood over the driver display
  const T = canvasTex(1024, 320, (k, w, h) => { k.fillStyle = "#0b1420"; k.fillRect(0, 0, w, h); for (const x of [200, 824]) { k.strokeStyle = "#24435a"; k.lineWidth = 10; k.beginPath(); k.arc(x, 170, 110, 2.5, 6.9); k.stroke(); k.strokeStyle = "#30C0D0"; k.beginPath(); k.arc(x, 170, 110, 2.5, x < 500 ? 4.6 : 3.7); k.stroke(); } k.fillStyle = "#F2F2F0"; k.textAlign = "center"; k.font = "800 96px Inter"; k.fillText("55", 200, 200); k.font = "600 30px Inter"; k.fillStyle = "#8aa0b0"; k.fillText("mph", 200, 246); k.font = "700 46px Inter"; k.fillText("12:00", 512, 150); });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.094), new THREE.MeshBasicMaterial({ map: T, toneMapped: false, color: 0xb0b0b0 })); d.position.set(0.40, 1.142, 0.435); d.rotation.set(0.18, Math.PI, 0, "YXZ"); c.add(d);
  for (const x of [0.66, 0.13, -0.13, -0.66]) { RB(0.15, 0.062, 0.02, blk, x, 0.985, 0.425, c, 0.008); for (let i = 0; i < 4; i++) RB(0.135, 0.004, 0.012, alu, x, 0.963 + i * 0.015, 0.415, c, 0.002); }
  for (const s of [-1, 1]) { RB(0.05, 0.075, 0.95, low, s * 0.80, 1.03, 0.0, c, 0.02); }
  { const st = CY(0.007, 0.09, blk, 0, 1.63, 0.36, c, 10); st.rotation.x = 0.4; RB(0.23, 0.066, 0.022, blk, 0, 1.575, 0.335, c, 0.018); const m = RB(0.21, 0.050, 0.004, std(0x8d99a3, { metalness: 1, roughness: 0.12 }), 0, 1.575, 0.322, c, 0.014); m.material.userData.noclamp = true; }
  c.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; } });
  // the windscreen as seen from the driver's seat: nearly clear
  g.traverse((o) => { if (o.isMesh && o.material.transparent && o.material.isMeshPhysicalMaterial) { const m = o.material, n = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.userData.noclamp = true; o.material = n; g.userData.glass = n; } });
  g.userData.inside = (on) => { const n = g.userData.glass; if (n) { n.opacity = on ? 0.02 : 0.52; n.envMapIntensity = on ? 0.15 : 1.5; } }; return c; }
