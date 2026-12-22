// Tiệm Bơ Dạo Bước — Pastel Walkman YouTube Player (IFrame Player API)

export function parseYouTubeUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = url.hostname.replace(/^www\./, '');
    const listId = url.searchParams.get('list');
    let videoId = null;

    if (host === 'youtu.be') {
      videoId = url.pathname.slice(1).split('/')[0];
    } else if (host.endsWith('youtube.com') || host === 'music.youtube.com') {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v');
      } else if (url.pathname.startsWith('/shorts/')) {
        videoId = url.pathname.split('/')[2];
      } else if (url.pathname.startsWith('/embed/')) {
        videoId = url.pathname.split('/')[2];
      } else if (url.pathname.startsWith('/live/')) {
        videoId = url.pathname.split('/')[2];
      }
    }

    if (listId && !videoId) {
      return { type: 'playlist', mediaId: listId, url: trimmed };
    }
    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return { type: 'video', mediaId: videoId, url: trimmed, listId: listId || null };
    }
    if (listId) {
      return { type: 'playlist', mediaId: listId, url: trimmed };
    }
  } catch {
    // fallback raw 11-char ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return { type: 'video', mediaId: trimmed, url: `https://www.youtube.com/watch?v=${trimmed}` };
    }
  }
  return null;
}

let ytApiPromise = null;
function loadYouTubeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => reject(new Error('Không thể tải YouTube API (kiểm tra kết nối mạng).'));
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

export class WalkmanYTPlayer {
  constructor({ playlists, onPlaylistsChange, onToast }) {
    this.playlists = playlists;
    this.onPlaylistsChange = onPlaylistsChange;
    this.onToast = onToast;

    this.currentIndex = 0;
    this.isPlaying = false;
    this.isLooping = true;
    this.volume = 65;
    this.player = null;
    this.playerReady = false;
    this.videoVisible = false;

    this.titleEl = document.getElementById('yt-track-title');
    this.subEl = document.getElementById('yt-track-sub');
    this.reelL = document.getElementById('reel-left');
    this.reelR = document.getElementById('reel-right');
    this.playBtn = document.getElementById('yt-play');
    this.loopBtn = document.getElementById('yt-loop');
    this.volInput = document.getElementById('yt-volume');
    this.volLabel = document.getElementById('yt-vol-label');
    this.frameWrap = document.getElementById('yt-frame-wrap');
    this.playlistBox = document.getElementById('yt-playlist-box');
    this.addForm = document.getElementById('add-yt-form');
    this.urlInput = document.getElementById('yt-url-input');
    this.titleInput = document.getElementById('yt-title-input');

    this.bindEvents();
    this.render();
  }

