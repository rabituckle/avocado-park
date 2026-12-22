// Tiệm Bơ Dạo Bước — Góc Hý Hoáy (Canvas Sketchpad + Polaroid Export)

import { sound } from './sound.js';
import { formatDateVN, todayISO } from './storage.js';

const PASTEL_PALETTE = [
  '#4A4238', // Nâu cà phê
  '#7A9D7E', // Xanh lá bơ
  '#A6C99E', // Matcha non
  '#E8A598', // Hồng má đào
  '#E28A8A', // San hô dịu
  '#F2C97D', // Vàng nắng chiều
  '#94C5C5', // Xanh hồ Bảy Mẫu
  '#B8D4E8', // Xanh trời pastel
  '#C7B9D9', // Tím oải hương
  '#B68F72', // Nâu hạt bơ
];

export class Sketchpad {
  constructor({ onSaveDoodle, onToast }) {
    this.onSaveDoodle = onSaveDoodle;
    this.onToast = onToast;

    this.canvas = document.getElementById('sketch-canvas');
    this.ctx = this.canvas?.getContext('2d');
    this.tool = 'pencil';
    this.color = PASTEL_PALETTE[0];
    this.size = 6;
    this.drawing = false;
    this.lastX = 0;
    this.lastY = 0;
    this.history = [];

    this.init();
  }

  init() {
    if (!this.canvas || !this.ctx) return;
    this.fillBackground();
    this.pushHistory();
    this.renderSwatches();
    this.bindEvents();
  }

  fillBackground() {
    this.ctx.save();
    this.ctx.globalAlpha = 1;
    this.ctx.fillStyle = '#FFFDF8';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();
  }

  renderSwatches() {
    const wrap = document.getElementById('sketch-colors');
    if (!wrap) return;
    wrap.innerHTML = PASTEL_PALETTE.map(
      (hex, i) => `<button type="button" class="color-swatch ${i === 0 ? 'active' : ''}" data-color="${hex}" style="background:${hex};" aria-label="Màu ${hex}"></button>`
    ).join('');
    wrap.querySelectorAll('.color-swatch').forEach((btn) => {
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('.color-swatch').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.color = btn.dataset.color;
        if (this.tool === 'eraser') this.setTool('pencil');
      });
    });
  }

  setTool(tool) {
    this.tool = tool;
    document.querySelectorAll('#sketch-tools [data-tool]').forEach((b) => {
      b.classList.toggle('active', b.dataset.tool === tool);
    });
  }

  bindEvents() {
    document.querySelectorAll('#sketch-tools [data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => this.setTool(btn.dataset.tool));
    });

    document.getElementById('sketch-size')?.addEventListener('input', (e) => {
      this.size = Number(e.target.value);
    });

    document.getElementById('sketch-undo')?.addEventListener('click', () => this.undo());
    document.getElementById('sketch-clear')?.addEventListener('click', () => {
      this.fillBackground();
      this.pushHistory();
      sound.playPop();
    });

    document.getElementById('sketch-save-journal')?.addEventListener('click', () => {
      const dataUrl = this.exportPolaroidDataURL();
      this.onSaveDoodle?.(dataUrl);
      sound.playChime();
      this.onToast?.('💌 Đã đính bức tranh Polaroid vào trang Sổ Tay phiên này!');
    });

    document.getElementById('sketch-export-polaroid')?.addEventListener('click', () => {
      this.downloadPolaroid();
    });

    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
        y: ((e.clientY - rect.top) / rect.height) * this.canvas.height,
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.canvas.setPointerCapture(e.pointerId);
      const p = getPos(e);
      this.drawing = true;
      this.lastX = p.x;
      this.lastY = p.y;
      this.strokeTo(p.x + 0.1, p.y + 0.1);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.drawing) return;
      e.preventDefault();
      const p = getPos(e);
      this.strokeTo(p.x, p.y);
      this.lastX = p.x;
      this.lastY = p.y;
    });

    const finish = () => {
      if (!this.drawing) return;
      this.drawing = false;
      this.pushHistory();
    };
    this.canvas.addEventListener('pointerup', finish);
    this.canvas.addEventListener('pointercancel', finish);
    this.canvas.addEventListener('pointerleave', finish);
  }

  strokeTo(x, y) {
    const ctx = this.ctx;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (this.tool === 'eraser') {
      ctx.strokeStyle = '#FFFDF8';
      ctx.globalAlpha = 1;
      ctx.lineWidth = this.size * 2.4;
    } else if (this.tool === 'pencil') {
      ctx.strokeStyle = this.color;
      ctx.globalAlpha = 0.86;
      ctx.lineWidth = Math.max(1.5, this.size * 0.65);
    } else if (this.tool === 'marker') {
      ctx.strokeStyle = this.color;
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = this.size * 1.4;
    } else if (this.tool === 'watercolor') {
      ctx.strokeStyle = this.color;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = this.size * 2.8;
    }

    ctx.beginPath();
    ctx.moveTo(this.lastX, this.lastY);
    ctx.lineTo(x, y);
    ctx.stroke();

    if (this.tool === 'watercolor') {
      // Soft halo dab for cozy watercolor bleed
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(x, y, this.size * 1.65, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  pushHistory() {
    if (this.history.length >= 25) this.history.shift();
    this.history.push(this.canvas.toDataURL('image/png'));
  }

  undo() {
    if (this.history.length <= 1) return;
    this.history.pop();
    const prev = this.history[this.history.length - 1];
    const img = new Image();
    img.onload = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(img, 0, 0);
    };
    img.src = prev;
  }

  exportPolaroidDataURL() {
    const padX = 28;
    const padTop = 28;
    const padBottom = 86;
    const out = document.createElement('canvas');
    out.width = this.canvas.width + padX * 2;
    out.height = this.canvas.height + padTop + padBottom;
    const c = out.getContext('2d');

    // Warm cream polaroid frame
    c.fillStyle = '#FFFDF9';
    c.fillRect(0, 0, out.width, out.height);
    c.strokeStyle = 'rgba(74,66,56,0.12)';
    c.lineWidth = 2;
    c.strokeRect(1, 1, out.width - 2, out.height - 2);

    // Artwork + delicate inner border
    c.drawImage(this.canvas, padX, padTop);
    c.strokeStyle = 'rgba(74,66,56,0.08)';
    c.lineWidth = 1.5;
    c.strokeRect(padX, padTop, this.canvas.width, this.canvas.height);

    // Cute avocado stamp on bottom-left
    c.save();
    c.translate(padX + 26, out.height - 43);
    c.fillStyle = '#6E9572';
    c.beginPath();
    c.ellipse(0, 0, 13, 17, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#EEF4C9';
    c.beginPath();
    c.ellipse(0, 0.5, 9.5, 13, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#9C6B4E';
    c.beginPath();
    c.arc(0, 4.5, 4.8, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Handwritten caption & date stamp
    c.fillStyle = '#4A4238';
    c.font = '600 26px "Patrick Hand", "Quicksand", sans-serif';
    c.fillText('Tiệm Bơ Dạo Bước • Avocado Park', padX + 52, out.height - 44);

    c.fillStyle = '#8C7F70';
    c.font = '500 18px "Quicksand", sans-serif';
    c.fillText(formatDateVN(todayISO()), padX + 52, out.height - 20);

    return out.toDataURL('image/png');
  }

  downloadPolaroid() {
    const url = this.exportPolaroidDataURL();
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiem-bo-polaroid-${todayISO()}.png`;
    a.click();
    sound.playChime();
    this.onToast?.('📸 Đã tải khung ảnh Polaroid về máy rồi!');
  }
}

