// Tiệm Bơ Dạo Bước — Bench Notes, Gate Bulletin, Worry Eater, Candy Jar & Journal Summary

import { BENCHES } from './park-3d.js';
import { PARK_CATS } from './cats-collection.js';
import { sound } from './sound.js';
import { storage, todayISO, formatDateVN } from './storage.js';

export const BENCH_NOTES = {
  bench_lake_1: {
    tag: '💧 Lời nhắc nhỏ bên mặt nước',
    text: 'Hôm nay Bơ rất xinh, nhớ uống ngụm nước mát và thả lỏng hai vai nhé!',
  },
  bench_lake_2: {
    tag: '🍃 Chuyện cười vô tri công viên',
    text: 'Con vịt đạp trên Hồ Bảy Mẫu hỏi: "Sao quả bơ nào đi qua đây cũng đáng yêu dữ vậy ta?" — À thì ra là Bơ!',
  },
  bench_island_1: {
    tag: '🏝️ Lời thì thầm trên Đảo Hòa Bình',
    text: 'Bơ không cần lúc nào cũng phải giỏi giang hay năng suất. Có những ngày chỉ cần thở êm và đi dạo thôi đã rất giỏi rồi.',
  },
  bench_palm_1: {
    tag: '🌴 Góc râm mát Rừng Cọ',
    text: 'Chữ nào gõ sai cũng sửa được, việc nào chưa xong thì mai làm tiếp. Công viên luôn mở cửa chờ Bơ nghỉ ngơi.',
  },
  bench_bougainvillea_1: {
    tag: '🌸 Mẩu giấy dưới giàn hoa giấy',
    text: 'Nếu thấy lòng hơi rối, thử gõ chữ "mệt" hoặc "ôm" dưới thanh tâm sự xem có điều gì bất ngờ xảy ra nhé!',
  },
  bench_south_1: {
    tag: '🌇 Lời chúc chiều tà',
    text: 'Cảm ơn Bơ đã không bỏ rơi bản thân vào những ngày khó khăn. Thế giới này dịu dàng hơn vì có Bơ đấy!',
  },
};

export const DAILY_QUOTES = [
  'Hôm nay không cần hoàn hảo, chỉ cần Bơ dịu dàng với chính mình thêm một chút thôi.',
  'Cũng như mặt Hồ Bảy Mẫu cần gió để gợn sóng rồi lại phẳng lặng, tâm trí Bơ cũng xứng đáng có khoảng nghỉ.',
  'Một bước nhỏ vẫn là đang tiến lên. Kể cả hôm nay Bơ chỉ ngồi ghế đá ngắm mây cũng tuyệt lắm!',
  'Mọi cảm xúc của Bơ đều hợp lệ — vui thì cười, mệt thì nghỉ, bí bách thì gõ loạn phím chạy xe đạp vịt nhé!',
  'Bơ ơi, hôm nay bầu trời công viên đẹp lắm, nhưng vẫn không dịu dàng bằng sự cố gắng của Bơ đâu.',
  'Đừng so sánh nhịp bước của mình với ai. Quả bơ chín đúng độ mới là quả bơ ngon nhất!',
];

const CANDY_AFFIRMATIONS = [
  { flavor: 'Kẹo Matcha Bơ Sữa', text: 'Bơ đang làm rất tốt rồi, thật sự đấy!' },
  { flavor: 'Kẹo Dâu Má Đào', text: 'Hôm nay Bơ cực kỳ đáng yêu, xứng đáng được thưởng một cái ôm!' },
  { flavor: 'Kẹo Chanh Vàng Nắng', text: 'Không sao đâu nếu hôm nay Bơ đi chậm một chút.' },
  { flavor: 'Kẹo Bạc Hà Mát Rượi', text: 'Hít một hơi thật sâu… thở ra… Bơ thấy nhẹ hơn xíu chưa?' },
  { flavor: 'Kẹo Sữa Mật Ong', text: 'Tất cả những chuyện Bơ lo lắng rồi cũng sẽ có lối đi dịu dàng thôi.' },
  { flavor: 'Kẹo Việt Quất Đêm Hè', text: 'Bơ không cần phải vừa lòng tất cả mọi người, chỉ cần Bơ thấy bình yên là đủ.' },
  { flavor: 'Kẹo Hoa Giấy Hồng', text: 'Nụ cười của Bơ làm cả góc Công viên Thống Nhất bừng sáng!' },
  { flavor: 'Kẹo Caramel Ấm Áp', text: 'Dù kết quả hôm nay thế nào, Bơ vẫn luôn đáng được yêu thương.' },
];

