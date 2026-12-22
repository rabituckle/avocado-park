// Tiệm Bơ Dạo Bước — Main 3D Application Bootstrap

import { storage } from './storage.js';
import { sound } from './sound.js';
import { Park3DWorld } from './park-3d.js';
import { WalkEngine3D } from './walk-engine.js';
import { MagicKeywords } from './magic-keywords.js';
import { GachaponWardrobe } from './gachapon-wardrobe.js';
import { CatsCollection } from './cats-collection.js';
import { WalkmanYTPlayer } from './yt-player.js';
import { SessionManager } from './session-tasks.js';
import { Sketchpad } from './sketchpad.js';
import { ExtrasController } from './extras.js';
import { NpcDialogue } from './npcs.js';
import { PetalCatchGame, PunchBagGame } from './minigames.js';
import { StreetFood } from './street-food.js';
import { CostumeStudio } from './costume.js';

class ParkApp3D {
  constructor() {
    this.profile = storage.getProfile();
    this.benchReadIds = storage.getBenchNotesRead();
    this.playlists = storage.getPlaylists();
    this.catsAlbum = storage.getCatsAlbum();
    this.journalEntries = storage.getJournalEntries();
    this.tasks = storage.getTasks();

    this.keepThoughts = false;
    this.sessionThoughts = [];
    this.activeNearbyBench = null;

    this.initUI();
    this.initModalA11y();
    try {
      this.init3DWorld();
    } catch (err) {
      console.error('Không khởi tạo được cảnh 3D:', err);
      this.world = null;
      this.walk = this.createNullWalk();
      this.magic = { feedText() {}, setUmbrellaPersistent() {} };
      document.getElementById('webgl-fallback')?.classList.remove('hidden');
    }
    this.initModules();
    this.applyWeather(this.profile.weather, false);
    this.updateCoinsUI(false);
    this.bindGlobalEvents();

    // Hide the boot loader after the first frames are drawn
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.getElementById('boot-loader')?.classList.add('done');
    }));

    setTimeout(() => {
      this.toast('🥑 Chào Bơ đến Avocado Park 3D! Gõ gì đó để chữ bay lên theo từng bước chân nhé.', true);
    }, 600);
  }

  initUI() {
    // Modal close buttons & backdrop click
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.add('hidden');
      });
    });

    // Weather switcher
    document.querySelectorAll('.weather-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.unlockAndStart();
        this.applyWeather(btn.dataset.weather, true);
      });
    });

    // Camera mode toggle (Sau lưng ↔ Góc nghiêng 3D)
    const camBtn = document.getElementById('btn-camera-mode');
    const camLabel = document.getElementById('camera-mode-label');
    camBtn?.addEventListener('click', () => {
      const mode = this.walk.toggleCameraMode();
      if (camLabel) camLabel.textContent = mode === 'behind' ? 'Sau lưng' : 'Góc nghiêng';
      this.toast(
        mode === 'behind'
          ? '🎥 Góc nhìn sau lưng Bơ (kiểu A Short Hike)'
          : '🎥 Góc nhìn nghiêng toàn cảnh hồ (kiểu Animal Crossing)'
      );
      sound.playPop();
    });

    // Collapsible Right HUD Sidebar
    const sidebar = document.getElementById('sidebar-shell');
    const reopenBtn = document.getElementById('btn-expand-sidebar');
    document.getElementById('btn-collapse-sidebar')?.addEventListener('click', () => {
      sidebar?.classList.add('collapsed');
      reopenBtn?.classList.remove('hidden');
    });
    reopenBtn?.addEventListener('click', () => {
      sidebar?.classList.remove('collapsed');
      reopenBtn?.classList.add('hidden');
    });

    if (window.matchMedia('(max-width: 720px)').matches) {
      sidebar?.classList.add('collapsed');
      reopenBtn?.classList.remove('hidden');
    }

    // Ambient sound controls
    const muteBtn = document.getElementById('btn-ambient-mute');
    const volSlider = document.getElementById('ambient-volume');
    muteBtn?.addEventListener('click', () => {
      sound.unlockAndStart();
      sound.setMuted(!sound.muted);
      muteBtn.textContent = sound.muted ? '🔇' : '🔊';
    });
    volSlider?.addEventListener('input', (e) => {
      sound.unlockAndStart();
      const v = Number(e.target.value) / 100;
      sound.setVolume(v);
      if (v > 0 && sound.muted) {
        sound.setMuted(false);
        if (muteBtn) muteBtn.textContent = '🔊';
      }
    });

    // Header & Dock buttons
    document.getElementById('btn-open-gachapon')?.addEventListener('click', () => this.openModal('modal-gachapon'));
    document.getElementById('btn-open-candy')?.addEventListener('click', () => this.openModal('modal-candy'));
    document.getElementById('btn-open-bulletin')?.addEventListener('click', () => this.extras.openBulletin());
    document.getElementById('btn-open-sketchpad')?.addEventListener('click', () => this.openModal('modal-sketchpad'));
    document.getElementById('btn-open-wardrobe')?.addEventListener('click', () => {
      this.gachapon.render();
      this.openModal('modal-wardrobe');
    });
    document.getElementById('btn-open-cats')?.addEventListener('click', () => this.cats.openAlbumOnly());
    document.getElementById('btn-open-worry')?.addEventListener('click', () => this.openModal('modal-worry'));
    document.getElementById('btn-open-costume')?.addEventListener('click', () => this.costume?.open());
    document.getElementById('btn-open-journal')?.addEventListener('click', () => this.extras.openJournal());
    document.getElementById('btn-sidebar-journal')?.addEventListener('click', () => this.extras.openJournal());
    document.getElementById('btn-reminder-journal')?.addEventListener('click', () => {
      this.closeModal('modal-reminder');
      this.extras.openJournal();
    });
    document.getElementById('btn-spawn-cat-now')?.addEventListener('click', () => {
      sound.unlockAndStart();
      this.cats.spawnRandomCat(true);
    });
    document.getElementById('btn-magic-hints')?.addEventListener('click', () => this.extras.openBulletin());

    // Keep thoughts toggle
    const keepBtn = document.getElementById('btn-keep-thoughts');
    keepBtn?.addEventListener('click', () => {
      this.keepThoughts = !this.keepThoughts;
      keepBtn.classList.toggle('active', this.keepThoughts);
      this.toast(
        this.keepThoughts
          ? '💌 Sẽ giữ lại các dòng Bơ gõ (nhấn Enter) vào Sổ Tay.'
          : '🫧 Chữ sẽ bay lên rồi tan biến nhẹ nhõm nhé!'
      );
    });

    // Proximity prompt click (sit on nearby bench)
    document.getElementById('map-prompt-pill')?.addEventListener('click', () => {
      if (this.activeSpot && !this.activeNearbyBench) {
        this.activateSpot(this.activeSpot);
      } else if (this.activeNearbyBench) {
        this.walk.sitAt(this.activeNearbyBench.x, this.activeNearbyBench.z + 0.8);
        this.extras.openBenchNote(this.activeNearbyBench.id);
      }
    });
  }

  init3DWorld() {
    const canvas = document.getElementById('park-canvas-3d');
    const floatingLayer = document.getElementById('ephemeral-layer');
    const hugBubbleEl = document.getElementById('hug-bubble-3d');

    this.world = new Park3DWorld(canvas, this.profile.equipped_item, this.benchReadIds);

    this.walk = new WalkEngine3D({
      world: this.world,
      floatingLayer,
      hugBubbleEl,
      onLapComplete: () => {
        sound.playChime();
        this.earnCoin(1, 'Đi trọn 1 vòng Hồ Bảy Mẫu');
        this.spawnConfetti(30);
      },
      onBurstChange: (active, ride) => {
        const pill = document.getElementById('walk-status-pill');
        pill?.classList.toggle('burst-active', active);
        if (active) {
          sound.playChime();
          this.spawnConfetti(24);
          this.toast(
            ride === 'duck'
              ? '🦆 Xả stress hết cỡ! Bơ đang đạp xe đạp vịt Hồ Bảy Mẫu 3D!'
              : '🥑💨 Siêu tốc! Bơ đang lướt trên quả bơ khổng lồ cầu vồng!',
            true
          );
        }
      },
      onStatusChange: (text, isBurst) => {
        const iconEl = document.getElementById('walk-status-icon');
        const textEl = document.getElementById('walk-status-text');
        if (textEl) textEl.textContent = text;
        if (iconEl) iconEl.textContent = isBurst ? '🌈' : '🥑';
      },
      onBoatChange: (on) => {
        const promptEl = document.getElementById('map-prompt-pill');
        if (!promptEl) return;
        if (on) {
          promptEl.textContent = '🦆 W/S hoặc ↑/↓ đạp · A/D hoặc ←/→ lái · E lên bờ (khi gần bờ)';
          promptEl.classList.remove('hidden');
        } else {
          promptEl.classList.add('hidden');
          this.toast('🌿 Bơ đã lên bờ. Vịt ở lại đợi Bơ nhé!');
        }
      },
      onSpotProximity: (spot) => {
        if (this.walk?.onBoat) return;
        this.activeSpot = spot;
        const promptEl = document.getElementById('map-prompt-pill');
        if (!promptEl) return;
        if (spot) {
          promptEl.textContent = `${spot.emoji} ${spot.label} — ${spot.prompt}`;
          promptEl.classList.remove('hidden');
        } else if (!this.activeNearbyBench) {
          promptEl.classList.add('hidden');
        }
      },
      onBenchProximity: (bench) => {
        if (this.walk?.onBoat) return;
        this.activeNearbyBench = bench;
        const promptEl = document.getElementById('map-prompt-pill');
        if (!promptEl) return;
        if (bench) {
          promptEl.textContent = `🪑 ${bench.name} — Click hoặc nhấn E để ngồi đọc lời nhắn`;
          promptEl.classList.remove('hidden');
        } else if (!this.activeSpot) {
          promptEl.classList.add('hidden');
        }
      },
    });

    this.magic = new MagicKeywords({
      world: this.world,
      hugBubbleEl,
      getBoPos: () => ({ x: this.walk.pos.x, z: this.walk.pos.z }),
      onWeatherTrigger: (w) => this.applyWeather(w, false),
      onToast: (msg) => this.toast(msg, true),
      onHearts: (count) => this.spawnHearts(count),
      onHungry: () => this.onHungry(),
    });

    // 3D Raycasting hover cursor & click interactions
    canvas.addEventListener('pointermove', (e) => {
      if (this.walk.dragging) {
        canvas.classList.remove('hover-interactive');
        return;
      }
      const hit = this.world.pickInteractable(e.clientX, e.clientY);
      canvas.classList.toggle('hover-interactive', Boolean(hit));
    });

    canvas.addEventListener('click', (e) => {
      if (this.walk.dragMoved) return;
      const hit = this.world.pickInteractable(e.clientX, e.clientY);
      if (!hit) return;
      sound.unlockAndStart();
      if (hit.interactType === 'bench') {
        this.extras.openBenchNote(hit.benchId);
      } else if (hit.interactType === 'gachapon') {
        this.openModal('modal-gachapon');
      } else if (hit.interactType === 'bulletin') {
        this.extras.openBulletin();
      } else if (hit.interactType === 'cat') {
        this.cats.openActiveCat();
      } else if (hit.interactType === 'spot') {
        const spot = this.world.spots.find((sp) => sp.id === hit.spotId);
        if (spot) this.activateSpot(spot);
      }
    });
  }

  initModules() {
    this.gachapon = new GachaponWardrobe({
      profile: this.profile,
      onProfileChange: (profile) => {
        this.profile = profile;
        storage.saveProfile(this.profile);
        this.updateCoinsUI(false);
      },
      onEquipChange: (itemId) => {
        this.world?.setEquippedItem(itemId);
      },
      onToast: (msg) => this.toast(msg, true),
      onCelebrate: () => {
        this.walk.celebrate();
        this.spawnConfetti(28);
      },
      openModal: (id) => this.openModal(id),
    });

    this.cats = new CatsCollection({
      album: this.catsAlbum,
      onAlbumChange: (album) => {
        this.catsAlbum = album;
        storage.saveCatsAlbum(album);
      },
      onSpawn3D: (spot, furHex) => this.world?.showVisitingCat(spot, furHex),
      onHide3D: () => this.world?.hideVisitingCat(),
      onToast: (msg) => this.toast(msg, true),
      onHearts: (n) => this.spawnHearts(n),
      openModal: (id) => this.openModal(id),
    });

    this.ytPlayer = new WalkmanYTPlayer({
      playlists: this.playlists,
      onPlaylistsChange: (list) => {
        this.playlists = list;
        storage.savePlaylists(list);
      },
      onToast: (msg) => this.toast(msg),
    });

    this.session = new SessionManager({
      tasks: this.tasks,
      onTasksChange: (list) => {
        this.tasks = list;
        storage.saveTasks(list);
      },
      onEarnCoin: (amount, reason) => this.earnCoin(amount, reason),
      onCelebrate: () => {
        this.walk.celebrate();
        this.spawnConfetti(26);
      },
      onSessionComplete: () => {
        this.openModal('modal-reminder');
      },
      onToast: (msg) => this.toast(msg),
    });

    this.sketchpad = new Sketchpad({
      onSaveDoodle: (dataUrl) => this.extras.setDraftDoodle(dataUrl),
      onToast: (msg) => this.toast(msg, true),
    });

    this.extras = new ExtrasController({
      benchReadIds: this.benchReadIds,
      onBenchReadChange: (list) => {
        this.benchReadIds = list;
        storage.saveBenchNotesRead(list);
        list.forEach((id) => this.world?.markBenchRead(id));
      },
      journalEntries: this.journalEntries,
      onJournalChange: (list) => {
        this.journalEntries = list;
        storage.saveJournalEntries(list);
      },
      getCompletedTasks: () => this.session.getCompletedTasks(),
      getCatsCount: () => this.catsAlbum.length,
      getKeptThoughts: () => this.sessionThoughts,
      clearSessionDrafts: () => {
        this.sessionThoughts = [];
      },
      onToast: (msg) => this.toast(msg, true),
      onHearts: (n) => this.spawnHearts(n),
      openModal: (id) => this.openModal(id),
      onDataImported: () => window.location.reload(),
    });

    this.initFeatureModules();
  }

  initFeatureModules() {
    this.extrasData = storage.getExtras();
    const getExtras = () => this.extrasData;
    const saveExtras = (obj) => {
      this.extrasData = obj;
      return storage.saveExtras(obj);
    };
    const ui = {
      createModal: (cfg) => this.createModal(cfg),
      openModal: (id) => this.openModal(id),
      closeModal: (id) => this.closeModal(id),
    };
    const shared = {
      ui,
      world: this.world,
      getExtras,
      saveExtras,
      earnCoin: (n, why) => this.earnCoin(n, why),
      onToast: (msg, sweet) => this.toast(msg, sweet),
      onHearts: (n) => this.spawnHearts(n),
      onCelebrate: () => {
        this.walk.celebrate();
        this.spawnConfetti(26);
      },
    };

    this.npcs = new NpcDialogue({
      ...shared,
      getState: () => (this.extrasData.npc ||= {}),
      saveState: (npc) => {
        this.extrasData.npc = npc;
        storage.saveExtras(this.extrasData);
      },
      spendCoin: (n) => this.spendCoin(n),
      getCoins: () => this.profile.coins,
    });
    this.petals = new PetalCatchGame(shared);
    this.punch = new PunchBagGame(shared);
    this.stall = new StreetFood({
      ...shared,
      getCoins: () => this.profile.coins,
      spendCoin: (n) => this.spendCoin(n),
      spawnFoodFx: (emoji) => this.spawnFoodFx(emoji),
    });
    this.costume = new CostumeStudio(shared);
  }

  activateSpot(spot) {
    sound.unlockAndStart();
    if (spot.type === 'npc') this.npcs.open(spot.npcId);
    else if (spot.type === 'pinktree') this.petals.open();
    else if (spot.type === 'punch') this.punch.open();
    else if (spot.type === 'stall') this.stall.open();
    else if (spot.type === 'duckdock') this.walk.boardDuck();
  }

  spendCoin(n) {
    this.profile.coins = Math.max(0, this.profile.coins - n);
    storage.saveProfile(this.profile);
    this.updateCoinsUI(false);
    this.gachapon?.syncProfile(this.profile);
  }

  spawnFoodFx(emoji) {
    const layer = document.getElementById('fx-layer');
    if (!layer) return;
    const pos = this.walk.getBoScreenCoords();
    for (let i = 0; i < 7; i++) {
      const el = document.createElement('div');
      el.className = 'fx-heart';
      el.textContent = emoji;
      el.style.left = `${pos.x + (Math.random() - 0.5) * 70}px`;
      el.style.top = `${pos.y - 20}px`;
      el.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
      el.style.animationDelay = `${i * 0.1}s`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 2000);
    }
  }

  // Triggered by typing "đói": food shower + free treat at the stall
  onHungry() {
    this.stall?.setHungry(true);
    this.spawnFoodFx('🍢');
    this.spawnFoodFx('🌭');
    this.spawnFoodFx('🧀');
    sound.playCrunch();
    this.toast('🍢 Bụng Bơ đang kêu ọt ọt! Ra Quầy Xiên Bẩn ở phía Đông Nam (bên Rừng Cọ), Cô Xiên mời Bơ một món nè.', true);
  }

  applyWeather(weather, announce = true) {
    document.body.setAttribute('data-weather', weather);
    this.profile.weather = weather;
    storage.saveProfile(this.profile);
    this.world?.applyWeather(weather);
    sound.setWeather(weather);
    this.magic?.setUmbrellaPersistent(weather === 'rain');

    document.querySelectorAll('.weather-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.weather === weather);
      btn.setAttribute('aria-pressed', String(btn.dataset.weather === weather));
    });

    if (announce) {
      const names = {
        sunny: '☀️ Nắng vàng rực rỡ — tiếng chim hót ríu rít!',
        cloudy: '⛅ Trời nhiều mây mát mẻ — lá bay 3D nhè nhẹ.',
        sunset: '🌇 Hoàng hôn tím hồng mộng mơ bên Hồ Bảy Mẫu.',
        night: '🌙 Đêm đom đóm lập lòe quanh Đảo Hòa Bình!',
        rain: '🌧️ Mưa phùn 3D dịu nhẹ — Bơ bật chiếc ô pastel!',
      };
      this.toast(names[weather] || '');
    }
  }

  earnCoin(amount = 1, reason = '') {
    this.profile.coins += amount;
    storage.saveProfile(this.profile);
    this.updateCoinsUI(true);
    this.gachapon?.syncProfile(this.profile);
    sound.playCoin();
    if (reason) {
      this.toast(`🪙 +${amount} Xu Bơ (${reason})!`, true);
    }
  }

  updateCoinsUI(bump = false) {
    const el = document.getElementById('coin-count');
    const badge = document.getElementById('coin-badge');
    const gachaEl = document.getElementById('gacha-coin-count');
    if (el) el.textContent = String(this.profile.coins);
    if (gachaEl) gachaEl.textContent = String(this.profile.coins);
    if (bump && badge) {
      badge.classList.remove('bump');
      void badge.getBoundingClientRect();
      badge.classList.add('bump');
    }
  }

  bindGlobalEvents() {
    const typingInput = document.getElementById('typing-input');
    let lastInputVal = '';

    typingInput?.addEventListener('keydown', (e) => {
      sound.unlockAndStart();

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        if (!typingInput.value) {
          e.preventDefault();
          this.walk.setArrowKey(e.code, true);
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        const line = typingInput.value.trim();
        if (line) {
          this.walk.spawnFloatingBubble(line);
          this.magic.feedText(line);
          if (this.keepThoughts) {
            this.sessionThoughts.push(line);
            this.toast('💌 Đã giữ dòng tâm sự vào Sổ Tay!');
          }
          typingInput.value = '';
          lastInputVal = '';
        }
        return;
      }

      if (e.key.length === 1 || e.key === 'Backspace' || e.key === ' ') {
        this.walk.handleTypingImpulse();
      }
    });

    // Real-time floating letter popping RIGHT ABOVE Bơ's head as you type!
    // Supports Vietnamese IME composition seamlessly by inspecting value delta!
    typingInput?.addEventListener('input', () => {
      const val = typingInput.value;
      if (val.length > lastInputVal.length) {
        const added = val.slice(lastInputVal.length);
        for (const ch of added) {
          this.walk.spawnFloatingChar(ch);
        }
        this.walk.handleTypingImpulse();
      } else if (val.length === lastInputVal.length && val !== lastInputVal && val.length > 0) {
        // Vietnamese diacritic composed onto the last character!
        this.walk.spawnFloatingChar(val[val.length - 1]);
      }
      lastInputVal = val;
      this.magic.feedText(val);
    });

    typingInput?.addEventListener('keyup', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        this.walk.setArrowKey(e.code, false);
      }
    });

    // Global keyboard handler (walk/type anywhere outside inputs & modals)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const open = document.querySelectorAll('.modal-backdrop:not(.hidden)');
        if (open.length) open[open.length - 1].classList.add('hidden');
        return;
      }

      const modalOpen = Boolean(document.querySelector('.modal-backdrop:not(.hidden)'));
      if (modalOpen) return;

      const active = document.activeElement;
      const inInput =
        active &&
        (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.tagName === 'SELECT');
      if (inInput) return;

      if (active && (active.tagName === 'BUTTON' || active.tagName === 'A') && (e.key === ' ' || e.key === 'Enter')) return;

      sound.unlockAndStart();

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        if (e.code.startsWith('Arrow')) e.preventDefault();
        this.walk.setArrowKey(e.code, true);
        return;
      }

      if (e.code === 'KeyE' && this.walk.onBoat) {
        if (!this.walk.tryDismount()) this.toast('Bơ cần đạp vịt lại gần bờ hơn rồi mới lên được nhé.');
        return;
      }

      if (e.code === 'KeyE' && this.activeSpot && !this.activeNearbyBench) {
        this.activateSpot(this.activeSpot);
        return;
      }

      if (e.code === 'KeyE' && this.activeNearbyBench) {
        this.walk.sitAt(this.activeNearbyBench.x, this.activeNearbyBench.z + 0.8);
        this.extras.openBenchNote(this.activeNearbyBench.id);
        return;
      }

      // Printable key anywhere immediately moves Bơ AND pops letter up in 3D space!
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        this.walk.handleTypingImpulse();
        this.walk.spawnFloatingChar(e.key);
        this.magic.feedText(e.key);
      }
    });

    // Avoid "stuck" walking when the window loses focus while a key is held
    window.addEventListener('blur', () => this.walk.keysDown?.clear());

    window.addEventListener('keyup', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        this.walk.setArrowKey(e.code, false);
      }
    });
  }

  createNullWalk() {
    // Minimal stand-in so UI modules keep working when WebGL is unavailable
    return {
      pos: { x: 0, z: 0 }, keysDown: new Set(), dragging: false, dragMoved: false,
      toggleCameraMode: () => 'behind', setArrowKey() {}, handleTypingImpulse() {},
      spawnFloatingChar() {}, spawnFloatingBubble() {}, celebrate() {}, sitAt() {},
      getBoScreenCoords: () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 }),
    };
  }

  // Focus management, focus trap and labelling for every modal (observed, so any module that
  // toggles the `hidden` class gets the same behaviour).
  initModalA11y() {
    this.modalOpeners = new Map();
    document.querySelectorAll('.modal-backdrop').forEach((bd) => this.setupModalA11y(bd));
  }

  // Focus management, focus trap and labelling for a modal. Uses a MutationObserver, so any
  // module that toggles the `hidden` class gets the same behaviour.
  setupModalA11y(bd) {
    const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const title = bd.querySelector('.modal-title, h3');
    if (title) {
      if (!title.id) title.id = `${bd.id}-title`;
      bd.setAttribute('aria-labelledby', title.id);
    }
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');

    bd.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = [...bd.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    let wasHidden = bd.classList.contains('hidden');
    new MutationObserver(() => {
      const hidden = bd.classList.contains('hidden');
      if (hidden === wasHidden) return;
      wasHidden = hidden;
      if (!hidden) {
        this.modalOpeners.set(bd.id, document.activeElement);
        requestAnimationFrame(() => {
          const target = bd.querySelector('.modal-close') || bd.querySelector(FOCUSABLE);
          target?.focus({ preventScroll: true });
        });
      } else {
        const opener = this.modalOpeners.get(bd.id);
        this.modalOpeners.delete(bd.id);
        if (opener && document.contains(opener) && typeof opener.focus === 'function') opener.focus({ preventScroll: true });
        bd.dispatchEvent(new CustomEvent('modal-closed'));
      }
    }).observe(bd, { attributes: true, attributeFilter: ['class'] });
  }

  // Builds a modal at runtime (used by the newer feature modules).
  createModal({ id, title, wide = false, bodyHTML = '' }) {
    let bd = document.getElementById(id);
    if (bd) return bd;
    bd = document.createElement('div');
    bd.className = 'modal-backdrop hidden';
    bd.id = id;
    bd.innerHTML = `
      <div class="modal-card ${wide ? 'wide' : ''}">
        <div class="modal-head">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" data-close="${id}" aria-label="Đóng">✕</button>
        </div>
        <div class="modal-body-x">${bodyHTML}</div>
      </div>`;
    document.body.appendChild(bd);
    bd.querySelector('.modal-close').addEventListener('click', () => this.closeModal(id));
    bd.addEventListener('click', (e) => { if (e.target === bd) this.closeModal(id); });
    this.setupModalA11y(bd);
    return bd;
  }

  openModal(id) {
    document.getElementById(id)?.classList.remove('hidden');
  }

  closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  spawnConfetti(count = 20) {
    const layer = document.getElementById('fx-layer');
    if (!layer) return;
    const pos = this.walk.getBoScreenCoords();
    const colors = ['#7A9D7E', '#E8A598', '#F2C97D', '#B8D8D8', '#C7B9D9', '#FFF1B8'];
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'fx-confetti';
      el.style.left = `${pos.x}px`;
      el.style.top = `${pos.y}px`;
      el.style.background = colors[i % colors.length];
      el.style.setProperty('--dx', `${(Math.random() - 0.5) * 200}px`);
      el.style.setProperty('--dy', `${-50 + Math.random() * 160}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 720}deg`);
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1200);
    }
  }

  spawnHearts(count = 5) {
    const layer = document.getElementById('fx-layer');
    if (!layer) return;
    const pos = this.walk.getBoScreenCoords();
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'fx-heart';
      el.textContent = i % 2 === 0 ? '♥' : '💗';
      el.style.color = i % 2 === 0 ? '#E8A598' : '#7A9D7E';
      el.style.left = `${pos.x + (Math.random() - 0.5) * 52}px`;
      el.style.top = `${pos.y - 10}px`;
      el.style.setProperty('--drift', `${(Math.random() - 0.5) * 64}px`);
      el.style.animationDelay = `${i * 0.08}s`;
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  toast(message, sweet = false) {
    const wrap = document.getElementById('toast-container');
    if (!wrap || !message) return;
    const el = document.createElement('div');
    el.className = `toast ${sweet ? 'sweet' : ''}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3300);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.__tiemBoApp = new ParkApp3D();
});
