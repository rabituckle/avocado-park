// Tiệm Bơ Dạo Bước — Các thêm mới của thế giới 3D: cây hồng, sân xả stress, quầy xiên bẩn, các chị chibi
// Mọi thứ dùng ít mesh + vật liệu chia sẻ để giữ draw call thấp.

import * as THREE from '../vendor/three.module.min.js';
import { NPC_DEFS } from './npcs.js';

const matCache = new Map();
function mat(color, rough = 0.8, opts = {}) {
  const key = `${color}|${rough}|${opts.flat ? 1 : 0}|${opts.emissive || 0}`;
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: 0,
    flatShading: Boolean(opts.flat),
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissive ? 0.5 : 0,
  });
  matCache.set(key, m);
  return m;
}

function textSprite(text, { bg = 'rgba(255,253,249,0.92)', fg = '#4A4238', font = 'bold 40px Quicksand, sans-serif', w = 360, h = 96 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  const r = h / 2;
  ctx.beginPath();
  ctx.moveTo(r, 4); ctx.lineTo(w - r, 4); ctx.arc(w - r, h / 2, r - 4, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(r, h - 4); ctx.arc(r, h / 2, r - 4, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = fg; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(w / 100 * 0.62, h / 100 * 0.62, 1);
  return sp;
}

// ---------------------------------------------------------------- Chibi girl
export function buildChibi(def) {
  const g = new THREE.Group();
  const skin = mat(def.skin, 0.7);
  const hair = mat(def.hair, 0.6);
  const dress = mat(def.dress, 0.8);
  const accent = mat(def.accent, 0.7);
  const dark = mat(0x3a2f2a, 0.3);

  // Legs + shoes
  [-0.2, 0.2].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8), skin);
    leg.position.set(x, 0.38, 0);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), accent);
    shoe.scale.set(1, 0.6, 1.4);
    shoe.position.set(x, 0.12, 0.05);
    g.add(leg, shoe);
  });

  // Dress (soft bell) + belt/ribbon
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.74, 1.05, 14), dress);
  body.position.y = 1.15;
  body.castShadow = true;
  g.add(body);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.06, 6, 16), accent);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 1.52;
  g.add(sash);

  // Arms (pivot at shoulder so they can wave)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.46, 1.62, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 4, 8), dress);
    arm.position.y = -0.3;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), skin);
    hand.position.y = -0.62;
    pivot.add(arm, hand);
    pivot.rotation.z = side * 0.22;
    g.add(pivot);
    return pivot;
  };
  g.userData.armL = makeArm(-1);
  g.userData.armR = makeArm(1);

  // Big chibi head
  const head = new THREE.Group();
  head.position.y = 2.2;
  g.add(head);
  g.userData.head = head;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 16), skin);
  skull.castShadow = true;
  head.add(skull);

  // Face
  const eyeGeo = new THREE.SphereGeometry(0.095, 10, 8);
  const sparkGeo = new THREE.SphereGeometry(0.032, 6, 6);
  [-0.25, 0.25].forEach((x) => {
    const eye = new THREE.Mesh(eyeGeo, dark);
    eye.scale.set(0.9, 1.25, 0.45);
    eye.position.set(x, -0.04, 0.665);
    const sp = new THREE.Mesh(sparkGeo, mat(0xffffff, 0.2));
    sp.position.set(x - 0.025, 0.01, 0.7);
    head.add(eye, sp);
    const blush = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0xf59a95, 0.9));
    blush.scale.set(1.3, 0.62, 0.3);
    blush.position.set(x * 1.72, -0.2, 0.585);
    blush.lookAt(x * 4, -0.2, 3);
    head.add(blush);
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 12, Math.PI), mat(0xb5675c, 0.5));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.2, 0.69);
  head.add(smile);

  // Hair: cap + fringe + style
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.775, 20, 14, 0, Math.PI * 2, 0, 1.28), hair);
  cap.rotation.x = -0.22;
  cap.castShadow = true;
  head.add(cap);
  [-1, 1].forEach((s) => {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), hair);
    bang.scale.set(0.62, 1.35, 0.5);
    bang.position.set(s * 0.5, 0.2, 0.5);
    bang.rotation.z = s * -0.35;
    head.add(bang);
  });
  const center = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), hair);
  center.scale.set(1.5, 0.65, 0.5);
  center.position.set(0, 0.34, 0.6);
  head.add(center);

  if (def.hairStyle === 'buns') {
    [-1, 1].forEach((s) => {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), hair);
      bun.position.set(s * 0.52, 0.62, -0.05);
      bun.castShadow = true;
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 12), accent);
      tie.position.copy(bun.position).add(new THREE.Vector3(s * -0.08, -0.14, 0));
      tie.rotation.y = Math.PI / 2;
      head.add(bun);
    });
  } else if (def.hairStyle === 'long') {
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.95, 6, 14), hair);
    back.scale.set(1, 1, 0.62);
    back.position.set(0, -0.55, -0.22);
    back.castShadow = true;
    head.add(back);
  } else {
    const tail = new THREE.Group();
    tail.position.set(0.1, 0.38, -0.62);
    const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.75, 6, 10), hair);
    t.position.set(0.1, -0.35, -0.1);
    t.rotation.set(0.35, 0, -0.18);
    const tie = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), accent);
    tail.add(t, tie);
    head.add(tail);
    g.userData.tail = tail;
  }

  // Accessories
  if (def.accessory === 'flower') {
    const f = new THREE.Group();
    f.position.set(0.55, 0.5, 0.35);
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), accent);
      p.scale.set(1, 0.5, 1);
      p.position.set(Math.cos((i / 5) * 6.283) * 0.12, Math.sin((i / 5) * 6.283) * 0.12, 0);
      f.add(p);
    }
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), mat(0xfff3c2, 0.6));
    f.add(c);
    f.lookAt(1.5, 1.2, 2);
    head.add(f);
  } else if (def.accessory === 'glasses') {
    const lens = new THREE.TorusGeometry(0.15, 0.025, 6, 16);
    const gm = mat(0x5b6b73, 0.4);
    [-0.25, 0.25].forEach((x) => {
      const l = new THREE.Mesh(lens, gm);
      l.position.set(x, -0.04, 0.7);
      head.add(l);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 5), gm);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, -0.03, 0.71);
    head.add(bridge);
  } else if (def.accessory === 'headband') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.73, 0.055, 6, 24, Math.PI), accent);
    band.rotation.set(0.1, 0, 0);
    band.position.set(0, 0.12, 0.08);
    head.add(band);
  } else if (def.accessory === 'apron') {
    const ap = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.52, 0.8, 12, 1, false, -1.2, 2.4), mat(0xffffff, 0.8));
    ap.position.set(0, 1.0, 0.18);
    ap.scale.set(1.15, 1, 1.15);
    g.add(ap);
  }

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------------------------------------------------------------- install
export function installWorldExtras(world, getGroundHeight) {
  world.spots = [];
  world.extraUpdaters = [];
  world.npcMeshes = new Map();

  const addSpot = (spot, group) => {
    world.spots.push(spot);
    if (group) {
      group.userData = { ...(group.userData || {}), interactType: 'spot', spotId: spot.id, label: spot.label };
      world.registerInteractable(group);
    }
  };

  // ---- Cây Hồng Mộng Mơ (pink canopy that sheds petals) -------------------
  {
    const px = -26, pz = -56;
    const tree = new THREE.Group();
    tree.position.set(px, 0, pz);
    tree.scale.setScalar(2.1);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.7, 3.4, 8), mat(0x9b7656, 0.9));
    trunk.position.y = 1.7;
    trunk.rotation.z = 0.05;
    tree.add(trunk);
    const branchL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.8, 6), mat(0x9b7656, 0.9));
    branchL.position.set(-0.8, 3.4, 0);
    branchL.rotation.z = 0.8;
    const branchR = branchL.clone();
    branchR.position.x = 0.8;
    branchR.rotation.z = -0.8;
    tree.add(branchL, branchR);

    const pinks = [0xf9c4d2, 0xf4a8bd, 0xffd6df, 0xefa0b5];
    const canopy = new THREE.Group();
    canopy.position.y = 4.6;
    [
      [0, 0.6, 0, 2.5], [-1.9, -0.1, 0.5, 1.8], [1.9, -0.1, -0.4, 1.9], [-0.6, 1.9, 0.4, 1.7],
      [1.0, 1.7, -0.8, 1.5], [0.2, -0.5, 1.5, 1.6], [-1.2, 0.4, -1.5, 1.6], [2.5, 0.8, 0.9, 1.1],
    ].forEach(([x, y, z, r], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(pinks[i % pinks.length], 0.85, { flat: true }));
      m.position.set(x, y, z);
      m.castShadow = true;
      canopy.add(m);
    });
    tree.add(canopy);
    world.scene.add(tree);
    tree.userData = {};
    // click target = whole tree + trunk base
    addSpot({ id: 'pinktree', type: 'pinktree', x: px, z: pz + 6, r: 11, label: 'Cây Hồng Mộng Mơ', emoji: '🌸', prompt: 'Nhấn E / chạm để hứng cánh hoa' }, tree);

    // Falling petals: one Points object, updated on CPU (≈140 vertices)
    const N = 140;
    const pos = new Float32Array(N * 3);
    const vel = new Float32Array(N * 3);
    const resetPetal = (i, initial) => {
      pos[i * 3] = px + (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = initial ? Math.random() * 9 : 7 + Math.random() * 3;
      pos[i * 3 + 2] = pz + (Math.random() - 0.5) * 11;
      vel[i * 3] = (Math.random() - 0.5) * 0.5;
      vel[i * 3 + 1] = -(0.5 + Math.random() * 0.7);
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    };
    for (let i = 0; i < N; i++) resetPetal(i, true);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pc = document.createElement('canvas');
    pc.width = pc.height = 64;
    const pctx = pc.getContext('2d');
    pctx.translate(32, 32);
    pctx.rotate(-0.6);
    pctx.fillStyle = '#ffffff';
    pctx.beginPath();
    pctx.ellipse(0, 0, 13, 24, 0, 0, Math.PI * 2);
    pctx.fill();
    const petalTex = new THREE.CanvasTexture(pc);
    const petals = new THREE.Points(geo, new THREE.PointsMaterial({ map: petalTex, color: 0xffb3c6, size: 0.55, transparent: true, alphaTest: 0.1, opacity: 0.95, depthWrite: false }));
    petals.frustumCulled = false;
    world.scene.add(petals);

    world.petalBoost = 0;
    world.petalBurst = (seconds = 3) => { world.petalBoost = seconds; };
    world.extraUpdaters.push((dt, t) => {
      canopy.rotation.z = Math.sin(t * 0.6) * 0.012;
      canopy.scale.setScalar(1 + Math.sin(t * 0.9) * 0.012);
      const boost = world.petalBoost > 0 ? 3.2 : 1;
      if (world.petalBoost > 0) world.petalBoost -= dt;
      for (let i = 0; i < N; i++) {
        pos[i * 3] += (vel[i * 3] + Math.sin(t * 1.3 + i) * 0.25) * dt * boost;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt * boost;
        pos[i * 3 + 2] += (vel[i * 3 + 2] + Math.cos(t * 1.1 + i) * 0.25) * dt * boost;
        if (pos[i * 3 + 1] < 0.08) resetPetal(i, false);
      }
      geo.attributes.position.needsUpdate = true;
    });
  }

  // ---- Sân Xả Stress: heavy bag ------------------------------------------
  {
    const px = -66, pz = -12;
    const zone = new THREE.Group();
    zone.position.set(px, 0, pz);
    zone.rotation.y = Math.PI / 2.4;
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.3, 28), mat(0xf3d9b8, 0.9));
    pad.position.y = 0.15;
    pad.receiveShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.14, 6, 40), mat(0xe8a598, 0.7));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.32;
    zone.add(pad, ring);
    // frame
    const wood = mat(0xbc9672, 0.85);
    [-2.4, 2.4].forEach((x) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.6, 8), wood);
      post.position.set(x, 3.4, 0);
      post.castShadow = true;
      zone.add(post);
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 5.2, 8), wood);
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 6.6, 0);
    zone.add(beam);
    // bag on a pivot
    const pivot = new THREE.Group();
    pivot.position.set(0, 6.5, 0);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 5), mat(0x8c8f94, 0.4));
    chain.position.y = -0.7;
    const bagMat = mat(0xf6b7a4, 0.75);
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 2.4, 8, 16), bagMat);
    bag.position.y = -2.95;
    bag.castShadow = true;
    const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.87, 0.28, 16), mat(0xffffff, 0.8));
    stripe.position.y = -1.9;
    const stripe2 = stripe.clone();
    stripe2.position.y = -4.1;
    pivot.add(chain, bag, stripe, stripe2);
    zone.add(pivot);
    // label (changes with the user's stressor text)
    let label = textSprite('STRESS', { bg: 'rgba(255,255,255,0.0)', fg: '#7d443b', font: 'bold 54px Quicksand, sans-serif', w: 360, h: 96 });
    label.position.set(0, -3.1, 0.95);
    pivot.add(label);
    const sign = textSprite('Sân Xả Stress', { w: 380, h: 96 });
    sign.position.set(0, 8.2, 0);
    zone.add(sign);
    world.scene.add(zone);

    world.punchBag = {
      angle: 0, vel: 0,
      hit(power = 1) { this.vel += 2.6 * power; },
      setLabel(text) {
        pivot.remove(label);
        label.material.map?.dispose();
        label.material.dispose();
        label = textSprite((text || 'STRESS').slice(0, 14).toUpperCase(), { bg: 'rgba(255,255,255,0.0)', fg: '#7d443b', font: 'bold 50px Quicksand, sans-serif', w: 360, h: 96 });
        label.position.set(0, -3.1, 0.95);
        pivot.add(label);
      },
    };
    world.extraUpdaters.push((dt) => {
      const b = world.punchBag;
      // damped spring
      b.vel += (-24 * b.angle - 1.6 * b.vel) * dt;
      b.angle += b.vel * dt;
      pivot.rotation.x = Math.max(-0.9, Math.min(0.9, b.angle));
    });
    addSpot({ id: 'punch', type: 'punch', x: px + 5.5, z: pz + 3, r: 11, label: 'Sân Xả Stress', emoji: '🥊', prompt: 'Nhấn E / chạm để đấm bao cát xả stress' }, zone);
  }

  // ---- Quầy xiên bẩn ----------------------------------------------------
  {
    const px = 62, pz = 18;
    const cart = new THREE.Group();
    cart.position.set(px, 0, pz);
    cart.rotation.y = -2.2;
    const wood = mat(0xc99a6c, 0.85);
    const box = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.6, 2.6), wood);
    box.position.y = 1.4;
    box.castShadow = true;
    const top = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.2, 2.8), mat(0xe9d3b4, 0.85));
    top.position.y = 2.3;
    cart.add(box, top);
    // grill with skewers
    const grill = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 1.5), mat(0x555a60, 0.5));
    grill.position.set(-1.1, 2.5, 0);
    cart.add(grill);
    const skewerColors = [0xd9884a, 0xe8b25e, 0xc86f55, 0xf4d28a, 0xa8603c];
    for (let i = 0; i < 9; i++) {
      const sk = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), mat(0xd9c29b, 0.8));
      stick.rotation.z = Math.PI / 2;
      sk.add(stick);
      for (let j = 0; j < 3; j++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(skewerColors[(i + j) % 5], 0.7));
        b.position.x = -0.3 + j * 0.3;
        sk.add(b);
      }
      sk.position.set(-1.1 + ((i % 3) - 1) * 0.1, 2.68, -0.6 + Math.floor(i / 3) * 0.55);
      sk.rotation.y = (i % 3 - 1) * 0.1;
      cart.add(sk);
    }
    // awning
    const awn = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 3.6), mat(i % 2 ? 0xfff6ea : 0xf2a7b4, 0.85));
      s.position.set(-2.4 + i * 0.96, 0, 0);
      awn.add(s);
    }
    awn.position.set(0, 4.9, 0.3);
    awn.rotation.x = 0.18;
    cart.add(awn);
    [-2.5, 2.5].forEach((x) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 6), mat(0xb89572, 0.8));
      pole.position.set(x, 3.6, -1.1);
      cart.add(pole);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.18, 14), mat(0x6e5b4a, 0.8));
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.62, 1.4);
      cart.add(wheel);
    });
    const sign = textSprite('XIÊN BẨN 🍢', { bg: 'rgba(255,246,234,0.95)', fg: '#a34b45', w: 380, h: 96 });
    sign.position.set(0, 6.2, 0.6);
    cart.add(sign);

    // vendor: "Cô Xiên"
    const vendor = buildChibi({ skin: 0xfbd8c4, hair: 0x9a9aa6, hairStyle: 'buns', dress: 0xffd9d0, accent: 0xe8837a, accessory: 'apron' });
    vendor.position.set(0, 0, -2.0);
    vendor.rotation.y = Math.PI;
    cart.add(vendor);

    // steam puffs
    const steam = [];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }));
      s.userData.phase = i / 4;
      steam.push(s);
      cart.add(s);
    }
    // hungry glow marker (visible when the user types "đói")
    const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), new THREE.MeshStandardMaterial({ color: 0xf2c97d, emissive: 0xe5b14e, emissiveIntensity: 0.6 }));
    marker.position.set(0, 7.6, 0.4);
    cart.add(marker);
    world.stallMarker = marker;
    world.stallHungryUntil = 0;
    world.scene.add(cart);

    world.extraUpdaters.push((dt, t) => {
      steam.forEach((s) => {
        const p = (t * 0.35 + s.userData.phase) % 1;
        s.position.set(-1.1 + Math.sin(p * 6 + s.userData.phase * 9) * 0.25, 2.9 + p * 2.4, 0);
        s.scale.setScalar(0.5 + p * 1.2);
        s.material.opacity = 0.42 * (1 - p);
      });
      marker.rotation.y += dt * 1.6;
      marker.position.y = 7.6 + Math.sin(t * 2.4) * 0.15;
      const hungry = world.stallHungryUntil > performance.now();
      marker.scale.setScalar(hungry ? 1.5 + Math.sin(t * 8) * 0.25 : 1);
    });
    addSpot({ id: 'stall', type: 'stall', x: px - 3.2, z: pz + 2.2, r: 11, label: 'Quầy Xiên Bẩn', emoji: '🍢', prompt: 'Nhấn E / chạm để ghé quầy xiên bẩn' }, cart);
  }

  // ---- Các chị chibi ------------------------------------------------------
  NPC_DEFS.forEach((def) => {
    const mesh = buildChibi(def);
    const gy = getGroundHeight(def.x, def.z);
    mesh.position.set(def.x, gy, def.z);
    mesh.rotation.y = def.rot;
    mesh.userData.baseRot = def.rot;
    mesh.userData.npcId = def.id;
    const name = textSprite(def.name, { w: 300, h: 80, font: 'bold 38px Quicksand, sans-serif' });
    name.position.set(0, 3.7, 0);
    mesh.add(name);
    const heart = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: 0xf7a8b8, emissive: 0xe57f98, emissiveIntensity: 0.6 }));
    heart.position.set(0, 4.25, 0);
    mesh.add(heart);
    world.scene.add(mesh);
    world.npcMeshes.set(def.id, mesh);
    addSpot({ id: `npc_${def.id}`, type: 'npc', npcId: def.id, x: def.x, z: def.z, r: 7.5, label: def.name, emoji: '💬', prompt: `Nhấn E / chạm để trò chuyện với ${def.name}` }, mesh);
    mesh.userData.heart = heart;
  });

  world.extraUpdaters.push((dt, t, boPos) => {
    world.npcMeshes.forEach((m, id) => {
      const phase = id.length;
      m.position.y = getGroundHeight(m.position.x, m.position.z) + Math.abs(Math.sin(t * 1.6 + phase)) * 0.05;
      m.userData.heart.rotation.y += dt * 1.8;
      m.userData.heart.position.y = 4.25 + Math.sin(t * 2 + phase) * 0.1;
      if (m.userData.tail) m.userData.tail.rotation.z = Math.sin(t * 2.2 + phase) * 0.12;
      // Look toward Bơ when close, wave a hand
      let targetYaw = m.userData.baseRot;
      let wave = 0;
      if (boPos) {
        const dx = boPos.x - m.position.x;
        const dz = boPos.z - m.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 16) {
          targetYaw = Math.atan2(dx, dz);
          if (d < 9) wave = 1;
        }
      }
      let diff = targetYaw - m.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      m.rotation.y += diff * (1 - Math.exp(-3 * dt));
      const armR = m.userData.armR;
      if (armR) {
        const target = wave ? 2.6 + Math.sin(t * 7) * 0.35 : -0.22;
        armR.rotation.z += (target - armR.rotation.z) * (1 - Math.exp(-8 * dt));
      }
      m.userData.head.rotation.z = Math.sin(t * 1.1 + phase) * 0.04;
    });
  });

  // Bơ chewing animation (squash on the root so walking animations are untouched)
  world.boChewUntil = 0;
  world.boChew = (ms = 2200) => { world.boChewUntil = performance.now() + ms; };
  world.extraUpdaters.push((dt, t) => {
    if (!world.boRoot) return;
    if (world.boChewUntil > performance.now()) {
      const k = Math.sin(t * 22) * 0.05;
      world.boRoot.scale.set(1 + k, 1 - k, 1 + k);
    } else if (world.boRoot.scale.x !== 1) {
      world.boRoot.scale.set(1, 1, 1);
    }
  });

  // Costume shell (hand-drawn texture wrapped over Bơ's back)
  world.setCostume = (dataUrl) => {
    if (world.costumeShell) {
      world.boVisual.remove(world.costumeShell);
      world.costumeShell.geometry.dispose();
      world.costumeShell.material.map?.dispose();
      world.costumeShell.material.dispose();
      world.costumeShell = null;
    }
    if (!dataUrl) return;
    const profile = [[0.72, 0.08], [1.08, 0.42], [1.16, 0.92], [1.02, 1.52], [0.76, 2.05]];
    const rAt = (y) => {
      for (let i = 0; i < profile.length - 1; i++) {
        const [r0, y0] = profile[i];
        const [r1, y1] = profile[i + 1];
        if (y >= y0 && y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
      }
      return profile[profile.length - 1][0];
    };
    const pts = [];
    const yMin = 0.3, yMax = 2.05;
    for (let i = 0; i <= 20; i++) {
      const y = yMin + ((yMax - yMin) * i) / 20;
      pts.push(new THREE.Vector2(rAt(y) + 0.012, y));
    }
    // back arc: phi = PI is -Z (behind Bơ); u grows toward the viewer's right when seen from behind
    const arc = 2.7;
    const geo = new THREE.LatheGeometry(pts, 28, Math.PI - arc / 2, arc);
    geo.scale(1, 1, 0.78);
    const tex = new THREE.TextureLoader().load(dataUrl);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.04, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const shell = new THREE.Mesh(geo, m);
    shell.position.y = 0.42;
    shell.castShadow = false;
    world.boVisual.add(shell);
    world.costumeShell = shell;
  };
}
