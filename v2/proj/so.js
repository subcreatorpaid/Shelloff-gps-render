/* Shell Off 3D - shared look for "How a Chip Is Made" (copied into every chapter as so.js).
   Same settings as the finished AI film after the glare fix: low bloom, finite highlights, rough metals,
   brand colours, left-flush square cards that slide in from the left, the faint @shelloff3D handle. */
import * as THREE from "three";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
export const C = { navy: 0x0e1a30, panel: 0x18243c, cyan: 0x30c0d0, teal: 0x205060, orange: 0xff7030, white: 0xf2f2f0 };
// Lighting for the chip film (creator, 18 Dec): OVERCAST DAYLIGHT - soft, even light from a bright grey-white sky, soft contact
// shadows only, cool-neutral white, gentle contrast, no orange lamp pools. Very low bloom so white skies and desks never clip.
export const LOOK = (samples) => ({ samples, bloom: 0.1, bloomThreshold: 0.98, vignette: 0.12, grain: 0.012, aberration: 0.0002 });   // almost no colour fringing (it made far edges shimmer)
export const LOOK_MOODY = (samples) => ({ samples, bloom: 0.2, bloomThreshold: 0.95, vignette: 0.32, grain: 0.02 });   // the first pilot's look, kept for comparison
export const OVERCAST = { sky: 0xe4e9ee, ground: 0x7d7a76, white: 0xf0f3f6, haze: 0xc6ccd2 };
export const Q = new URLSearchParams(location.search);
export const FPS = 30, HD = Q.has("hd"), LO = Q.has("lo"), W = LO ? 1280 : HD ? 1920 : 3840, H = LO ? 720 : HD ? 1080 : 2160, OW = 1920, OS = W / OW;
export const samples = +(Q.get("samples") || 8);

export async function loadTiming() {
  const T = await fetch("timing.json").then((r) => r.json());
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");
  const wt = (w, after = 0) => { const ws = [].concat(w); const x = T.words.find((o) => o.s >= after && ws.some((v) => norm(o.w).startsWith(v))); if (!x) throw new Error("word not found: " + w); return x.s; };
  const DUR = Math.ceil((T.words[T.words.length - 1].e + 0.45) * FPS) / FPS;
  return { T, wt, DUR, line: (i) => T.lines[i] };
}

export const ease = (k) => k * k * (3 - 2 * k);
const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/* cards + handle + a full-frame dark layer for hand-overs out of black */
export function overlay() {
  const root = document.getElementById("root");
  const st = document.createElement("style"); st.textContent = `
.so{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;pointer-events:none;font-family:Inter,Arial,sans-serif}
.so-card{position:absolute;left:0;top:72px;background:rgba(15,24,37,.95);border-left:10px solid #5bb4d6;border-radius:0;padding:16px 40px 18px 26px;color:#f2f2f0;opacity:0;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.so-card .n{font-weight:800;font-size:72px;letter-spacing:-1px;line-height:1;color:#f7f7f5}
.so-card .s{font-weight:700;font-size:22px;color:#5bb4d6;margin-top:10px;text-transform:uppercase;letter-spacing:2.4px}
.so-handle{position:absolute;left:0;right:0;bottom:24px;text-align:center;color:rgba(242,242,240,.55);text-shadow:0 1px 4px rgba(14,26,48,.6);font-weight:600;font-size:24px;letter-spacing:.5px}
.so-dark{position:absolute;inset:0;background:#000;opacity:0}
.so-card .n span{font-variant-numeric:tabular-nums}`;
  document.head.appendChild(st);
  const ov = document.createElement("div"); ov.className = "so"; ov.style.transform = `scale(${OS})`; root.appendChild(ov);
  const dark = document.createElement("div"); dark.className = "so-dark"; ov.appendChild(dark);
  const hd = document.createElement("div"); hd.className = "so-handle"; hd.textContent = "@shelloff3D"; ov.appendChild(hd);
  const cards = [];
  // card(n, s, t0, t1, count): count = { to, suffix, dur } counts the number up from 0 as the card lands
  const card = (n, s, t0, t1, count) => { const el = document.createElement("div"); el.className = "so-card"; el.innerHTML = `<div class="n">${n}</div><div class="s">${s}</div>`; ov.appendChild(el); cards.push({ el, t0, t1, count, nEl: el.firstChild }); };
  const update = (t, darkness = 0, colour = "#000") => {
    dark.style.opacity = darkness.toFixed(3); dark.style.background = colour;
    for (const c of cards) { const i = ease(span(t, c.t0, c.t0 + 8 / FPS)), o = 1 - span(t, c.t1 - 8 / FPS, c.t1); const a = t < c.t0 || t > c.t1 ? 0 : i * o;
      c.el.style.opacity = a.toFixed(3); c.el.style.transform = `translateX(${(-80 * (1 - i)).toFixed(1)}px)`;
      if (c.count) { const k = ease(span(t, c.t0 + 4 / FPS, c.t0 + c.count.dur)); c.nEl.innerHTML = `<span>${Math.round(c.count.to * k)}</span>${c.count.suffix}`; } }
  };
  return { card, update };
}

