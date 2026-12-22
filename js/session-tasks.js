// Tiệm Bơ Dạo Bước — Gentle Session Timer & Small Tasks (Max 5)

import { sound } from './sound.js';

const MAX_TASKS = 5;

export class SessionManager {
  constructor({ tasks, onTasksChange, onEarnCoin, onCelebrate, onSessionComplete, onToast }) {
    this.tasks = tasks;
    this.onTasksChange = onTasksChange;
    this.onEarnCoin = onEarnCoin;
    this.onCelebrate = onCelebrate;
    this.onSessionComplete = onSessionComplete;
    this.onToast = onToast;

    // Timer state
    this.mode = 'countdown'; // 'countdown' | 'free'
    this.durationSec = 25 * 60;
    this.elapsedSec = 0;
    this.running = false;
    this.intervalId = null;

    this.displayEl = document.getElementById('timer-display');
    this.modeLabelEl = document.getElementById('timer-mode-label');
    this.progressEl = document.getElementById('timer-progress-bar');
    this.toggleBtn = document.getElementById('btn-timer-toggle');
    this.resetBtn = document.getElementById('btn-timer-reset');

    this.taskListEl = document.getElementById('task-list');
    this.taskCounterEl = document.getElementById('task-counter');
    this.taskForm = document.getElementById('task-form');
    this.taskInput = document.getElementById('task-input');

    this.bindEvents();
    this.renderTimer();
    this.renderTasks();
  }

  bindEvents() {
    document.querySelectorAll('[data-timer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-timer]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.dataset.timer;
        this.pause();
        this.elapsedSec = 0;
        if (val === 'free') {
          this.mode = 'free';
          if (this.modeLabelEl) this.modeLabelEl.textContent = 'Đếm xuôi';
        } else {
          this.mode = 'countdown';
          this.durationSec = Number(val) * 60;
          if (this.modeLabelEl) this.modeLabelEl.textContent = 'Đếm ngược';
        }
        this.renderTimer();
      });
    });

    this.toggleBtn?.addEventListener('click', () => {
      if (this.running) this.pause();
      else this.start();
    });

    this.resetBtn?.addEventListener('click', () => {
      this.pause();
      this.elapsedSec = 0;
      this.renderTimer();
    });

    this.taskForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = (this.taskInput?.value || '').trim();
      if (!text) return;
      if (this.tasks.length >= MAX_TASKS) {
        this.onToast?.('🌿 Tối đa 5 việc nhỏ một phiên để Bơ không bị quá tải nhé!');
        return;
      }
      this.tasks.push({ id: `t_${Date.now()}`, text, done: false });
      this.taskInput.value = '';
      this.onTasksChange?.(this.tasks);
      this.renderTasks();
      sound.playPop();
    });
  }

  start() {
    if (this.running) return;
    this.running = true;
    sound.unlockAndStart();
    if (this.toggleBtn) this.toggleBtn.textContent = '⏸ Tạm dừng';
    this.intervalId = setInterval(() => {
      this.elapsedSec += 1;
      if (this.mode === 'countdown' && this.elapsedSec >= this.durationSec) {
        this.pause();
        this.elapsedSec = this.durationSec;
        this.renderTimer();
        sound.playChime();
        this.onCelebrate?.();
        this.onEarnCoin?.(1, 'Hoàn thành phiên dạo bước');
        this.onSessionComplete?.();
        return;
      }
      this.renderTimer();
    }, 1000);
  }

  pause() {
    this.running = false;
    clearInterval(this.intervalId);
    this.intervalId = null;
    if (this.toggleBtn) this.toggleBtn.textContent = '▶ Bắt đầu';
  }

  renderTimer() {
    const shown =
      this.mode === 'countdown'
        ? Math.max(0, this.durationSec - this.elapsedSec)
        : this.elapsedSec;
    const m = String(Math.floor(shown / 60)).padStart(2, '0');
    const s = String(shown % 60).padStart(2, '0');
    if (this.displayEl) this.displayEl.textContent = `${m}:${s}`;

    if (this.progressEl) {
      if (this.mode === 'countdown') {
        const pct = Math.min(100, (this.elapsedSec / this.durationSec) * 100);
        this.progressEl.style.width = `${pct.toFixed(1)}%`;
      } else {
        // Gentle cycling ribbon for free walk mode
        this.progressEl.style.width = `${(this.elapsedSec % 60) * (100 / 60)}%`;
      }
    }
  }

  toggleTask(id) {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return;
    task.done = !task.done;
    this.onTasksChange?.(this.tasks);
    this.renderTasks();

    if (task.done) {
      sound.playChime();
      this.onCelebrate?.();
      this.onEarnCoin?.(1, `Hoàn thành "${task.text}"`);
    }
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    this.onTasksChange?.(this.tasks);
    this.renderTasks();
  }

  getCompletedTasks() {
    return this.tasks.filter((t) => t.done).map((t) => t.text);
  }

  renderTasks() {
    if (this.taskCounterEl) {
      this.taskCounterEl.textContent = `${this.tasks.length}/${MAX_TASKS}`;
    }
    if (!this.taskListEl) return;

    if (this.tasks.length === 0) {
      this.taskListEl.innerHTML = `<div class="task-empty">Chưa có việc nào — thêm 1–3 việc thật nhẹ nhàng nhé!</div>`;
      return;
    }

    this.taskListEl.innerHTML = this.tasks
      .map(
        (t) => `
      <div class="task-item ${t.done ? 'done' : ''}" data-task-id="${t.id}">
        <button type="button" class="task-check" aria-label="Đánh dấu hoàn thành">${t.done ? '✓' : ''}</button>
        <span class="task-label">${escapeHtml(t.text)}</span>
        <button type="button" class="mini-icon-btn task-del" aria-label="Xóa việc">✕</button>
      </div>`
      )
      .join('');

    this.taskListEl.querySelectorAll('.task-item').forEach((row) => {
      const id = row.dataset.taskId;
      row.querySelector('.task-check')?.addEventListener('click', () => this.toggleTask(id));
      row.querySelector('.task-del')?.addEventListener('click', () => this.deleteTask(id));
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

