// Tiệm Bơ Dạo Bước — Các chị hàng xóm công viên: hội thoại kiểu dating-sim lành mạnh + cho kẹo
// Nguyên tắc: các chị là người có đời sống riêng, tôn trọng ranh giới. Lịch sự -> thân thiết hơn.

import { sound } from './sound.js';
import { todayISO } from './storage.js';
import { CHATS, STORIES } from './npc-stories.js';

export const MAX_POINTS = 10; // 10 điểm = 5 trái tim

export const NPC_DEFS = [
  {
    id: 'man',
    mode: 'story',
    name: 'Chị Mận',
    title: 'Chị trông vườn hoa',
    x: -22, z: -50, rot: 0.5,
    skin: 0xffe3d3, hair: 0xf2a3b8, hairStyle: 'buns', dress: 0xfbe3e8, accent: 0xf7b7c6,
    accessory: 'flower',
    candy: { flavor: 'Kẹo Cánh Hoa Anh Đào', color: '#F7B7C6' },
    candyLines: [
      'Chị hái cánh hoa đẹp nhất ép vào kẹo cho Bơ nè. Ngậm từ từ thôi, đừng nuốt vội nhé!',
      'Kẹo hôm nay thơm mùi hoa mới nở. Bơ cứ thong thả, chị không giục đâu.',
      'Nhận đi nhận đi, chị làm dư mà. Thật ra là chị cố tình làm dư cho Bơ đó.',
    ],
    greeting: ['Ơ, Bơ đến rồi hả? Cây hồng hôm nay rụng hoa nhiều lắm đó.', 'Chào Bơ nha. Công viên hôm nay thơm mùi nắng.', 'Bơ ghé thăm chị hả? Ngồi chơi một chút cho mát.'],
    chitchat: [
      'Bơ thấy không, hôm nay gió thổi cánh hoa theo hình xoắn ốc. Chị đứng xem hoài không chán.',
      'Chị đang thử trồng thêm hoa giấy. Nghe nói hoa giấy thích nắng gắt, chịu khổ giỏi như Bơ vậy.',
      'Lúc nào mệt thì đứng dưới cây hồng, nhắm mắt vài nhịp thở. Chị làm hoài đó.',
    ],
  },
  {
    id: 'bachha',
    mode: 'chat',
    name: 'Chị Bạc Hà',
    title: 'Chị học bá ra công viên đọc sách',
    x: 6, z: 54, rot: 2.9,
    skin: 0xfde0cf, hair: 0x8fd1c2, hairStyle: 'long', dress: 0xd9f0ea, accent: 0x6fbcab,
    accessory: 'glasses',
    candy: { flavor: 'Kẹo Bạc Hà Tỉnh Táo', color: '#8FD1C2' },
    candyLines: [
      'Kẹo bạc hà nè. Ngậm một viên rồi học thêm 25 phút, nhớ nghỉ giữa giờ nữa nhé.',
      'Chị để dành viên này cho Bơ. Mát lạnh, đầu óc tỉnh ra liền.',
      'Cho Bơ nè. Bài khó thì chia nhỏ ra từng ý, đừng ôm hết một lúc.',
    ],
    greeting: ['Chào Bơ. Chị đang ôn bài nhưng nói chuyện một chút cũng được.', 'Bơ đến đúng lúc, chị đang cần nghỉ mắt.', 'Ừm, hôm nay chị học được ba trang rồi, Bơ khen chị đi.'],
    chitchat: [
      'Chị đang học thuộc bằng cách đi vòng quanh ghế đá. Bơ thử xem, nhớ lâu lắm.',
      'Ôn thi áp lực thì cứ nhắc mình: mình đã cố gắng nhiều hơn mình nghĩ.',
      'Tối qua chị ngủ đủ giấc nên hôm nay đầu óc minh mẫn hẳn. Giấc ngủ quan trọng thật đó Bơ.',
    ],
  },
  {
    id: 'cam',
    mode: 'story',
    name: 'Chị Cam',
    title: 'Chị chạy bộ buổi sáng',
    x: 7, z: -4, rot: -0.9,
    skin: 0xf9d3b8, hair: 0xf3a65a, hairStyle: 'ponytail', dress: 0xfff0c9, accent: 0xf5a352,
    accessory: 'headband',
    candy: { flavor: 'Kẹo Cam Năng Lượng', color: '#F5A352' },
    candyLines: [
      'Cam vắt nè! Ngậm viên kẹo này rồi đi thêm một vòng hồ, đảm bảo vui hơn.',
      'Chị có sẵn trong túi. Bơ ăn đi, có sức rồi mình chạy tiếp.',
      'Kẹo cam chua chua ngọt ngọt, giống cuộc đời vậy. Nhận đi Bơ!',
    ],
    greeting: ['Yo Bơ! Hôm nay chị chạy được hai vòng rồi nha.', 'Bơ ơi, hít thở sâu cùng chị đi, không khí buổi sáng ngon thật.', 'Chào Bơ! Nhìn Bơ là chị thấy có thêm năng lượng.'],
    chitchat: [
      'Chị thấy đi bộ quanh hồ lúc sáng sớm giống như mở lại màn hình điện thoại vậy, mọi thứ sáng ra.',
      'Bơ uống đủ nước chưa? Chị mang theo hai chai, chia Bơ một nửa nè.',
      'Chạy mà thấy mệt thì cứ đi bộ. Không ai phạt Bơ hết.',
    ],
  },
];

