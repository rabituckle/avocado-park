// Tiệm Bơ Dạo Bước — Minigame: Hứng cánh hoa (Cây Hồng) và Đấm bao cát xả stress

import { sound } from './sound.js';
import { todayISO } from './storage.js';

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// =============================================================== PETAL CATCH
export class PetalCatchGame {
  constructor({ ui, world, getExtras, saveExtras, earnCoin, onToast, onHearts }) {
    Object.assign(this, { ui, world, getExtras, saveExtras, earnCoin, onToast, onHearts });
    this.modalId = 'modal-petals';
    this.running = false;
    this.build();
  }

  build() {
    this.modal = this.ui.createModal({
      id: this.modalId,
      title: '🌸 Hứng Cánh Hoa Cây Hồng',
      wide: true,
      bodyHTML: `
        <div class="mg-stats">
          <span>⏱ <b id="pc-time">30</b>s</span>
          <span>🌸 <b id="pc-score">0</b></span>
          <span>🔥 Combo <b id="pc-combo">0</b></span>
          <span class="text-soft">Kỷ lục: <b id="pc-best">0</b></span>
        </div>
        <div class="mg-canvas-wrap"><canvas id="pc-canvas" width="520" height="440" aria-label="Khu vực hứng cánh hoa. Di chuột, kéo ngón tay hoặc dùng phím mũi tên trái phải để di chuyển giỏ."></canvas>
          <div class="mg-overlay" id="pc-overlay">
            <div class="mg-overlay-card">
              <div style="font-size:2rem">🧺🌸</div>
              <p id="pc-msg">Kéo giỏ (hoặc dùng phím ← →) để hứng cánh hoa hồng. Cánh vàng +3 điểm. Tránh lá khô nhé, chúng làm mất combo.</p>
              <button class="pill-btn accent" id="pc-start">▶ Bắt đầu</button>
            </div>
          </div>
        </div>`,
    });
    this.$ = (id) => this.modal.querySelector('#' + id);
    this.canvas = this.$('pc-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.$('pc-start').addEventListener('click', () => this.start());
    this.modal.addEventListener('modal-closed', () => this.stop());

    const toX = (clientX) => {
      const r = this.canvas.getBoundingClientRect();
      return ((clientX - r.left) / r.width) * this.canvas.width;
    };
    this.canvas.addEventListener('pointermove', (e) => { this.targetX = toX(e.clientX); });
    this.canvas.addEventListener('pointerdown', (e) => { this.targetX = toX(e.clientX); });
    this.canvas.style.touchAction = 'none';
    this.keys = new Set();
    this.modal.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') { this.keys.add('L'); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'd') { this.keys.add('R'); e.preventDefault(); }
    });
    this.modal.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') this.keys.delete('L');
      if (e.key === 'ArrowRight' || e.key === 'd') this.keys.delete('R');
    });
  }

  open() {
    const best = this.getExtras().petalBest || 0;
    this.$('pc-best').textContent = best;
    this.$('pc-overlay').classList.remove('hidden');
    this.drawIdle();
    this.ui.openModal(this.modalId);
  }

  start() {
    this.score = 0;
    this.combo = 0;
    this.timeLeft = 30;
    this.items = [];
    this.spawnAcc = 0;
    this.basketX = this.canvas.width / 2;
    this.targetX = this.basketX;
    this.last = performance.now();
    this.running = true;
    this.$('pc-overlay').classList.add('hidden');
    this.canvas.focus?.();
    this.world?.petalBurst?.(30);
    sound.playChime();
    const loop = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.update(dt);
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.keys.clear();
  }

  update(dt) {
    const W = this.canvas.width;
    if (this.keys.has('L')) this.targetX -= 360 * dt;
    if (this.keys.has('R')) this.targetX += 360 * dt;
    this.targetX = Math.max(40, Math.min(W - 40, this.targetX));
    this.basketX += (this.targetX - this.basketX) * Math.min(1, dt * 14);

    this.timeLeft -= dt;
    this.$('pc-time').textContent = Math.max(0, Math.ceil(this.timeLeft));
    if (this.timeLeft <= 0) {
      this.finish();
      return;
    }

    const intensity = 1 + (30 - this.timeLeft) / 30; // spawns faster over time
    this.spawnAcc += dt * 2.2 * intensity;
    while (this.spawnAcc >= 1) {
      this.spawnAcc -= 1;
      const r = Math.random();
      this.items.push({
        x: 30 + Math.random() * (W - 60),
        y: -20,
        vy: 90 + Math.random() * 90 + (30 - this.timeLeft) * 2.5,
        sway: Math.random() * 6,
        rot: Math.random() * 6,
        kind: r < 0.1 ? 'gold' : r < 0.22 ? 'leaf' : 'petal',
      });
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.y += it.vy * dt;
      it.x += Math.sin(it.y * 0.025 + it.sway) * 38 * dt;
      it.rot += dt * 2;
      const catchY = this.canvas.height - 62;
      if (it.y > catchY && it.y < catchY + 28 && Math.abs(it.x - this.basketX) < 46) {
        this.items.splice(i, 1);
        if (it.kind === 'leaf') {
          this.combo = 0;
          sound.playPop();
        } else {
          this.combo += 1;
          const gain = (it.kind === 'gold' ? 3 : 1) * (1 + Math.floor(this.combo / 5));
          this.score += gain;
          if (it.kind === 'gold') sound.playCoin();
          else if (this.combo % 3 === 0) sound.playPop();
        }
        this.$('pc-score').textContent = this.score;
        this.$('pc-combo').textContent = this.combo;
      } else if (it.y > this.canvas.height + 20) {
        this.items.splice(i, 1);
        if (it.kind !== 'leaf') {
          this.combo = 0;
          this.$('pc-combo').textContent = 0;
        }
      }
    }
  }

  drawPetal(ctx, x, y, rot, gold) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = gold ? '#F7D27A' : '#F5A9BF';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gold ? '#FFF0B8' : '#FBD1DD';
    ctx.beginPath();
    ctx.ellipse(-2, -3, 3.4, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    if (gold) {
      ctx.strokeStyle = '#FFF6D0';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawLeaf(ctx, x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = '#B88A55';
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.quadraticCurveTo(12, 0, 0, 14); ctx.quadraticCurveTo(-12, 0, 0, -14);
    ctx.fill();
    ctx.strokeStyle = '#8c6639';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
    ctx.restore();
  }

  drawBackground(ctx) {
    const { width: W, height: H } = this.canvas;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FDEDF1');
    g.addColorStop(1, '#F6DCE4');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // canopy
    ctx.fillStyle = '#F9C4D2';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(30 + i * 58, 8 + (i % 2) * 14, 44, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#C9E3C3';
    ctx.fillRect(0, H - 24, W, 24);
  }

  drawBasket(ctx) {
    const x = this.basketX;
    const y = this.canvas.height - 56;
    ctx.fillStyle = '#C99A6C';
    ctx.beginPath();
    ctx.moveTo(x - 46, y); ctx.lineTo(x + 46, y); ctx.lineTo(x + 34, y + 30); ctx.lineTo(x - 34, y + 30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#A97C50';
    ctx.lineWidth = 2;
    for (let i = -30; i <= 30; i += 15) {
      ctx.beginPath(); ctx.moveTo(x + i, y + 2); ctx.lineTo(x + i * 0.75, y + 28); ctx.stroke();
    }
    ctx.fillStyle = '#7A9D7E';
    ctx.beginPath(); ctx.ellipse(x, y - 8, 20, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#EEF3C9';
    ctx.beginPath(); ctx.ellipse(x, y - 4, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3A332D';
    ctx.beginPath(); ctx.arc(x - 5, y - 8, 2.2, 0, 6.3); ctx.arc(x + 5, y - 8, 2.2, 0, 6.3); ctx.fill();
  }

  draw() {
    const ctx = this.ctx;
    this.drawBackground(ctx);
    this.items.forEach((it) => {
      if (it.kind === 'leaf') this.drawLeaf(ctx, it.x, it.y, it.rot);
      else this.drawPetal(ctx, it.x, it.y, it.rot, it.kind === 'gold');
    });
    this.drawBasket(ctx);
  }

  drawIdle() {
    this.items = [];
    this.basketX = this.canvas.width / 2;
    this.drawBackground(this.ctx);
    this.drawBasket(this.ctx);
  }

  finish() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    const ex = this.getExtras();
    const prevBest = ex.petalBest || 0;
    const newBest = this.score > prevBest;
    if (newBest) ex.petalBest = this.score;

    // Thưởng xu có giới hạn mỗi ngày để không farm
    const today = todayISO();
    if (ex.petalDay !== today) { ex.petalDay = today; ex.petalCoinsToday = 0; }
    const want = Math.min(3, Math.floor(this.score / 15));
    const gain = Math.max(0, Math.min(want, 6 - (ex.petalCoinsToday || 0)));
    ex.petalCoinsToday = (ex.petalCoinsToday || 0) + gain;
    this.saveExtras(ex);

    this.$('pc-best').textContent = ex.petalBest || 0;
    this.$('pc-msg').innerHTML =
      `Hết giờ! Bơ hứng được <b>${this.score}</b> điểm${newBest ? ' (kỷ lục mới!)' : ''}.` +
      (gain ? ` Thưởng <b>${gain} xu</b>.` : want ? ' Hôm nay Bơ đã nhận đủ xu từ cây hồng rồi, mai quay lại nhé.' : ' Đạt 15 điểm trở lên sẽ có xu thưởng.');
    this.$('pc-start').textContent = '↻ Chơi lại';
    this.$('pc-overlay').classList.remove('hidden');
    this.world?.petalBurst?.(5);
    sound.playChime();
    this.onHearts?.(Math.min(10, Math.ceil(this.score / 8)));
    if (gain) this.earnCoin?.(gain, 'Hứng cánh hoa');
  }
}

// =============================================================== PUNCH BAG
const POW_WORDS = ['BỐP!', 'ĐÙNG!', 'BỊCH!', 'HẾT NƯỚC CHẤM!', 'PẶC!', 'BÙM!'];

export class PunchBagGame {
  constructor({ ui, world, getExtras, saveExtras, earnCoin, onToast, onHearts, onCelebrate }) {
    Object.assign(this, { ui, world, getExtras, saveExtras, earnCoin, onToast, onHearts, onCelebrate });
    this.modalId = 'modal-punch';
    this.stress = 100;
    this.combo = 0;
    this.lastHit = 0;
    this.hits = 0;
    this.build();
  }

  build() {
    this.modal = this.ui.createModal({
      id: this.modalId,
      title: '🥊 Sân Xả Stress',
      bodyHTML: `
        <p class="text-soft" style="margin:0 0 8px; font-size:0.85rem;">Viết thứ đang làm Bơ bực lên bao cát, rồi đấm cho nhẹ người. Bao cát không đau, và chữ này không được lưu lại.</p>
        <input class="soft-input" id="pb-label" maxlength="14" placeholder="Ví dụ: deadline, ngủ muộn..." aria-label="Thứ làm bạn bực" />
        <div class="pb-meter" aria-label="Mức stress"><div class="pb-meter-fill" id="pb-fill"></div><span id="pb-meter-text">Stress 100%</span></div>
        <div class="pb-stage" id="pb-stage">
          <button class="pb-bag" id="pb-bag" aria-label="Đấm bao cát (hoặc nhấn phím Space)">
            <span class="pb-bag-label" id="pb-bag-label">STRESS</span>
          </button>
          <div class="pb-fx" id="pb-fx" aria-hidden="true"></div>
        </div>
        <div class="mg-stats"><span>🔥 Combo <b id="pb-combo">0</b></span><span>👊 Cú đấm <b id="pb-hits">0</b></span></div>
        <div class="npc-actions"><button class="pill-btn" id="pb-breathe">🌬 Hít thở sâu (hồi lại)</button></div>
        <div class="text-hand" id="pb-msg" style="min-height:28px; text-align:center; color:var(--accent-avocado-dark); font-size:1.2rem;"></div>`,
    });
    this.$ = (id) => this.modal.querySelector('#' + id);
    this.$('pb-bag').addEventListener('click', () => this.hit());
    this.$('pb-label').addEventListener('input', (e) => {
      const v = e.target.value.trim() || 'STRESS';
      this.$('pb-bag-label').textContent = v;
      this.world?.punchBag?.setLabel(v);
    });
    this.$('pb-breathe').addEventListener('click', () => this.reset(true));
    this.modal.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        this.hit();
      }
    });
    this.modal.addEventListener('modal-closed', () => {
      this.$('pb-label').value = '';
      this.$('pb-bag-label').textContent = 'STRESS';
      this.world?.punchBag?.setLabel('STRESS');
    });
  }

  open() {
    this.reset(false);
    this.ui.openModal(this.modalId);
  }

  reset(breathe) {
    this.stress = 100;
    this.combo = 0;
    this.hits = 0;
    this.render();
    this.$('pb-msg').textContent = breathe ? 'Hít vào… thở ra… Bơ làm tốt lắm.' : '';
    if (breathe) { sound.playChime(); this.onHearts?.(4); }
  }

  render() {
    this.$('pb-fill').style.width = `${this.stress}%`;
    this.$('pb-meter-text').textContent = `Stress ${Math.round(this.stress)}%`;
    this.$('pb-combo').textContent = this.combo;
    this.$('pb-hits').textContent = this.hits;
  }

  hit() {
    if (this.stress <= 0) return;
    const now = performance.now();
    this.combo = now - this.lastHit < 650 ? this.combo + 1 : 1;
    this.lastHit = now;
    this.hits += 1;
    const power = Math.min(2.2, 1 + this.combo * 0.07);
    this.stress = Math.max(0, this.stress - (2.4 + Math.random() * 2.4) * power);
    sound.playPunch(power);
    this.world?.punchBag?.hit(power);

    const bag = this.$('pb-bag');
    if (!reduceMotion()) {
      bag.classList.remove('hit');
      void bag.offsetWidth;
      bag.classList.add('hit');
      const fx = document.createElement('div');
      fx.className = 'pb-pow';
      fx.textContent = POW_WORDS[Math.floor(Math.random() * POW_WORDS.length)];
      fx.style.left = `${30 + Math.random() * 40}%`;
      fx.style.setProperty('--r', `${(Math.random() - 0.5) * 24}deg`);
      this.$('pb-fx').appendChild(fx);
      setTimeout(() => fx.remove(), 700);
    }
    this.render();

    if (this.stress <= 0) {
      this.finish();
    }
  }

  finish() {
    this.$('pb-msg').textContent = 'Xả xong rồi! Nhẹ người chưa Bơ? Uống ngụm nước nhé.';
    this.onHearts?.(10);
    this.onCelebrate?.();
    const ex = this.getExtras();
    const now = Date.now();
    if (!ex.punchRewardAt || now - ex.punchRewardAt > 10 * 60 * 1000) {
      ex.punchRewardAt = now;
      this.saveExtras(ex);
      this.earnCoin?.(2, 'Xả stress thành công');
    }
  }
}
