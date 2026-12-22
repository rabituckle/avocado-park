// Tiệm Bơ Dạo Bước — Pastel Gachapon Machine & Chibi Wardrobe

import { renderAvocadoCharacterSVG } from './avocado-svg.js';
import { sound } from './sound.js';

export const WARDROBE_ITEMS = [
  { id: 'default', name: 'Chồi non xanh', desc: 'Quả bơ mộc mạc, dịu dàng nhất.', rarity: 'Khởi đầu' },
  { id: 'avocado_backpack', name: 'Ba lô quả bơ', desc: 'Một bé bơ tí hon luôn đi sau lưng cổ vũ.', rarity: 'Khởi đầu' },
  { id: 'bunny_ears', name: 'Mũ tai thỏ', desc: 'Tai thỏ bông mềm xỉu, rung rinh theo nhịp bước.', rarity: 'Đáng yêu' },
  { id: 'duck_hat', name: 'Vịt vàng đội đầu', desc: 'Chú vịt Hồ Bảy Mẫu ngủ gật trên đỉnh đầu.', rarity: 'Vô tri' },
  { id: 'sunglasses', name: 'Kính râm ngầu lòi', desc: 'Che nắng gắt, thêm 100 điểm bình thản.', rarity: 'Cực ngầu' },
  { id: 'cozy_scarf', name: 'Khăn choàng ấm áp', desc: 'Dệt từ len màu má đào cho ngày nhiều mây.', rarity: 'Ấm áp' },
  { id: 'cute_sign', name: 'Biển "Hôm nay tui rất xinh"', desc: 'Cầm đi khắp công viên nhắc mình thật đáng yêu.', rarity: 'Bí mật' },
  { id: 'flower_crown', name: 'Vòng hoa công viên', desc: 'Kết từ hoa giấy hồng và hoa cúc trắng ven hồ.', rarity: 'Mộng mơ' },
  { id: 'beret_hat', name: 'Mũ nồi họa sĩ', desc: 'Đội lên là thấy muốn ra Góc Hý Hoáy liền.', rarity: 'Nghệ sĩ' },
];

export function renderGachaponMachineSVG() {
  return `
    <svg id="gacha-svg" width="210" height="220" viewBox="0 0 180 190" role="img" aria-label="Máy gắp thú pastel">
      <!-- Shadow -->
      <ellipse cx="90" cy="178" rx="58" ry="9" fill="rgba(74,66,56,0.12)"/>
      <!-- Base -->
      <rect x="34" y="96" width="112" height="80" rx="18" fill="#F4C6BE" stroke="#D18E83" stroke-width="2.5"/>
      <rect x="44" y="106" width="92" height="18" rx="7" fill="#FFF8EE" stroke="#E0B6AC" stroke-width="1.2"/>
      <text x="90" y="119" text-anchor="middle" font-family="Quicksand, sans-serif" font-size="9" font-weight="700" fill="#7D544B">GACHAPON BƠ</text>
      <!-- Glass dome -->
      <rect x="32" y="16" width="116" height="86" rx="26" fill="#FFFDF8" stroke="#D18E83" stroke-width="2.5"/>
      <!-- Top cap -->
      <path d="M26 24 Q90 -2 154 24 L148 34 Q90 14 32 34 Z" fill="#7A9D7E" stroke="#5C7E61" stroke-width="2"/>
      <circle cx="90" cy="11" r="6" fill="#F2C97D" stroke="#C79A4B" stroke-width="1.5"/>
      <!-- Pastel capsules inside -->
      <g>
        <circle cx="58" cy="76" r="14" fill="#F2C97D" stroke="#FFF" stroke-width="1.8"/>
        <path d="M44 76 H72" stroke="#D4A64E" stroke-width="1.4"/>
        <circle cx="88" cy="80" r="14.5" fill="#B8D8D8" stroke="#FFF" stroke-width="1.8"/>
        <path d="M73.5 80 H102.5" stroke="#85B3B3" stroke-width="1.4"/>
        <circle cx="118" cy="74" r="14" fill="#C7B9D9" stroke="#FFF" stroke-width="1.8"/>
        <path d="M104 74 H132" stroke="#9E8BB5" stroke-width="1.4"/>
        <circle cx="72" cy="54" r="13.5" fill="#E8A598" stroke="#FFF" stroke-width="1.8"/>
        <path d="M58.5 54 H85.5" stroke="#C87D70" stroke-width="1.4"/>
        <circle cx="104" cy="52" r="13.5" fill="#9DBE96" stroke="#FFF" stroke-width="1.8"/>
        <path d="M90.5 52 H117.5" stroke="#6F9472" stroke-width="1.4"/>
      </g>
      <!-- Glass reflection -->
      <path d="M44 36 Q42 54 48 68" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
      <!-- Turn knob -->
      <g transform="translate(90, 140)">
        <circle cx="0" cy="0" r="13" fill="#FFFDF8" stroke="#C98A7F" stroke-width="2"/>
        <rect x="-10" y="-3" width="20" height="6" rx="3" fill="#E8A598"/>
      </g>
      <!-- Prize chute -->
      <rect x="70" y="158" width="40" height="14" rx="6" fill="#785B54"/>
    </svg>
  `;
}

