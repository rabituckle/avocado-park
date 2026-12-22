// Tiệm Bơ Dạo Bước — Local Storage & JSON Backup

export const STORAGE_KEYS = {
  profile: 'bo_profile',
  benchNotes: 'bo_bench_notes_read',
  playlists: 'bo_yt_playlists',
  cats: 'bo_cats_album',
  journal: 'bo_journal_entries',
  tasks: 'bo_session_tasks',
  extras: 'bo_extras_v1',
};

const DEFAULT_PROFILE = {
  coins: 5,
  equipped_item: 'avocado_backpack',
  unlocked_items: ['default', 'avocado_backpack'],
  weather: 'sunny',
};

const DEFAULT_PLAYLISTS = [
  {
    id: 'pl_lofi_lake',
    title: 'Nhạc chill dạo hồ (Lofi Girl)',
    url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    type: 'video',
    mediaId: 'jfKfPfyJRdk',
  },
  {
    id: 'pl_soft_piano',
    title: 'Piano êm dịu buổi chiều',
    url: 'https://www.youtube.com/watch?v=lTRiuFIWV54',
    type: 'video',
    mediaId: 'lTRiuFIWV54',
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return parsed ?? structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn('Không thể lưu dữ liệu vào localStorage:', err);
    return false;
  }
}

export const storage = {
  getProfile() {
    const data = safeRead(STORAGE_KEYS.profile, DEFAULT_PROFILE);
    const unlocked = Array.isArray(data.unlocked_items) ? data.unlocked_items : ['default'];
    if (!unlocked.includes('default')) unlocked.unshift('default');
    return {
      coins: typeof data.coins === 'number' && Number.isFinite(data.coins) ? Math.max(0, Math.floor(data.coins)) : 5,
      equipped_item: unlocked.includes(data.equipped_item) ? data.equipped_item : 'default',
      unlocked_items: [...new Set(unlocked)],
      weather: ['sunny', 'cloudy', 'sunset', 'night', 'rain'].includes(data.weather) ? data.weather : 'sunny',
    };
  },

  saveProfile(profile) {
    return safeWrite(STORAGE_KEYS.profile, profile);
  },

  getBenchNotesRead() {
    const list = safeRead(STORAGE_KEYS.benchNotes, []);
    return Array.isArray(list) ? list : [];
  },

  saveBenchNotesRead(list) {
    return safeWrite(STORAGE_KEYS.benchNotes, [...new Set(list)]);
  },

  getPlaylists() {
    const list = safeRead(STORAGE_KEYS.playlists, DEFAULT_PLAYLISTS);
    return Array.isArray(list) ? list : structuredClone(DEFAULT_PLAYLISTS);
  },

  savePlaylists(list) {
    return safeWrite(STORAGE_KEYS.playlists, list);
  },

  getCatsAlbum() {
    const list = safeRead(STORAGE_KEYS.cats, []);
    return Array.isArray(list) ? list : [];
  },

  saveCatsAlbum(list) {
    return safeWrite(STORAGE_KEYS.cats, list);
  },

  getJournalEntries() {
    const list = safeRead(STORAGE_KEYS.journal, []);
    return Array.isArray(list) ? list : [];
  },

  saveJournalEntries(list) {
    return safeWrite(STORAGE_KEYS.journal, list);
  },

  getTasks() {
    const list = safeRead(STORAGE_KEYS.tasks, [
      { id: 't_init_1', text: 'Uống 1 cốc nước ấm', done: false },
      { id: 't_init_2', text: 'Thả lỏng vai và hít thở sâu', done: false },
    ]);
    return Array.isArray(list) ? list.slice(0, 5) : [];
  },

  saveTasks(list) {
    return safeWrite(STORAGE_KEYS.tasks, list.slice(0, 5));
  },

  // Free-form state for newer features (NPC affinity, food log, costume, minigame stats...)
  getExtras() {
    const d = safeRead(STORAGE_KEYS.extras, {});
    return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  },

  saveExtras(obj) {
    return safeWrite(STORAGE_KEYS.extras, obj);
  },

  exportAll() {
    return {
      app: 'tiem-bo-dao-buoc',
      version: '1.1',
      exportedAt: new Date().toISOString(),
      data: {
        [STORAGE_KEYS.profile]: this.getProfile(),
        [STORAGE_KEYS.benchNotes]: this.getBenchNotesRead(),
        [STORAGE_KEYS.playlists]: this.getPlaylists(),
        [STORAGE_KEYS.cats]: this.getCatsAlbum(),
        [STORAGE_KEYS.journal]: this.getJournalEntries(),
        [STORAGE_KEYS.tasks]: this.getTasks(),
        [STORAGE_KEYS.extras]: this.getExtras(),
      },
    };
  },

  importAll(payload) {
    const source = payload?.data ?? payload;
    if (!source || typeof source !== 'object') {
      throw new Error('File sao lưu không hợp lệ.');
    }
    if (source[STORAGE_KEYS.profile]) this.saveProfile(source[STORAGE_KEYS.profile]);
    if (Array.isArray(source[STORAGE_KEYS.benchNotes])) this.saveBenchNotesRead(source[STORAGE_KEYS.benchNotes]);
    if (Array.isArray(source[STORAGE_KEYS.playlists])) this.savePlaylists(source[STORAGE_KEYS.playlists]);
    if (Array.isArray(source[STORAGE_KEYS.cats])) this.saveCatsAlbum(source[STORAGE_KEYS.cats]);
    if (Array.isArray(source[STORAGE_KEYS.journal])) this.saveJournalEntries(source[STORAGE_KEYS.journal]);
    if (Array.isArray(source[STORAGE_KEYS.tasks])) this.saveTasks(source[STORAGE_KEYS.tasks]);
    if (source[STORAGE_KEYS.extras] && typeof source[STORAGE_KEYS.extras] === 'object') this.saveExtras(source[STORAGE_KEYS.extras]);
  },
};

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateVN(isoDate) {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

