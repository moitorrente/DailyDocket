class FocusModal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._closed = false;
    this.queue = [];
    this.index = 0;
    this.timerSeconds = 25 * 60;
    this.timerRunning = false;
    this.timerInterval = null;

    this.shadowRoot.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal-content {
    max-width: 440px;
  }

  .focus-count {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted, #6b7280);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    padding: 2px 8px;
    border-radius: 999px;
  }

  .modal-body {
    padding: 18px 20px 22px 20px;
    gap: 16px;
  }

  .focus-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 20px 18px;
    border-radius: 14px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    min-height: 150px;
    justify-content: center;
    transition: opacity 0.18s ease, transform 0.18s ease;
  }

  .focus-card.switching {
    opacity: 0.3;
    transform: translateX(-10px);
  }

  .focus-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .meta-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    padding: 3px 8px;
    border-radius: 999px;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-secondary, #374151);
  }

  .meta-pill.is-today {
    background-color: var(--accent-soft, #eff6ff);
    border-color: transparent;
    color: var(--accent, #2563eb);
  }

  .meta-pill.is-overdue,
  .meta-pill.is-danger {
    background-color: var(--danger-soft, #fee2e2);
    border-color: transparent;
    color: var(--danger, #dc2626);
  }

  .focus-title {
    font-size: 19px;
    font-weight: 600;
    line-height: 1.38;
    letter-spacing: -0.015em;
    color: var(--text-primary, #111827);
    word-break: break-word;
  }

  .focus-title .task-tag {
    color: var(--text-secondary, #374151) !important;
    background-color: var(--surface-card, #ffffff) !important;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 999px;
    padding: 1px 7px;
    font-size: 0.78em;
    font-weight: 500;
  }

  .focus-note {
    font-size: 13px;
    line-height: 1.45;
    color: var(--text-muted, #6b7280);
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .focus-subtasks {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 4px;
    padding-top: 10px;
    border-top: 1px solid var(--border-color, #e5e7eb);
    max-height: 160px;
    overflow-y: auto;
  }

  .sub-item {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    font-size: 13px;
    line-height: 1.38;
    color: var(--text-primary, #111827);
    cursor: pointer;
    padding: 3px 0;
  }

  .sub-item.done {
    opacity: 0.55;
    color: var(--text-muted, #6b7280);
  }

  .sub-cb {
    appearance: none;
    -webkit-appearance: none;
    margin: 2px 0 0 0;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 1.75px solid var(--text-muted, #9ca3af);
    background-color: transparent;
    background-size: 10px 10px;
    background-position: center;
    background-repeat: no-repeat;
    cursor: pointer;
    flex-shrink: 0;
  }

  .sub-cb:checked {
    background-color: var(--accent, #2563eb);
    border-color: var(--accent, #2563eb);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.2L6.5 11.2L12.5 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  }

  .timer-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 14px;
    border-radius: 12px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
  }

  .timer-readout {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 18px;
    font-weight: 700;
    color: var(--text-primary, #111827);
    letter-spacing: 0.02em;
  }

  .timer-controls {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .timer-btn {
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-card, #ffffff);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    padding: 6px 12px;
    border-radius: 8px;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .timer-btn.active {
    background-color: var(--text-primary, #111827);
    color: var(--surface-card, #ffffff);
    border-color: transparent;
  }

  .focus-actions {
    display: grid;
    grid-template-columns: 1fr 1.35fr;
    gap: 8px;
  }

  .act-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 46px;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 0.15s ease, transform 0.1s ease, background-color 0.15s ease;
  }

  .act-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
  }

  .act-btn:active {
    transform: scale(0.97);
  }

  .act-btn.done-btn {
    background-color: var(--accent, #2563eb);
    border-color: transparent;
    color: #ffffff;
  }

  .act-btn.done-btn:hover {
    background-color: var(--accent-hover, #1d4ed8);
  }

  .empty-done {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 28px 16px;
    text-align: center;
  }

  .empty-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background-color: var(--accent-soft, rgba(37, 99, 235, 0.14));
    color: var(--accent, #2563eb);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 4px;
  }

  .empty-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary, #111827);
  }

  .empty-sub {
    font-size: 13px;
    color: var(--text-muted, #6b7280);
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"></circle>
          <circle cx="12" cy="12" r="4"></circle>
          <line x1="12" y1="2" x2="12" y2="5"></line>
          <line x1="12" y1="19" x2="12" y2="22"></line>
          <line x1="2" y1="12" x2="5" y2="12"></line>
          <line x1="19" y1="12" x2="22" y2="12"></line>
        </svg>
        Enfoque
        <span class="focus-count" id="focus-count"></span>
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body" id="focus-body"></div>
  </div>
</div>`;

    this.countEl = this.shadowRoot.getElementById('focus-count');
    this.bodyEl = this.shadowRoot.getElementById('focus-body');
    this.handleKeyDown = this.handleKeyDown.bind(this);

    this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
    this.shadowRoot.addEventListener('click', (e) => {
      if (!e.target.closest('.modal-content')) this.closeModal();
    });
  }

  buildQueue() {
    const defWs = typeof DEFAULT_WORKSPACE !== 'undefined' ? DEFAULT_WORKSPACE : 'Default';
    const ws = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : defWs;
    const todayStr = new Date().toLocaleDateString('es-ES');
    const prioScore = { blocker: 4, high: 3, medium: 2, low: 1 };

    const tasks = readJSON('openTasks', []).filter(t => (t.workspace || defWs) === ws);
    this.queue = [...tasks].reverse().sort((a, b) => {
      const da = a.due ? diffDays(todayStr, a.due) : 9999;
      const db = b.due ? diffDays(todayStr, b.due) : 9999;
      const ua = da < 0 ? 0 : (da === 0 ? 1 : 2);
      const ub = db < 0 ? 0 : (db === 0 ? 1 : 2);
      if (ua !== ub) return ua - ub;
      const pa = prioScore[a.priority] || 0;
      const pb = prioScore[b.priority] || 0;
      if (pa !== pb) return pb - pa;
      return da - db;
    });
    if (this.index >= this.queue.length) this.index = 0;
  }

  formatTimer(secs) {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.timerRunning = false;
  }

  toggleTimer() {
    if (this.timerRunning) {
      this.stopTimer();
      this.syncTimerUI();
      return;
    }
    if (this.timerSeconds <= 0) this.timerSeconds = 25 * 60;
    this.timerRunning = true;
    window.vibrateFeedback?.(10);
    this.syncTimerUI();
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      if (this.timerSeconds <= 0) {
        this.timerSeconds = 0;
        this.stopTimer();
        if (typeof playChime === 'function') playChime();
        window.vibrateFeedback?.([60, 40, 60]);
        showToast('Sesión de enfoque completada (25 min)');
      }
      this.syncTimerUI();
    }, 1000);
  }

  resetTimer() {
    this.stopTimer();
    this.timerSeconds = 25 * 60;
    this.syncTimerUI();
  }

  syncTimerUI() {
    const readout = this.shadowRoot.querySelector('.timer-readout');
    const toggleBtn = this.shadowRoot.querySelector('[data-timer="toggle"]');
    if (readout) readout.textContent = this.formatTimer(this.timerSeconds);
    if (toggleBtn) {
      toggleBtn.textContent = this.timerRunning ? 'Pausar' : 'Iniciar 25m';
      toggleBtn.classList.toggle('active', this.timerRunning);
    }
  }

  render() {
    if (!this.queue.length) {
      this.countEl.style.display = 'none';
      this.bodyEl.innerHTML = `
        <div class="empty-done">
          <div class="empty-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <div class="empty-title">¡Todo completado!</div>
          <div class="empty-sub">No quedan tareas pendientes en este workspace.</div>
        </div>
      `;
      return;
    }

    const task = getTask(this.queue[this.index].id) || this.queue[this.index];
    this.countEl.style.display = '';
    this.countEl.textContent = `${this.index + 1} / ${this.queue.length}`;

    const metaPills = [];
    if (task.due) {
      const days = diffDays(new Date().toLocaleDateString('es-ES'), task.due);
      const cls = days < 0 ? 'is-overdue' : (days === 0 ? 'is-today' : '');
      const label = days === 0 ? 'Hoy' : (days === 1 ? 'Mañana' : task.due);
      metaPills.push(`<span class="meta-pill ${cls}">${ICONS.calendar(11)} ${label}</span>`);
    }
    const prioColors = { blocker: '#ef4444', high: '#f97316', medium: '#eab308', low: '#3b82f6' };
    const prioLabels = { blocker: 'Blocker', high: 'Alta', medium: 'Media', low: 'Baja' };
    if (task.priority && prioLabels[task.priority]) {
      const cls = task.priority === 'blocker' ? 'is-danger' : '';
      const dotColor = prioColors[task.priority];
      metaPills.push(`<span class="meta-pill ${cls}"><span style="width:7px;height:7px;border-radius:50%;background:${dotColor};flex-shrink:0;"></span>${prioLabels[task.priority]}</span>`);
    }

    const descLines = (task.description || '')
      .split('\n')
      .map(l => l.trim())
      .filter(l => l && !/^[-*]\s*\[[ xX]\]/.test(l));
    const noteText = descLines.join(' ');
    const parsedSubs = typeof parseSubtasks === 'function' ? parseSubtasks(task.description || '') : { items: [] };

    this.bodyEl.innerHTML = `
      <div class="focus-card">
        ${metaPills.length ? `<div class="focus-meta">${metaPills.join('')}</div>` : ''}
        <div class="focus-title">${task.title || task.text || 'Sin título'}</div>
        ${noteText ? '<p class="focus-note"></p>' : ''}
        ${parsedSubs.items.length ? '<div class="focus-subtasks"></div>' : ''}
      </div>

      <div class="timer-bar">
        <span class="timer-readout">${this.formatTimer(this.timerSeconds)}</span>
        <div class="timer-controls">
          <button type="button" class="timer-btn${this.timerRunning ? ' active' : ''}" data-timer="toggle">${this.timerRunning ? 'Pausar' : 'Iniciar 25m'}</button>
          <button type="button" class="timer-btn" data-timer="reset" title="Reiniciar">↺</button>
        </div>
      </div>

      <div class="focus-actions">
        <button type="button" class="act-btn" data-act="skip" ${this.queue.length <= 1 ? 'disabled style="opacity:0.45"' : ''}>Saltar →</button>
        <button type="button" class="act-btn done-btn" data-act="done">✓ Hecho</button>
      </div>
    `;

    if (noteText) {
      const noteEl = this.bodyEl.querySelector('.focus-note');
      if (noteEl) noteEl.textContent = noteText;
    }

    if (parsedSubs.items.length) {
      const subBox = this.bodyEl.querySelector('.focus-subtasks');
      parsedSubs.items.forEach(item => {
        const label = document.createElement('label');
        label.className = `sub-item${item.done ? ' done' : ''}`;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'sub-cb';
        cb.checked = item.done;
        cb.addEventListener('change', () => {
          const fresh = getTask(task.id);
          if (!fresh) return;
          const nextDesc = toggleSubtaskLine(fresh.description || '', item.lineIndex);
          editDescription(task.id, nextDesc, false);
          label.classList.toggle('done', cb.checked);
          window.vibrateFeedback?.(8);
        });
        const span = document.createElement('span');
        span.textContent = item.text;
        label.append(cb, span);
        subBox.appendChild(label);
      });
    }

    this.bodyEl.querySelector('[data-timer="toggle"]').addEventListener('click', () => this.toggleTimer());
    this.bodyEl.querySelector('[data-timer="reset"]').addEventListener('click', () => this.resetTimer());

    this.bodyEl.querySelector('[data-act="skip"]').addEventListener('click', () => {
      if (this.queue.length <= 1) return;
      const card = this.bodyEl.querySelector('.focus-card');
      card?.classList.add('switching');
      window.vibrateFeedback?.(8);
      setTimeout(() => {
        this.index = (this.index + 1) % this.queue.length;
        this.render();
      }, 140);
    });

    this.bodyEl.querySelector('[data-act="done"]').addEventListener('click', () => {
      const card = this.bodyEl.querySelector('.focus-card');
      card?.classList.add('switching');
      window.vibrateFeedback?.(16);
      setTimeout(() => {
        toggleTaskWithUndo(task.id);
        this.queue.splice(this.index, 1);
        if (this.index >= this.queue.length) this.index = 0;
        this.render();
      }, 150);
    });
  }

  handleKeyDown(e) {
    if (e.key === 'Escape') this.closeModal();
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    window.DailyDocketHistory?.push('focus-modal', () => this.closeModal(true));
    this.buildQueue();
    this.render();
  }

  disconnectedCallback() {
    this.stopTimer();
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  closeModal(fromPopState = false) {
    if (this._closed) return;
    this._closed = true;
    this.stopTimer();
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('focus-modal');
    }
    this.remove();
  }
}

customElements.define('focus-modal', FocusModal);
