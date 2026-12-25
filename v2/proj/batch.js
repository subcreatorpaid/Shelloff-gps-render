/* Shell Off 3D - joins the parts of many buildings into a few big draws. The picture stays the same, the graphics driver gets far fewer orders.
   Mark a finished, never-moving group with userData.still = true, then call joinStill(set group) once after everything is built.
   Unit boxes that share a material become one instanced mesh, everything else is merged; both are split into 140 m tiles so off-screen parts are still skipped. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const CELL = 140;
export function joinStill(G) {
  const groups = []; G.updateMatrixWorld(true); G.traverse((o) => { if (o.userData.still) groups.push(o); }); if (groups.length < 2) return 0;
  const inv = G.matrixWorld.clone().invert(), M = new THREE.Matrix4(), I4 = new THREE.Matrix4(), P = new THREE.Vector3(), boxes = new Map(), rest = new Map(), gone = [];
  for (const g of groups) { g.getWorldPosition(P).applyMatrix4(inv); const cell = Math.floor(P.x / CELL) + "," + Math.floor(P.z / CELL);
    g.traverse((o) => { if (!o.isMesh || !o.visible || Array.isArray(o.material)) return; const flags = `${o.castShadow}|${o.receiveShadow}|${o.renderOrder}|${cell}|${o.material.uuid}`; M.multiplyMatrices(inv, o.matrixWorld);
      const b = o.geometry.parameters, unit = o.isInstancedMesh && o.geometry.type === "BoxGeometry" && b.width === 1 && b.height === 1 && b.depth === 1 && !o.material.userData.tile;
      if (unit) { let e = boxes.get(flags); if (!e) boxes.set(flags, e = { o, a: [] }); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I4); e.a.push(new THREE.Matrix4().multiplyMatrices(M, I4)); } }
      else { const k = flags + "|" + Object.keys(o.geometry.attributes).sort().join() + !!o.geometry.index; let e = rest.get(k); if (!e) rest.set(k, e = { o, a: [] });
        for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) { const q = o.geometry.clone(); if (o.isInstancedMesh) { o.getMatrixAt(i, I4); q.applyMatrix4(I4); } q.applyMatrix4(M); e.a.push(q); } }
      gone.push(o); }); }
  const copy = (m, o) => { m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; Object.assign(m.userData, o.userData); G.add(m); };
  for (const e of boxes.values()) { const m = new THREE.InstancedMesh(e.o.geometry, e.o.material, e.a.length); e.a.forEach((x, i) => m.setMatrixAt(i, x)); m.computeBoundingSphere(); copy(m, e.o); }
  for (const e of rest.values()) { const geo = e.a.length > 1 ? mergeGeometries(e.a) : e.a[0]; if (!geo) throw new Error("joinStill: parts do not match"); copy(new THREE.Mesh(geo, e.o.material), e.o); }
  for (const o of gone) o.removeFromParent(); return gone.length;
}