export class GachaponWardrobe {
  constructor({ profile, onProfileChange, onEquipChange, onToast, onCelebrate, openModal }) {
    this.profile = profile;
    this.onProfileChange = onProfileChange;
    this.onEquipChange = onEquipChange;
    this.onToast = onToast;
    this.onCelebrate = onCelebrate;
    this.openModal = openModal;
    this.spinning = false;

    this.machineContainer = document.getElementById('gachapon-machine-svg');
    this.resultEl = document.getElementById('gachapon-result');
    this.gachaCoinEl = document.getElementById('gacha-coin-count');
    this.spinBtn = document.getElementById('btn-spin-gacha');

    this.wardrobePreviewEl = document.getElementById('wardrobe-preview-svg');
    this.wardrobeNameEl = document.getElementById('wardrobe-equipped-name');
    this.wardrobeProgressEl = document.getElementById('wardrobe-progress');
    this.wardrobeGridEl = document.getElementById('wardrobe-grid');

    this.init();
  }

  init() {
    if (this.machineContainer) {
      this.machineContainer.innerHTML = renderGachaponMachineSVG();
    }
    this.spinBtn?.addEventListener('click', () => this.spin());
    this.render();
  }

  syncProfile(profile) {
    this.profile = profile;
    this.render();
  }

  updateCharacterOnMap() {
    this.onEquipChange?.(this.profile.equipped_item);
  }

  equip(itemId) {
    if (!this.profile.unlocked_items.includes(itemId)) return;
    this.profile.equipped_item = itemId;
    this.updateCharacterOnMap();
    this.onProfileChange?.(this.profile);
    this.render();
    sound.playPop();
    const item = WARDROBE_ITEMS.find((i) => i.id === itemId);
    if (item) this.onToast?.(`✨ Bơ đã diện "${item.name}" siêu xinh!`);
  }

