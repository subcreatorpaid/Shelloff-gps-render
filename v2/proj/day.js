/* DAYLIGHT mode (creator approved 21 Dec): real HDRI sky + sun + soft AO; Poly Haven PBR grounds in place of canvas textures */
import { THREE, ctx, Q, skyM } from "./look.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
export const DAY = Q.has("day") || (Q.get("ch") || "").startsWith("pilot");
const TL = new THREE.TextureLoader(); const cache = {};
const SCALE = { asphalt_02: 1.0, grass_medium_01: 6, gravel_floor: 2, square_concrete_pavers: 3, aerial_grass_rock: 1.6 };
const GROUND = new Set(["aerial_grass_rock", "gravel_floor", "grass_medium_01", "asphalt_02"]);
const ROT = { wood_planks_grey: Math.PI / 2 };
const TINT = { wood_planks_grey: 0x9aacb8, grey_roof_tiles: 0x9a9a9a, gravel_floor: 0x9c968c, aerial_grass_rock: 0xa4bc94, square_concrete_pavers: 0xb4b4b0 };
// a PBR texture set standing in for a canvas texture; `rep` = repeats across the surface
export function phTex(id, rep = 10) { const k = id + "|" + rep; if (cache[k]) return cache[k];
  const ld = (f, srgb) => { const t = TL.load(`ph/${id}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep * (SCALE[id] ?? 1), rep * (SCALE[id] ?? 1)); t.anisotropy = 8; if (ROT[id]) { t.rotation = ROT[id]; t.center.set(0.5, 0.5); } if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const t = ld("diff", true); t.userData.ph = { ground: GROUND.has(id), nor: ld("nor"), rough: ld("rough"), tint: TINT[id] ?? 0xffffff }; return (cache[k] = t); }
let hdrP; export const loadSky = () => (hdrP ??= new RGBELoader().loadAsync("ph/kloofendal_48d_partly_cloudy_puresky/kloofendal_48d_partly_cloudy_puresky.hdr").then((h) => { h.mapping = THREE.EquirectangularReflectionMapping; fillGround(h); return h; }));
// the "pure sky" HDRI is black below the horizon: fill it with a soft city-ground grey so glass and metal never reflect black
function fillGround(h) { const { data, width: w, height: H } = h.image; const half = h.type === THREE.HalfFloatType; const rd = (i) => (half ? THREE.DataUtils.fromHalfFloat(data[i]) : data[i]); const wr = (i, v) => (data[i] = half ? THREE.DataUtils.toHalfFloat(v) : v);
  const st = data.length / (w * H); const y0 = Math.floor(H / 2) - 2; const hz = [0, 0, 0]; for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) hz[c] += rd((y0 * w + x) * st + c) / w;
  for (let y = y0 + 1; y < H; y++) { const k = Math.min(1, (y - y0) / (H * 0.04)); for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { const i = (y * w + x) * st + c; const g = hz[c] * 0.42 * (c === 2 ? 1.05 : 1); wr(i, rd(i) * (1 - k) + g * k); } }
  h.needsUpdate = true; }
export const SKYROT = 1.2;
export function ensureGTAO() { if (ctx._gtao || !Q.has("gtao")) return;   // off by default: black artefacts on big glass faces + slow const f = ctx.film; const gt = new GTAOPass(ctx.scene, f.camera, f.width || 1280, f.height || 720); gt.output = GTAOPass.OUTPUT.Default; gt.blendIntensity = 1.0;
  gt.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.4, thickness: 1.2, scale: 1.0 }); f.A.insertPass(gt, 1); ctx._gtao = gt; }
export function skyAnim(S, hdr) { S.anims.unshift(() => { const sc = ctx.scene; sc.background = hdr; sc.environment = hdr; sc.backgroundRotation.y = SKYROT; sc.environmentRotation.y = SKYROT; sc.backgroundIntensity = 1.0; }); S.day = true; }
const DAYGLASS = new THREE.MeshStandardMaterial({ color: 0x7d93a6, metalness: 0.9, roughness: 0.07, emissive: 0x222e3a, emissiveIntensity: 0.5 }); DAYGLASS.userData.noclamp = true; DAYGLASS.userData.dayed = true;
// turn a night set into daylight
export async function dayify(S, { fog = 4, sunK = 1 } = {}) {
  const hdr = await loadSky(); ensureGTAO(); skyAnim(S, hdr);
  const v = S.view; v.env = 1.0; v.exp = 1.0; if (v.fog) v.fog = [0xc4d2e0, v.fog[1] * fog, v.fog[2] * fog]; v.far = Math.max(v.far, 900);
  let sun = null; const kill = [];
  S.g.traverse((o) => {
    if (o.isDirectionalLight) { if (!sun) { sun = o; o.color.setHex(0xfff1de); o.intensity = 3.2 * sunK; const tp = o.target.position; const L = Math.max(o.position.distanceTo(tp), 40); o.position.copy(tp).add(new THREE.Vector3(-0.55, 0.85, 0.42).normalize().multiplyScalar(L)); o.castShadow = true; }
      else o.intensity *= 0.15; }
    else if (o.isHemisphereLight) { o.color.setHex(0xcfe0ff); o.groundColor.setHex(0x5a5048); o.intensity = 0.35; }
    else if (o.isAmbientLight) o.intensity = 0;
    else if (o.isPointLight || o.isSpotLight) o.intensity *= 0.25;
    else if (o.isMesh) { const m = o.material; if (!m) return;
      if (m === skyM || (m.side === THREE.BackSide && o.geometry.type === "SphereGeometry" && m.map)) { kill.push(o); return; }
      if (m.map && m.map.userData.ph && !m.userData.dayed) { m.color.setHex(m.map.userData.ph.tint); m.normalMap = m.map.userData.ph.nor; m.roughnessMap = m.map.userData.ph.rough; m.roughness = 1; m.metalness = 0; m.userData.dayed = true; if (m.map.userData.ph.ground) antiTile(m); m.needsUpdate = true; }
      if (m.emissiveMap && m.emissiveIntensity > 0 && !m.userData.dayed) { m.emissiveIntensity = 0; m.userData.dayed = true; }
      // warm "lit window" panels (night look) become daylight glass
      if (m.isMeshStandardMaterial && !m.map && !m.userData.dayed && m.emissiveIntensity > 0.3) { const hsl = {}; m.emissive.getHSL(hsl); if (hsl.h > 0.04 && hsl.h < 0.14 && hsl.s > 0.4) o.material = DAYGLASS; } }
    else if (o.isSprite && o.material && o.material.blending === THREE.AdditiveBlending) { const c = o.material.color; if (c.r > c.b * 1.8) o.visible = false; else o.material.opacity *= 0.35; }   // v2.8: street lamps are off in daylight
  });
  kill.forEach((o) => (o.visible = false));
  // carry the main ground out to the horizon so the fog meets ground, not an edge
  let gm = null; S.g.traverse((o) => { if (!gm && o.isMesh && o.material && o.material.map && o.material.map.userData.ph && o.material.map.userData.ph.ground && o.geometry.type === "PlaneGeometry" && o.geometry.parameters.width >= 300) gm = o; });
  if (gm && !S.noFar) { const w = gm.geometry.parameters.width; const m = gm.material.clone(); for (const k of ["map", "normalMap", "roughnessMap"]) if (m[k]) { m[k] = m[k].clone(); m[k].repeat.multiplyScalar(12); m[k].needsUpdate = true; } m.map.userData = gm.material.map.userData;
    const far = new THREE.Mesh(new THREE.PlaneGeometry(w * 12, w * 12), m); far.rotation.x = -Math.PI / 2; far.position.set(gm.position.x, gm.position.y - 0.06, gm.position.z); far.receiveShadow = true; S.g.add(far); }
  if (!sun) { sun = new THREE.DirectionalLight(0xfff1de, 3.2 * sunK); sun.position.set(-55, 85, 42); sun.castShadow = true; S.g.add(sun, sun.target); }
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }   // v2.7: the grass mask renders the set first and fixes the shadow map at 2048; without this every shadow lands in the wrong place at twice the size
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03;
  // v2.3: a wider shadow frustum so trees, hedges and bushes in the middle distance cast shadows too
  { const c = sun.shadow.camera, e = Math.max(c.right || 0, 95); Object.assign(c, { left: -e, right: e, top: e, bottom: -e, near: 0.5, far: sun.position.distanceTo(sun.target.position) + 400 }); c.updateProjectionMatrix(); }
  return S; }

// break visible tiling on big grounds: blend the texture with a rotated, larger copy and a slow brightness drift
function antiTile(m) { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r);
  sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `
    vec2 uvA = vMapUv; vec2 uvB = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.37 + 0.21;
    vec4 tA = texture2D(map, uvA), tB = texture2D(map, uvB); float lf = texture2D(map, vMapUv * 0.031 + 0.5).g;
    vec4 sampledDiffuseColor = mix(tA, tB, 0.45) * (0.82 + 0.36 * lf);
    diffuseColor *= sampledDiffuseColor;`); }; m.customProgramCacheKey = () => "antitile"; }