/* keep every surface's highlight finite and no metal mirror-smooth (the AI film's glare fix) */
export function clampHighlights(scene, minRough = 0.22) {
  if (Q.has("noclamp")) return;
  scene.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m || m.userData.clamped || !m.isMeshStandardMaterial || m.userData.noclamp) continue; m.userData.clamped = true;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); sh.fragmentShader = sh.fragmentShader
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n roughnessFactor = max(roughnessFactor, ${minRough.toFixed(2)});`)
      .replace("#include <dithering_fragment>", "gl_FragColor = clamp(gl_FragColor, 0.0, 48.0);\n#include <dithering_fragment>"); };
    m.needsUpdate = true; } });
}

/* ---------------- shared chip-film materials and finish (overcast v2) ---------------- */
const rr = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
function cv(w, h, draw, srgb = true) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }

/* real-looking chip materials: brushed, slightly tarnished copper; silicon; metal gates; the glassy insulator between wiring levels */
export function chipMaterials() {
  const brushed = cv(512, 512, (g, w, h) => { g.fillStyle = "#7a7a7a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { const v = 95 + 70 * rr(i); g.fillStyle = `rgba(${v},${v},${v},${0.2 + 0.4 * rr(i * 5)})`; g.fillRect(0, rr(i) * h, w, 1 + 1.5 * rr(i * 7)); }
    for (let i = 0; i < 50; i++) { const x = rr(i * 11) * w, y = rr(i * 13) * h, r = 20 + 70 * rr(i * 17), gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(175,175,175,${0.35 * rr(i * 19)})`); gr.addColorStop(1, "rgba(175,175,175,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, false);
  const tarnish = cv(512, 512, (g, w, h) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = rr(i * 3) * w, y = rr(i * 5) * h, r = 15 + 80 * rr(i * 7), gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(150,105,85,${0.25 * rr(i * 9)})`); gr.addColorStop(1, "rgba(150,105,85,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,90,70,${0.1 * rr(i * 13)})`; g.fillRect(0, rr(i * 15) * h, w, 1); } });
  const copper = new THREE.MeshStandardMaterial({ color: 0xc8845a, map: tarnish, roughness: 0.78, roughnessMap: brushed, metalness: 0.9, envMapIntensity: 1.1 });
  const siT = cv(512, 512, (g, w, h) => { g.fillStyle = "#6c747e"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 90 + 40 * rr(i); g.fillStyle = `rgba(${v},${v + 4},${v + 12},${0.25 * rr(i * 3)})`; g.fillRect(rr(i * 5) * w, rr(i * 7) * h, 2, 2); } });
  const silicon = new THREE.MeshStandardMaterial({ map: siT, roughness: 0.55, metalness: 0.25 });
  const fin = new THREE.MeshStandardMaterial({ color: 0x737d88, roughness: 0.5, metalness: 0.3 });
  const gate = new THREE.MeshStandardMaterial({ color: 0x858b92, roughness: 0.45, metalness: 0.55 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xd4e2ea, roughness: 0.15, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
  return { copper, silicon, fin, gate, glass, brushed, tarnish };
}

/* every texture sharp at grazing angles and smoothly filtered with distance (no crawling patterns) */
export function sharpTextures(scene, renderer) {
  const a = renderer.capabilities.getMaxAnisotropy();
  scene.traverse((o) => { if (!o.isMesh) return; for (const m of [].concat(o.material)) { if (!m) continue;
    for (const k of ["map", "roughnessMap", "metalnessMap", "bumpMap", "normalMap", "emissiveMap", "alphaMap"]) { const t = m[k]; if (!t || t.userData.sharp) continue;
      t.userData.sharp = true; t.anisotropy = a; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; } } });
}

/* soft contact shadows where things touch (ambient occlusion); radius follows the camera's focus distance so it works at every scale */
export function contactShadows(film, { strength = 0.85 } = {}) {
  const ao = new GTAOPass(film.scene, film.camera, film.W, film.H);
  ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = strength;
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: W > 2000 ? 12 : 6, rings: 2, samples: 12 });
  film.A.insertPass(ao, 1);
  const orig = ao.render.bind(ao), hidden = [];
  // v2.9: when the film sets film.aoFresh each frame, the contact shadows are worked out once per frame and reused for the other shutter samples
  ao.render = (...args) => { if (film.aoFresh === false) { const [r, wb, rb] = args, to = ao.renderToScreen ? null : wb; ao.copyMaterial.uniforms.tDiffuse.value = rb.texture; ao.copyMaterial.blending = THREE.NoBlending; ao.renderPass(r, ao.copyMaterial, to);
      ao.blendMaterial.uniforms.intensity.value = ao.blendIntensity; ao.blendMaterial.uniforms.tDiffuse.value = ao.pdRenderTarget.texture; ao.renderPass(r, ao.blendMaterial, to); return; }
    if (film.aoFresh) film.aoFresh = false; film.scene.traverse((o) => { if (o.visible && (o.userData.noAO || /^blade-/.test(o.name) || o.isSprite || (o.isMesh && !o.userData.solid && [].concat(o.material).some((m) => m && (m.transparent || m.alphaTest > 0))))) { hidden.push(o); o.visible = false; } });
    orig(...args); for (const o of hidden) o.visible = true; hidden.length = 0; };
  return (focus, k = 0.06) => { ao.enabled = k > 0; if (!k) return; ao.updateGtaoMaterial({ radius: Math.max(1e-6, focus * k), distanceExponent: 1.5, thickness: 1, scale: 1, samples: 12 }); };
}

/* the final grade: cooler shadows, a touch more mid contrast, highlights left alone */
export function finalGrade(film, { cool = 0.035, contrast = 0.08 } = {}) {
  const p = new ShaderPass({ uniforms: { tDiffuse: { value: null }, cool: { value: cool }, ctr: { value: contrast } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform float cool, ctr; varying vec2 u;
      void main(){ vec3 c = texture2D(tDiffuse, u).rgb; float l = dot(c, vec3(.2126, .7152, .0722));
        float sh = 1. - smoothstep(.05, .55, l); c += vec3(-cool, -cool * .2, cool) * sh * .6;
        float m = l + ctr * (l - .5) * (1. - abs(2. * l - 1.)); c *= m / max(l, 1e-4); c = mix(vec3(m), c, 1.14);
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }` });
  film.B.insertPass(p, film.B.passes.indexOf(film.grade));
  return p;
}
