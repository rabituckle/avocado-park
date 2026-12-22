// Tiệm Bơ Dạo Bước — 3D Hybrid Walk Engine, Dual Game Camera & World-Space Floating Letters

import * as THREE from '../vendor/three.module.min.js';
import { BENCHES, TRAIL_CURVE, getGroundHeight } from './park-3d.js';
import { sound } from './sound.js';
import { isWater, nearestLand, WATER_Y, DUCK_DOCK } from './water.js';

const TRAIL_SAMPLES = 320;
const CHAR_COLORS = ['#4A4238', '#5C7E61', '#C87366', '#9C6B4E', '#6B5D8C', '#4D7D82'];

export class WalkEngine3D {
  constructor({ world, floatingLayer, hugBubbleEl, onLapComplete, onBurstChange, onStatusChange, onBenchProximity, onSpotProximity, onBoatChange }) {
    this.world = world;
    this.floatingLayer = floatingLayer;
    this.hugBubbleEl = hugBubbleEl;
    this.onLapComplete = onLapComplete;
    this.onBurstChange = onBurstChange;
    this.onStatusChange = onStatusChange;
    this.onBenchProximity = onBenchProximity;
    this.onSpotProximity = onSpotProximity;
    this.onBoatChange = onBoatChange;
    this.onBoat = false;
    this.boatSpeed = 0;
    this.pedalPhase = 0;
    this.swimming = false;
    this.lastRippleAt = 0;
    this.duckAwaySince = 0;
    this.nearestSpotId = null;

    this.trailLength = TRAIL_CURVE.getLength();
    this.samples = this.sampleTrail();

    // Walk state
    this.distance = 0;
    this.progressAccum = 0;
    this.velocity = 0;
    this.dv = 0.095;
    this.vMax = 0.34;

    const start = TRAIL_CURVE.getPointAt(0);
    const startTan = TRAIL_CURVE.getTangentAt(0);
    this.pos = start.clone();
    this.yaw = Math.atan2(startTan.x, startTan.z); // +Z forward matches Bo character model!
    this.mode = 'trail'; // 'trail' | 'free' | 'returning'
    this.targetReturnDist = 0;

    // Camera state ('behind' | 'tilted')
    this.cameraMode = 'behind';
    this.orbitYawOffset = 0;
    this.orbitPitchOffset = 0;
    this.zoomScale = 1.0;
    this.currentCamPos = new THREE.Vector3(start.x, 8, start.z - 12);
    this.currentLookAt = new THREE.Vector3(start.x, 1.8, start.z);
    this.dragging = false;
    this.dragMoved = false;
    this.lastPtrX = 0;
    this.lastPtrY = 0;

    // Free input
    this.keysDown = new Set();

    // Burst stress-relief tracking (>7 keys/sec for 5s)
    this.keyTimestamps = [];
    this.burstHighSince = null;
    this.isBursting = false;
    this.burstRide = 'avocado';
    this.burstHoldUntil = 0;
    this.lastTrailEmit = 0;

    // Animation state
    this.walkPhase = 0;
    this.isSitting = false;
    this.celebrateUntil = 0;
    this.lastStatus = '';
    this.nearestBenchId = null;

    // Live 3D-anchored floating letters / bubbles!
    this.floatingItems = [];
    this.charColorIdx = 0;

    this.startTime = performance.now();
    this.lastFrame = this.startTime;
    this.bindCameraControls();
    this.rafId = requestAnimationFrame((now) => this.tick(now));
  }

  sampleTrail() {
    const arr = [];
    for (let i = 0; i < TRAIL_SAMPLES; i++) {
      const u = i / TRAIL_SAMPLES;
      arr.push({ d: u * this.trailLength, p: TRAIL_CURVE.getPointAt(u) });
    }
    return arr;
  }

