// Tiệm Bơ Dạo Bước — Tự vẽ trang phục (họa tiết lưng áo) cho Bơ

import { sound } from './sound.js';

const COLORS = ['#F5A9BF', '#E8A598', '#F2C97D', '#9DBE96', '#7A9D7E', '#B8D8D8', '#8FB7E0', '#C7B9D9', '#FFFFFF', '#4A4238'];
const STAMPS = ['⭐', '♥', '🌸', '🍀', '🐱', '☁️', '🍓', '🎵'];

export class CostumeStudio {
  constructor({ ui, world, getExtras, saveExtras, onToast, onHearts }) {
    Object.assign(this, { ui, world, getExtras, saveExtras, onToast, onHearts });
    this.modalId = 'modal-costume';
    this.color = COLORS[0];
    this.size = 8;
    this.tool = 'brush';
    this.stamp = STAMPS[0];
    this.drawing = false;
    this.build();
    const saved = this.getExtras().costume;
    if (saved) this.world?.setCostume?.(saved);
  }

  build() {
    this.modal = this.ui.createModal({
      id: this.modalId,
      title: '🖌 Tự Vẽ Áo Cho Bơ',
      wide: true,
      bodyHTML: `
        <p class="text-soft" style="margin:0 0 8px; font-size:0.84rem;">Vẽ họa tiết lên lưng áo của Bơ. Khi đi dạo (góc nhìn từ phía sau), Bơ sẽ mặc áo bạn vừa vẽ.</p>
        <div class="cs-layout">
          <div class="cs-canvas-wrap">
            <canvas id="cs-canvas" width="460" height="350" aria-label="Bảng vẽ áo cho Bơ"></canvas>
          </div>
          <div class="cs-tools">
            <div class="cs-row" role="group" aria-label="Công cụ">
              <button class="chip-btn active" data-tool="brush">🖌 Bút</button>
              <button class="chip-btn" data-tool="stamp">⭐ Tem</button>
              <button class="chip-btn" data-tool="eraser">🧽 Tẩy</button>
            </div>
            <div class="cs-row" id="cs-colors" role="group" aria-label="Màu"></div>
            <label class="cs-row">Cỡ nét <input type="range" id="cs-size" min="3" max="28" value="8" aria-label="Cỡ nét" /></label>
            <div class="cs-row" id="cs-stamps" role="group" aria-label="Tem"></div>
            <div class="cs-row">
              <button class="pill-btn" id="cs-bg">🎨 Tô nền áo</button>
              <button class="pill-btn" id="cs-clear">🗑 Xóa hết</button>
            </div>
            <div class="cs-row">
              <button class="pill-btn accent" id="cs-save">✅ Lưu & mặc cho Bơ</button>
              <button class="pill-btn" id="cs-off">👕 Cởi áo</button>
            </div>
          </div>
        </div>`,
    });
    this.$ = (id) => this.modal.querySelector('#' + id);
    this.canvas = this.$('cs-canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: false });
    this.canvas.style.touchAction = 'none';

    const colors = this.$('cs-colors');
    COLORS.forEach((c, i) => {
      const b = document.createElement('button');
      b.className = 'cs-swatch' + (i === 0 ? ' active' : '');
      b.style.background = c;
      b.setAttribute('aria-label', `Màu ${c}`);
      b.addEventListener('click', () => {
        this.color = c;
        if (this.tool === 'eraser') this.setTool('brush');
        colors.querySelectorAll('.cs-swatch').forEach((x) => x.classList.toggle('active', x === b));
      });
      colors.appendChild(b);
    });
    const stamps = this.$('cs-stamps');
    STAMPS.forEach((s, i) => {
      const b = document.createElement('button');
      b.className = 'cs-stamp' + (i === 0 ? ' active' : '');
      b.textContent = s;
      b.setAttribute('aria-label', `Tem ${s}`);
      b.addEventListener('click', () => {
        this.stamp = s;
        this.setTool('stamp');
        stamps.querySelectorAll('.cs-stamp').forEach((x) => x.classList.toggle('active', x === b));
      });
      stamps.appendChild(b);
    });
    this.modal.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => this.setTool(b.dataset.tool)));
    this.$('cs-size').addEventListener('input', (e) => { this.size = Number(e.target.value); });
    this.$('cs-clear').addEventListener('click', () => { this.paintGuide(); });
    this.$('cs-bg').addEventListener('click', () => {
      this.ctx.save();
      this.ctx.globalCompositeOperation = 'destination-over';
      this.ctx.fillStyle = this.color;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.restore();
    });
    this.$('cs-save').addEventListener('click', () => this.save());
    this.$('cs-off').addEventListener('click', () => this.takeOff());

    const pos = (e) => {
      const r = this.canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * this.canvas.width, y: ((e.clientY - r.top) / r.height) * this.canvas.height };
    };
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture?.(e.pointerId);
      const p = pos(e);
      if (this.tool === 'stamp') {
        this.ctx.font = `${Math.max(28, this.size * 4)}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = this.color;
        this.ctx.fillText(this.stamp, p.x, p.y);
        sound.playPop();
        return;
      }
      this.drawing = true;
      this.last = p;
      this.dot(p);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      const p = pos(e);
      this.line(this.last, p);
      this.last = p;
    });
    const end = () => { this.drawing = false; };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);

    this.paintGuide();
    const saved = this.getExtras().costume;
    if (saved) {
      const img = new Image();
      img.onload = () => this.ctx.drawImage(img, 0, 0, this.canvas.width, this.canvas.height);
      img.src = saved;
    }
  }

  setTool(t) {
    this.tool = t;
    this.modal.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === t));
  }

  paintGuide() {
    // Transparent canvas; the checkerboard + guide live in CSS so they never get baked into the texture.
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  stroke() {
    this.ctx.globalCompositeOperation = this.tool === 'eraser' ? 'destination-out' : 'source-over';
    this.ctx.strokeStyle = this.color;
    this.ctx.fillStyle = this.color;
    this.ctx.lineWidth = this.size;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
  }

  dot(p) {
    this.stroke();
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, this.size / 2, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.globalCompositeOperation = 'source-over';
  }

  line(a, b) {
    this.stroke();
    this.ctx.beginPath();
    this.ctx.moveTo(a.x, a.y);
    this.ctx.lineTo(b.x, b.y);
    this.ctx.stroke();
    this.ctx.globalCompositeOperation = 'source-over';
  }

  open() {
    this.ui.openModal(this.modalId);
  }

  save() {
    // Downscale to keep localStorage small
    const out = document.createElement('canvas');
    out.width = 360;
    out.height = 274;
    out.getContext('2d').drawImage(this.canvas, 0, 0, out.width, out.height);
    const url = out.toDataURL('image/png');
    const ex = this.getExtras();
    ex.costume = url;
    const ok = this.saveExtras(ex);
    this.world?.setCostume?.(url);
    sound.playChime();
    this.onHearts?.(6);
    this.onToast?.(ok === false ? 'Bơ đã mặc áo mới, nhưng trình duyệt không lưu được để dùng lần sau.' : '👕 Bơ đã mặc áo bạn vẽ! Quay camera ra sau lưng Bơ để ngắm nhé.', true);
    this.ui.closeModal(this.modalId);
  }

  takeOff() {
    const ex = this.getExtras();
    delete ex.costume;
    this.saveExtras(ex);
    this.world?.setCostume?.(null);
    this.paintGuide();
    this.onToast?.('Bơ đã cởi áo, nhẹ người hơn rồi.');
  }
}