const REFLECTION_PROMPTS = [
  'Hôm nay điều nhỏ xíu nào làm Bơ thấy dễ chịu nhất?',
  'Có khoảnh khắc nào trong buổi dạo bộ vừa rồi khiến Bơ mỉm cười không?',
  'Nếu được gửi một lời nhắn cho Bơ của ngày mai, Bơ muốn nói gì?',
  'Cơ thể và trái tim Bơ lúc này đang muốn nghỉ ngơi kiểu nào nhất?',
];

export function renderWorryMonsterSVG() {
  return `
    <svg id="worry-svg" width="150" height="132" viewBox="0 0 150 132" role="img" aria-label="Quái vật quả bơ ăn muộn phiền">
      <ellipse cx="75" cy="122" rx="46" ry="8" fill="rgba(74,66,56,0.12)"/>
      <!-- Cute furry avocado buddy -->
      <path d="M75 12 C104 12 126 42 126 78 C126 108 106 122 75 122 C44 122 24 108 24 78 C24 42 46 12 75 12 Z"
            fill="#8BB38E" stroke="#5C7E61" stroke-width="2.5"/>
      <!-- Inner tummy -->
      <path d="M75 24 C95 24 112 48 112 78 C112 100 97 112 75 112 C53 112 38 100 38 78 C38 48 55 24 75 24 Z"
            fill="#EBF2D0"/>
      <!-- Little horns / sprout ears -->
      <path d="M52 18 L44 4 L62 14 Z" fill="#E8A598" stroke="#C87D70" stroke-width="1.5"/>
      <path d="M98 18 L106 4 L88 14 Z" fill="#E8A598" stroke="#C87D70" stroke-width="1.5"/>
      <!-- Goofy sweet eyes -->
      <circle cx="58" cy="48" r="6" fill="#4A4238"/>
      <circle cx="56" cy="46" r="2.2" fill="#FFF"/>
      <circle cx="92" cy="48" r="6" fill="#4A4238"/>
      <circle cx="90" cy="46" r="2.2" fill="#FFF"/>
      <!-- Blush -->
      <ellipse cx="45" cy="59" rx="7" ry="4" fill="#E8A598" opacity="0.72"/>
      <ellipse cx="105" cy="59" rx="7" ry="4" fill="#E8A598" opacity="0.72"/>
      <!-- Big happy hungry mouth -->
      <ellipse id="worry-mouth" cx="75" cy="80" rx="22" ry="18" fill="#5D4943" stroke="#4A3A35" stroke-width="2"/>
      <ellipse cx="75" cy="91" rx="11" ry="5.5" fill="#E89E9A"/>
      <polygon points="62,64 67,72 71,64" fill="#FFFDF8"/>
      <polygon points="79,64 83,72 88,64" fill="#FFFDF8"/>
    </svg>
  `;
}

