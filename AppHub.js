class AppHub extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: "open" });

    const commandIcons = {
      '/calendar': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>`,
      '/timer': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2.5 1.5M9.5 2h5"></path></svg>`,
      '/sticky': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V9L14 4.75H7.75C6.64543 4.75 5.75 5.64543 5.75 6.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25Z"></path><path d="M18 9.25H13.75V5"></path></svg>`,
      '/clock': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.25"></circle><path d="M12 8V12L14 14"></path></svg>`,
      '/counter': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.25"></circle><path d="M12 8.75V15.25M15.25 12H8.75"></path></svg>`,
      '/workspaces': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4.75" y="5.75" width="14.5" height="12.5" rx="2"></rect><path d="M9.25 6V18"></path></svg>`,
      '/settings': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
      '/filter': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.5 7.5v5.5l-3 1.5v-7L4 5z"></path></svg>`,
      '/stats': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16M7 15v-4M12 15V7M17 15v-6"></path></svg>`,
      '/pomodoro': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.5"></circle><path d="M12 9v4l2.5 1.5M12 5.5V3M9.5 3h5"></path></svg>`,
      '/zen': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="2.5"></circle></svg>`,
      '/pad': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>`,
      '/voz': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10v1a7 7 0 0 0 14 0v-1"></path><line x1="12" y1="18" x2="12" y2="22"></line></svg>`,
      '/search': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>`,
      '/export': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.75 14.75V16.25C4.75 17.9069 6.09315 19.25 7.75 19.25H16.25C17.9069 19.25 19.25 17.9069 19.25 16.25V14.75"></path><path d="M12 14.25L12 4.75"></path><path d="M8.75 10.75L12 14.25L15.25 10.75"></path></svg>`,
      '/import': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.75 14.75V16.25C4.75 17.9069 6.09315 19.25 7.75 19.25H16.25C17.9069 19.25 19.25 17.9069 19.25 16.25V14.75"></path><path d="M12 14.25L12 5"></path><path d="M8.75 8.25L12 4.75L15.25 8.25"></path></svg>`,
      '/text': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V9L14 4.75H7.75C6.64543 4.75 5.75 5.64543 5.75 6.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25Z"></path><path d="M18 9.25H13.75V5"></path><path d="M9.75 15.25H14.25M9.75 12.25H14.25"></path></svg>`,
      '/md': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V9L14 4.75H7.75C6.64543 4.75 5.75 5.64543 5.75 6.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25Z"></path><path d="M18 9.25H13.75V5"></path><path d="M9.5 16v-3.5l1.75 2 1.75-2V16"></path></svg>`,
      '/delete': ICONS.trash(16),
      'install': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.75V14.25"></path><path d="M8.75 11L12 14.25L15.25 11"></path><path d="M5.75 15.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V15.75"></path></svg>`,
      'textFormat': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2M9 5v14M15 5v14M7 19h4M13 19h4"></path></svg>`
    };

    this.inputEl = document.querySelector('input-text');
    const baseCommands = (this.inputEl?.apps || []).filter(app => app.command !== '/hub');
    this.items = baseCommands.map(app => ({
      ...app,
      iconSvg: commandIcons[app.command] || commandIcons.textFormat,
      isVirtual: false
    }));

    if (window.DailyDocketInstallPrompt) {
      this.items.push({
        command: 'install',
        label: 'Instalar app',
        description: 'Añadir a pantalla de inicio',
        category: 'Herramientas',
        iconSvg: commandIcons.install,
        isVirtual: true,
        action: () => window.triggerInstallPrompt?.()
      });
    }

    shadowRoot.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal-content {
    max-width: 480px;
  }

  .search-row {
    padding: 12px 20px 10px 20px;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
  }

  .hub-search {
    padding: 9px 12px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    width: 100%;
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .hub-search::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .hub-search:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  .modal-body {
    gap: 16px;
  }

  .section-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    margin-bottom: 8px;
  }

  .tools-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .tool-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    font-family: inherit;
    color: var(--text-secondary, #374151);
    border-radius: var(--radius-md, 10px);
    cursor: pointer;
    outline: none;
    padding: 12px 8px;
    min-height: 82px;
    text-align: center;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .tool-tile:hover,
  .tool-tile:focus-visible {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .tool-tile svg {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
  }

  .tile-label {
    font-size: 12px;
    font-weight: 500;
    line-height: 1.25;
  }

  .tile-cmd {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
    color: var(--text-muted, #6b7280);
  }

  .cmd-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .cmd-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 4px;
    min-height: 58px;
    padding: 10px 12px;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    outline: none;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .cmd-card:hover,
  .cmd-card:focus-visible {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .cmd-card.danger:hover,
  .cmd-card.danger:focus-visible {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #ef4444);
    border-color: var(--danger, #ef4444);
  }

  .cmd-card-head {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }

  .cmd-name {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 13px;
    font-weight: 600;
    color: inherit;
  }

  .cmd-desc {
    font-size: 11px;
    color: var(--text-muted, #6b7280);
    line-height: 1.3;
  }

  .cmd-card.danger:hover .cmd-desc,
  .cmd-card.danger:focus-visible .cmd-desc {
    color: var(--danger, #ef4444);
  }

  .empty-state {
    padding: 20px 8px;
    text-align: center;
    font-size: 13px;
    color: var(--text-muted, #6b7280);
  }

  @media (max-width: 768px) {
    .search-row {
      padding: 10px 16px;
    }

    .hub-search {
      font-size: 16px;
      min-height: 42px;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="7.5" height="7.5" rx="2"></rect>
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2"></rect>
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2"></rect>
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"></rect>
        </svg>
        Comandos y herramientas
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="search-row">
      <input type="text" class="hub-search" placeholder="Buscar herramienta o comando...">
    </div>
    <div class="modal-body"></div>
  </div>
</div>`;

    this.searchInput = shadowRoot.querySelector('.hub-search');
    this.bodyEl = shadowRoot.querySelector('.modal-body');
    this.filteredItems = [];
    this._closed = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);

    shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());

    this.searchInput.addEventListener('input', () => {
      this.renderCommands(this.searchInput.value);
    });

    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && this.filteredItems.length > 0) {
        e.preventDefault();
        this.launchItem(this.filteredItems[0]);
      }
    });

    shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
        this.closeModal();
      }
    });

    this.renderCommands('');
  }

  renderCommands(filterText = '') {
    const query = filterText.trim().toLowerCase();
    const matches = query
      ? this.items.filter(item =>
          item.command.toLowerCase().includes(query) ||
          (item.label || '').toLowerCase().includes(query) ||
          (item.description || '').toLowerCase().includes(query)
        )
      : this.items;

    this.filteredItems = matches;
    this.bodyEl.innerHTML = '';

    if (matches.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Sin comandos coincidentes';
      this.bodyEl.appendChild(empty);
      return;
    }

    const categories = ['Herramientas', 'Texto y búsqueda', 'Datos'];
    categories.forEach(cat => {
      const group = matches.filter(item => item.category === cat);
      if (group.length === 0) return;

      const section = document.createElement('div');
      const title = document.createElement('div');
      title.className = 'section-title';
      title.textContent = cat;
      section.appendChild(title);

      const grid = document.createElement('div');
      if (cat === 'Herramientas') {
        grid.className = 'tools-grid';
        group.forEach(item => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tool-tile';
          const cmdSub = item.isVirtual ? '' : `<span class="tile-cmd">${item.command}</span>`;
          btn.innerHTML = `${item.iconSvg}<span class="tile-label">${item.label || item.command}</span>${cmdSub}`;
          btn.addEventListener('click', () => this.launchItem(item));
          grid.appendChild(btn);
        });
      } else {
        grid.className = 'cmd-grid';
        group.forEach(item => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `cmd-card${item.danger ? ' danger' : ''}`;
          btn.innerHTML = `<div class="cmd-card-head"><span class="cmd-name">${item.command}</span>${item.iconSvg}</div><span class="cmd-desc">${item.description}</span>`;
          btn.addEventListener('click', () => this.launchItem(item));
          grid.appendChild(btn);
        });
      }

      section.appendChild(grid);
      this.bodyEl.appendChild(section);
    });
  }

  launchItem(item) {
    window.vibrateFeedback?.(8);
    if (item.command === '/import' || item.command === '/export') {
      if (this.inputEl) {
        this.inputEl.activateCommandOption(item);
      }
      this.closeModal();
      return;
    }
    this.closeModal();
    if (item.isVirtual) {
      item.action?.();
    } else if (this.inputEl) {
      this.inputEl.activateCommandOption(item);
    }
  }

  closeModal(fromPopState = false) {
    if (this._closed) return;
    this._closed = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('app-hub');
    }
    this.remove();
  }

  handleKeyDown(event) {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    window.DailyDocketHistory?.push('app-hub', () => this.closeModal(true));
    if (!window.isCoarsePointer?.()) {
      setTimeout(() => this.searchInput.focus(), 40);
    }
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }
}

customElements.define("app-hub", AppHub);
