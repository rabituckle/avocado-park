// Tiệm Bơ Dạo Bước — Quầy xiên bẩn của Cô Xiên

import { sound } from './sound.js';
import { todayISO } from './storage.js';

export const FOODS = [
  { id: 'cavien', emoji: '🍢', name: 'Cá viên chiên', price: 1, line: 'Giòn rụm bên ngoài, dai dai bên trong. Chấm tương ớt là hết sảy!' },
  { id: 'xucxich', emoji: '🌭', name: 'Xúc xích nướng', price: 1, line: 'Nướng than hồng thơm lừng, nhớ thổi cho bớt nóng nha.' },
  { id: 'boviên', emoji: '🥩', name: 'Bò viên', price: 1, line: 'Bò viên nhúng nước sốt, ăn một xiên là nhớ tuổi thơ.' },
  { id: 'phomai', emoji: '🧀', name: 'Phô mai que', price: 2, line: 'Kéo sợi dài thượt! Bơ giữ chặt kẻo phô mai chảy xuống áo.' },
  { id: 'tomvien', emoji: '🍤', name: 'Tôm viên chiên', price: 2, line: 'Tôm viên vàng ươm, cắn một miếng nghe giòn tan.' },
  { id: 'khoai', emoji: '🥔', name: 'Khoai tây xoắn', price: 1, line: 'Xoắn tít như tâm trạng thứ Hai. Ăn xong là hết xoắn.' },
  { id: 'banhtrang', emoji: '🥗', name: 'Bánh tráng trộn', price: 1, line: 'Trộn đủ vị: chua, cay, mặn, ngọt. Giống đời, nhưng ngon hơn.' },
  { id: 'trátac', emoji: '🍹', name: 'Trà tắc mát lạnh', price: 1, line: 'Tắc chua chua, đá lạnh buốt. Uống xong tỉnh người liền.' },
];

const WAITING = [
  'Bơ ơi, ghé xiên bẩn nè! Hôm nay cô mới đổi dầu chiên mới, sạch bong nhé.',
  'Xiên nóng hổi đây! Ăn vừa phải thôi nhé Bơ, kẻo đau bụng.',
  'Hôm nay trời mát, ăn xiên là hợp lý nhất trần đời.',
];

export class StreetFood {
  constructor({ ui, world, getExtras, saveExtras, getCoins, spendCoin, onToast, onHearts, onCelebrate, spawnFoodFx }) {
    Object.assign(this, { ui, world, getExtras, saveExtras, getCoins, spendCoin, onToast, onHearts, onCelebrate, spawnFoodFx });
    this.modalId = 'modal-stall';
    this.build();
  }

  build() {
    this.modal = this.ui.createModal({
      id: this.modalId,
      title: '🍢 Quầy Xiên Bẩn Cô Xiên',
      wide: true,
      bodyHTML: `
        <div class="stall-head">
          <div class="stall-vendor" id="stall-vendor-line"></div>
          <div class="stall-status" id="stall-status"></div>
        </div>
        <div class="stall-grid" id="stall-grid"></div>
        <div class="text-soft" style="font-size:0.78rem; margin-top:8px;">Gợi ý: mỗi ngày xiên đầu tiên được Cô Xiên mời. Gõ "đói" trong ô chữ để được mời thêm một món.</div>`,
    });
    this.$ = (id) => this.modal.querySelector('#' + id);
  }

  state() {
    const ex = this.getExtras();
    const today = todayISO();
    if (!ex.food || ex.food.day !== today) {
      ex.food = { day: today, freeUsed: false, hungryTreat: false, eaten: 0, tried: ex.food?.tried || [] };
      this.saveExtras(ex);
    }
    return ex;
  }

  setHungry(on = true) {
    const ex = this.state();
    ex.food.hungryTreat = on;
    this.saveExtras(ex);
    if (this.world) this.world.stallHungryUntil = performance.now() + (on ? 120000 : 0);
  }

  open() {
    this.$('stall-vendor-line').textContent = WAITING[Math.floor(Math.random() * WAITING.length)];
    this.render();
    this.ui.openModal(this.modalId);
  }

  render() {
    const ex = this.state();
    const f = ex.food;
    const coins = this.getCoins();
    const freebies = (f.freeUsed ? 0 : 1) + (f.hungryTreat ? 1 : 0);
    this.$('stall-status').innerHTML =
      `🪙 <b>${coins}</b> xu · 🍽 Hôm nay Bơ đã ăn <b>${f.eaten}</b> món · Đã thử <b>${f.tried.length}/${FOODS.length}</b> loại` +
      (freebies ? ` · 🎁 Còn <b>${freebies}</b> lượt Cô mời` : '');
    const grid = this.$('stall-grid');
    grid.innerHTML = '';
    FOODS.forEach((food) => {
      const b = document.createElement('button');
      b.className = 'stall-item';
      const tried = f.tried.includes(food.id);
      b.innerHTML = `<span class="stall-emoji" aria-hidden="true">${food.emoji}</span><span class="stall-name">${food.name}</span><span class="stall-price">${freebies ? 'Cô mời' : food.price + ' xu'}${tried ? ' · ✓' : ''}</span>`;
      b.addEventListener('click', () => this.eat(food));
      grid.appendChild(b);
    });
  }

  eat(food) {
    const ex = this.state();
    const f = ex.food;
    let free = false;
    if (f.hungryTreat) { f.hungryTreat = false; free = true; }
    else if (!f.freeUsed) { f.freeUsed = true; free = true; }
    if (!free) {
      if (this.getCoins() < food.price) {
        this.onToast?.('Bơ chưa đủ xu rồi. Đi dạo thêm vòng hồ hoặc hứng hoa để kiếm xu nhé!');
        return;
      }
      this.spendCoin(food.price);
    }
    f.eaten += 1;
    if (!f.tried.includes(food.id)) {
      f.tried.push(food.id);
      if (f.tried.length === FOODS.length) {
        this.onToast?.('🏅 Bơ đã thử đủ mọi món xiên bẩn! Cô Xiên tặng huy hiệu Sành Ăn.', true);
        this.onCelebrate?.();
      }
    }
    this.saveExtras(ex);
    if (this.world) this.world.stallHungryUntil = 0;
    sound.playCrunch();
    this.world?.boChew?.(2200);
    this.spawnFoodFx?.(food.emoji);
    this.onHearts?.(4);
    this.$('stall-vendor-line').textContent = food.line;
    if (f.eaten === 5) {
      this.$('stall-vendor-line').textContent = 'Năm món rồi đó Bơ. Nghỉ một chút uống nước nhé, no là quan trọng nhất.';
    }
    this.render();
  }
}
