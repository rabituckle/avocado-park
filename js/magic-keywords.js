// Tiệm Bơ Dạo Bước — Secret Magic Typing Triggers (3D Version)

import { sound } from './sound.js';
import { getGroundHeight } from './park-3d.js';

function normalizeText(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export class MagicKeywords {
  constructor({ world, hugBubbleEl, getBoPos, onWeatherTrigger, onToast, onHearts, onHungry }) {
    this.world = world;
    this.hugBubbleEl = hugBubbleEl;
    this.getBoPos = getBoPos;
    this.onWeatherTrigger = onWeatherTrigger;
    this.onToast = onToast;
    this.onHearts = onHearts;
    this.onHungry = onHungry;

    this.buffer = '';
    this.cooldowns = new Map();
    this.timers = {};
    this.catFollowRaf = null;
  }

  feedText(rawText) {
    if (!rawText) return;
    this.buffer = (this.buffer + ' ' + rawText).slice(-48);
    const norm = normalizeText(this.buffer);

    if (/(^|\s)(mua|rain)(\s|$|[.,!?])/.test(norm) || norm.endsWith('mua') || norm.endsWith('rain')) {
      this.trigger('rain');
    }
    if (/(^|\s)(meo|meow)(\s|$|[.,!?])/.test(norm) || norm.endsWith('meo') || norm.endsWith('meow')) {
      this.trigger('cat');
    }
    if (/(^|\s)(met|om|hug)(\s|$|[.,!?])/.test(norm) || norm.endsWith('met') || norm.endsWith(' om')) {
      this.trigger('hug');
    }
    // "đói" (also accent-less "doi" typed on its own, or "hungry")
    const rawLower = this.buffer.toLowerCase().normalize('NFC');
    if (/(^|\s)(đói|doi|hungry)(\s|$|[.,!?])/.test(rawLower) || rawLower.endsWith('đói') || rawLower.endsWith(' doi') || rawLower === 'doi') {
      this.trigger('hungry');
    }
    if (norm.includes('tra sua') || norm.includes('matcha') || norm.includes('boba')) {
      this.trigger('drink');
    }
  }

  canTrigger(key, cooldownMs = 6000) {
    const now = Date.now();
    const last = this.cooldowns.get(key) || 0;
    if (now - last < cooldownMs) return false;
    this.cooldowns.set(key, now);
    this.buffer = '';
    return true;
  }

  trigger(key) {
    if (!this.canTrigger(key)) return;

    if (key === 'rain') {
      this.onWeatherTrigger?.('rain');
      this.world.boUmbrella.visible = true;
      sound.playPop();
      this.onToast?.('☔ Trời đổ mưa phùn 3D, Bơ bật ô pastel rồi nè!');
    } else if (key === 'hungry') {
      this.onHungry?.();
      this.onHearts?.(3);
    } else if (key === 'cat') {
      this.summonCompanionCat();
      sound.playMeow();
      this.onHearts?.(5);
      this.onToast?.('🐱 Meow~ Bé mèo 3D đang lon ton chạy lại vẫy đuôi!');
    } else if (key === 'hug') {
      this.world.boHugBuddy.visible = true;
      this.hugBubbleEl?.classList.remove('hidden');
      clearTimeout(this.timers.hug);
      this.timers.hug = setTimeout(() => {
        this.world.boHugBuddy.visible = false;
        this.hugBubbleEl?.classList.add('hidden');
      }, 5600);
      sound.playChime();
      this.onHearts?.(8);
      this.onToast?.('🥑 Nghỉ một chút nhé Bơ ơi! Có cái ôm thật ấm nè.');
    } else if (key === 'drink') {
      this.world.boDrink.visible = true;
      clearTimeout(this.timers.drink);
      this.timers.drink = setTimeout(() => {
        this.world.boDrink.visible = false;
      }, 15000);
      sound.playPop();
      this.onToast?.('🧋 Một ly trà sữa / matcha mát lạnh đã xuất hiện trên tay Bơ!');
    }
  }

  setUmbrellaPersistent(visible) {
    if (this.world?.boUmbrella) {
      this.world.boUmbrella.visible = visible;
    }
  }

  summonCompanionCat() {
    const cat = this.world?.companionCat;
    if (!cat) return;
    const startBo = this.getBoPos();
    let cx = startBo.x + (Math.random() < 0.5 ? -10 : 10);
    let cz = startBo.z + (Math.random() - 0.5) * 8;
    cat.visible = true;
    if (this.catFollowRaf) cancelAnimationFrame(this.catFollowRaf);

    const endAt = performance.now() + 10000;
    const step = (now) => {
      const bo = this.getBoPos();
      const tx = bo.x + 2.6;
      const tz = bo.z + 1.2;
      cx += (tx - cx) * 0.06;
      cz += (tz - cz) * 0.06;
      cat.position.set(cx, getGroundHeight(cx, cz), cz);
      cat.lookAt(bo.x, getGroundHeight(bo.x, bo.z) + 0.5, bo.z);
      if (now < endAt) {
        this.catFollowRaf = requestAnimationFrame(step);
      } else {
        cat.visible = false;
      }
    };
    this.catFollowRaf = requestAnimationFrame(step);
  }
}