export function renderCandyJarSVG() {
  return `
    <svg id="jar-svg" width="160" height="170" viewBox="0 0 150 165" role="img" aria-label="Hũ kẹo ngọt">
      <ellipse cx="75" cy="154" rx="46" ry="7" fill="rgba(74,66,56,0.12)"/>
      <!-- Glass jar body -->
      <rect x="28" y="42" width="94" height="108" rx="28" fill="#FFFDF8" fill-opacity="0.88" stroke="#B8D8D8" stroke-width="3"/>
      <!-- Lid -->
      <rect x="44" y="20" width="62" height="16" rx="7" fill="#E8A598" stroke="#C77E72" stroke-width="2"/>
      <rect x="40" y="34" width="70" height="10" rx="5" fill="#F4C7BE" stroke="#C77E72" stroke-width="1.6"/>
      <!-- Pastel candies inside -->
      <g>
        <ellipse cx="52" cy="126" rx="13" ry="9" transform="rotate(-12 52 126)" fill="#F2C97D"/>
        <ellipse cx="82" cy="130" rx="14" ry="9.5" transform="rotate(8 82 130)" fill="#E8A598"/>
        <ellipse cx="104" cy="116" rx="12" ry="8.5" transform="rotate(-24 104 116)" fill="#9DBE96"/>
        <ellipse cx="64" cy="106" rx="13" ry="9" transform="rotate(16 64 106)" fill="#C7B9D9"/>
        <ellipse cx="90" cy="102" rx="12" ry="8.5" transform="rotate(-8 90 102)" fill="#B8D8D8"/>
        <ellipse cx="48" cy="96" rx="11" ry="8" transform="rotate(28 48 96)" fill="#F5B8AE"/>
        <ellipse cx="76" cy="82" rx="12" ry="8.5" transform="rotate(-15 76 82)" fill="#F2C97D"/>
        <ellipse cx="100" cy="86" rx="11" ry="8" transform="rotate(18 100 86)" fill="#A7C9A2"/>
      </g>
      <!-- Glass label -->
      <rect x="44" y="56" width="62" height="22" rx="8" fill="#FFFDF6" stroke="#E2D5C5" stroke-width="1.2"/>
      <text x="75" y="70" text-anchor="middle" font-family="Patrick Hand, sans-serif" font-size="11.5" fill="#4A4238">Kẹo Ngọt ♥</text>
      <!-- Glass shine -->
      <path d="M40 58 Q38 92 44 128" fill="none" stroke="#FFF" stroke-width="4.5" stroke-linecap="round" opacity="0.8"/>
    </svg>
  `;
}

export class ExtrasController {
  constructor({
    benchReadIds,
    onBenchReadChange,
    journalEntries,
    onJournalChange,
    getCompletedTasks,
    getCatsCount,
    getKeptThoughts,
    clearSessionDrafts,
    onToast,
    onHearts,
    openModal,
    onDataImported,
  }) {
    this.benchReadIds = benchReadIds;
    this.onBenchReadChange = onBenchReadChange;
    this.journalEntries = journalEntries;
    this.onJournalChange = onJournalChange;
    this.getCompletedTasks = getCompletedTasks;
    this.getCatsCount = getCatsCount;
    this.getKeptThoughts = getKeptThoughts;
    this.clearSessionDrafts = clearSessionDrafts;
    this.onToast = onToast;
    this.onHearts = onHearts;
    this.openModal = openModal;
    this.onDataImported = onDataImported;

    this.draftDoodle = null;
    this.quoteIdx = new Date().getDate() % DAILY_QUOTES.length;
    this.promptIdx = new Date().getDay() % REFLECTION_PROMPTS.length;

    this.init();
  }

