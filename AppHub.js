class AppHub extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: "open" });

    const commandIcons = {
      '/global': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>`,
      '/calendar': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>`,
      '/timer': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2.5 1.5M9.5 2h5"></path></svg>`,
      '/sticky': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V9L14 4.75H7.75C6.64543 4.75 5.75 5.64543 5.75 6.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25Z"></path><path d="M18 9.25H13.75V5"></path></svg>`,
      '/clock': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.25"></circle><path d="M12 8V12L14 14"></path></svg>`,
      '/workspaces': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4.75" y="5.75" width="14.5" height="12.5" rx="2"></rect><path d="M9.25 6V18"></path></svg>`,
      '/settings': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
      '/filter': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6.5 7.5v5.5l-3 1.5v-7L4 5z"></path></svg>`,
      '/stats': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16M7 15v-4M12 15V7M17 15v-6"></path></svg>`,
      '/pomodoro': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.5"></circle><path d="M12 9v4l2.5 1.5M12 5.5V3M9.5 3h5"></path></svg>`,
      '/focus': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="4"></circle><line x1="12" y1="2" x2="12" y2="5"></line><line x1="12" y1="19" x2="12" y2="22"></line><line x1="2" y1="12" x2="5" y2="12"></line><line x1="19" y1="12" x2="22" y2="12"></line></svg>`,
      '/zen': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="2.5"></circle></svg>`,
      '/pad': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="13" y2="17"></line></svg>`,
      '/voz': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10v1a7 7 0 0 0 14 0v-1"></path><line x1="12" y1="18" x2="12" y2="22"></line></svg>`,
      '/wa': `<svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`,
      '/search': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>`,
      '/yt': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"></rect><polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none"></polygon></svg>`,
      '/wiki': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>`,
      '/rae': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
      '/maps': `<svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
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

  .modal-header {
    padding: 13px 18px;
  }

  .search-row {
    padding: 10px 18px;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .search-icon {
    position: absolute;
    left: 11px;
    color: var(--text-muted, #6b7280);
    pointer-events: none;
    display: inline-flex;
  }

  .hub-search {
    padding: 8px 32px 8px 34px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    width: 100%;
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 13.5px;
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

  .search-clear {
    position: absolute;
    right: 6px;
    width: 24px;
    height: 24px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--text-muted, #6b7280);
    display: none;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .search-clear.visible {
    display: inline-flex;
  }

  .search-clear:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .cat-tabs {
    display: flex;
    gap: 3px;
    padding: 3px;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .cat-tabs::-webkit-scrollbar {
    display: none;
  }

  .cat-tab {
    flex: 1 0 auto;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: var(--text-muted, #6b7280);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 500;
    min-height: 28px;
    padding: 4px 8px;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .cat-tab.active {
    background-color: var(--surface-card, #ffffff);
    color: var(--text-primary, #111827);
    font-weight: 600;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  .modal-body {
    padding: 12px 18px 18px 18px;
    gap: 14px;
  }

  .section-title {
    font-size: 10.5px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    margin-bottom: 7px;
  }

  .recent-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .recent-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 11px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, transform 0.1s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .recent-chip:hover {
    background-color: var(--surface-hover, #e5e7eb);
  }

  .recent-chip:active {
    transform: scale(0.96);
  }

  .recent-chip svg {
    width: 14px;
    height: 14px;
    color: var(--text-secondary, #374151);
  }

  .tools-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 7px;
  }

  .tool-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-subtle, #e5e7eb);
    font-family: inherit;
    color: var(--text-secondary, #374151);
    border-radius: 12px;
    cursor: pointer;
    outline: none;
    padding: 10px 6px;
    min-height: 70px;
    text-align: center;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .tool-tile:hover,
  .tool-tile:focus-visible {
    background-color: var(--surface-hover, #e5e7eb);
    border-color: var(--border-color, #d1d5db);
    color: var(--text-primary, #111827);
  }

  .tool-tile:active {
    transform: scale(0.96);
  }

  .tool-tile svg {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
  }

  .tile-label {
    font-size: 11.5px;
    font-weight: 500;
    line-height: 1.2;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cmd-list {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .cmd-row {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 9px 11px;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-subtle, #e5e7eb);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    outline: none;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .cmd-row:hover,
  .cmd-row:focus-visible {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .cmd-row.danger {
    color: var(--danger, #dc2626);
    background-color: var(--danger-soft, rgba(239, 68, 68, 0.08));
    border-color: rgba(239, 68, 68, 0.2);
  }

  .cmd-row.danger:hover {
    background-color: rgba(239, 68, 68, 0.16);
  }

  .cmd-row-icon {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-subtle, #e5e7eb);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: inherit;
  }

  .cmd-row.danger .cmd-row-icon {
    background-color: transparent;
    border-color: rgba(239, 68, 68, 0.24);
  }

  .cmd-row-info {
    display: flex;
    flex-direction: column;
    gap: 1px;
    flex: 1;
    min-width: 0;
  }

  .cmd-row-label {
    font-size: 13px;
    font-weight: 500;
    color: var(--text-primary, #111827);
  }

  .cmd-row.danger .cmd-row-label {
    color: var(--danger, #dc2626);
  }

  .cmd-row-desc {
    font-size: 11.5px;
    color: var(--text-muted, #6b7280);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cmd-row.danger .cmd-row-desc {
    color: var(--danger, #dc2626);
    opacity: 0.8;
  }

  .cmd-pill {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted, #6b7280);
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    padding: 2px 7px;
    border-radius: 6px;
    flex-shrink: 0;
  }

  .empty-state {
    padding: 24px 8px;
    text-align: center;
    font-size: 13px;
    color: var(--text-muted, #6b7280);
  }

  @media (prefers-color-scheme: dark) {
    .cat-tab.active {
      background-color: var(--surface-hover, #374151);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    }
  }

  @media (max-width: 768px) {
    .search-row {
      padding: 8px 16px 10px 16px;
    }

    .hub-search {
      font-size: 16px;
      min-height: 40px;
    }

    .modal-body {
      padding: 10px 16px 16px 16px;
    }

    .tools-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 7px;
    }

    .tool-tile {
      min-height: 68px;
      padding: 10px 6px;
    }

    .tile-label {
      font-size: 12px;
    }

    .cmd-pill {
      display: none;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="7.5" height="7.5" rx="2"></rect>
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2"></rect>
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2"></rect>
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"></rect>
        </svg>
        Hub de herramientas
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="search-row">
      <div class="search-wrap">
        <span class="search-icon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg></span>
        <input type="text" class="hub-search" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Buscar herramienta o comando...">
        <button type="button" class="search-clear" aria-label="Limpiar búsqueda">${ICONS.close(13)}</button>
      </div>
      <div class="cat-tabs" role="tablist">
        <button type="button" class="cat-tab active" data-cat="all">Todo</button>
        <button type="button" class="cat-tab" data-cat="Herramientas">Herramientas</button>
        <button type="button" class="cat-tab" data-cat="Búsquedas">Búsquedas</button>
        <button type="button" class="cat-tab" data-cat="Texto">Texto</button>
        <button type="button" class="cat-tab" data-cat="Datos">Datos</button>
      </div>
    </div>
    <div class="modal-body"></div>
  </div>
</div>`;

    this.searchInput = shadowRoot.querySelector('.hub-search');
    this.searchClearBtn = shadowRoot.querySelector('.search-clear');
    this.catTabs = shadowRoot.querySelectorAll('.cat-tab');
    this.bodyEl = shadowRoot.querySelector('.modal-body');
    this.activeCategory = 'all';
    this.filteredItems = [];
    this._closed = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);

    shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());

    this.searchInput.addEventListener('input', () => {
      this.searchClearBtn.classList.toggle('visible', this.searchInput.value.length > 0);
      this.renderCommands(this.searchInput.value);
    });

    this.searchClearBtn.addEventListener('click', () => {
      this.searchInput.value = '';
      this.searchClearBtn.classList.remove('visible');
      this.renderCommands('');
      this.searchInput.focus();
    });

    this.catTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.catTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.activeCategory = tab.dataset.cat;
        this.renderCommands(this.searchInput.value);
        window.vibrateFeedback?.(6);
      });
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

  getRecentItems() {
    const recentCmds = typeof readJSON === 'function' ? readJSON('dd-hub-recent', []) : [];
    if (!Array.isArray(recentCmds) || !recentCmds.length) return [];
    return recentCmds
      .map(cmd => this.items.find(i => i.command === cmd))
      .filter(Boolean)
      .slice(0, 4);
  }

  recordRecent(command) {
    if (!command || typeof readJSON !== 'function' || typeof writeJSON !== 'function') return;
    const prev = readJSON('dd-hub-recent', []).filter(c => c !== command);
    writeJSON('dd-hub-recent', [command, ...prev].slice(0, 4));
  }

  renderCommands(filterText = '') {
    const query = filterText.trim().toLowerCase();
    let matches = query
      ? this.items.filter(item =>
          item.command.toLowerCase().includes(query) ||
          (item.label || '').toLowerCase().includes(query) ||
          (item.description || '').toLowerCase().includes(query)
        )
      : this.items;

    if (!query && this.activeCategory !== 'all') {
      matches = matches.filter(item => item.category === this.activeCategory);
    }

    this.filteredItems = matches;
    this.bodyEl.innerHTML = '';

    if (matches.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Sin comandos coincidentes';
      this.bodyEl.appendChild(empty);
      return;
    }

    if (!query && this.activeCategory === 'all') {
      const recents = this.getRecentItems();
      if (recents.length > 0) {
        const recSec = document.createElement('div');
        const recTitle = document.createElement('div');
        recTitle.className = 'section-title';
        recTitle.textContent = 'Recientes';
        const strip = document.createElement('div');
        strip.className = 'recent-strip';
        recents.forEach(item => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'recent-chip';
          chip.innerHTML = `${item.iconSvg}<span>${item.label || item.command}</span>`;
          chip.addEventListener('click', () => this.launchItem(item));
          strip.appendChild(chip);
        });
        recSec.append(recTitle, strip);
        this.bodyEl.appendChild(recSec);
      }
    }

    const categories = ['Herramientas', 'Búsquedas', 'Texto', 'Datos'];
    categories.forEach(cat => {
      const group = matches.filter(item => item.category === cat);
      if (group.length === 0) return;

      const section = document.createElement('div');
      if (this.activeCategory === 'all' || query) {
        const title = document.createElement('div');
        title.className = 'section-title';
        title.textContent = cat;
        section.appendChild(title);
      }

      if (cat === 'Herramientas') {
        const grid = document.createElement('div');
        grid.className = 'tools-grid';
        group.forEach(item => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tool-tile';
          btn.title = `${item.label || item.command} (${item.command})`;
          btn.innerHTML = `${item.iconSvg}<span class="tile-label">${item.label || item.command}</span>`;
          btn.addEventListener('click', () => this.launchItem(item));
          grid.appendChild(btn);
        });
        section.appendChild(grid);
      } else {
        const list = document.createElement('div');
        list.className = 'cmd-list';
        group.forEach(item => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `cmd-row${item.danger ? ' danger' : ''}`;
          btn.innerHTML = `<span class="cmd-row-icon">${item.iconSvg}</span><span class="cmd-row-info"><span class="cmd-row-label">${item.label || item.command}</span><span class="cmd-row-desc">${item.description}</span></span><span class="cmd-pill">${item.command}</span>`;
          btn.addEventListener('click', () => this.launchItem(item));
          list.appendChild(btn);
        });
        section.appendChild(list);
      }

      this.bodyEl.appendChild(section);
    });
  }

  launchItem(item) {
    window.vibrateFeedback?.(8);
    if (!item.isVirtual && !item.danger) {
      this.recordRecent(item.command);
    }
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
