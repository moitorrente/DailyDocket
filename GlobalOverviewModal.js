class GlobalOverviewModal extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    this._closed = false;
    this.activeTab = 'all'; // 'all' | 'today' | 'overdue' | 'urgent'
    this.activeWorkspace = 'all';
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.render = this.render.bind(this);

    shadow.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal-content {
    max-width: 600px;
    max-height: 86dvh;
  }

  .modal-header {
    padding: 14px 18px;
  }

  .overview-body {
    padding: 14px 18px 18px 18px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }

  .kpi-card {
    padding: 10px 10px;
    border-radius: 12px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    display: flex;
    flex-direction: column;
    gap: 2px;
    cursor: pointer;
    text-align: left;
    font-family: inherit;
    transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .kpi-card:hover {
    border-color: var(--text-muted, #9ca3af);
  }

  .kpi-card:active {
    transform: scale(0.98);
  }

  .kpi-card.is-danger .kpi-value {
    color: var(--danger, #ef4444);
  }

  .kpi-card.is-accent .kpi-value {
    color: var(--accent, #2563eb);
  }

  .kpi-value {
    font-size: 20px;
    font-weight: 700;
    line-height: 1.15;
    color: var(--text-primary, #111827);
    font-variant-numeric: tabular-nums;
  }

  .kpi-label {
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted, #6b7280);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tabs-bar {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 3px;
    padding: 3px;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
  }

  .tab-btn {
    border: none;
    border-radius: 7px;
    background: transparent;
    color: var(--text-muted, #6b7280);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    min-height: 30px;
    padding: 4px 6px;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .tab-btn.active {
    background-color: var(--surface-card, #ffffff);
    color: var(--text-primary, #111827);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  .ws-strip {
    display: flex;
    align-items: center;
    gap: 6px;
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }

  .ws-strip::-webkit-scrollbar {
    display: none;
  }

  .ws-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-card, #ffffff);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
    cursor: pointer;
    transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .ws-chip:hover {
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .ws-chip.active {
    background-color: var(--accent-soft, #eff6ff);
    border-color: var(--accent, #2563eb);
    color: var(--accent, #2563eb);
    font-weight: 600;
  }

  .ws-chip-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .ws-chip-count {
    font-size: 11px;
    opacity: 0.72;
    font-variant-numeric: tabular-nums;
  }

  .task-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .group-header {
    font-size: 10.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    padding: 8px 4px 4px 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .group-header:first-child {
    padding-top: 2px;
  }

  .group-header.is-overdue {
    color: var(--danger, #ef4444);
  }

  .task-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 10px;
    border-radius: 10px;
    border: 1px solid transparent;
    background-color: transparent;
    transition: background-color 0.14s ease, border-color 0.14s ease;
    cursor: pointer;
  }

  .task-row:hover {
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .task-check {
    width: 19px;
    height: 19px;
    border-radius: 50%;
    border: 1.75px solid var(--text-muted, #9ca3af);
    background-color: transparent;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .task-check:hover {
    border-color: var(--accent, #2563eb);
    background-color: var(--accent-soft, #eff6ff);
  }

  .task-check:active {
    transform: scale(0.9);
  }

  .task-check.prio-blocker { border-color: #ef4444; background-color: rgba(239, 68, 68, 0.08); }
  .task-check.prio-high { border-color: #f97316; background-color: rgba(249, 115, 22, 0.07); }
  .task-check.prio-medium { border-color: #eab308; background-color: rgba(234, 179, 8, 0.07); }
  .task-check.prio-low { border-color: #3b82f6; background-color: rgba(59, 130, 246, 0.07); }

  .task-info {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .task-title {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--text-primary, #111827);
    line-height: 1.35;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .task-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;
  }

  .meta-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 19px;
    padding: 0 7px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-muted, #6b7280);
    font-size: 10.5px;
    font-weight: 500;
    white-space: nowrap;
  }

  .meta-pill.ws-jump {
    cursor: pointer;
    font-family: inherit;
    background-color: var(--surface-card, #ffffff);
    color: var(--text-secondary, #374151);
    transition: border-color 0.14s ease, color 0.14s ease;
  }

  .meta-pill.ws-jump:hover {
    border-color: var(--accent, #2563eb);
    color: var(--accent, #2563eb);
  }

  .meta-pill.is-overdue {
    color: var(--danger, #ef4444);
    border-color: rgba(239, 68, 68, 0.28);
    background-color: var(--danger-soft, rgba(239, 68, 68, 0.1));
    font-weight: 600;
  }

  .meta-pill.is-today {
    color: var(--accent, #2563eb);
    border-color: rgba(37, 99, 235, 0.28);
    background-color: var(--accent-soft, #eff6ff);
    font-weight: 600;
  }

  .meta-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .empty-state {
    padding: 36px 16px;
    text-align: center;
    color: var(--text-muted, #6b7280);
    font-size: 13.5px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }

  .empty-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  @media (max-width: 768px) {
    .modal-content {
      max-height: 90dvh;
    }

    .overview-body {
      padding: 12px 14px calc(18px + env(safe-area-inset-bottom)) 14px;
    }

    .kpi-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }

    .kpi-card {
      padding: 8px 10px;
      flex-direction: row;
      align-items: baseline;
      justify-content: space-between;
    }

    .kpi-value {
      font-size: 17px;
      order: 2;
    }

    .kpi-label {
      font-size: 12px;
      order: 1;
    }

    .task-row {
      padding: 10px 8px;
    }

    .task-title {
      font-size: 14px;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"></circle>
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>
        </svg>
        Visión global
      </div>
      <button type="button" class="close-btn" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="overview-body">
      <div class="kpi-grid" id="kpi-grid"></div>
      <div class="tabs-bar" role="tablist">
        <button type="button" class="tab-btn active" data-tab="all">Todas</button>
        <button type="button" class="tab-btn" data-tab="today">Hoy</button>
        <button type="button" class="tab-btn" data-tab="overdue">Atrasadas</button>
        <button type="button" class="tab-btn" data-tab="urgent">Urgentes</button>
      </div>
      <div class="ws-strip" id="ws-strip"></div>
      <div class="task-list" id="task-list"></div>
    </div>
  </div>
</div>`;

    this.kpiGrid = shadow.getElementById('kpi-grid');
    this.wsStrip = shadow.getElementById('ws-strip');
    this.taskListEl = shadow.getElementById('task-list');
    this.tabBtns = shadow.querySelectorAll('.tab-btn');

    shadow.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
    shadow.addEventListener('click', (e) => {
      if (!e.target.closest('.modal-content')) this.closeModal();
    });

    this.tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.setTab(btn.dataset.tab);
        window.vibrateFeedback?.(6);
      });
    });

    this.render();
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown, true);
    document.addEventListener('updated-storage', this.render);
    document.addEventListener('workspaces-updated', this.render);
    window.DailyDocketHistory?.push('global-overview', () => this.closeModal(true));
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown, true);
    document.removeEventListener('updated-storage', this.render);
    document.removeEventListener('workspaces-updated', this.render);
  }

  handleKeyDown(e) {
    if (e.key === 'Escape') {
      if (document.querySelector('task-description')?.isOpen) return;
      this.closeModal();
    }
  }

  closeModal(fromPopState = false) {
    if (this._closed) return;
    this._closed = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('global-overview');
    }
    this.remove();
  }

  setTab(tab) {
    this.activeTab = tab;
    this.tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    this.render();
  }

  getAllData() {
    const todayStr = typeof formatDate === 'function' ? formatDate(new Date()) : new Date().toLocaleDateString('es-ES');
    const allOpen = typeof openTasks !== 'undefined' && Array.isArray(openTasks) ? openTasks : readJSON('openTasks', []);
    const allClosed = typeof closedTasks !== 'undefined' && Array.isArray(closedTasks) ? closedTasks : readJSON('closedTasks', []);
    const workspaces = typeof getWorkspaces === 'function' ? getWorkspaces() : ['Default'];

    const enriched = allOpen.map(t => {
      const days = t.due ? diffDays(todayStr, t.due) : null;
      return {
        ...t,
        ws: t.workspace || 'Default',
        dueDays: days,
        isOverdue: days !== null && days < 0,
        isToday: days === 0,
        isUrgent: t.priority === 'blocker' || t.priority === 'high'
      };
    });

    const doneToday = allClosed.filter(t => t.closed && diffDays(todayStr, t.closed) === 0).length;
    return { enriched, workspaces, doneToday, todayStr };
  }

  render() {
    const { enriched, workspaces, doneToday } = this.getAllData();

    const overdueCount = enriched.filter(t => t.isOverdue).length;
    const todayCount = enriched.filter(t => t.isToday).length;

    // KPIs
    this.kpiGrid.innerHTML = `
      <button type="button" class="kpi-card" data-jump="all">
        <span class="kpi-value">${enriched.length}</span>
        <span class="kpi-label">Abiertas</span>
      </button>
      <button type="button" class="kpi-card${overdueCount > 0 ? ' is-danger' : ''}" data-jump="overdue">
        <span class="kpi-value">${overdueCount}</span>
        <span class="kpi-label">Atrasadas</span>
      </button>
      <button type="button" class="kpi-card${todayCount > 0 ? ' is-accent' : ''}" data-jump="today">
        <span class="kpi-value">${todayCount}</span>
        <span class="kpi-label">Para hoy</span>
      </button>
      <div class="kpi-card" style="cursor: default;">
        <span class="kpi-value">${doneToday}</span>
        <span class="kpi-label">Hechas hoy</span>
      </div>`;

    this.kpiGrid.querySelectorAll('button[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setTab(btn.dataset.jump);
        window.vibrateFeedback?.(6);
      });
    });

    // Workspace chips
    if (this.activeWorkspace !== 'all' && !workspaces.includes(this.activeWorkspace)) {
      this.activeWorkspace = 'all';
    }
    this.wsStrip.innerHTML = '';

    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = `ws-chip${this.activeWorkspace === 'all' ? ' active' : ''}`;
    allChip.innerHTML = `<span>Todos</span><span class="ws-chip-count">${enriched.length}</span>`;
    allChip.addEventListener('click', () => {
      this.activeWorkspace = 'all';
      this.render();
      window.vibrateFeedback?.(6);
    });
    this.wsStrip.appendChild(allChip);

    workspaces.forEach(ws => {
      const count = enriched.filter(t => t.ws === ws).length;
      const color = typeof getWorkspaceColor === 'function' ? getWorkspaceColor(ws) : '#2563eb';
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `ws-chip${this.activeWorkspace === ws ? ' active' : ''}`;
      chip.innerHTML = `<span class="ws-chip-dot" style="background-color:${color};"></span><span class="ws-name"></span><span class="ws-chip-count">${count}</span>`;
      chip.querySelector('.ws-name').textContent = ws;
      chip.addEventListener('click', () => {
        this.activeWorkspace = this.activeWorkspace === ws ? 'all' : ws;
        this.render();
        window.vibrateFeedback?.(6);
      });
      this.wsStrip.appendChild(chip);
    });

    // Filter tasks
    let filtered = enriched;
    if (this.activeWorkspace !== 'all') {
      filtered = filtered.filter(t => t.ws === this.activeWorkspace);
    }
    if (this.activeTab === 'today') {
      filtered = filtered.filter(t => t.isToday);
    } else if (this.activeTab === 'overdue') {
      filtered = filtered.filter(t => t.isOverdue);
    } else if (this.activeTab === 'urgent') {
      filtered = filtered.filter(t => t.isUrgent);
    }

    const prioScore = { blocker: 4, high: 3, medium: 2, low: 1 };
    filtered.sort((a, b) => {
      const aDue = a.dueDays !== null ? a.dueDays : 99999;
      const bDue = b.dueDays !== null ? b.dueDays : 99999;
      if (aDue !== bDue) return aDue - bDue;
      return (prioScore[b.priority] || 0) - (prioScore[a.priority] || 0);
    });

    this.taskListEl.innerHTML = '';

    if (filtered.length === 0) {
      const emptyMsgs = {
        all: 'No hay tareas abiertas en tus workspaces',
        today: 'No tienes tareas con fecha para hoy',
        overdue: '¡Sin tareas atrasadas! Vas al día',
        urgent: 'No hay tareas Blocker ni Alta prioridad'
      };
      this.taskListEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <div>${emptyMsgs[this.activeTab] || emptyMsgs.all}</div>
        </div>`;
      return;
    }

    const prioColors = { blocker: '#ef4444', high: '#f97316', medium: '#eab308', low: '#3b82f6' };
    const prioLabels = { blocker: 'Blocker', high: 'Alta', medium: 'Media', low: 'Baja' };
    const statusColors = { progress: '#16a34a', pending: '#eab308', planned: '#2563eb', stopped: '#ef4444' };
    const statusLabels = { progress: 'Progress', pending: 'Pending', planned: 'Planned', stopped: 'Stopped' };

    const groups = this.activeTab === 'all'
      ? [
          { key: 'overdue', label: 'Atrasadas', isOverdue: true, items: filtered.filter(t => t.isOverdue) },
          { key: 'today', label: 'Hoy', items: filtered.filter(t => t.isToday) },
          { key: 'upcoming', label: 'Próximas', items: filtered.filter(t => t.dueDays !== null && t.dueDays > 0) },
          { key: 'nodate', label: 'Sin fecha', items: filtered.filter(t => t.dueDays === null) }
        ].filter(g => g.items.length > 0)
      : [{ key: 'flat', label: null, items: filtered }];

    groups.forEach(group => {
      if (group.label) {
        const hdr = document.createElement('div');
        hdr.className = `group-header${group.isOverdue ? ' is-overdue' : ''}`;
        hdr.innerHTML = `<span>${group.label}</span><span>${group.items.length}</span>`;
        this.taskListEl.appendChild(hdr);
      }

      group.items.forEach(task => {
        const row = document.createElement('div');
        row.className = 'task-row';

        const checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = `task-check${task.priority ? ` prio-${task.priority}` : ''}`;
        checkBtn.title = 'Completar tarea';
        checkBtn.setAttribute('aria-label', 'Completar tarea');
        checkBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.vibrateFeedback?.(12);
          toggleTaskWithUndo(task.id);
        });

        const info = document.createElement('div');
        info.className = 'task-info';

        const titleEl = document.createElement('div');
        titleEl.className = 'task-title';
        titleEl.textContent = task.text || task.raw || 'Sin título';

        const meta = document.createElement('div');
        meta.className = 'task-meta';

        // Workspace pill (click jumps to that workspace)
        const wsColor = typeof getWorkspaceColor === 'function' ? getWorkspaceColor(task.ws) : '#2563eb';
        const wsBtn = document.createElement('button');
        wsBtn.type = 'button';
        wsBtn.className = 'meta-pill ws-jump';
        wsBtn.title = `Ir al workspace "${task.ws}"`;
        wsBtn.innerHTML = `<span class="meta-dot" style="background-color:${wsColor};"></span><span class="ws-lbl"></span>`;
        wsBtn.querySelector('.ws-lbl').textContent = task.ws;
        wsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof setCurrentWorkspace === 'function') {
            setCurrentWorkspace(task.ws);
          }
          this.closeModal();
        });
        meta.appendChild(wsBtn);

        if (task.due) {
          const duePill = document.createElement('span');
          const cls = task.isOverdue ? ' is-overdue' : (task.isToday ? ' is-today' : '');
          duePill.className = `meta-pill${cls}`;
          duePill.textContent = task.isToday ? 'Hoy' : (task.dueDays === 1 ? 'Mañana' : task.due);
          meta.appendChild(duePill);
        }

        if (task.priority && prioLabels[task.priority]) {
          const pPill = document.createElement('span');
          pPill.className = 'meta-pill';
          pPill.innerHTML = `<span class="meta-dot" style="background-color:${prioColors[task.priority]};"></span>${prioLabels[task.priority]}`;
          meta.appendChild(pPill);
        }

        if (task.status && statusLabels[task.status]) {
          const sPill = document.createElement('span');
          sPill.className = 'meta-pill';
          sPill.innerHTML = `<span class="meta-dot" style="background-color:${statusColors[task.status]};"></span>${statusLabels[task.status]}`;
          meta.appendChild(sPill);
        }

        if (typeof parseSubtasks === 'function' && task.description) {
          const subs = parseSubtasks(task.description);
          if (subs.total > 0) {
            const subPill = document.createElement('span');
            subPill.className = 'meta-pill';
            subPill.textContent = `✓ ${subs.done}/${subs.total}`;
            meta.appendChild(subPill);
          }
        }

        info.append(titleEl, meta);
        row.append(checkBtn, info);

        row.addEventListener('click', () => {
          const fresh = typeof getTask === 'function' ? getTask(task.id) : task;
          if (!fresh) return;
          document.dispatchEvent(new CustomEvent('detail-message', { detail: fresh }));
        });

        this.taskListEl.appendChild(row);
      });
    });
  }
}

customElements.define('global-overview-modal', GlobalOverviewModal);

window.openGlobalOverviewModal = function () {
  const container = document.querySelector('.app-hub') || document.body;
  if (!container.querySelector('global-overview-modal')) {
    container.appendChild(document.createElement('global-overview-modal'));
  }
};