  bindEvents() {
    this.playBtn?.addEventListener('click', () => this.togglePlay());
    document.getElementById('yt-prev')?.addEventListener('click', () => this.stepTrack(-1));
    document.getElementById('yt-next')?.addEventListener('click', () => this.stepTrack(1));
    this.loopBtn?.addEventListener('click', () => {
      this.isLooping = !this.isLooping;
      this.loopBtn.classList.toggle('active', this.isLooping);
      this.onToast?.(this.isLooping ? '🔁 Đã bật lặp lại bài nhạc.' : '➡️ Đã tắt lặp lại.');
    });
    this.loopBtn?.classList.toggle('active', this.isLooping);

    this.volInput?.addEventListener('input', (e) => {
      this.volume = Number(e.target.value);
      if (this.volLabel) this.volLabel.textContent = `${this.volume}%`;
      if (this.player && this.playerReady) {
        try { this.player.setVolume(this.volume); } catch {}
      }
    });

    document.getElementById('btn-toggle-yt-video')?.addEventListener('click', () => {
      this.videoVisible = !this.videoVisible;
      this.frameWrap?.classList.toggle('visible', this.videoVisible);
    });

    document.getElementById('btn-toggle-add-yt')?.addEventListener('click', () => {
      this.addForm?.classList.toggle('hidden');
      if (!this.addForm?.classList.contains('hidden')) {
        this.urlInput?.focus();
      }
    });

    document.getElementById('yt-cancel-add')?.addEventListener('click', () => {
      this.addForm?.classList.add('hidden');
      this.addForm?.reset();
    });

    this.addForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addFromForm();
    });
  }

  addFromForm() {
    const parsed = parseYouTubeUrl(this.urlInput?.value || '');
    if (!parsed) {
      this.onToast?.('⚠️ Link YouTube chưa hợp lệ, Bơ kiểm tra lại nhé!');
      return;
    }
    const customTitle = (this.titleInput?.value || '').trim();
    const entry = {
      id: `pl_${Date.now()}`,
      title: customTitle || (parsed.type === 'playlist' ? 'Playlist YouTube của Bơ' : `Nhạc dạo hồ (${parsed.mediaId.slice(0, 5)})`),
      url: parsed.url,
      type: parsed.type,
      mediaId: parsed.mediaId,
    };
    this.playlists.push(entry);
    this.onPlaylistsChange?.(this.playlists);
    this.currentIndex = this.playlists.length - 1;
    this.addForm?.reset();
    this.addForm?.classList.add('hidden');
    this.render();
    this.onToast?.(`🎵 Đã lưu "${entry.title}" vào Walkman!`);
  }

  async ensurePlayer(track) {
    if (this.player && this.playerReady) return true;
    try {
      const YT = await loadYouTubeAPI();
      await new Promise((resolve) => {
        const playerVars = {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        };
        const config = {
          height: '112',
          width: '280',
          playerVars,
          events: {
            onReady: (ev) => {
              this.playerReady = true;
              ev.target.setVolume(this.volume);
              if (track.type === 'playlist') {
                ev.target.loadPlaylist({ list: track.mediaId, listType: 'playlist' });
              }
              resolve();
            },
            onStateChange: (ev) => {
              if (ev.data === YT.PlayerState.PLAYING) {
                this.setPlayingUI(true);
              } else if (ev.data === YT.PlayerState.PAUSED || ev.data === YT.PlayerState.BUFFERING) {
                if (ev.data === YT.PlayerState.PAUSED) this.setPlayingUI(false);
              } else if (ev.data === YT.PlayerState.ENDED) {
                if (this.isLooping) {
                  ev.target.playVideo();
                } else {
                  this.stepTrack(1);
                }
              }
            },
            onError: () => {
              this.setPlayingUI(false);
              if (this.subEl) this.subEl.textContent = 'Không phát được video này';
              this.onToast?.('Video này hạn chế nhúng, Bơ thử link YouTube khác nhé!');
            },
          },
        };
        if (track.type === 'video') {
          config.videoId = track.mediaId;
        }
        this.player = new YT.Player('yt-iframe-target', config);
      });
      return true;
    } catch (err) {
      if (this.subEl) this.subEl.textContent = 'Cần mạng để phát YouTube';
      this.onToast?.(err.message || 'Không kết nối được YouTube.');
      return false;
    }
  }

  async togglePlay() {
    const track = this.playlists[this.currentIndex];
    if (!track) {
      this.onToast?.('Bơ thêm một link nhạc YouTube trước nhé!');
      return;
    }
    if (!this.playerReady) {
      if (this.subEl) this.subEl.textContent = 'Đang lên dây băng...';
      const ok = await this.ensurePlayer(track);
      if (ok) {
        this.setPlayingUI(true);
      }
      return;
    }
    try {
      if (this.isPlaying) {
        this.player.pauseVideo();
        this.setPlayingUI(false);
      } else {
        this.player.playVideo();
        this.setPlayingUI(true);
      }
    } catch {}
  }

  async loadTrack(index, autoplay = true) {
    if (!this.playlists.length) return;
    this.currentIndex = (index + this.playlists.length) % this.playlists.length;
    const track = this.playlists[this.currentIndex];
    this.render();
    if (!autoplay) return;

    if (!this.playerReady) {
      await this.ensurePlayer(track);
      return;
    }
    try {
      if (track.type === 'playlist') {
        this.player.loadPlaylist({ list: track.mediaId, listType: 'playlist' });
      } else {
        this.player.loadVideoById(track.mediaId);
      }
      this.setPlayingUI(true);
    } catch {}
  }

  stepTrack(delta) {
    if (!this.playlists.length) return;
    this.loadTrack(this.currentIndex + delta, true);
  }

  setPlayingUI(playing) {
    this.isPlaying = playing;
    this.reelL?.classList.toggle('playing', playing);
    this.reelR?.classList.toggle('playing', playing);
    if (this.playBtn) this.playBtn.textContent = playing ? '⏸' : '▶';
    if (this.subEl) this.subEl.textContent = playing ? 'Đang phát êm dịu...' : 'Đang tạm dừng';
  }

  renameTrack(id) {
    const item = this.playlists.find((p) => p.id === id);
    if (!item) return;
    const next = prompt('Đặt lại tên cho bài/playlist này:', item.title);
    if (next && next.trim()) {
      item.title = next.trim();
      this.onPlaylistsChange?.(this.playlists);
      this.render();
    }
  }

  deleteTrack(id) {
    const idx = this.playlists.findIndex((p) => p.id === id);
    if (idx === -1) return;
    this.playlists.splice(idx, 1);
    if (this.currentIndex >= this.playlists.length) {
      this.currentIndex = Math.max(0, this.playlists.length - 1);
    }
    this.onPlaylistsChange?.(this.playlists);
    this.render();
  }

  render() {
    const active = this.playlists[this.currentIndex];
    if (this.titleEl) {
      this.titleEl.textContent = active ? active.title : 'Chưa có bài nhạc';
    }
    if (this.subEl && !this.isPlaying) {
      this.subEl.textContent = active
        ? active.type === 'playlist' ? 'Playlist YouTube' : 'Video YouTube'
        : 'Thêm link ở bên dưới nhé';
    }
    if (!this.playlistBox) return;

    this.playlistBox.innerHTML = this.playlists
      .map(
        (item, idx) => `
      <div class="playlist-item ${idx === this.currentIndex ? 'active' : ''}" data-idx="${idx}">
        <span class="playlist-item-title">${item.type === 'playlist' ? '📼' : '🎵'} ${escapeHtml(item.title)}</span>
        <span class="playlist-item-actions">
          <button type="button" class="mini-icon-btn btn-edit-pl" data-id="${item.id}" title="Sửa tên">✎</button>
          <button type="button" class="mini-icon-btn btn-del-pl" data-id="${item.id}" title="Xóa">✕</button>
        </span>
      </div>`
      )
      .join('');

    this.playlistBox.querySelectorAll('.playlist-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.playlist-item-actions')) return;
        this.loadTrack(Number(row.dataset.idx), true);
      });
    });
    this.playlistBox.querySelectorAll('.btn-edit-pl').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.renameTrack(btn.dataset.id);
      });
    });
    this.playlistBox.querySelectorAll('.btn-del-pl').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTrack(btn.dataset.id);
      });
    });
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

