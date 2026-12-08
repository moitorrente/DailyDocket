class CalendarView extends HTMLElement {
    constructor() {
        super();

        const template = document.createElement('template');
        this.taskId;
        this.selectedDate = null;
        template.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal {
    display: none;
  }

  .modal-content {
    max-width: 380px;
  }

  custom-calendar {
    display: flex;
    justify-content: center;
    align-self: center;
    width: 100%;
  }

  .tasks-section {
    border-top: 1px solid var(--border-subtle, #f1f5f9);
    padding-top: 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .tasks-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .tasks-heading {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted, #6b7280);
  }

  .upcoming-pill {
    appearance: none;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 11px;
    font-weight: 600;
    padding: 4px 10px;
    border-radius: 999px;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .upcoming-pill:hover {
    background-color: var(--accent-soft, #eff6ff);
    border-color: var(--accent, #2563eb);
    color: var(--accent, #2563eb);
  }

  .upcoming-pill.hidden {
    display: none;
  }

  .tasks-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 210px;
    overflow-y: auto;
  }

  .task-item {
    appearance: none;
    width: 100%;
    text-align: left;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border-radius: var(--radius-sm, 8px);
    border: 1px solid var(--border-subtle, #f1f5f9);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .task-item:hover {
    background-color: var(--surface-hover, #e5e7eb);
    border-color: var(--border-color, #e5e7eb);
  }

  .task-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
  }

  .due-badge {
    flex-shrink: 0;
    font-size: 11px;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 999px;
    background-color: var(--surface-card, #ffffff);
    color: var(--text-muted, #6b7280);
    border: 1px solid var(--border-color, #e5e7eb);
  }

  .due-badge.is-today {
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
    border-color: transparent;
  }

  .due-badge.is-overdue {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #ef4444);
    border-color: transparent;
  }

  .empty-state {
    font-size: 13px;
    color: var(--text-muted, #6b7280);
    text-align: center;
    padding: 14px 8px;
    background-color: var(--surface-subtle, #f3f4f6);
    border-radius: var(--radius-sm, 8px);
  }
</style>

<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        ${ICONS.calendar(16)}
        Calendario
      </div>
      <button class="close-btn close" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body">
      <custom-calendar></custom-calendar>
      <div class="tasks-section">
        <div class="tasks-header">
          <span class="tasks-heading">Hoy y próximas</span>
          <button type="button" class="upcoming-pill hidden">Ver próximas</button>
        </div>
        <div class="tasks-list"></div>
      </div>
    </div>
  </div>
</div>`;
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.appendChild(template.content.cloneNode(true));

        const closeButton = this.shadowRoot.querySelector('.close');
        closeButton.addEventListener('click', () => this.closeModal());

        this.calendar = this.shadowRoot.querySelector('custom-calendar');
        this.tasksHeading = this.shadowRoot.querySelector('.tasks-heading');
        this.upcomingBtn = this.shadowRoot.querySelector('.upcoming-pill');
        this.tasksListEl = this.shadowRoot.querySelector('.tasks-list');

        this.upcomingBtn.addEventListener('click', () => {
            this.selectedDate = null;
            if (this.calendar) {
                this.calendar.selectedDate = null;
                this.calendar.render();
            }
            this.renderTasks();
        });

        this._closed = false;
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleDateSelected = this.handleDateSelected.bind(this);
    }

    getWorkspaceDueTasks() {
        const defWs = typeof DEFAULT_WORKSPACE !== 'undefined' ? DEFAULT_WORKSPACE : 'Default';
        const ws = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : defWs;
        return readJSON('openTasks', [])
            .filter(t => (t.workspace || defWs) === ws && t.due)
            .map(t => ({ task: t, parsed: parseESDate(t.due) }))
            .filter(item => item.parsed && !Number.isNaN(item.parsed.getTime()))
            .sort((a, b) => a.parsed.getTime() - b.parsed.getTime());
    }

    toISODate(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    formatISOToES(iso) {
        const [y, m, d] = iso.split('-');
        return `${d}/${m}/${y}`;
    }

    getDueBadgeInfo(dueES) {
        const todayES = formatDate(new Date());
        const days = diffDays(todayES, dueES);
        if (days < 0) return { label: dueES, cls: 'is-overdue' };
        if (days === 0) return { label: 'Hoy', cls: 'is-today' };
        if (days === 1) return { label: 'Mañana', cls: '' };
        return { label: dueES, cls: '' };
    }

    renderTasks() {
        const items = this.getWorkspaceDueTasks();
        this.tasksListEl.innerHTML = '';

        if (this.selectedDate) {
            const selectedES = this.formatISOToES(this.selectedDate);
            const isToday = diffDays(formatDate(new Date()), selectedES) === 0;
            this.tasksHeading.textContent = isToday ? `Hoy · ${selectedES}` : `Tareas · ${selectedES}`;
            this.upcomingBtn.classList.remove('hidden');

            const dayItems = items.filter(item => this.toISODate(item.parsed) === this.selectedDate);
            if (dayItems.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'empty-state';
                empty.textContent = 'Sin tareas para este día';
                this.tasksListEl.appendChild(empty);
                return;
            }
            dayItems.forEach(({ task }) => this.tasksListEl.appendChild(this.createTaskRow(task, false)));
            return;
        }

        this.tasksHeading.textContent = 'Hoy y próximas';
        this.upcomingBtn.classList.add('hidden');

        if (items.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'empty-state';
            empty.textContent = 'Sin tareas con fecha próxima';
            this.tasksListEl.appendChild(empty);
            return;
        }

        items.forEach(({ task }) => this.tasksListEl.appendChild(this.createTaskRow(task, true)));
    }

    createTaskRow(task, showBadge) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'task-item';

        const textSpan = document.createElement('span');
        textSpan.className = 'task-text';
        textSpan.textContent = task.text || task.title || 'Sin título';
        btn.appendChild(textSpan);

        if (showBadge && task.due) {
            const { label, cls } = this.getDueBadgeInfo(task.due);
            const badge = document.createElement('span');
            badge.className = cls ? `due-badge ${cls}` : 'due-badge';
            badge.textContent = label;
            btn.appendChild(badge);
        }

        btn.addEventListener('click', () => {
            const freshTask = (typeof getTask === 'function' ? getTask(task.id) : null) || task;
            this.closeModal();
            document.dispatchEvent(new CustomEvent('detail-message', { detail: freshTask }));
        });

        return btn;
    }

    closeModal(fromPopState = false) {
        if (this._closed) return;
        this._closed = true;
        if (!fromPopState) {
            window.DailyDocketHistory?.pop('calendar-view');
        }
        this.remove();
    }

    disconnectedCallback() {
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('date-selected', this.handleDateSelected);
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') this.closeModal();
    }

    handleDateSelected(event) {
        if (document.querySelector('date-picker')) return;
        if (!event.detail) return;
        this.selectedDate = event.detail;
        if (this.calendar) {
            this.calendar.selectedDate = event.detail;
            this.calendar.render();
        }
        this.renderTasks();
    }

    connectedCallback() {
        this.shadowRoot.querySelector('.modal').style.display = 'flex';
        window.DailyDocketPrefs?.applyToRoot(this.shadowRoot);
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('date-selected', this.handleDateSelected);
        window.DailyDocketHistory?.push('calendar-view', () => this.closeModal(true));

        this.renderTasks();

        this.shadowRoot.addEventListener('click', (event) => {
            if (!event.target.closest('.modal-content')) {
                this.closeModal();
            }
        });
    }
}
customElements.define('calendar-view', CalendarView);
