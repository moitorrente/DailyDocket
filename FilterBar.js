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
    width: 100%;
    height: 32px;
    padding: 0 8px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-sm, 8px);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    outline: none;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
  }

  .filter-select:focus {
    border-color: var(--accent, #2563eb);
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
    <select class="filter-select" id="filter-status" aria-label="Filtrar por estado">
      <option value="all">Estado: Todos</option>
      <option value="progress">Progress</option>
      <option value="pending">Pending</option>
      <option value="planned">Planned</option>
      <option value="stopped">Stopped</option>
    </select>

    <select class="filter-select" id="filter-priority" aria-label="Filtrar por prioridad">
      <option value="all">Prioridad: Todas</option>
      <option value="blocker" style="color: #ef4444;">● Blocker</option>
      <option value="high" style="color: #f97316;">● Alta</option>
      <option value="medium" style="color: #ca8a04;">● Media</option>
      <option value="low" style="color: #3b82f6;">● Baja</option>
    </select>

    <select class="filter-select" id="filter-due" aria-label="Filtrar por fecha">
      <option value="all">Fecha: Todas</option>
      <option value="today">Hoy</option>
      <option value="overdue">Atrasadas</option>
      <option value="upcoming">Próximas</option>
    </select>
  </div>

  <div class="tags-row" id="tags-row"></div>
</div>`;

    this.searchInput = this.shadowRoot.querySelector('.search-input');
    this.statusSelect = this.shadowRoot.querySelector('#filter-status');
    this.prioritySelect = this.shadowRoot.querySelector('#filter-priority');
    this.dueSelect = this.shadowRoot.querySelector('#filter-due');
    this.tagsRow = this.shadowRoot.querySelector('#tags-row');
    this.clearBtn = this.shadowRoot.querySelector('.clear-btn');
    this.closeBtn = this.shadowRoot.querySelector('.close-btn');

    this.handleToggle = this.handleToggle.bind(this);
    this.syncUI = this.syncUI.bind(this);

    this.searchInput.addEventListener('input', () => {
      setTaskFilter({ query: this.searchInput.value.trim() });
    });

    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });

    this.statusSelect.addEventListener('change', () => {
      setTaskFilter({ status: this.statusSelect.value });
    });

    this.prioritySelect.addEventListener('change', () => {
      setTaskFilter({ priority: this.prioritySelect.value });
    });

    this.dueSelect.addEventListener('change', () => {
      setTaskFilter({ due: this.dueSelect.value });
    });

    this.clearBtn.addEventListener('click', () => {
      clearTaskFilter();
    });

    this.closeBtn.addEventListener('click', () => {
      this.close();
    });
  }

  connectedCallback() {
    document.addEventListener('toggle-filter-bar', this.handleToggle);
    document.addEventListener('filter-changed', this.syncUI);
    document.addEventListener('updated-storage', this.syncUI);
    document.addEventListener('workspace-changed', this.syncUI);
    this.syncUI();
  }

  disconnectedCallback() {
    document.removeEventListener('toggle-filter-bar', this.handleToggle);
    document.removeEventListener('filter-changed', this.syncUI);
    document.removeEventListener('updated-storage', this.syncUI);
    document.removeEventListener('workspace-changed', this.syncUI);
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

    this.statusSelect.value = f.status || 'all';
    this.statusSelect.classList.toggle('active', this.statusSelect.value !== 'all');

    this.prioritySelect.value = f.priority || 'all';
    this.prioritySelect.classList.toggle('active', this.prioritySelect.value !== 'all');
    if (this.prioritySelect.value !== 'all') {
      this.prioritySelect.dataset.priority = this.prioritySelect.value;
    } else {
      delete this.prioritySelect.dataset.priority;
    }

    this.dueSelect.value = f.due || 'all';
    this.dueSelect.classList.toggle('active', this.dueSelect.value !== 'all');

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