  spin() {
    if (this.spinning) return;
    if (this.profile.coins < 1) {
      sound.playPop();
      this.resultEl?.classList.remove('hidden');
      if (this.resultEl) {
        this.resultEl.innerHTML = `
          <div style="font-weight:700; margin-bottom:4px;">Chưa đủ Xu Bơ rồi nè 🌱</div>
          <div class="text-soft" style="font-size:0.84rem;">
            Tick xong 1 việc nhỏ, hoàn thành 1 phiên dạo bộ, hoặc đi hết 1 vòng Hồ Bảy Mẫu để nhận thêm Xu Bơ nhé!
          </div>`;
      }
      return;
    }

    const locked = WARDROBE_ITEMS.filter((i) => !this.profile.unlocked_items.includes(i.id));
    if (locked.length === 0) {
      this.resultEl?.classList.remove('hidden');
      if (this.resultEl) {
        this.resultEl.innerHTML = `
          <div style="font-size:1.8rem;">👑🥑</div>
          <div style="font-weight:700; margin:4px 0;">Bơ đã mở khóa trọn bộ Tủ Đồ Chibi rồi!</div>
          <div class="text-soft" style="font-size:0.82rem;">Xu Bơ vẫn được giữ nguyên cho Bơ nhé ♥</div>`;
      }
      return;
    }

    this.spinning = true;
    this.resultEl?.classList.add('hidden');
    const svgEl = document.getElementById('gacha-svg');
    svgEl?.classList.add('anim-shake');
    sound.playGacha();

    setTimeout(() => {
      svgEl?.classList.remove('anim-shake');
      this.profile.coins = Math.max(0, this.profile.coins - 1);
      const prize = locked[Math.floor(Math.random() * locked.length)];
      this.profile.unlocked_items.push(prize.id);
      this.onProfileChange?.(this.profile);
      this.render();
      this.onCelebrate?.();

      if (this.resultEl) {
        this.resultEl.classList.remove('hidden');
        this.resultEl.innerHTML = `
          <div style="display:grid; place-items:center;">${renderAvocadoCharacterSVG(prize.id, 108)}</div>
          <div style="font-size:0.75rem; font-weight:700; color:#7A9D7E; text-transform:uppercase; letter-spacing:0.05em;">Mở khóa món mới • ${prize.rarity}</div>
          <div style="font-size:1.08rem; font-weight:700; margin:3px 0;">${prize.name}</div>
          <div class="text-soft text-hand" style="font-size:1.08rem; margin-bottom:10px;">${prize.desc}</div>
          <button class="pill-btn accent" id="btn-equip-prize">Trang bị ngay cho Bơ ✨</button>
        `;
        document.getElementById('btn-equip-prize')?.addEventListener('click', () => {
          this.equip(prize.id);
        });
      }
      this.spinning = false;
    }, 680);
  }

  render() {
    if (this.gachaCoinEl) this.gachaCoinEl.textContent = String(this.profile.coins);
    this.updateCharacterOnMap();

    const equipped = WARDROBE_ITEMS.find((i) => i.id === this.profile.equipped_item) || WARDROBE_ITEMS[0];
    if (this.wardrobePreviewEl) {
      this.wardrobePreviewEl.innerHTML = renderAvocadoCharacterSVG(equipped.id, 140);
    }
    if (this.wardrobeNameEl) this.wardrobeNameEl.textContent = equipped.name;
    if (this.wardrobeProgressEl) {
      this.wardrobeProgressEl.textContent = `Đã mở khóa ${this.profile.unlocked_items.length}/${WARDROBE_ITEMS.length} phụ kiện`;
    }

    if (this.wardrobeGridEl) {
      this.wardrobeGridEl.innerHTML = WARDROBE_ITEMS.map((item) => {
        const unlocked = this.profile.unlocked_items.includes(item.id);
        const isEquipped = this.profile.equipped_item === item.id;
        return `
          <div class="item-card ${unlocked ? '' : 'locked'} ${isEquipped ? 'equipped' : ''}" data-item-id="${item.id}">
            <div>${unlocked ? renderAvocadoCharacterSVG(item.id, 68) : `<div style="height:68px; display:grid; place-items:center; font-size:1.8rem;">🎁</div>`}</div>
            <div class="item-card-name">${unlocked ? item.name : 'Bí mật'}</div>
            <div class="item-card-tag">${isEquipped ? 'Đang mặc' : unlocked ? item.rarity : 'Quay Gắp Thú'}</div>
          </div>
        `;
      }).join('');

      this.wardrobeGridEl.querySelectorAll('.item-card:not(.locked)').forEach((card) => {
        card.addEventListener('click', () => {
          this.equip(card.dataset.itemId);
        });
      });
    }
  }
}

