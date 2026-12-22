// Tiệm Bơ Dạo Bước — Tối ưu model 3D: gộp các mesh tĩnh cùng vật liệu thành 1 draw call.
// (Bản three.js rút gọn không kèm BufferGeometryUtils nên tự viết bộ gộp nhỏ này.)

import * as THREE from '../vendor/three.module.min.js';

function matKey(m) {
  return [m.color?.getHex(), m.roughness, m.metalness, !!m.flatShading, m.side, m.emissive?.getHex() ?? 0, m.map ? m.map.uuid : ''].join('|');
}

/**
 * Gộp danh sách mesh (hoặc group chứa mesh) tĩnh vào scene theo từng loại vật liệu.
 * Mesh gốc bị gỡ ra & giải phóng. Trả về { before, after } (số mesh).
 */
export function mergeStatic(scene, roots, { castShadow = true, receiveShadow = true, cell = 70 } = {}) {
  const buckets = new Map();
  let before = 0;
  const consume = (root) => {
    root.updateWorldMatrix(true, true);
    // chia ô không gian để frustum-culling vẫn còn tác dụng
    const cellKey = Math.floor(root.matrixWorld.elements[12] / cell) + ',' + Math.floor(root.matrixWorld.elements[14] / cell);
    const meshes = [];
    root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((m) => {
      before++;
      const key = cellKey + '#' + matKey(m.material);
      let b = buckets.get(key);
      if (!b) { b = { mat: m.material, parts: [], cast: false, recv: false }; buckets.set(key, b); }
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrixWorld);
      b.parts.push(g);
      b.cast = b.cast || m.castShadow;
      b.recv = b.recv || m.receiveShadow;
      if (m.material !== b.mat) m.material.dispose();
      m.geometry.dispose();
    });
    root.parent?.remove(root);
  };
  roots.forEach(consume);

  let after = 0;
  buckets.forEach((b) => {
    let n = 0;
    b.parts.forEach((g) => { n += g.attributes.position.count; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o = 0;
    b.parts.forEach((g) => {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += c;
      g.dispose();
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, b.mat);
    mesh.castShadow = castShadow && b.cast;
    mesh.receiveShadow = receiveShadow && b.recv;
    mesh.matrixAutoUpdate = false;
    mesh.userData.merged = true;
    scene.add(mesh);
    after++;
  });
  return { before, after };
}