  init() {
    const worrySvgWrap = document.getElementById('worry-monster-svg');
    if (worrySvgWrap) worrySvgWrap.innerHTML = renderWorryMonsterSVG();

    const jarWrap = document.getElementById('candy-jar-svg');
    if (jarWrap) {
      jarWrap.innerHTML = renderCandyJarSVG();
      jarWrap.addEventListener('click', () => this.pickCandy());
    }

    document.getElementById('btn-another-quote')?.addEventListener('click', () => {
      this.quoteIdx = (this.quoteIdx + 1) % DAILY_QUOTES.length;
      this.renderBulletin();
      sound.playPop();
    });

    document.getElementById('btn-feed-worry')?.addEventListener('click', () => this.feedWorryMonster());
    document.getElementById('btn-pick-candy')?.addEventListener('click', () => this.pickCandy());
    document.getElementById('btn-save-journal')?.addEventListener('click', () => this.saveJournalEntry());
    document.getElementById('btn-export-data')?.addEventListener('click', () => this.exportBackup());
    document.getElementById('input-import-data')?.addEventListener('change', (e) => this.importBackup(e));

    this.renderBulletin();
    this.renderJournalEntries();
  }

  setDraftDoodle(dataUrl) {
    this.draftDoodle = dataUrl;
    this.updateJournalDraftPreview();
  }

  openBulletin() {
    this.renderBulletin();
    this.openModal?.('modal-bulletin');
  }

  renderBulletin() {
    const dateEl = document.getElementById('bulletin-date');
    const quoteEl = document.getElementById('bulletin-quote');
    if (dateEl) dateEl.textContent = `Ngày ${formatDateVN(todayISO())} • Công viên Thống Nhất`;
    if (quoteEl) quoteEl.textContent = `“${DAILY_QUOTES[this.quoteIdx]}”`;
  }

  openBenchNote(benchId) {
    const bench = BENCHES.find((b) => b.id === benchId);
    const note = BENCH_NOTES[benchId];
    if (!bench || !note) return;

    const locEl = document.getElementById('bench-modal-loc');
    const textEl = document.getElementById('bench-modal-text');
    const tagEl = document.getElementById('bench-modal-tag');
    const progEl = document.getElementById('bench-read-progress');

    if (!this.benchReadIds.includes(benchId)) {
      this.benchReadIds.push(benchId);
      this.onBenchReadChange?.(this.benchReadIds);
    }

    if (locEl) locEl.textContent = `🪑 ${bench.name}`;
    if (textEl) textEl.textContent = `“${note.text}”`;
    if (tagEl) tagEl.textContent = note.tag;
    if (progEl) progEl.textContent = `Đã khám phá ${this.benchReadIds.length}/${BENCHES.length} ghế đá bí mật`;

    sound.playChime();
    this.openModal?.('modal-bench');
  }

