class FilterBar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.isOpen = false;

    this.shadowRoot.innerHTML = `<style>
  * { box-sizing: border-box; }

  :host {
    display: none;
    width: 100%;
    margin-top: 8px;
    font-family: var(--font-family, sans-serif);
  }

  :host(.visible) {
    display: block;
    animation: filter-reveal 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes filter-reveal {
    from { opacity: 0; transform: translateY(-6px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .panel {
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.06));
  }

  .top-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .search-wrap {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
  }

  .search-icon {
    position: absolute;
    left: 9px;
    color: var(--text-muted, #6b7280);
    pointer-events: none;
    display: inline-flex;
  }

  .search-input {
    width: 100%;
    min-width: 0;
    height: 34px;
    padding: 6px 10px 6px 30px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-sm, 8px);
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 13px;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .search-input::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .search-input:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  .clear-btn {
    display: none;
    align-items: center;
    justify-content: center;
    height: 34px;
    padding: 0 10px;
    border: 1px solid transparent;
    border-radius: var(--radius-sm, 8px);
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .clear-btn.visible {
    display: inline-flex;
  }

  .clear-btn:hover {
    background-color: var(--accent, #2563eb);
    color: #ffffff;
  }

  .close-btn {
    width: 32px;
    height: 32px;
    border: none;
    border-radius: var(--radius-sm, 8px);
    background: transparent;
    color: var(--text-muted, #6b7280);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .close-btn:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  .selects-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }

  .filter-select {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    width: 100%;
    min-width: 0;
    height: 32px;
    padding: 0 8px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-sm, 8px);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    text-align: left;
    outline: none;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .filter-select:hover {
    background-color: var(--surface-hover, #e5e7eb);
  }

  .filter-select.picker-open {
    border-color: var(--accent, #2563eb);
  }

  .filter-select-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .filter-select-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
    display: none;
  }

  .filter-select-dot.visible {
    display: inline-block;
  }

  .filter-select-chev {
    flex-shrink: 0;
    opacity: 0.65;
    transition: transform 0.15s ease;
  }

  .filter-select.picker-open .filter-select-chev {
    transform: rotate(180deg);
  }

  .inapp-picker {
    position: fixed;
    z-index: 10040;
    display: none;
    flex-direction: column;
    gap: 2px;
    min-width: 158px;
    max-width: min(240px, calc(100vw - 24px));
    padding: 5px;
    border-radius: 12px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-card, #ffffff);
    box-shadow: var(--shadow-modal, 0 16px 36px rgba(15, 23, 42, 0.18));
    animation: filter-picker-in 0.14s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .inapp-picker.open {
    display: flex;
  }

  @keyframes filter-picker-in {
    from { opacity: 0; transform: translateY(-4px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  .inapp-option {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 32px;
    padding: 5px 8px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .inapp-option:hover {
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .inapp-option.selected {
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
    font-weight: 600;
  }

  .inapp-opt-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .inapp-opt-dot.empty {
    border: 1.6px solid var(--text-muted, #9ca3af);
    background-color: transparent;
  }

  .inapp-opt-label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .inapp-opt-check {
    flex-shrink: 0;
    color: var(--accent, #2563eb);
  }

  .filter-select.active {
    background-color: var(--accent-soft, #eff6ff);
    border-color: var(--accent, #2563eb);
    color: var(--accent, #2563eb);
    font-weight: 600;
  }

  #filter-priority[data-priority="blocker"] {
    background-color: rgba(239, 68, 68, 0.12);
    border-color: #ef4444;
    color: #ef4444;
  }

  #filter-priority[data-priority="high"] {
    background-color: rgba(249, 115, 22, 0.12);
    border-color: #f97316;
    color: #ea580c;
  }

  #filter-priority[data-priority="medium"] {
    background-color: rgba(234, 179, 8, 0.14);
    border-color: #eab308;
    color: #b45309;
  }

  #filter-priority[data-priority="low"] {
    background-color: rgba(59, 130, 246, 0.12);
    border-color: #3b82f6;
    color: #2563eb;
  }

  .tags-row {
    display: none;
    flex-wrap: wrap;
    gap: 6px;
    padding-top: 2px;
  }

  .tags-row.has-tags {
    display: flex;
  }

  .tag-chip {
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    border-radius: 999px;
    padding: 3px 9px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .tag-chip:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .tag-chip.active {
    background-color: var(--accent, #2563eb);
    border-color: var(--accent, #2563eb);
    color: #ffffff;
  }

  @media (max-width: 520px) {
    .selects-row {
      grid-template-columns: 1fr;
    }

    .search-input {
      font-size: 15px;
      height: 38px;
    }

    .filter-select {
      height: 36px;
      font-size: 13px;
    }
  }
</style>
<div class="panel" role="region" aria-label="Filtros de tareas">
  <div class="top-row">
    <div class="search-wrap">
      <span class="search-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </span>
      <input type="text" class="search-input" placeholder="Buscar tareas..." aria-label="Buscar tareas">
    </div>
    <button type="button" class="clear-btn">Limpiar</button>
    <button type="button" class="close-btn" aria-label="Cerrar filtros" title="Cerrar filtros">${ICONS.close(14)}</button>
  </div>

  <div class="selects-row">
    <button type="button" class="filter-select" id="filter-status" aria-haspopup="listbox" aria-expanded="false" aria-label="Filtrar por estado">
      <span class="filter-select-dot"></span>
      <span class="filter-select-label">Estado: Todos</span>
      <svg class="filter-select-chev" width="11" height="11" viewBox="0 0 15 15" fill="none"><path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/></svg>
    </button>

    <button type="button" class="filter-select" id="filter-priority" aria-haspopup="listbox" aria-expanded="false" aria-label="Filtrar por prioridad">
      <span class="filter-select-dot"></span>
      <span class="filter-select-label">Prioridad: Todas</span>
      <svg class="filter-select-chev" width="11" height="11" viewBox="0 0 15 15" fill="none"><path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/></svg>
    </button>

    <button type="button" class="filter-select" id="filter-due" aria-haspopup="listbox" aria-expanded="false" aria-label="Filtrar por fecha">
      <span class="filter-select-label">Fecha: Todas</span>
      <svg class="filter-select-chev" width="11" height="11" viewBox="0 0 15 15" fill="none"><path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/></svg>
    </button>
  </div>

  <div class="tags-row" id="tags-row"></div>
  <div class="inapp-picker" role="listbox"></div>
</div>`;

    this.searchInput = this.shadowRoot.querySelector('.search-input');
    this.statusBtn = this.shadowRoot.querySelector('#filter-status');
    this.priorityBtn = this.shadowRoot.querySelector('#filter-priority');
    this.dueBtn = this.shadowRoot.querySelector('#filter-due');
    this.pickerEl = this.shadowRoot.querySelector('.inapp-picker');
    this.tagsRow = this.shadowRoot.querySelector('#tags-row');
    this.clearBtn = this.shadowRoot.querySelector('.clear-btn');
    this.closeBtn = this.shadowRoot.querySelector('.close-btn');
    this.activePickerKey = null;
    this.activePickerTrigger = null;

    this.handleToggle = this.handleToggle.bind(this);
    this.syncUI = this.syncUI.bind(this);
    this.handleOutsideClick = this.handleOutsideClick.bind(this);
    this.handleScroll = () => this.closePicker();

    this.searchInput.addEventListener('input', () => {
      setTaskFilter({ query: this.searchInput.value.trim() });
    });

    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.activePickerKey) {
          this.closePicker();
          return;
        }
        this.close();
      }
    });

    this.statusBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = window.DailyDocketFilter || {};
      this.openPicker('status', this.statusBtn, [
        { value: 'all', label: 'Estado: Todos', color: null },
        { value: 'progress', label: 'Progress', color: '#16a34a' },
        { value: 'pending', label: 'Pending', color: '#eab308' },
        { value: 'planned', label: 'Planned', color: '#2563eb' },
        { value: 'stopped', label: 'Stopped', color: '#ef4444' }
      ], f.status || 'all', (val) => setTaskFilter({ status: val }));
    });

    this.priorityBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = window.DailyDocketFilter || {};
      this.openPicker('priority', this.priorityBtn, [
        { value: 'all', label: 'Prioridad: Todas', color: null },
        { value: 'blocker', label: 'Blocker', color: '#ef4444' },
        { value: 'high', label: 'Alta', color: '#f97316' },
        { value: 'medium', label: 'Media', color: '#eab308' },
        { value: 'low', label: 'Baja', color: '#3b82f6' }
      ], f.priority || 'all', (val) => setTaskFilter({ priority: val }));
    });

    this.dueBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const f = window.DailyDocketFilter || {};
      this.openPicker('due', this.dueBtn, [
        { value: 'all', label: 'Fecha: Todas', noDot: true },
        { value: 'today', label: 'Hoy', noDot: true },
        { value: 'overdue', label: 'Atrasadas', noDot: true },
        { value: 'upcoming', label: 'Próximas', noDot: true }
      ], f.due || 'all', (val) => setTaskFilter({ due: val }));
    });

    this.clearBtn.addEventListener('click', () => {
      this.closePicker();
      clearTaskFilter();
    });

    this.closeBtn.addEventListener('click', () => {
      this.close();
    });
  }

  handleOutsideClick(event) {
    if (!this.activePickerKey) return;
    if (!event.composedPath().includes(this.pickerEl)) {
      this.closePicker();
    }
  }

  openPicker(key, triggerEl, options, currentVal, onSelect) {
    if (this.activePickerKey === key) {
      this.closePicker();
      return;
    }
    this.closePicker();
    this.activePickerKey = key;
    this.activePickerTrigger = triggerEl;
    triggerEl.classList.add('picker-open');
    triggerEl.setAttribute('aria-expanded', 'true');

    const checkSvg = `<svg class="inapp-opt-check" width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.2L6.5 11.2L12.5 4.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    this.pickerEl.innerHTML = '';

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `inapp-option${opt.value === currentVal ? ' selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(opt.value === currentVal));
      const dotHtml = opt.noDot
        ? ''
        : (opt.color
          ? `<span class="inapp-opt-dot" style="background-color: ${opt.color};"></span>`
          : `<span class="inapp-opt-dot empty"></span>`);
      btn.innerHTML = `${dotHtml}<span class="inapp-opt-label"></span>${opt.value === currentVal ? checkSvg : ''}`;
      btn.querySelector('.inapp-opt-label').textContent = opt.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closePicker();
        onSelect(opt.value);
        window.vibrateFeedback?.(6);
      });
      this.pickerEl.appendChild(btn);
    });

    this.pickerEl.classList.add('open');
    const rect = triggerEl.getBoundingClientRect();
    const width = Math.max(rect.width, 158);
    this.pickerEl.style.width = `${Math.min(width, window.innerWidth - 24)}px`;
    const pickerRect = this.pickerEl.getBoundingClientRect();

    let left = rect.left;
    if (left + pickerRect.width > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - pickerRect.width - 12);
    }
    let top = rect.bottom + 5;
    if (top + pickerRect.height > window.innerHeight - 12 && rect.top - pickerRect.height - 5 > 12) {
      top = rect.top - pickerRect.height - 5;
    }

    this.pickerEl.style.left = `${left}px`;
    this.pickerEl.style.top = `${top}px`;
  }

  closePicker() {
    if (!this.activePickerKey) return;
    this.pickerEl.classList.remove('open');
    this.pickerEl.innerHTML = '';
    if (this.activePickerTrigger) {
      this.activePickerTrigger.classList.remove('picker-open');
      this.activePickerTrigger.setAttribute('aria-expanded', 'false');
    }
    this.activePickerKey = null;
    this.activePickerTrigger = null;
  }

  connectedCallback() {
    document.addEventListener('toggle-filter-bar', this.handleToggle);
    document.addEventListener('filter-changed', this.syncUI);
    document.addEventListener('updated-storage', this.syncUI);
    document.addEventListener('workspace-changed', this.syncUI);
    document.addEventListener('click', this.handleOutsideClick);
    window.addEventListener('scroll', this.handleScroll, { passive: true });
    this.syncUI();
  }

  disconnectedCallback() {
    document.removeEventListener('toggle-filter-bar', this.handleToggle);
    document.removeEventListener('filter-changed', this.syncUI);
    document.removeEventListener('updated-storage', this.syncUI);
    document.removeEventListener('workspace-changed', this.syncUI);
    document.removeEventListener('click', this.handleOutsideClick);
    window.removeEventListener('scroll', this.handleScroll);
  }

  handleToggle() {
    this.toggle();
  }

  toggle(force) {
    const next = typeof force === 'boolean' ? force : !(this.isOpen || this.classList.contains('visible'));
    if (next) {
      this.isOpen = true;
      this.syncUI();
      if (!window.isCoarsePointer?.()) {
        setTimeout(() => this.searchInput.focus(), 20);
      }
    } else {
      this.close();
    }
  }

  close() {
    this.closePicker();
    this.isOpen = false;
    if (typeof hasActiveTaskFilter === 'function' && hasActiveTaskFilter()) {
      clearTaskFilter();
    } else {
      this.syncUI();
    }
  }

  syncUI() {
    const f = window.DailyDocketFilter || { query: '', status: 'all', priority: 'all', due: 'all', tag: null };
    const active = typeof hasActiveTaskFilter === 'function' ? hasActiveTaskFilter() : false;

    if (active) {
      this.isOpen = true;
    }

    this.classList.toggle('visible', this.isOpen || active);

    if (this.searchInput.value !== (f.query || '')) {
      this.searchInput.value = f.query || '';
    }

    const statusLabels = { all: 'Estado: Todos', progress: 'Progress', pending: 'Pending', planned: 'Planned', stopped: 'Stopped' };
    const statusColors = { progress: '#16a34a', pending: '#eab308', planned: '#2563eb', stopped: '#ef4444' };
    const st = f.status || 'all';
    this.statusBtn.classList.toggle('active', st !== 'all');
    this.statusBtn.querySelector('.filter-select-label').textContent = statusLabels[st] || 'Estado: Todos';
    const stDot = this.statusBtn.querySelector('.filter-select-dot');
    if (statusColors[st]) {
      stDot.style.backgroundColor = statusColors[st];
      stDot.classList.add('visible');
    } else {
      stDot.classList.remove('visible');
    }

    const prioLabels = { all: 'Prioridad: Todas', blocker: 'Blocker', high: 'Alta', medium: 'Media', low: 'Baja' };
    const prioColors = { blocker: '#ef4444', high: '#f97316', medium: '#eab308', low: '#3b82f6' };
    const pr = f.priority || 'all';
    this.priorityBtn.classList.toggle('active', pr !== 'all');
    this.priorityBtn.querySelector('.filter-select-label').textContent = prioLabels[pr] || 'Prioridad: Todas';
    const prDot = this.priorityBtn.querySelector('.filter-select-dot');
    if (prioColors[pr]) {
      prDot.style.backgroundColor = prioColors[pr];
      prDot.classList.add('visible');
      this.priorityBtn.dataset.priority = pr;
    } else {
      prDot.classList.remove('visible');
      delete this.priorityBtn.dataset.priority;
    }

    const dueLabels = { all: 'Fecha: Todas', today: 'Hoy', overdue: 'Atrasadas', upcoming: 'Próximas' };
    const du = f.due || 'all';
    this.dueBtn.classList.toggle('active', du !== 'all');
    this.dueBtn.querySelector('.filter-select-label').textContent = dueLabels[du] || 'Fecha: Todas';

    this.clearBtn.classList.toggle('visible', active);

    this.renderTags(f.tag);
  }

  renderTags(activeTag) {
    const tags = typeof getAllWorkspaceTags === 'function' ? getAllWorkspaceTags() : [];
    const normalizedActive = activeTag ? activeTag.toLowerCase() : null;

    if (normalizedActive && !tags.includes(normalizedActive)) {
      tags.unshift(normalizedActive);
    }

    this.tagsRow.innerHTML = '';
    this.tagsRow.classList.toggle('has-tags', tags.length > 0);

    tags.forEach(tag => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `tag-chip${normalizedActive === tag ? ' active' : ''}`;
      chip.textContent = tag;
      chip.addEventListener('click', () => {
        setTaskFilter({ tag: normalizedActive === tag ? null : tag });
      });
      this.tagsRow.appendChild(chip);
    });
  }
}

customElements.define('filter-bar', FilterBar);