  findNearestTrailDistance(x, z) {
    let bestD = 0;
    let bestSq = Infinity;
    for (const s of this.samples) {
      const dx = s.p.x - x;
      const dz = s.p.z - z;
      const sq = dx * dx + dz * dz;
      if (sq < bestSq) {
        bestSq = sq;
        bestD = s.d;
      }
    }
    return bestD;
  }

  bindCameraControls() {
    const canvas = this.world.canvas;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.dragging = true;
      this.dragMoved = false;
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPtrX;
      const dy = e.clientY - this.lastPtrY;
      if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
      this.orbitYawOffset -= dx * 0.0065;
      this.orbitPitchOffset = Math.max(-0.45, Math.min(0.65, this.orbitPitchOffset + dy * 0.005));
      this.lastPtrX = e.clientX;
      this.lastPtrY = e.clientY;
    });

    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoomScale = Math.max(0.62, Math.min(1.9, this.zoomScale + e.deltaY * 0.0009));
    }, { passive: false });
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'behind' ? 'tilted' : 'behind';
    this.orbitYawOffset = 0;
    this.orbitPitchOffset = 0;
    this.zoomScale = 1.0;
    return this.cameraMode;
  }

  handleTypingImpulse() {
    const now = performance.now();
    this.isSitting = false;

    this.keyTimestamps.push(now);
    const cutoff = now - 1000;
    while (this.keyTimestamps.length && this.keyTimestamps[0] < cutoff) {
      this.keyTimestamps.shift();
    }

    const keysPerSec = this.keyTimestamps.length;
    if (keysPerSec > 7) {
      if (this.burstHighSince === null) this.burstHighSince = now;
      if (!this.isBursting && now - this.burstHighSince >= 5000) {
        this.activateBurst();
      } else if (this.isBursting) {
        this.burstHoldUntil = now + 2600;
      }
    } else if (!this.isBursting && keysPerSec < 5) {
      this.burstHighSince = null;
    }

    if (this.mode === 'free') {
      this.targetReturnDist = this.findNearestTrailDistance(this.pos.x, this.pos.z);
      this.mode = 'returning';
    }

    const boost = this.isBursting ? 1.6 : 1;
    this.velocity = Math.min(this.velocity + this.dv * boost, this.vMax * boost);
    sound.playStep();
  }

  /**
   * Immediately spawns a 3D-anchored floating letter right above Bơ's head!
   * As Bơ walks forward, each letter floats gently up and trails behind Bơ in 3D space.
   */
  spawnFloatingChar(char) {
    if (!this.floatingLayer || !char || char === ' ') return;
    const el = document.createElement('span');
    el.className = 'floating-char-node';
    el.textContent = char;
    el.style.color = CHAR_COLORS[this.charColorIdx % CHAR_COLORS.length];
    this.charColorIdx++;
    this.floatingLayer.appendChild(el);

    const sideJitter = (Math.random() - 0.5) * 1.1;
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    this.floatingItems.push({
      el,
      worldPos: new THREE.Vector3(
        this.pos.x + rightX * sideJitter,
        this.pos.y + 3.45 + Math.random() * 0.35,
        this.pos.z + rightZ * sideJitter
      ),
      vx: rightX * (Math.random() - 0.5) * 0.45,
      vy: 1.55 + Math.random() * 0.6,
      vz: rightZ * (Math.random() - 0.5) * 0.45,
      age: 0,
      maxAge: 2.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      scaleBase: 0.92 + Math.random() * 0.25,
    });

    // Keep DOM tidy during fast stress-relief mashing
    while (this.floatingItems.length > 42) {
      const old = this.floatingItems.shift();
      old.el.remove();
    }
  }

  spawnFloatingBubble(text) {
    if (!this.floatingLayer || !text) return;
    const el = document.createElement('div');
    el.className = 'floating-word-bubble';
    el.textContent = text;
    this.floatingLayer.appendChild(el);

    this.floatingItems.push({
      el,
      worldPos: new THREE.Vector3(this.pos.x, this.pos.y + 4.15, this.pos.z),
      vx: 0,
      vy: 1.15,
      vz: 0,
      age: 0,
      maxAge: 3.4,
      phase: Math.random() * Math.PI * 2,
      scaleBase: 1,
    });
  }

  activateBurst() {
    if (this.onBoat) return;
    this.isBursting = true;
    this.burstRide = this.burstRide === 'avocado' ? 'duck' : 'avocado';
    this.burstHoldUntil = performance.now() + 3400;
    this.updateRideVisibility();
    this.onBurstChange?.(true, this.burstRide);
  }

  deactivateBurst() {
    if (!this.isBursting) return;
    this.isBursting = false;
    this.burstHighSince = null;
    this.updateRideVisibility();
    this.onBurstChange?.(false, this.burstRide);
  }

  // ---------------------------------------------------------------- Duck pedal boat
  boardDuck() {
    if (this.onBoat) return;
    const d = this.world.parkedDuckBoat;
    if (!d) return;
    this.deactivateBurst();
    this.isSitting = false;
    this.mode = 'free';
    this.velocity = 0;
    this.pos.set(d.position.x, WATER_Y + 0.2, d.position.z);
    this.yaw = d.rotation.y;
    this.onBoat = true;
    this.boatSpeed = 0;
    d.visible = false;
    this.swimming = false;
    this.updateRideVisibility();
    sound.playSplash?.();
    this.onBoatChange?.(true);
  }

  tryDismount() {
    if (!this.onBoat) return false;
    const land = nearestLand(this.pos.x, this.pos.z, 9);
    if (!land) return false;
    const d = this.world.parkedDuckBoat;
    if (d) {
      d.position.set(this.pos.x, WATER_Y + 0.2, this.pos.z);
      d.rotation.y = this.yaw;
      d.visible = true;
      this.world.duckSpot.x = this.pos.x;
      this.world.duckSpot.z = this.pos.z;
    }
    this.onBoat = false;
    this.boatSpeed = 0;
    this.pos.set(land.x, getGroundHeight(land.x, land.z), land.z);
    this.yaw = Math.atan2(land.x - d.position.x, land.z - d.position.z);
    this.updateRideVisibility();
    this.onBoatChange?.(false);
    return true;
  }

  returnDuckToDock() {
    const d = this.world.parkedDuckBoat;
    if (!d || this.onBoat) return;
    d.position.set(DUCK_DOCK.x, WATER_Y + 0.2, DUCK_DOCK.z);
    d.rotation.y = DUCK_DOCK.yaw;
    this.world.duckSpot.x = DUCK_DOCK.x;
    this.world.duckSpot.z = DUCK_DOCK.z;
    this.duckAwaySince = 0;
  }

  updateBoat(dt, fwd, right, now) {
    const accel = 7.5;
    if (fwd > 0) this.boatSpeed += accel * dt;
    else if (fwd < 0) this.boatSpeed -= accel * 0.8 * dt;
    else this.boatSpeed *= Math.pow(0.35, dt);
    this.boatSpeed = Math.max(-3.5, Math.min(9.5, this.boatSpeed));
    if (Math.abs(this.boatSpeed) < 0.04 && fwd === 0) this.boatSpeed = 0;

    const authority = 0.3 + Math.min(1, Math.abs(this.boatSpeed) / 4);
    this.yaw += right * 1.5 * authority * dt * (this.boatSpeed < -0.2 ? -1 : 1);

    const nx = this.pos.x + Math.sin(this.yaw) * this.boatSpeed * dt;
    const nz = this.pos.z + Math.cos(this.yaw) * this.boatSpeed * dt;
    if (isWater(nx, nz)) {
      this.pos.x = nx;
      this.pos.z = nz;
    } else if (Math.abs(this.boatSpeed) > 0.5) {
      // bump softly into the shore
      this.world.spawnRipple?.(this.pos.x + Math.sin(this.yaw) * 2.5, this.pos.z + Math.cos(this.yaw) * 2.5, 1.2, 0.9);
      sound.playPop();
      this.boatSpeed *= -0.3;
    } else {
      this.boatSpeed = 0;
    }
    this.pedalPhase += (Math.abs(this.boatSpeed) * 1.3 + (fwd !== 0 ? 2.5 : 0)) * dt * 2;
    this.pos.y = WATER_Y + 0.2 + Math.sin(now / 1000 * 2.2) * 0.05;

    if (Math.abs(this.boatSpeed) > 1.5 && now - this.lastRippleAt > 220) {
      this.lastRippleAt = now;
      this.world.spawnRipple?.(this.pos.x - Math.sin(this.yaw) * 2.6, this.pos.z - Math.cos(this.yaw) * 2.6, 0.8 + Math.abs(this.boatSpeed) * 0.07, 1.2);
    }
    return Math.abs(this.boatSpeed) > 0.3 || fwd !== 0 || right !== 0;
  }

  updateRideVisibility() {
    this.world.boDuckBoat.visible = this.onBoat || (this.isBursting && this.burstRide === 'duck');
    this.world.boAvocadoSurf.visible = this.isBursting && this.burstRide === 'avocado';
    if (this.world.parkedDuckBoat) {
      this.world.parkedDuckBoat.visible = !this.onBoat && !(this.isBursting && this.burstRide === 'duck');
    }
  }

  setArrowKey(code, pressed) {
    if (pressed) {
      this.keysDown.add(code);
      this.isSitting = false;
      this.mode = 'free';
    } else {
      this.keysDown.delete(code);
    }
  }

  sitAt(x, z) {
    this.pos.x = x;
    this.pos.z = z;
    this.pos.y = getGroundHeight(x, z);
    this.velocity = 0;
    this.mode = 'free';
    this.isSitting = true;
    this.deactivateBurst();
    this.updateStatus('Đang ngồi nghỉ trên ghế đá...');
  }

  celebrate(durationMs = 950) {
    this.celebrateUntil = performance.now() + durationMs;
  }

  getBoScreenCoords() {
    const headWorld = new THREE.Vector3(this.pos.x, this.pos.y + 3.2, this.pos.z);
    return this.world.projectWorldToScreen(headWorld);
  }

  updateStatus(text) {
    if (text !== this.lastStatus) {
      this.lastStatus = text;
      this.onStatusChange?.(text, this.isBursting);
    }
  }

  lerpAngle(a, b, t) {
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * t;
  }

  tick(now) {
    const dt = Math.min(0.05, Math.max(0.008, (now - this.lastFrame) / 1000));
    const dtFactor = dt * 60;
    const elapsedSec = (now - this.startTime) / 1000;
    this.lastFrame = now;

    // Trim burst timestamps
    const cutoff = now - 1000;
    while (this.keyTimestamps.length && this.keyTimestamps[0] < cutoff) {
      this.keyTimestamps.shift();
    }
    if (this.isBursting && now > this.burstHoldUntil && this.keyTimestamps.length < 5) {
      this.deactivateBurst();
    }

    // Camera-relative free movement via Arrow keys / WASD
    let forwardInput = 0;
    let rightInput = 0;
    if (this.keysDown.has('ArrowUp') || this.keysDown.has('KeyW')) forwardInput += 1;
    if (this.keysDown.has('ArrowDown') || this.keysDown.has('KeyS')) forwardInput -= 1;
    if (this.keysDown.has('ArrowRight') || this.keysDown.has('KeyD')) rightInput += 1;
    if (this.keysDown.has('ArrowLeft') || this.keysDown.has('KeyA')) rightInput -= 1;

    let movingFree = false;
    if (this.onBoat) {
      movingFree = this.updateBoat(dt, forwardInput, rightInput, now);
    } else if (forwardInput !== 0 || rightInput !== 0) {
      const camDir = new THREE.Vector3();
      this.world.camera.getWorldDirection(camDir);
      camDir.y = 0;
      if (camDir.lengthSq() > 0.0001) camDir.normalize();
      const camRight = new THREE.Vector3(-camDir.z, 0, camDir.x);

      const move = new THREE.Vector3()
        .addScaledVector(camDir, forwardInput)
        .addScaledVector(camRight, rightInput)
        .normalize();

      const inWater = isWater(this.pos.x, this.pos.z);
      const speed = 13.5 * dt * (inWater ? 0.55 : 1);
      const nextX = Math.max(-92, Math.min(92, this.pos.x + move.x * speed));
      const nextZ = Math.max(-85, Math.min(85, this.pos.z + move.z * speed));
      this.pos.x = nextX;
      this.pos.z = nextZ;
      this.pos.y = getGroundHeight(nextX, nextZ);

      const targetYaw = Math.atan2(move.x, move.z);
      this.yaw = this.lerpAngle(this.yaw, targetYaw, Math.min(1, dt * 10));
      movingFree = true;
      this.mode = 'free';
      this.isSitting = false;
      sound.playStep();
    } else if (this.mode === 'returning') {
      const u = (this.targetReturnDist / this.trailLength) % 1;
      const targetPt = TRAIL_CURVE.getPointAt(u);
      const dx = targetPt.x - this.pos.x;
      const dz = targetPt.z - this.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 1.2) {
        this.distance = this.targetReturnDist;
        this.mode = 'trail';
      } else {
        const pull = Math.min(dist, (8 + this.velocity * 32) * dt);
        this.pos.x += (dx / dist) * pull;
        this.pos.z += (dz / dist) * pull;
        this.pos.y = getGroundHeight(this.pos.x, this.pos.z);
        this.yaw = this.lerpAngle(this.yaw, Math.atan2(dx, dz), Math.min(1, dt * 8));
      }
      this.velocity *= Math.pow(0.94, dtFactor);
      if (this.velocity < 0.004) this.velocity = 0;
    } else if (this.mode === 'trail') {
      if (this.velocity > 0.004) {
        const step = this.velocity * dtFactor * 0.92;
        this.distance = (this.distance + step) % this.trailLength;
        this.progressAccum += step;
        const u = this.distance / this.trailLength;
        const pt = TRAIL_CURVE.getPointAt(u);
        const tan = TRAIL_CURVE.getTangentAt(u);
        this.pos.set(pt.x, getGroundHeight(pt.x, pt.z), pt.z);
        const targetYaw = Math.atan2(tan.x, tan.z);
        this.yaw = this.lerpAngle(this.yaw, targetYaw, Math.min(1, dt * 8));

        if (this.progressAccum >= this.trailLength) {
          this.progressAccum -= this.trailLength;
          this.celebrate();
          this.onLapComplete?.();
        }
      }
      // Natural blueprint friction: v_{t+1} = v_t * 0.94
      this.velocity *= Math.pow(0.94, dtFactor);
      if (this.velocity < 0.004) this.velocity = 0;
    }

    // Swimming: standing in open water without the duck boat
    const wasSwimming = this.swimming;
    this.swimming = !this.onBoat && !this.isSitting && getGroundHeight(this.pos.x, this.pos.z) === 0 && isWater(this.pos.x, this.pos.z);
    if (this.swimming) {
      this.pos.y = WATER_Y + 0.05 + Math.sin(elapsedSec * 2.4) * 0.05;
      if (!wasSwimming) {
        for (let i = 0; i < 3; i++) this.world.spawnRipple?.(this.pos.x, this.pos.z, 1 + i * 0.35, 1.1 + i * 0.2);
        sound.playSplash?.();
      }
      if (movingFree && now - this.lastRippleAt > 380) {
        this.lastRippleAt = now;
        this.world.spawnRipple?.(this.pos.x, this.pos.z, 0.8, 1.2);
      }
    } else if (wasSwimming) {
      sound.playSplash?.();
    }

    // The rental duck drifts home when left alone far away
    if (!this.onBoat && this.world.duckSpot) {
      const away = Math.hypot(this.pos.x - this.world.duckSpot.x, this.pos.z - this.world.duckSpot.z) > 30
        && Math.hypot(this.world.duckSpot.x - DUCK_DOCK.x, this.world.duckSpot.z - DUCK_DOCK.z) > 1;
      if (away) {
        if (!this.duckAwaySince) this.duckAwaySince = now;
        else if (now - this.duckAwaySince > 20000) this.returnDuckToDock();
      } else {
        this.duckAwaySince = 0;
      }
    }

    // Apply transform & cozy squash-and-stretch animation to Bơ
    this.world.boRoot.position.copy(this.pos);
    this.world.boRoot.rotation.y = this.yaw;

    const movingSpeed = movingFree ? 1 : Math.min(1.8, this.velocity / this.vMax);
    let jumpOffset = 0;
    if (now < this.celebrateUntil) {
      const p = 1 - (this.celebrateUntil - now) / 950;
      jumpOffset = Math.abs(Math.sin(p * Math.PI * 2)) * 2.1;
    }

    this.world.boVisual.rotation.x = 0;
    this.world.boVisual.position.z = 0;
    if (this.onBoat) {
      this.world.boVisual.position.y = 1.45;
      this.world.boVisual.position.z = -0.25;
      this.world.boVisual.rotation.z = -rightInput * 0.07;
      this.world.boLegL.rotation.x = Math.sin(this.pedalPhase) * 0.9;
      this.world.boLegR.rotation.x = Math.sin(this.pedalPhase + Math.PI) * 0.9;
      this.world.boArmL.rotation.x = -0.7;
      this.world.boArmR.rotation.x = -0.7;
      this.world.boDuckBoat.position.y = -0.2 + Math.sin(this.pedalPhase * 0.5) * 0.02;
      this.world.boDuckBoat.rotation.z = Math.sin(elapsedSec * 1.4) * 0.025;
      this.world.boDuckBoat.userData.pedals?.forEach((w) => { w.rotation.x -= Math.abs(this.boatSpeed) * dt * 0.9; });
    } else if (this.swimming) {
      const ph = elapsedSec * (movingFree ? 7 : 3);
      this.world.boVisual.position.y = -1.05 + Math.sin(ph * 0.5) * 0.05;
      this.world.boVisual.rotation.x = movingFree ? 0.2 : 0.06;
      this.world.boVisual.rotation.z = Math.sin(ph) * 0.05;
      const sw = Math.sin(ph) * (movingFree ? 0.95 : 0.4);
      this.world.boArmL.rotation.x = -0.4 + sw;
      this.world.boArmR.rotation.x = -0.4 - sw;
      this.world.boLegL.rotation.x = -sw * 0.6;
      this.world.boLegR.rotation.x = sw * 0.6;
    } else if (this.isSitting) {
      this.world.boVisual.position.y = 0.25;
      this.world.boVisual.rotation.z = 0;
      this.world.boLegL.rotation.x = -1.1;
      this.world.boLegR.rotation.x = -1.1;
    } else if (movingSpeed > 0.05) {
      this.walkPhase += dt * (this.isBursting ? 15 : 9.5);
      this.world.boVisual.position.y = (this.isBursting ? 0.55 : Math.abs(Math.sin(this.walkPhase)) * 0.34) + jumpOffset;
      this.world.boVisual.rotation.z = Math.sin(this.walkPhase) * 0.07;
      const swing = Math.sin(this.walkPhase) * (this.isBursting ? 0.35 : 0.72);
      this.world.boLegL.rotation.x = swing;
      this.world.boLegR.rotation.x = -swing;
      this.world.boArmL.rotation.x = -swing * 0.75;
      this.world.boArmR.rotation.x = swing * 0.75;
    } else {
      const breath = Math.sin(elapsedSec * 2.2);
      this.world.boVisual.position.y = jumpOffset;
      this.world.boVisual.scale.set(1 + breath * 0.015, 1 - breath * 0.018, 1 + breath * 0.015);
      this.world.boVisual.rotation.z = 0;
      this.world.boLegL.rotation.x = 0;
      this.world.boLegR.rotation.x = 0;
      this.world.boArmL.rotation.x = 0;
      this.world.boArmR.rotation.x = 0;
    }

    // Emit 3D rainbow / splash puffs in burst mode
    if (this.isBursting && now - this.lastTrailEmit > 75) {
      this.lastTrailEmit = now;
      this.world.spawnTrailPuff(this.pos, this.burstRide);
    }

    // Gently return orbit offset back toward zero only when not dragging and walking along trail
    if (!this.dragging && (this.velocity > 0.05) && this.cameraMode === 'behind') {
      this.orbitYawOffset *= Math.pow(0.992, dtFactor);
    }

    // Smooth dual 3D camera chase
    // Portrait screens pull the camera back a little so Bơ and the scenery both stay in frame
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const portraitBoost = aspect < 1 ? 1 + Math.min(0.55, (1 - aspect) * 0.8) : 1;
    const baseDist = (this.cameraMode === 'behind' ? 13.4 : 24.5) * portraitBoost;
    const baseHeight = (this.cameraMode === 'behind' ? 6.6 : 18.2) * portraitBoost;
    const dist = baseDist * this.zoomScale;
    // Camera yaw follows Bơ's heading lazily and with a speed cap, so curves in the trail
    // no longer whip the view around (main cause of motion sickness).
    const targetCamYaw = this.yaw + Math.PI + this.orbitYawOffset;
    if (this.camYawState === undefined) this.camYawState = targetCamYaw;
    if (this.dragging) {
      this.camYawState = targetCamYaw; // direct control while the user orbits
    } else {
      let diff = targetCamYaw - this.camYawState;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      const follow = diff * (1 - Math.exp(-1.7 * dt));
      const maxStep = 0.7 * dt; // rad/s cap
      this.camYawState += Math.max(-maxStep, Math.min(maxStep, follow));
    }
    const camYaw = this.camYawState;
    const desiredCam = new THREE.Vector3(
      this.pos.x + Math.sin(camYaw) * dist,
      this.pos.y + Math.max(2.6, baseHeight * this.zoomScale + this.orbitPitchOffset * 12),
      this.pos.z + Math.cos(camYaw) * dist
    );
    const desiredLook = new THREE.Vector3(this.pos.x, this.pos.y + (this.cameraMode === 'behind' ? 3.4 : 2.0), this.pos.z);

    const smooth = 1 - Math.exp(-3.4 * dt);
    this.currentCamPos.lerp(desiredCam, smooth);
    this.currentLookAt.lerp(desiredLook, smooth);
    this.world.camera.position.copy(this.currentCamPos);
    this.world.camera.lookAt(this.currentLookAt);

    // Update 3D world environment & render frame
    this.world.updateEnvironment(dt, elapsedSec, this.pos);
    this.world.render();
    this.world.adaptQuality(dt);

    // Update live 3D-anchored floating letters trailing behind Bơ!
    for (let i = this.floatingItems.length - 1; i >= 0; i--) {
      const item = this.floatingItems[i];
      item.age += dt;
      if (item.age >= item.maxAge) {
        item.el.remove();
        this.floatingItems.splice(i, 1);
        continue;
      }
      const life = item.age / item.maxAge;
      item.worldPos.x += (item.vx + Math.sin(elapsedSec * 4 + item.phase) * 0.28) * dt;
      item.worldPos.y += item.vy * dt * (1 - life * 0.35);
      item.worldPos.z += item.vz * dt;

      const proj = this.world.projectWorldToScreen(item.worldPos);
      if (!proj.visible) {
        item.el.style.opacity = '0';
        continue;
      }
      const fadeIn = Math.min(1, life * 6);
      const fadeOut = life > 0.62 ? Math.max(0, 1 - (life - 0.62) / 0.38) : 1;
      const pop = life < 0.16 ? 0.65 + (life / 0.16) * 0.5 : 1.05 - life * 0.18;
      item.el.style.opacity = (fadeIn * fadeOut).toFixed(3);
      item.el.style.transform = `translate(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px) translate(-50%, -50%) scale(${(pop * item.scaleBase).toFixed(2)})`;
    }

    // Update 3D hug speech bubble position when hugging
    if (this.hugBubbleEl && !this.hugBubbleEl.classList.contains('hidden')) {
      const hp = this.world.projectWorldToScreen(new THREE.Vector3(this.pos.x, this.pos.y + 4.4, this.pos.z));
      this.hugBubbleEl.style.left = `${hp.x.toFixed(1)}px`;
      this.hugBubbleEl.style.top = `${hp.y.toFixed(1)}px`;
    }

    // Gentle status label (no WPM / judgmental metrics!)
    if (this.onBoat) {
      this.updateStatus('Đang đạp vịt thong dong trên Hồ Bảy Mẫu');
    } else if (this.swimming) {
      this.updateStatus('Bơ đang bơi chó giữa hồ, mát rượi!');
    } else if (this.isSitting) {
      this.updateStatus('Đang ngồi nghỉ trên ghế đá...');
    } else if (this.isBursting) {
      this.updateStatus(
        this.burstRide === 'duck'
          ? 'Đang đạp xe đạp vịt Hồ Bảy Mẫu cực sung!'
          : 'Đang lướt quả bơ khổng lồ cầu vồng!'
      );
    } else if (movingFree) {
      this.updateStatus('Đang tự do dạo khám phá công viên 3D');
    } else if (this.velocity > 0.16) {
      this.updateStatus('Bước đi thoăn thoắt, gió hồ mát rượi');
    } else if (this.velocity > 0.025) {
      this.updateStatus('Thong dong dạo bước bên Hồ Bảy Mẫu');
    } else {
      this.updateStatus('Đang đứng thở, ngắm mây trôi dịu nhẹ');
    }

    // Proximity to 6 stone benches
    let closest = null;
    let closestDist = 7.2;
    for (const b of BENCHES) {
      const d = Math.hypot(this.pos.x - b.x, this.pos.z - b.z);
      if (d < closestDist) {
        closestDist = d;
        closest = b;
      }
    }
    // Generic interaction spots (NPCs, pink tree, punching bag, food stall...)
    let bestSpot = null;
    let bestSpotDist = Infinity;
    for (const sp of this.world.spots || []) {
      const d = Math.hypot(this.pos.x - sp.x, this.pos.z - sp.z);
      if (d < sp.r && d < bestSpotDist) {
        bestSpotDist = d;
        bestSpot = sp;
      }
    }
    const benchWins = closest && (!bestSpot || closestDist <= bestSpotDist);
    const effBench = this.onBoat ? null : benchWins ? closest : null;
    const effSpot = this.onBoat ? null : benchWins ? null : bestSpot;

    const newId = effBench ? effBench.id : null;
    if (newId !== this.nearestBenchId) {
      this.nearestBenchId = newId;
      this.onBenchProximity?.(effBench);
    }
    const newSpotId = effSpot ? effSpot.id : null;
    if (newSpotId !== this.nearestSpotId) {
      this.nearestSpotId = newSpotId;
      this.onSpotProximity?.(effSpot);
    }

    this.rafId = requestAnimationFrame((t) => this.tick(t));
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}