  feedWorryMonster() {
    const input = document.getElementById('worry-input');
    const paper = document.getElementById('worry-paper');
    const feedback = document.getElementById('worry-feedback');
    const svg = document.getElementById('worry-svg');
    if (!input || !input.value.trim()) {
      this.onToast?.('Viết vài dòng nhỏ xíu vào tờ giấy rồi cho Quái Vật ăn nhé!');
      return;
    }

    if (this._feeding) return;
    this._feeding = true;
    const btn = document.getElementById('btn-feed-worry');
    if (btn) btn.disabled = true;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const mouth = document.getElementById('worry-mouth');
    const finish = () => {
      sound.playCrunch();
      svg?.classList.add('anim-chomp');
      if (paper) paper.style.opacity = '0';
      setTimeout(() => {
        // Permanently wipe from memory (never persisted!)
        input.value = '';
        if (paper) {
          paper.getAnimations().forEach((an) => an.cancel());
          paper.classList.remove('crumpling');
          paper.style.opacity = '';
          paper.style.transform = '';
        }
        svg?.classList.remove('anim-chomp');
        this.onHearts?.(8);
        if (feedback) {
          feedback.textContent = 'Rộp rộp~ Ngon quá! Đã biến muộn phiền thành bong bóng trái tim rồi ♥';
        }
        this.onToast?.('♥ Nhẹ lòng hơn rồi nhé Bơ ơi!');
        if (btn) btn.disabled = false;
        this._feeding = false;
      }, 800);
    };

    if (!paper || reduceMotion) {
      finish();
      return;
    }

    // 1) Crumple the paper into a ball, 2) throw it into the monster's mouth, 3) chomp.
    sound.playPop();
    paper.classList.add('crumpling');
    const pr = paper.getBoundingClientRect();
    const cx = pr.left + pr.width / 2;
    const cy = pr.top + pr.height / 2;
    const ball = document.createElement('div');
    ball.className = 'crumple-ball';
    ball.style.left = `${cx - 37}px`;
    ball.style.top = `${cy - 37}px`;
    ball.style.opacity = '0';
    document.body.appendChild(ball);

    // paper folds in on itself and fades while the ball pops into existence
    paper.animate(
      [
        { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: 0 },
        { transform: 'scale(0.8, 0.55) rotate(-6deg) skewX(8deg)', opacity: 1, offset: 0.4 },
        { transform: 'scale(0.38, 0.3) rotate(14deg)', opacity: 0.7, offset: 0.75 },
        { transform: 'scale(0.12) rotate(24deg)', opacity: 0, offset: 1 },
      ],
      { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }
    );
    const pop = ball.animate(
      [
        { transform: 'scale(0.1) rotate(0deg)', opacity: 0, offset: 0 },
        { transform: 'scale(0.1) rotate(0deg)', opacity: 0, offset: 0.55 },
        { transform: 'scale(1.15) rotate(40deg)', opacity: 1, offset: 0.85 },
        { transform: 'scale(1) rotate(60deg)', opacity: 1, offset: 1 },
      ],
      { duration: 650, easing: 'ease-out', fill: 'forwards' }
    );
    pop.onfinish = () => {
      const mr = (mouth || svg || paper).getBoundingClientRect();
      const dx = mr.left + mr.width / 2 - cx;
      const dy = mr.top + mr.height / 2 - cy;
      const fly = ball.animate(
        [
          { transform: 'translate(0,0) scale(1) rotate(60deg)', offset: 0 },
          { transform: `translate(${dx * 0.45}px, ${dy * 0.5 - 60}px) scale(0.8) rotate(240deg)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.2) rotate(440deg)`, offset: 1 },
        ],
        { duration: 520, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }
      );
      fly.onfinish = () => {
        ball.remove();
        finish();
      };
    };
  }

  pickCandy() {
    const jar = document.getElementById('jar-svg');
    const box = document.getElementById('candy-note-box');
    const flavorEl = document.getElementById('candy-flavor');
    const textEl = document.getElementById('candy-text');

    jar?.classList.remove('anim-jar-shake');
    void jar?.getBoundingClientRect();
    jar?.classList.add('anim-jar-shake');
    sound.playPop();

    const candy = CANDY_AFFIRMATIONS[Math.floor(Math.random() * CANDY_AFFIRMATIONS.length)];
    setTimeout(() => {
      box?.classList.remove('hidden');
      if (flavorEl) flavorEl.textContent = `🍬 ${candy.flavor}`;
      if (textEl) textEl.textContent = `“${candy.text}”`;
      this.onHearts?.(3);
    }, 260);
  }

  openJournal() {
    this.updateJournalDraftPreview();
    this.renderJournalEntries();
    this.openModal?.('modal-journal');
  }

  updateJournalDraftPreview() {
    const sumTasks = document.getElementById('sum-tasks');
    const sumCats = document.getElementById('sum-cats');
    const sumBenches = document.getElementById('sum-benches');
    const promptEl = document.getElementById('journal-prompt-text');
    const thoughtsEl = document.getElementById('journal-kept-thoughts');
    const doodleEl = document.getElementById('journal-doodle-preview');

    if (sumTasks) sumTasks.textContent = String(this.getCompletedTasks().length);
    if (sumCats) sumCats.textContent = `${this.getCatsCount()}/${PARK_CATS.length}`;
    if (sumBenches) sumBenches.textContent = `${this.benchReadIds.length}/${BENCHES.length}`;
    if (promptEl) promptEl.textContent = REFLECTION_PROMPTS[this.promptIdx];

    const kept = this.getKeptThoughts();
    if (thoughtsEl) {
      thoughtsEl.textContent = kept.length
        ? `💌 Lời nhắn đã giữ (${kept.length}): ${kept.slice(-4).join(' • ')}`
        : '';
    }
    if (doodleEl) {
      doodleEl.innerHTML = this.draftDoodle
        ? `<img src="${this.draftDoodle}" alt="Tranh vẽ đính kèm" style="max-width:140px; border-radius:8px; border:3px solid #fff; box-shadow:0 3px 10px rgba(0,0,0,0.08);" />`
        : '';
    }
  }

