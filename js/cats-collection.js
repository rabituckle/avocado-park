// Tiệm Bơ Dạo Bước — Park Cats Collection & Sổ Tay Mèo Công Viên

import { CAT_SPOTS } from './park-3d.js';
import { sound } from './sound.js';
import { todayISO, formatDateVN } from './storage.js';

export const PARK_CATS = [
  {
    id: 'cat_hoabinh',
    name: 'Mèo Mướp Đảo Hòa Bình',
    location: 'Đảo Hòa Bình',
    fur: '#B7A28A',
    accent: '#7D6A56',
    blush: '#E8A598',
    messages: [
      'Grrr~ Ngồi đây nghe mặt hồ thở êm lắm, Bơ ở lại một xíu nhé.',
      'Hôm nay không cần vội đâu, gió trên đảo vẫn mát y như hôm qua.',
      'Meow! Tớ thấy Bơ đi vòng hồ giỏi lắm rồi đó.',
    ],
  },
  {
    id: 'cat_phuong',
    name: 'Mèo Tam Thể Gốc Phượng',
    location: 'Bờ Bắc Hồ Bảy Mẫu',
    fur: '#FFFDF8',
    accent: '#E29E6E',
    accent2: '#63564D',
    blush: '#F0ABA1',
    messages: [
      'Nắng xuyên qua kẽ lá đẹp ha! Cho tớ ké một cái vuốt đầu nha.',
      'Chuyện gì khó quá thì cứ để lát nữa nghĩ, giờ phơi nắng cái đã.',
      'Mỗi lần Bơ mỉm cười là góc công viên này sáng bừng thêm chút đó!',
    ],
  },
  {
    id: 'cat_leduan',
    name: 'Mèo Vàng Cổng Lê Duẩn',
    location: 'Lối vào phía Tây',
    fur: '#F4C986',
    accent: '#D89E52',
    blush: '#EFA499',
    messages: [
      'Bơ nhớ uống ngụm nước mát chưa? Tớ canh ở cổng nhắc Bơ nè.',
      'Ăn ngon ngủ kỹ là siêu năng lực đỉnh nhất luôn á!',
      'Cái vai đang hơi gồng hả? Thả xuống một tí nào~',
    ],
  },
  {
    id: 'cat_hoagiay',
    name: 'Mèo Mũm Vườn Hoa Giấy',
    location: 'Vườn Hoa Giấy',
    fur: '#F6E8DE',
    accent: '#D7B7A2',
    blush: '#EA9EA3',
    messages: [
      'Hoa giấy rơi đầy lưng tớ rồi nè, nhìn có giống công chúa không?',
      'Cứ nhẹ nhàng với bản thân như cách Bơ thương một bé mèo vậy nhé.',
      'Hôm nay Bơ làm được bao nhiêu thứ rồi, giỏi lắm lắm luôn!',
    ],
  },
  {
    id: 'cat_rungco',
    name: 'Mèo Đen Rừng Cọ',
    location: 'Rừng Cọ',
    fur: '#524B47',
    accent: '#3B3532',
    blush: '#D8928C',
    messages: [
      'Ở đây râm mát cực, tớ giữ sẵn cho Bơ một góc bóng râm rồi đó.',
      'Đôi khi chẳng làm gì cả cũng là một cách nghỉ ngơi rất đáng quý.',
      'Meow~ Bơ đang bước chậm rãi và xinh xắn lắm nè.',
    ],
  },
  {
    id: 'cat_venho',
    name: 'Mèo Trắng Ven Hồ',
    location: 'Mép hồ phía Nam',
    fur: '#FFFDFB',
    accent: '#E6DDD4',
    blush: '#F2B2AC',
    messages: [
      'Nhìn mặt nước gợn sóng nè, mọi lo âu cứ trôi đi theo sóng nha.',
      'Cảm ơn Bơ đã ghé công viên hôm nay, tớ mong Bơ mãi vui vẻ.',
      'Nếu mệt quá thì cuộn tròn giống tớ một lát rồi tính tiếp ha!',
    ],
  },
];