export function getNpcDef(id) {
  return NPC_DEFS.find((n) => n.id === id);
}

// ---------- 2D chibi portrait (SVG) ----------
function hex(n) {
  return '#' + n.toString(16).padStart(6, '0');
}

export function renderNpcPortraitSVG(def, size = 120) {
  const skin = hex(def.skin);
  const hair = hex(def.hair);
  const acc = hex(def.accent);
  const dress = hex(def.dress);
  const darker = (c) => c; // keep simple
  let backHair = '';
  let frontHair = '';
  if (def.hairStyle === 'buns') {
    backHair = `<circle cx="28" cy="26" r="13" fill="${hair}"/><circle cx="92" cy="26" r="13" fill="${hair}"/>`;
  } else if (def.hairStyle === 'long') {
    backHair = `<path d="M22 52 Q16 108 34 118 L86 118 Q104 108 98 52 Z" fill="${hair}"/>`;
  } else {
    backHair = `<path d="M84 34 Q112 40 108 84 Q104 100 96 90 Q100 64 82 52 Z" fill="${hair}"/>`;
  }
  frontHair = `<path d="M22 56 Q18 18 60 14 Q102 18 98 56 Q86 34 60 34 Q34 34 22 56 Z" fill="${hair}"/>
    <path d="M30 44 Q44 28 62 36 Q48 44 38 62 Z" fill="${hair}"/>`;
  let accessory = '';
  if (def.accessory === 'flower') {
    accessory = `<g transform="translate(86 24)"><circle r="3.4" fill="#fff3c2"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="3.6" ry="5.6" fill="${acc}" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#fff3c2"/></g>`;
  } else if (def.accessory === 'glasses') {
    accessory = `<g fill="rgba(255,255,255,0.35)" stroke="#5b6b73" stroke-width="2.4"><circle cx="45" cy="70" r="11"/><circle cx="75" cy="70" r="11"/><path d="M56 70 H64" fill="none"/></g>`;
  } else if (def.accessory === 'headband') {
    accessory = `<path d="M22 44 Q60 22 98 44" fill="none" stroke="${acc}" stroke-width="7" stroke-linecap="round"/>`;
  }
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 120 120" role="img" aria-label="Chân dung ${def.name}">
    ${backHair}
    <rect x="30" y="94" width="60" height="26" rx="12" fill="${dress}"/>
    <circle cx="60" cy="68" r="40" fill="${skin}"/>
    ${frontHair}
    ${accessory}
    <ellipse cx="45" cy="70" rx="4.6" ry="6.4" fill="#3a2f2a"/><ellipse cx="75" cy="70" rx="4.6" ry="6.4" fill="#3a2f2a"/>
    <circle cx="46.8" cy="67.5" r="1.8" fill="#fff"/><circle cx="76.8" cy="67.5" r="1.8" fill="#fff"/>
    <ellipse cx="34" cy="82" rx="7" ry="4" fill="#f5a9a0" opacity="0.65"/><ellipse cx="86" cy="82" rx="7" ry="4" fill="#f5a9a0" opacity="0.65"/>
    <path d="M53 86 Q60 92 67 86" fill="none" stroke="#b5675c" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

const CANDY_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 giờ

export class NpcDialogue {
  constructor({ ui, getState, saveState, earnCoin, spendCoin, getCoins, onToast, onHearts, onCelebrate }) {
    this.ui = ui;
    this.getState = getState;
    this.saveState = saveState;
    this.earnCoin = earnCoin;
    this.spendCoin = spendCoin;
    this.getCoins = getCoins;
    this.onToast = onToast;
    this.onHearts = onHearts;
    this.onCelebrate = onCelebrate;
    this.current = null;
    this.typeTimer = null;
    this.modalId = 'modal-npc';
    this.buildModal();
  }

  buildModal() {
    this.modal = this.ui.createModal({
      id: this.modalId,
      title: '💬 Trò chuyện',
      bodyHTML: `
        <div class="npc-layout">
          <div class="npc-portrait" id="npc-portrait"></div>
          <div class="npc-side">
            <div class="npc-name" id="npc-name"></div>
            <div class="npc-title text-soft" id="npc-title"></div>
            <div class="npc-hearts" id="npc-hearts" aria-live="polite"></div>
          </div>
        </div>
        <div class="npc-scene" id="npc-scene" hidden></div>
        <div class="npc-bubble" id="npc-text" aria-live="polite"></div>
        <div class="npc-chat" id="npc-chat" role="log" aria-live="polite" hidden></div>
        <div class="npc-choices" id="npc-choices"></div>
        <div class="npc-actions" id="npc-actions"></div>`,
    });
    this.modal.addEventListener('modal-closed', () => {
      clearTimeout(this.typeTimer);
      clearTimeout(this.chatTimer);
      this.current = null;
    });
    this.$ = (id) => this.modal.querySelector('#' + id);
  }

  npcState(id) {
    const all = this.getState();
    if (!all[id]) all[id] = { points: 0, seen: [], lastCandy: 0, lastGift: '', talked: '', endings: {}, story: null, chatLog: [] };
    if (!all[id].endings) all[id].endings = {};
    if (!all[id].chatLog) all[id].chatLog = [];
    return all[id];
  }

  persist(id, st) {
    const all = this.getState();
    all[id] = st;
    this.saveState(all);
  }

  open(npcId) {
    const def = getNpcDef(npcId);
    if (!def) return;
    this.current = def;
    this.$('npc-portrait').innerHTML = renderNpcPortraitSVG(def, 112);
    this.$('npc-name').textContent = def.name;
    this.$('npc-title').textContent = def.title;
    this.ui.openModal(this.modalId);
    const st = this.npcState(def.id);
    this.renderHearts(st);
    this.setView('talk');
    this.say(pick(def.greeting));
    this.renderMainMenu();
  }

  /** 'talk' = khung thoại thường · 'chat' = màn hình tin nhắn · 'story' = visual novel */
  setView(view) {
    this.view = view;
    this.$('npc-chat').hidden = view !== 'chat';
    this.$('npc-scene').hidden = view !== 'story';
    this.$('npc-text').hidden = view === 'chat';
    this.$('npc-text').dataset.speaker = 'npc';
    this.modal.classList.toggle('npc-view-chat', view === 'chat');
  }

  renderHearts(st) {
    const full = Math.floor(st.points / 2);
    const half = st.points % 2;
    const parts = [];
    for (let i = 0; i < 5; i++) parts.push(i < full ? '♥' : i === full && half ? '♡' : '♡');
    this.$('npc-hearts').innerHTML = parts
      .map((p, i) => `<span class="${i < full ? 'on' : i === full && half ? 'half' : ''}">${p}</span>`)
      .join('');
    this.$('npc-hearts').setAttribute('aria-label', `Độ thân thiết ${st.points} trên ${MAX_POINTS}`);
  }

  say(text, instant = false) {
    const el = this.$('npc-text');
    clearTimeout(this.typeTimer);
    if (instant || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = text;
      return;
    }
    el.textContent = '';
    let i = 0;
    const step = () => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i < text.length) this.typeTimer = setTimeout(step, 22);
    };
    step();
  }

  clearAreas() {
    this.$('npc-choices').innerHTML = '';
    this.$('npc-actions').innerHTML = '';
  }

  addButton(container, label, cls, onClick, disabled = false, title = '') {
    const b = document.createElement('button');
    b.className = cls;
    b.textContent = label;
    b.disabled = disabled;
    if (title) b.title = title;
    b.addEventListener('click', onClick);
    container.appendChild(b);
    return b;
  }

  renderMainMenu() {
    const def = this.current;
    if (!def) return;
    clearTimeout(this.chatTimer);
    this.setView('talk');
    this.clearAreas();
    const st = this.npcState(def.id);
    const box = this.$('npc-actions');

    if (def.mode === 'chat') {
      const unread = this.nextEpisode(def, st);
      this.addButton(box, unread ? '📱 Nhắn tin tâm tình (1 tin mới)' : '📱 Mở tin nhắn', 'pill-btn accent', () => this.openChat());
    } else {
      const story = STORIES[def.id];
      const ended = Object.keys(st.endings || {}).length;
      const inProgress = st.story && st.story.node;
      this.addButton(
        box,
        inProgress ? '💞 Tiếp tục buổi hẹn' : ended ? '💞 Hẹn lại từ đầu' : `💞 Buổi hẹn: ${story.title}`,
        'pill-btn accent',
        () => this.startStory(!inProgress)
      );
    }

    this.addButton(box, '💬 Tán gẫu', 'pill-btn', () => this.chitChat());

    const candyLeft = CANDY_COOLDOWN_MS - (Date.now() - (st.lastCandy || 0));
    this.addButton(
      box,
      candyLeft > 0 ? `🍬 Xin kẹo (còn ${Math.ceil(candyLeft / 3600000)}h)` : '🍬 Xin kẹo',
      'pill-btn blush',
      () => this.giveCandy(),
      candyLeft > 0,
      'Mỗi chị cho kẹo một lần trong vài giờ'
    );

    const giftedToday = st.lastGift === todayISO();
    this.addButton(
      box,
      giftedToday ? '🎁 Đã tặng quà hôm nay' : '🎁 Tặng quà nhỏ (1 xu)',
      'pill-btn',
      () => this.giftSmall(),
      giftedToday
    );

    this.addButton(box, '👋 Tạm biệt', 'pill-btn', () => this.ui.closeModal(this.modalId));

    if (def.mode === 'story') this.renderEndingBadges(st);
  }

  renderEndingBadges(st) {
    const e = st.endings || {};
    const mk = (k, label) => `<span class="npc-end-chip ${e[k] ? 'got' : ''}" title="${e[k] ? e[k] : 'Chưa mở'}">${e[k] ? label : '???'}</span>`;
    const row = document.createElement('div');
    row.className = 'npc-end-row';
    row.innerHTML = `<span class="text-soft">Kết cục:</span> ${mk('HE', '💖 HE')} ${mk('OE', '🌤️ OE')} ${mk('BE', '🥀 BE')}`;
    this.$('npc-actions').appendChild(row);
  }

  // ---------------------------------------------------------------- Chat (Chị Bạc Hà)
  nextEpisode(def, st) {
    const chat = CHATS[def.id];
    return chat.episodes.find((e) => st.points >= e.minPoints && !st.seen.includes(e.id));
  }

  chatBubble(who, text, instant) {
    const log = this.$('npc-chat');
    const row = document.createElement('div');
    row.className = `chat-msg ${who}`;
    row.textContent = text;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    if (!instant) sound.playPop?.();
    return row;
  }

  async chatNpcSay(lines, st) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const log = this.$('npc-chat');
    for (const text of lines) {
      if (!this.current || this.view !== 'chat') return;
      const typing = document.createElement('div');
      typing.className = 'chat-msg npc typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;
      await new Promise((r) => { this.chatTimer = setTimeout(r, reduced ? 0 : 600 + Math.min(900, text.length * 16)); });
      typing.remove();
      if (!this.current || this.view !== 'chat') return;
      this.chatBubble('npc', text);
      st.chatLog.push(['n', text]);
    }
    st.chatLog = st.chatLog.slice(-60);
  }

  openChat() {
    const def = this.current;
    const st = this.npcState(def.id);
    this.setView('chat');
    this.clearAreas();
    const log = this.$('npc-chat');
    log.innerHTML = `<div class="chat-head">📱 ${def.name} · đang online</div>`;
    st.chatLog.slice(-14).forEach(([w, t]) => this.chatBubble(w === 'b' ? 'bo' : 'npc', t, true));
    const ep = this.nextEpisode(def, st);
    if (!ep) {
      this.smallChatToday(def, st);
      return;
    }
    const divider = document.createElement('div');
    divider.className = 'chat-divider';
    divider.textContent = ep.title;
    log.appendChild(divider);
    this.runEpisode(def, ep, 0, st);
  }

  async runEpisode(def, ep, idx, st) {
    if (!this.current || this.view !== 'chat') return;
    const step = ep.steps[idx];
    if (!step) return this.finishEpisode(def, ep, st);
    this.clearAreas();
    if (step.npc) {
      await this.chatNpcSay(step.npc, st);
      this.persist(def.id, st);
      return this.runEpisode(def, ep, idx + 1, st);
    }
    const box = this.$('npc-choices');
    box.innerHTML = '';
    step.choices.forEach((c) => {
      this.addButton(box, c.text, 'npc-choice-btn', async () => {
        box.innerHTML = '';
        this.chatBubble('bo', c.text);
        st.chatLog.push(['b', c.text]);
        const before = st.points;
        st.points = Math.min(MAX_POINTS, st.points + c.points);
        this.renderHearts(st);
        if (c.points > 0) {
          this.onHearts?.(c.points * 3);
          if (Math.floor(st.points / 2) > Math.floor(before / 2)) this.onToast?.(`💗 Độ thân thiết với ${def.name} tăng lên!`);
        }
        await this.chatNpcSay(c.replies, st);
        this.persist(def.id, st);
        this.runEpisode(def, ep, idx + 1, st);
      });
    });
    this.$('npc-chat').scrollTop = this.$('npc-chat').scrollHeight;
  }

  finishEpisode(def, ep, st) {
    if (!st.seen.includes(ep.id)) st.seen.push(ep.id);
    this.persist(def.id, st);
    this.earnCoin?.(1, `Tin nhắn của ${def.name}`);
    sound.playChime();
    this.onCelebrate?.();
    this.clearAreas();
    const done = document.createElement('div');
    done.className = 'chat-divider';
    done.textContent = '— hết cuộc trò chuyện —';
    this.$('npc-chat').appendChild(done);
    this.addButton(this.$('npc-actions'), '◀ Thoát tin nhắn', 'pill-btn accent', () => this.renderMainMenu());
  }

  async smallChatToday(def, st) {
    const chat = CHATS[def.id];
    this.clearAreas();
    const lines = pick(chat.smallTalk);
    await this.chatNpcSay(lines, st);
    if (st.talked !== todayISO() && st.points < MAX_POINTS) {
      st.talked = todayISO();
      st.points += 1;
      this.renderHearts(st);
      this.onHearts?.(3);
      this.onToast?.(`💬 Hôm nay Bơ đã nhắn hỏi thăm ${def.name} (+1 điểm thân thiết)`);
    }
    this.persist(def.id, st);
    this.addButton(this.$('npc-actions'), '◀ Thoát tin nhắn', 'pill-btn accent', () => this.renderMainMenu());
  }

  // ---------------------------------------------------------------- Visual novel (Chị Mận, Chị Cam)
  startStory(fresh) {
    const def = this.current;
    const story = STORIES[def.id];
    const st = this.npcState(def.id);
    if (fresh || !st.story) st.story = { node: story.start, love: 0 };
    this.persist(def.id, st);
    this.setView('story');
    this.playNode(story, st.story.node);
  }

  lineToView(line) {
    if (typeof line === 'string') return { who: 'npc', text: line };
    if (line.n) return { who: 'narr', text: line.n };
    return { who: 'bo', text: line.b };
  }

  playNode(story, nodeId) {
    const def = this.current;
    if (!def) return;
    const st = this.npcState(def.id);
    const node = story.nodes[nodeId];
    st.story = { node: nodeId, love: st.story?.love || 0 };
    this.persist(def.id, st);
    this.clearAreas();
    const sc = this.$('npc-scene');
    sc.textContent = node.scene || '';
    const lines = node.end ? node.epilogue : node.lines;
    let i = 0;
    const next = () => {
      const v = this.lineToView(lines[i]);
      this.$('npc-text').dataset.speaker = v.who;
      this.say(v.who === 'npc' ? `${def.name}: “${v.text}”` : v.text);
      i += 1;
      this.clearAreas();
      if (i < lines.length) {
        this.addButton(this.$('npc-actions'), 'Tiếp ▶', 'pill-btn accent', next);
      } else if (node.end) {
        this.addButton(this.$('npc-actions'), '✨ Xem kết cục', 'pill-btn accent', () => this.showEnding(story, node));
      } else {
        const box = this.$('npc-choices');
        node.choices.forEach((c) => {
          this.addButton(box, c.text, 'npc-choice-btn', () => this.chooseStory(story, c));
        });
      }
    };
    next();
  }

  chooseStory(story, c) {
    const def = this.current;
    const st = this.npcState(def.id);
    st.story.love += c.love || 0;
    let next = c.next;
    if (c.branch) next = (c.branch.find((b) => b.minLove === undefined || st.story.love >= b.minLove) || c.branch[c.branch.length - 1]).next;
    if (c.love > 0) {
      sound.playChime?.();
      this.onHearts?.(c.love * 3);
    } else if (c.love < 0) {
      sound.playPop?.();
    }
    this.persist(def.id, st);
    this.playNode(story, next);
  }

  showEnding(story, node) {
    const def = this.current;
    const st = this.npcState(def.id);
    const first = !st.endings[node.end];
    st.endings[node.end] = node.title;
    st.story = null;
    const map = { HE: 10, OE: 6, BE: 2 };
    st.points = Math.max(st.points, map[node.end]);
    this.persist(def.id, st);
    this.renderHearts(st);
    this.clearAreas();
    const label = { HE: '💖 Happy Ending', OE: '🌤️ Open Ending', BE: '🥀 Bad Ending (nhẹ nhàng)' }[node.end];
    this.$('npc-scene').textContent = label;
    this.$('npc-text').dataset.speaker = 'end';
    this.say(`${label}: “${node.title}”`, true);
    if (node.end === 'HE') {
      sound.playChime();
      this.onCelebrate?.();
      this.onHearts?.(24);
      if (first) this.earnCoin?.(3, `HE cùng ${def.name}`);
    } else if (node.end === 'OE') {
      sound.playChime();
      if (first) this.earnCoin?.(1, `OE cùng ${def.name}`);
    } else {
      sound.playPop?.();
    }
    this.onToast?.(first ? `${label} · kết cục mới mở khóa!` : `${label}`);
    const got = Object.keys(st.endings).length;
    this.addButton(this.$('npc-actions'), `◀ Quay lại (${got}/3 kết cục)`, 'pill-btn accent', () => this.renderMainMenu());
    this.addButton(this.$('npc-actions'), '🔁 Chơi lại để thử lựa chọn khác', 'pill-btn', () => this.startStory(true));
  }

  chitChat() {
    const def = this.current;
    const st = this.npcState(def.id);
    this.clearAreas();
    this.say(pick(def.chitchat));
    // Một lần mỗi ngày: trò chuyện thêm +1 điểm để không phải đoán lựa chọn
    if (st.talked !== todayISO() && st.points < MAX_POINTS) {
      st.talked = todayISO();
      st.points += 1;
      this.persist(def.id, st);
      this.renderHearts(st);
      this.onHearts?.(3);
      this.onToast?.(`💬 Hôm nay Bơ đã ghé hỏi thăm ${def.name} (+1 điểm thân thiết)`);
    }
    this.addButton(this.$('npc-actions'), '◀ Quay lại', 'pill-btn', () => this.renderMainMenu());
  }

  giveCandy() {
    const def = this.current;
    const st = this.npcState(def.id);
    if (Date.now() - (st.lastCandy || 0) < CANDY_COOLDOWN_MS) return;
    st.lastCandy = Date.now();
    this.persist(def.id, st);
    sound.playPop();
    this.clearAreas();
    this.say(`${pick(def.candyLines)}  🍬 Nhận được: ${def.candy.flavor}`);
    this.onHearts?.(6);
    if (Math.random() < 0.5) this.earnCoin?.(1, `Kẹo của ${def.name}`);
    // Lưu bộ sưu tập kẹo
    const all = this.getState();
    all.__candies = all.__candies || {};
    all.__candies[def.id] = (all.__candies[def.id] || 0) + 1;
    this.saveState(all);
    this.addButton(this.$('npc-actions'), '◀ Cảm ơn chị', 'pill-btn accent', () => this.renderMainMenu());
  }

  giftSmall() {
    const def = this.current;
    const st = this.npcState(def.id);
    if (st.lastGift === todayISO()) return;
    if (this.getCoins() < 1) {
      this.onToast?.('Bơ chưa đủ xu để mua quà nhỏ. Đi dạo một vòng hồ kiếm thêm nhé!');
      return;
    }
    this.spendCoin(1);
    st.lastGift = todayISO();
    st.points = Math.min(MAX_POINTS, st.points + 1);
    this.persist(def.id, st);
    this.renderHearts(st);
    this.clearAreas();
    sound.playChime();
    this.say(pick([
      'Ôi, Bơ tặng chị hả? Dễ thương quá. Chị cảm ơn nhiều nha.',
      'Chị vui lắm! Quà nhỏ nhưng chị thấy được sự chu đáo của Bơ.',
    ]));
    this.onHearts?.(7);
    this.addButton(this.$('npc-actions'), '◀ Quay lại', 'pill-btn', () => this.renderMainMenu());
  }
}
