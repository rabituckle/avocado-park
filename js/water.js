// Tiệm Bơ Dạo Bước — Nước Hồ Bảy Mẫu: phát hiện mặt nước, gợn sóng, bến thuê vịt đạp

import * as THREE from '../vendor/three.module.min.js';
import { mergeStatic } from './optimize.js';

export const WATER_Y = -0.35;

// Same organic outline the terrain uses to carve the lake hole.
function lakeRadii(t) {
  return {
    rx: 40 + Math.sin(t * 2 + 0.5) * 4.5 + Math.cos(t * 3) * 2.2,
    rz: 30 + Math.cos(t * 2 - 0.3) * 3.8 + Math.sin(t * 3) * 1.8,
  };
}

export function lakeInside(x, z, pad = 0) {
  const t = Math.atan2(z / 30, x / 40);
  const { rx, rz } = lakeRadii(t);
  return (x / rx) ** 2 + (z / rz) ** 2 < (1 - pad) ** 2;
}

/** True when (x, z) is open water (not the island, not the bridge, not the wooden dock). */
export function isWater(x, z) {
  if (!lakeInside(x, z, 0.035)) return false;
  if (Math.hypot((x - 14) / 13.5, z / 11.5) <= 1.04) return false; // Đảo Hòa Bình
  if (x >= 24.5 && x <= 47 && Math.abs(z) <= 3.9) return false; // arched bridge
  if (x >= -42.8 && x <= -35 && z >= -4.8 && z <= 0.8) return false; // dock planks
  return true;
}

/** Nearest dry point to (x, z) within maxR, or null. Used when stepping off the duck boat. */
export function nearestLand(x, z, maxR = 9) {
  for (let r = 1.5; r <= maxR; r += 1) {
    let best = null;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const px = x + Math.sin(a) * r;
      const pz = z + Math.cos(a) * r;
      if (!isWater(px, pz) && Math.abs(px) < 90 && Math.abs(pz) < 83) {
        best = { x: px, z: pz };
        break;
      }
    }
    if (best) return best;
  }
  return null;
}

// Where the rental duck waits at the dock
export const DUCK_DOCK = { x: -32.5, z: -2, yaw: Math.PI / 2 };

export function installWater(world) {
  // ---- Ripple pool (rings that expand and fade) ----------------------------
  const geo = new THREE.RingGeometry(0.62, 0.8, 28);
  geo.rotateX(-Math.PI / 2);
  const pool = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
    );
    m.visible = false;
    m.userData.age = 1;
    m.userData.life = 1;
    world.scene.add(m);
    pool.push(m);
  }
  let cursor = 0;
  world.spawnRipple = (x, z, size = 1, life = 1.3) => {
    const m = pool[cursor];
    cursor = (cursor + 1) % pool.length;
    m.position.set(x, WATER_Y + 0.05, z);
    m.userData.age = 0;
    m.userData.life = life;
    m.userData.size = size;
    m.visible = true;
  };
  world.extraUpdaters.push((dt) => {
    for (const m of pool) {
      if (!m.visible) continue;
      m.userData.age += dt;
      const p = m.userData.age / m.userData.life;
      if (p >= 1) {
        m.visible = false;
        continue;
      }
      m.scale.setScalar((0.5 + p * 3.2) * m.userData.size);
      m.material.opacity = 0.55 * (1 - p);
    }
  });

  // ---- Rental dock sign + the interaction spot that follows the duck -------
  const sign = new THREE.Group();
  sign.position.set(-37.5, 0.2, -5.6);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.4, 6), new THREE.MeshStandardMaterial({ color: 0x9a7352, roughness: 0.9 }));
  post.position.y = 1.2;
  const c = document.createElement('canvas');
  c.width = 384; c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF6E8';
  ctx.fillRect(0, 0, 384, 160);
  ctx.strokeStyle = '#E8A598';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 372, 148);
  ctx.fillStyle = '#7d443b';
  ctx.font = 'bold 44px Quicksand, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Bến Vịt Đạp 🦆', 192, 74);
  ctx.font = '600 28px Quicksand, sans-serif';
  ctx.fillText('Miễn phí · Lên bờ nhẹ nhàng', 192, 118);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.17), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  board.position.set(0, 2.5, 0.08);
  sign.add(post, board);
  sign.rotation.y = 0.3;
  world.scene.add(sign);

  world.duckSpot = {
    id: 'duckdock', type: 'duckdock', x: DUCK_DOCK.x, z: DUCK_DOCK.z, r: 9,
    label: 'Vịt đạp nước', emoji: '🦆', prompt: 'Nhấn E / chạm để lên vịt và đạp quanh hồ',
  };
  world.spots.push(world.duckSpot);
  if (world.parkedDuckBoat) {
    world.parkedDuckBoat.userData = { interactType: 'spot', spotId: 'duckdock', label: 'Vịt đạp nước' };
    world.registerInteractable(world.parkedDuckBoat);
  }

  // Gentle bobbing for the parked duck
  world.extraUpdaters.push((dt, t) => {
    const d = world.parkedDuckBoat;
    if (!d || !d.visible) return;
    d.position.y = WATER_Y + 0.2 + Math.sin(t * 1.7) * 0.06;
    d.rotation.z = Math.sin(t * 1.3) * 0.03;
  });
}