  saveJournalEntry() {
    const input = document.getElementById('journal-reflection-input');
    const reflection = (input?.value || '').trim();
    const kept = this.getKeptThoughts();
    const completed = this.getCompletedTasks();

    if (!reflection && !this.draftDoodle && kept.length === 0 && completed.length === 0) {
      this.onToast?.('Bơ viết vài chữ hoặc tick 1 việc nhỏ trước khi lưu nhé!');
      return;
    }

    const entry = {
      id: `entry_${Date.now()}`,
      date: todayISO(),
      completedTasks: completed,
      reflection: reflection || (kept.length ? kept.join(' / ') : 'Một buổi dạo bộ thật dịu dàng cùng Bơ!'),
      doodleBase64: this.draftDoodle || null,
    };

    this.journalEntries.unshift(entry);
    this.onJournalChange?.(this.journalEntries);

    if (input) input.value = '';
    this.draftDoodle = null;
    this.clearSessionDrafts?.();
    this.promptIdx = (this.promptIdx + 1) % REFLECTION_PROMPTS.length;
    this.updateJournalDraftPreview();
    this.renderJournalEntries();
    sound.playChime();
    this.onToast?.('📖 Đã lưu trang Sổ Tay của riêng Bơ!');
  }

  renderJournalEntries() {
    const listEl = document.getElementById('journal-entries-list');
    if (!listEl) return;

    if (!this.journalEntries.length) {
      listEl.innerHTML = `<div class="task-empty">Chưa có trang nào — hãy lưu kỷ niệm đầu tiên của Bơ hôm nay nhé 🥑</div>`;
      return;
    }

    listEl.innerHTML = this.journalEntries
      .map(
        (e) => `
      <div class="journal-entry-card">
        <div class="row-between">
          <strong style="font-size:0.84rem; color:#5C7E61;">📅 ${formatDateVN(e.date)}</strong>
          <button type="button" class="mini-icon-btn btn-del-entry" data-id="${e.id}" title="Xóa trang này">✕</button>
        </div>
        ${
          e.completedTasks?.length
            ? `<div class="text-soft" style="font-size:0.76rem; margin-top:4px;">☑ ${e.completedTasks.map(escapeHtml).join(' • ')}</div>`
            : ''
        }
        <p class="text-hand" style="font-size:1.15rem; margin:6px 0 2px;">${escapeHtml(e.reflection)}</p>
        ${e.doodleBase64 ? `<img src="${e.doodleBase64}" alt="Tranh kỷ niệm" />` : ''}
      </div>`
      )
      .join('');

    listEl.querySelectorAll('.btn-del-entry').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.journalEntries = this.journalEntries.filter((x) => x.id !== btn.dataset.id);
        this.onJournalChange?.(this.journalEntries);
        this.renderJournalEntries();
      });
    });
  }

  exportBackup() {
    const payload = storage.exportAll();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiem-bo-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    sound.playPop();
    this.onToast?.('⬇ Đã xuất file sao lưu JSON!');
  }

  importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        storage.importAll(parsed);
        sound.playChime();
        this.onToast?.('⬆ Đã khôi phục dữ liệu thành công!');
        this.onDataImported?.();
      } catch {
        this.onToast?.('⚠️ File JSON không hợp lệ, Bơ kiểm tra lại nhé!');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

