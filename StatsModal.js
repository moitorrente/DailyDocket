class StatsModal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.isClosing = false;
    this.scope = 'workspace'; // 'workspace' | 'global'

    this.shadowRoot.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal-content {
    max-width: 480px;
  }

  .modal-body {
    gap: 16px;
  }

  .scope-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .segmented {
    display: inline-grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 3px;
    padding: 3px;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    width: 100%;
  }

  .seg-btn {
    border: none;
    border-radius: var(--radius-sm, 8px);
    background: transparent;
    color: var(--text-muted, #6b7280);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    padding: 6px 10px;
    min-height: 32px;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .seg-btn.active {
    background-color: var(--surface-card, #ffffff);
    color: var(--text-primary, #111827);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  .kpi-card {
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    padding: 12px 14px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .kpi-value {
    font-size: 22px;
    font-weight: 700;
    line-height: 1.15;
    color: var(--text-primary, #111827);
    letter-spacing: -0.02em;
  }

  .kpi-value.accent {
    color: var(--accent, #2563eb);
  }

  .kpi-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-muted, #6b7280);
  }

  .section-card {
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .section-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
  }

  .section-sub {
    font-size: 11px;
    color: var(--text-muted, #6b7280);
  }

  /* Pure CSS flexbox 7-day bar chart */
  .chart {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 8px;
    height: 112px;
    padding-top: 18px;
  }

  .bar-col {
    flex: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    gap: 5px;
    min-width: 0;
  }

  .bar-count {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-secondary, #374151);
    line-height: 1;
    min-height: 12px;
  }

  .bar-count.zero {
    color: var(--text-muted, #9ca3af);
    font-weight: 400;
  }

  .bar-track {
    width: 100%;
    max-width: 28px;
    flex: 1;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  .bar-fill {
    width: 100%;
    border-radius: 6px 6px 3px 3px;
    background-color: var(--accent, #2563eb);
    opacity: 0.72;
    min-height: 4px;
    transition: height 0.25s ease, opacity 0.15s ease;
  }

  .bar-fill.empty {
    background-color: var(--border-color, #e5e7eb);
    opacity: 0.8;
    height: 4px !important;
  }

  .bar-col.today .bar-fill:not(.empty) {
    opacity: 1;
  }

  .bar-day {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted, #6b7280);
  }

  .bar-col.today .bar-day {
    color: var(--accent, #2563eb);
  }

  /* Open summary */
  .open-pills {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .summary-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .summary-pill.danger {
    background-color: var(--danger-soft, #fee2e2);
    border-color: transparent;
    color: var(--danger, #ef4444);
  }

  .priority-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .priority-row {
    display: grid;
    grid-template-columns: 74px 1fr 28px;
    align-items: center;
    gap: 10px;
    font-size: 12px;
  }

  .priority-name {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--text-secondary, #374151);
    font-weight: 500;
  }

  .prio-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .prio-bar-bg {
    height: 7px;
    border-radius: 999px;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-subtle, #f1f5f9);
    overflow: hidden;
  }

  .prio-bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.25s ease;
  }

  .priority-count {
    text-align: right;
    font-weight: 600;
    color: var(--text-primary, #111827);
  }

  .global-footer {
    font-size: 12px;
    color: var(--text-muted, #6b7280);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding-top: 2px;
    flex-wrap: wrap;
  }

  @media (prefers-color-scheme: dark) {
    .seg-btn.active {
      background-color: var(--surface-hover, #374151);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="20" x2="18" y2="10"></line>
          <line x1="12" y1="20" x2="12" y2="4"></line>
          <line x1="6" y1="20" x2="6" y2="14"></line>
        </svg>
        Estadísticas
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body" id="stats-body"></div>
  </div>
</div>`;

    this.bodyEl = this.shadowRoot.querySelector('#stats-body');
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.render = this.render.bind(this);

    this.shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
    this.shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
        this.closeModal();
      }
    });
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('updated-storage', this.render);
    document.addEventListener('workspace-changed', this.render);
    window.DailyDocketHistory?.push('stats-modal', () => this.closeModal(true));
    this.render();
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('updated-storage', this.render);
    document.removeEventListener('workspace-changed', this.render);
  }

  handleKeyDown(event) {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  closeModal(fromPopState = false) {
    if (this.isClosing) return;
    this.isClosing = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('stats-modal');
    }
    this.remove();
  }

  toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  computeStats(openList, closedList, events, isGlobal) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayKey = this.toDateKey(today);
    const todayStr = now.toLocaleDateString('es-ES');

    // Count closed tasks by date key
    const closedByDay = new Map();
    closedList.forEach(t => {
      const d = parseESDate(t.closed);
      if (!d) return;
      const key = this.toDateKey(d);
      closedByDay.set(key, (closedByDay.get(key) || 0) + 1);
    });

    // Build active days set for streak (closed tasks + historical TO_CLOSE events in global view or matching task ids)
    const activeDays = new Set(closedByDay.keys());
    const scopedTaskIds = new Set([...openList, ...closedList].map(t => t.id));
    if (Array.isArray(events)) {
      events.forEach(ev => {
        if (ev && ev.type === 'TO_CLOSE' && ev.timestamp) {
          if (isGlobal || scopedTaskIds.has(ev.task)) {
            const d = new Date(ev.timestamp);
            if (!Number.isNaN(d.getTime())) {
              activeDays.add(this.toDateKey(d));
            }
          }
        }
      });
    }

    // Completed today
    const completedToday = closedByDay.get(todayKey) || 0;

    // Last 7 days (oldest -> today)
    const dayLetters = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
    const last7 = [];
    let completedLast7 = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = this.toDateKey(d);
      const count = closedByDay.get(key) || 0;
      completedLast7 += count;
      last7.push({
        key,
        label: dayLetters[d.getDay()],
        fullDate: d.toLocaleDateString('es-ES'),
        count,
        isToday: i === 0
      });
    }

    // Active streak (consecutive days with >= 1 closed task; if today has 0, check starting yesterday)
    let streak = 0;
    const cursor = new Date(today);
    if (!activeDays.has(this.toDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDays.has(this.toDateKey(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Average close time (days)
    let totalDays = 0;
    let validCloseCount = 0;
    closedList.forEach(t => {
      if (parseESDate(t.date) && parseESDate(t.closed)) {
        totalDays += Math.max(0, diffDays(t.date, t.closed));
        validCloseCount++;
      }
    });
    const avgCloseDays = validCloseCount > 0 ? totalDays / validCloseCount : null;

    // Open tasks summary
    const openCount = openList.length;
    const overdueCount = openList.filter(t => t.due && diffDays(todayStr, t.due) < 0).length;
    const priorities = {
      blocker: 0,
      high: 0,
      medium: 0,
      low: 0
    };
    openList.forEach(t => {
      if (t.priority && Object.prototype.hasOwnProperty.call(priorities, t.priority)) {
        priorities[t.priority]++;
      }
    });

    return {
      completedToday,
      completedLast7,
      streak,
      avgCloseDays,
      last7,
      openCount,
      overdueCount,
      priorities
    };
  }

  render() {
    const allOpen = readJSON('openTasks', []);
    const allClosed = readJSON('closedTasks', []);
    const events = readJSON('taskEvents', []);
    const workspace = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : DEFAULT_WORKSPACE;
    const inWs = t => (t.workspace || DEFAULT_WORKSPACE) === workspace;

    const isGlobal = this.scope === 'global';
    const openList = isGlobal ? allOpen : allOpen.filter(inWs);
    const closedList = isGlobal ? allClosed : allClosed.filter(inWs);

    const stats = this.computeStats(openList, closedList, events, isGlobal);
    const maxDay = Math.max(1, ...stats.last7.map(d => d.count));

    const avgText = stats.avgCloseDays === null
      ? '—'
      : (stats.avgCloseDays === 0 ? '0 d' : `${(Math.round(stats.avgCloseDays * 10) / 10).toFixed(1)} d`);

    const streakText = stats.streak === 1 ? '1 día' : `${stats.streak} días`;

    const barsHtml = stats.last7.map(day => {
      const pct = day.count > 0 ? Math.max(12, Math.round((day.count / maxDay) * 100)) : 0;
      return `
        <div class="bar-col ${day.isToday ? 'today' : ''}" title="${day.fullDate}: ${day.count} completadas">
          <span class="bar-count ${day.count === 0 ? 'zero' : ''}">${day.count}</span>
          <div class="bar-track">
            <div class="bar-fill ${day.count === 0 ? 'empty' : ''}" style="height: ${pct}%;"></div>
          </div>
          <span class="bar-day">${day.label}</span>
        </div>`;
    }).join('');

    const prioConfig = [
      { key: 'blocker', label: 'Blocker', color: '#ef4444' },
      { key: 'high', label: 'Alta', color: '#f97316' },
      { key: 'medium', label: 'Media', color: '#eab308' },
      { key: 'low', label: 'Baja', color: '#3b82f6' }
    ];

    const prioMax = Math.max(1, stats.openCount);
    const prioHtml = prioConfig.map(p => {
      const count = stats.priorities[p.key];
      const pct = count > 0 ? Math.max(6, Math.round((count / prioMax) * 100)) : 0;
      return `
        <div class="priority-row">
          <span class="priority-name"><span class="prio-dot" style="background-color: ${p.color};"></span>${p.label}</span>
          <div class="prio-bar-bg">
            <div class="prio-bar-fill" style="width: ${pct}%; background-color: ${p.color};"></div>
          </div>
          <span class="priority-count">${count}</span>
        </div>`;
    }).join('');

    const wsCount = typeof getWorkspaces === 'function' ? getWorkspaces().length : 1;
    const safeWorkspace = String(workspace)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    this.bodyEl.innerHTML = `
      <div class="scope-bar">
        <div class="segmented" role="tablist" aria-label="Ámbito de estadísticas">
          <button type="button" class="seg-btn ${!isGlobal ? 'active' : ''}" data-scope="workspace" title="${safeWorkspace}">${safeWorkspace}</button>
          <button type="button" class="seg-btn ${isGlobal ? 'active' : ''}" data-scope="global">Global (${wsCount})</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-value accent">${stats.completedToday}</span>
          <span class="kpi-label">Completadas hoy</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-value">${stats.completedLast7}</span>
          <span class="kpi-label">Últimos 7 días</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-value">${streakText}</span>
          <span class="kpi-label">Racha activa</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-value">${avgText}</span>
          <span class="kpi-label">Tiempo medio cierre</span>
        </div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <span class="section-title">Últimos 7 días</span>
          <span class="section-sub">${stats.completedLast7} cerradas</span>
        </div>
        <div class="chart">${barsHtml}</div>
      </div>

      <div class="section-card">
        <div class="section-header">
          <span class="section-title">Resumen abiertas</span>
          <span class="section-sub">${closedList.length} cerradas en total</span>
        </div>
        <div class="open-pills">
          <span class="summary-pill">${stats.openCount} abiertas</span>
          <span class="summary-pill ${stats.overdueCount > 0 ? 'danger' : ''}">${stats.overdueCount} atrasadas</span>
        </div>
        <div class="priority-list">${prioHtml}</div>
      </div>

      <div class="global-footer">
        <span>Global: ${allOpen.length} abiertas · ${allClosed.length} cerradas</span>
        <span>${events.length} eventos registrados</span>
      </div>
    `;

    this.bodyEl.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextScope = btn.dataset.scope;
        if (nextScope && nextScope !== this.scope) {
          this.scope = nextScope;
          this.render();
        }
      });
    });
  }
}

customElements.define('stats-modal', StatsModal);

window.openStatsModal = function () {
  const container = document.querySelector('.app-hub') || document.body;
  if (!container.querySelector('stats-modal')) {
    container.appendChild(document.createElement('stats-modal'));
  }
};