/**
 * Vịt đạp nước thật: thân tròn bụ bẫm, viền phao hồng, cánh, đuôi, cổ cong, mắt to + má hồng,
 * ghế ngồi & 2 bánh đạp quay được (userData.pedals). Phần tĩnh gộp theo vật liệu (≈4 draw call).
 */
export function createPedalDuck() {
  const g = new THREE.Group();
  const M = (c, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.02 });
  const white = M(0xfffdf6, 0.5), beak = M(0xf2a95f, 0.55), pink = M(0xf3a9b0, 0.6);
  const dark = M(0x3a3028, 0.35), blush = M(0xf6b3b0, 0.7), seatM = M(0xe9d7b5, 0.8), wood = M(0xc79a6b, 0.8);
  const tmp = new THREE.Group();
  const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true; tmp.add(m); return m;
  };
  // thân + viền phao
  add(new THREE.SphereGeometry(1.65, 18, 14), white, 0, 0.72, 0, 1.0, 0.68, 1.55);
  add(new THREE.TorusGeometry(1.0, 0.2, 8, 24), pink, 0, 0.42, 0, 1.62, 2.55, 1, Math.PI / 2, 0, 0);
  // ghế + ván đặt chân
  add(new THREE.BoxGeometry(1.7, 0.18, 1.1), seatM, 0, 1.78, -0.35);
  // đuôi + cánh
  add(new THREE.ConeGeometry(0.55, 1.3, 8), white, 0, 1.2, -2.55, 1, 1, 0.55, -1.15, 0, 0);
  add(new THREE.SphereGeometry(0.9, 12, 10), white, 1.55, 1.05, -0.2, 0.28, 0.62, 1.05, 0, 0, -0.35);
  add(new THREE.SphereGeometry(0.9, 12, 10), white, -1.55, 1.05, -0.2, 0.28, 0.62, 1.05, 0, 0, 0.35);
  // cổ + đầu bụ + mỏ + mắt + má
  add(new THREE.CylinderGeometry(0.5, 0.62, 1.7, 12), white, 0, 1.75, 1.85, 1, 1, 1, -0.22, 0, 0);
  add(new THREE.SphereGeometry(0.88, 16, 14), white, 0, 2.7, 2.2);
  add(new THREE.SphereGeometry(0.34, 10, 8), beak, 0, 2.55, 3.0, 1.25, 0.5, 1.15);
  add(new THREE.SphereGeometry(0.13, 8, 8), dark, 0.42, 2.88, 2.95);
  add(new THREE.SphereGeometry(0.13, 8, 8), dark, -0.42, 2.88, 2.95);
  add(new THREE.SphereGeometry(0.17, 8, 8), blush, 0.62, 2.62, 2.85, 1, 0.65, 0.5);
  add(new THREE.SphereGeometry(0.17, 8, 8), blush, -0.62, 2.62, 2.85, 1, 0.65, 0.5);
  // lược xanh mầm nhỏ trên đầu (nhớ Bơ)
  add(new THREE.SphereGeometry(0.2, 8, 8), pink, 0, 3.55, 2.2, 0.8, 1.2, 0.8);
  // 2 bánh đạp ở hai bên (quay)
  mergeStatic(g, [tmp], { cell: 1e6 });
  const pedals = [];
  [-1, 1].forEach((sx) => {
    const wheel = new THREE.Group();
    wheel.position.set(sx * 1.8, 0.5, -0.9);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.5), wood);
      blade.rotation.x = (i / 4) * Math.PI * 2;
      blade.castShadow = true;
      wheel.add(blade);
    }
    g.add(wheel);
    pedals.push(wheel);
  });
  g.userData.pedals = pedals;
  return g;
}
