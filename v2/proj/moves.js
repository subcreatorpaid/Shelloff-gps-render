/* Director's Playbook v2 (21 Dec 2026): the camera move library.
   Each move maps the authored camera a = {p, l, fov} and shot progress lk (0..1) to the frame camera {p, l, fov, focusK?}.
   push | orbit | crane | macro | track | diagram | take(spline) | hold | drift(fallback) */
import * as THREE from "three";
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const ease = (k) => k * k * (3 - 2 * k);
export const easeIO5 = (k) => k * k * k * (k * (6 * k - 15) + 10);
const UP = V(0, 1, 0);

// per-set move cycles (playbook "Set playbook"); a card shot always gets push or diagram
export const SET_MOVES = {
  orbit: ["orbit", "push", "diagram", "orbit", "push"], street: ["crane", "push", "diagram", "track", "push"], board: ["macro", "push", "macro"],
  park: ["diagram", "push", "crane"], satclose: ["orbit", "macro", "push"], highway: ["track", "diagram", "track", "push"], canyon: ["crane", "push", "orbit"],
  survey: ["orbit", "push", "diagram"], atmos: ["diagram", "push"], die: ["macro", "push"], line: ["diagram"], rural: ["track", "push", "crane"],
  house: ["push", "orbit", "diagram"], timing: ["macro", "push", "orbit"], station: ["crane", "orbit"], control: ["push", "track"],
};
export function pickMove(set, i, prev, hasCard) {
  const cyc = SET_MOVES[set] || ["push"]; let m = cyc[i % cyc.length];
  if (m === prev) m = cyc[(i + 1) % cyc.length];
  if (hasCard && !(m === "push" || m === "diagram")) m = "push";
  return m;
}

// Catmull-Rom (centripetal) through keys [{p,l,fov}], u in 0..1
function spline(keys, u) {
  if (keys.length === 1) return keys[0];
  const n = keys.length - 1, x = Math.min(n - 1e-6, u * n), i = Math.floor(x), f = x - i;
  const P = (j) => keys[Math.max(0, Math.min(n, j))];
  const cr = (k) => new THREE.CatmullRomCurve3([P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]], false, "centripetal", 0.5).getPoint((1 + f) / 3);
  return { p: cr("p"), l: cr("l"), fov: P(i).fov + (P(i + 1).fov - P(i).fov) * ease(f) };
}

export function moveCam(m, a, lk, o = {}) {
  const p = a.p.clone(), l = a.l.clone(); const d = l.clone().sub(p), dist = d.length(), dir = d.clone().normalize();
  const right = dir.clone().cross(UP).normalize(); let fov = a.fov, focusK = null;
  switch (m) {
    case "push": { const k = 0.35 * lk + 0.65 * ease(lk); p.addScaledVector(dir, dist * (o.travel ?? 0.15) * k); break; }
    case "pull": { const k = 0.35 * lk + 0.65 * ease(lk); p.addScaledVector(dir, -dist * (o.travel ?? 0.25) * (1 - k)); break; }   // starts back, ends on the authored camera
    case "orbit": { const arc = (o.arc ?? 26) * Math.PI / 180, yaw = arc * (easeIO5(lk) - 0.5);
      p.sub(l).applyAxisAngle(UP, yaw).add(l); p.y += dist * (o.rise ?? 0.06) * (easeIO5(lk) - 0.5); break; }
    case "crane": { const h = dist * (o.drop ?? 0.4), k = easeIO5(lk); p.y += h * (1 - k); p.addScaledVector(right, -h * 0.25 * (1 - k)); break; }
    case "macro": { const s = dist * (o.slide ?? 0.07); p.addScaledVector(right, s * (lk - 0.5)); l.addScaledVector(right, s * 0.3 * (lk - 0.5));
      focusK = 0.15 + 0.7 * ease(Math.min(1, lk / 0.6)); break; }   // rack from foreground to subject over the first 60%
    case "track": { const s = dist * (o.slide ?? 0.22); p.addScaledVector(right, s * (lk - 0.5)); l.addScaledVector(right, s * (lk - 0.5)); break; }
    case "diagram": { const f2 = Math.max(o.fov ?? 16, fov * 0.5), nd = dist * Math.tan((fov * Math.PI) / 360) / Math.tan((f2 * Math.PI) / 360);
      p.copy(l).addScaledVector(dir, -nd * (1 - 0.015 * lk)); fov = f2; break; }
    case "hold": p.addScaledVector(dir, dist * 0.015 * lk); break;
    case "take": { const u = o.seg ? o.seg[0] + (o.seg[1] - o.seg[0]) * lk : lk; const c = spline(o.keys, easeIO5(u)); return { p: c.p, l: c.l, fov: c.fov, focusK }; }   // seg: this piece of a row that was split, so the take runs on unbroken
    default: { const k = 0.55 * lk + 0.45 * ease(lk); p.addScaledVector(dir, dist * 0.08 * k); }   // drift fallback
  }
  if (o.floor != null) p.y = Math.max(p.y, o.floor);
  return { p, l, fov, focusK, roll: m === "diagram" ? 0 : (o.roll ?? 0) * (lk - 0.5) };   // v2.1: a diagram never rolls
}