export function renderCatSVG(cat, size = 86) {
  const patch2 = cat.accent2
    ? `<ellipse cx="48" cy="30" rx="9" ry="7" fill="${cat.accent2}"/>`
    : '';
  const stripes =
    cat.id === 'cat_hoabinh' || cat.id === 'cat_leduan'
      ? `<path d="M35 20 L38 27 M40 19 L40 26 M45 20 L42 27" stroke="${cat.accent}" stroke-width="2" stroke-linecap="round"/>`
      : '';
  const eyeColor = cat.id === 'cat_rungco' ? '#F2C97D' : '#4A4238';

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 80 80" role="img" aria-label="${cat.name}">
      <ellipse cx="40" cy="69" rx="22" ry="5.5" fill="rgba(74,66,56,0.12)"/>
      <!-- Tail -->
      <path class="cat-tail" d="M56 59 Q72 48 66 34" fill="none" stroke="${cat.accent}" stroke-width="6.5" stroke-linecap="round"/>
      <!-- Body -->
      <ellipse cx="40" cy="54" rx="20" ry="16" fill="${cat.fur}" stroke="#D5C8BC" stroke-width="1.4"/>
      <!-- Belly highlight -->
      <ellipse cx="40" cy="57" rx="10" ry="9" fill="#FFFDF9" opacity="0.55"/>
      <!-- Ears -->
      <polygon points="21,31 24,12 36,24" fill="${cat.fur}" stroke="#D5C8BC" stroke-width="1.3"/>
      <polygon points="24.5,27 26.5,17 33,24" fill="${cat.blush}" opacity="0.72"/>
      <polygon points="59,31 56,12 44,24" fill="${cat.accent}" stroke="#D5C8BC" stroke-width="1.3"/>
      <polygon points="55.5,27 53.5,17 47,24" fill="${cat.blush}" opacity="0.72"/>
      <!-- Head -->
      <ellipse cx="40" cy="34" rx="21" ry="17" fill="${cat.fur}" stroke="#D5C8BC" stroke-width="1.4"/>
      ${patch2}
      ${stripes}
      <!-- Eyes -->
      <circle cx="32" cy="34" r="2.7" fill="${eyeColor}"/>
      <circle cx="48" cy="34" r="2.7" fill="${eyeColor}"/>
      <circle cx="31" cy="33" r="0.9" fill="#FFF"/>
      <circle cx="47" cy="33" r="0.9" fill="#FFF"/>
      <!-- Blush -->
      <ellipse cx="26" cy="39" rx="4.2" ry="2.2" fill="${cat.blush}" opacity="0.75"/>
      <ellipse cx="54" cy="39" rx="4.2" ry="2.2" fill="${cat.blush}" opacity="0.75"/>
      <!-- Cute nose & mouth -->
      <polygon points="38,37.5 42,37.5 40,40" fill="#E89A9A"/>
      <path d="M36 41.5 Q38.5 44 40 40.5 Q41.5 44 44 41.5" fill="none" stroke="${eyeColor}" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Whiskers -->
      <line x1="15" y1="36" x2="24" y2="37.5" stroke="#B7A99C" stroke-width="1.1"/>
      <line x1="15" y1="40" x2="24" y2="40" stroke="#B7A99C" stroke-width="1.1"/>
      <line x1="56" y1="37.5" x2="65" y2="36" stroke="#B7A99C" stroke-width="1.1"/>
      <line x1="56" y1="40" x2="65" y2="40" stroke="#B7A99C" stroke-width="1.1"/>
      <!-- Little paws -->
      <ellipse cx="32" cy="67" rx="5.5" ry="3.5" fill="${cat.fur}" stroke="#D5C8BC" stroke-width="1.2"/>
      <ellipse cx="48" cy="67" rx="5.5" ry="3.5" fill="${cat.fur}" stroke="#D5C8BC" stroke-width="1.2"/>
    </svg>
  `;
}

export class CatsCollection {
  constructor({ album, onAlbumChange, onSpawn3D, onHide3D, onToast, onHearts, openModal }) {
    this.album = album;
    this.onAlbumChange = onAlbumChange;
    this.onSpawn3D = onSpawn3D;
    this.onHide3D = onHide3D;
    this.onToast = onToast;
    this.onHearts = onHearts;
    this.openModal = openModal;
    this.activeCat = null;
    this.spawnTimer = null;

    this.badgeEl = document.getElementById('cats-badge');
    this.encounterCardEl = document.getElementById('cat-encounter-card');
    this.albumGridEl = document.getElementById('cats-album-grid');
    this.modalTitleEl = document.getElementById('cats-modal-title');

    this.renderAlbum();
    this.scheduleNextSpawn(35000);
  }

  bindMapEntity() {
    // 3D cat raycasting is handled in app.js via Park3DWorld.pickInteractable
  }

  openActiveCat() {
    if (this.activeCat) this.openEncounter(this.activeCat);
  }

  scheduleNextSpawn(delayMs = null) {
    clearTimeout(this.spawnTimer);
    const wait = delayMs ?? (10 * 60 * 1000 + Math.random() * 5 * 60 * 1000);
    this.spawnTimer = setTimeout(() => {
      this.spawnRandomCat(false);
      this.scheduleNextSpawn();
    }, wait);
  }

  spawnRandomCat(announce = true) {
    const metIds = new Set(this.album.map((e) => e.catId));
    const unseen = PARK_CATS.filter((c) => !metIds.has(c.id));
    const pool = unseen.length ? unseen : PARK_CATS;
    const cat = pool[Math.floor(Math.random() * pool.length)];
    const spot = CAT_SPOTS[Math.floor(Math.random() * CAT_SPOTS.length)];

    this.activeCat = cat;
    const furHex = parseInt(cat.fur.replace('#', ''), 16);
    this.onSpawn3D?.(spot, Number.isNaN(furHex) ? 0xf6e8de : furHex);
    sound.playMeow();
    if (announce) {
      this.onToast?.(`🐾 Meow~ Có ${cat.name} đang chờ Bơ ở ${cat.location}! Click vào bé mèo 3D nhé.`);
    }
  }

  openEncounter(cat) {
    if (this.modalTitleEl) this.modalTitleEl.textContent = `🐱 Gặp gỡ ${cat.name}`;
    const msg = cat.messages[Math.floor(Math.random() * cat.messages.length)];
    const existing = this.album.find((e) => e.catId === cat.id);
    if (this.encounterCardEl) {
      this.encounterCardEl.classList.remove('hidden');
      this.encounterCardEl.innerHTML = `
        <div class="anim-float">${renderCatSVG(cat, 108)}</div>
        <div style="font-size:1.12rem; font-weight:700; margin-top:4px;">${cat.name}</div>
        <div class="text-soft" style="font-size:0.78rem; margin-bottom:8px;">📍 ${cat.location}</div>
        <p class="note-handwriting" style="font-size:1.28rem; margin:4px 0 12px;">“${msg}”</p>
        <div class="row-center">
          <button class="pill-btn blush" id="btn-pet-cat">🫶 Vuốt ve ${cat.name.split(' ')[1] || 'mèo'} (${existing ? `đã gặp ${existing.metCount} lần` : 'mới tinh'})</button>
        </div>
      `;
      document.getElementById('btn-pet-cat')?.addEventListener('click', () => {
        this.petCat(cat);
      });
    }
    this.renderAlbum();
    this.openModal?.('modal-cats');
  }

  openAlbumOnly() {
    if (this.modalTitleEl) this.modalTitleEl.textContent = '🐱 Sổ Tay Mèo Công Viên';
    this.encounterCardEl?.classList.add('hidden');
    this.renderAlbum();
    this.openModal?.('modal-cats');
  }

  petCat(cat) {
    sound.playMeow();
    this.onHearts?.(6);

    const existing = this.album.find((e) => e.catId === cat.id);
    if (existing) {
      existing.metCount += 1;
    } else {
      this.album.push({
        catId: cat.id,
        metCount: 1,
        firstMetDate: todayISO(),
      });
    }
    this.onAlbumChange?.(this.album);
    this.renderAlbum();
    this.onToast?.(`♥ Đã vuốt ve & lưu ${cat.name} vào Sổ Tay Mèo!`);

    const btn = document.getElementById('btn-pet-cat');
    if (btn) {
      const updated = this.album.find((e) => e.catId === cat.id);
      btn.textContent = `♥ Đã vuốt ve thật êm! (gặp ${updated.metCount} lần)`;
    }

    // Hide map badge peacefully after petting
    if (this.activeCat?.id === cat.id) {
      this.onHide3D?.();
      this.activeCat = null;
    }
  }

  renderAlbum() {
    if (this.badgeEl) {
      this.badgeEl.textContent = `${this.album.length}/${PARK_CATS.length}`;
    }
    if (!this.albumGridEl) return;

    this.albumGridEl.innerHTML = PARK_CATS.map((cat) => {
      const record = this.album.find((e) => e.catId === cat.id);
      return `
        <div class="cat-tile ${record ? '' : 'unmet'}" data-cat-id="${cat.id}">
          ${renderCatSVG(cat, 76)}
          <div style="font-weight:700; font-size:0.82rem; margin-top:4px;">${record ? cat.name : 'Bé mèo bí ẩn'}</div>
          <div class="text-soft" style="font-size:0.7rem;">
            ${record ? `Gặp ${record.metCount} lần • ${formatDateVN(record.firstMetDate)}` : `📍 ${cat.location}`}
          </div>
        </div>
      `;
    }).join('');

    this.albumGridEl.querySelectorAll('.cat-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const cat = PARK_CATS.find((c) => c.id === tile.dataset.catId);
        if (cat) this.openEncounter(cat);
      });
    });
  }
}

