class ContextualMenu extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.lastTaskClicked = null;
    this.isOpen = false;
    this.shadowRoot.innerHTML = `<style>
  * {
    box-sizing: border-box;
  }

  .menu-backdrop {
    display: none;
    position: fixed;
    inset: 0;
    background: var(--backdrop, rgba(15, 23, 42, 0.45));
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    z-index: 9998;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .menu {
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 14px;
    box-shadow: var(--shadow-modal, 0 20px 45px rgba(15, 23, 42, 0.16));
    display: none;
    flex-direction: column;
    font-family: var(--font-family, sans-serif);
    font-size: 13px;
    padding: 8px;
    position: fixed;
    width: 248px;
    gap: 6px;
    z-index: 9999;
    animation: menu-pop 0.16s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes menu-pop {
    from { opacity: 0; transform: scale(0.96); }
    to { opacity: 1; transform: scale(1); }
  }

  .sheet-handle {
    display: none;
    width: 36px;
    height: 4px;
    border-radius: 999px;
    background-color: var(--border-color, #d1d5db);
    margin: 0 auto 4px auto;
    flex-shrink: 0;
  }

  .menu-task-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 6px 6px 6px;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
  }

  .menu-task-title {
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-primary, #111827);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
    min-width: 0;
  }

  .quick-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 5px;
  }

  .menu-button.quick-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 8px 4px;
    border-radius: var(--radius-md, 10px);
    border: 1px solid var(--border-subtle, #f1f5f9);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 11px;
    font-weight: 500;
    text-align: center;
    min-width: 0;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .menu-button.quick-tile:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .menu-button.quick-tile:active {
    transform: scale(0.95);
  }

  .menu-button.quick-tile svg {
    width: 15px;
    height: 15px;
    margin: 0;
  }

  .menu-button.quick-tile span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }

  .menu-section-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    padding: 2px 6px 0 6px;
  }

  .menu-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
    padding: 0;
  }

  .menu-list+.menu-list {
    border-top: 1px solid var(--border-subtle, #f1f5f9);
    padding-top: 6px;
  }

  .compact-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px;
  }

  .compact-grid .menu-button {
    padding: 7px 8px;
    background-color: var(--surface-subtle, #f3f4f6);
    border-radius: var(--radius-sm, 8px);
    font-size: 12px;
    font-weight: 500;
  }

  .compact-grid .menu-button:hover {
    background-color: var(--surface-hover, #e5e7eb);
  }

  .menu-sub-list {
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 12px;
    box-shadow: var(--shadow-modal, 0 20px 45px rgba(15, 23, 42, 0.16));
    display: none;
    flex-direction: column;
    gap: 2px;
    left: calc(100% + 4px);
    padding: 5px;
    position: absolute;
    right: 0;
    top: -4px;
    width: 162px;
    z-index: 100;
  }

  .menu-sub-list:hover,
  .menu-sub-list.open {
    display: flex;
  }

  .menu.flip-left .menu-sub-list {
    left: auto;
    right: calc(100% + 4px);
  }

  .menu-item {
    position: relative;
    list-style: none;
  }

  .menu-button {
    align-items: center;
    background-color: transparent;
    border: 0;
    border-radius: var(--radius-sm, 8px);
    color: var(--text-secondary, #374151);
    display: flex;
    font: inherit;
    font-weight: 500;
    padding: 7px 10px;
    position: relative;
    text-align: left;
    width: 100%;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .menu-button.submenu {
    padding-right: 10px;
  }

  .menu-button:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
    cursor: pointer;
  }

  .menu-button:disabled {
    opacity: 0.5;
    cursor: default;
    pointer-events: none;
  }

  .menu-button:hover+.menu-sub-list {
    display: flex;
  }

  .menu-button svg {
    flex-shrink: 0;
    height: 15px;
    margin-right: 9px;
    width: 15px;
  }

  .submenu-val {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted, #6b7280);
    background-color: var(--surface-subtle, #f3f4f6);
    padding: 2px 7px;
    border-radius: 999px;
    margin-left: 6px;
    max-width: 92px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .prio-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .prio-dot--blocker { background-color: #ef4444; }
  .prio-dot--high { background-color: #f97316; }
  .prio-dot--medium { background-color: #eab308; }
  .prio-dot--low { background-color: #3b82f6; }

  .menu-button--prio-blocker svg:first-of-type { stroke: #ef4444; }
  .menu-button--prio-high svg:first-of-type { stroke: #f97316; }
  .menu-button--prio-medium svg:first-of-type { stroke: #eab308; }
  .menu-button--prio-low svg:first-of-type { stroke: #3b82f6; }

  .submenu-val:empty {
    display: none;
  }

  .menu-button svg.chevron-icon {
    margin-right: 0;
    margin-left: 6px;
    color: var(--text-muted, #9ca3af);
    transition: transform 0.2s ease;
    flex-shrink: 0;
  }

  .submenu.open svg.chevron-icon {
    transform: rotate(90deg);
  }

  .menu-button--delete {
    color: var(--danger, #dc2626);
    background-color: var(--danger-soft, rgba(239, 68, 68, 0.08));
    justify-content: center;
    font-weight: 600;
  }

  .menu-button--delete:hover {
    background-color: rgba(239, 68, 68, 0.18);
    color: var(--danger, #dc2626);
  }

  .menu-button--yellow svg {
    fill: #eab308;
    stroke: #eab308;
  }

  .menu-button--green svg:first-of-type {
    fill: #16a34a;
    stroke: #16a34a;
  }

  .menu-button--red svg:first-of-type {
    fill: #ef4444;
    stroke: #ef4444;
  }

  .menu-button--blue svg:first-of-type {
    fill: #2563eb;
    stroke: #2563eb;
  }

  .menu-button--white svg:first-of-type {
    fill: var(--text-muted, #9ca3af);
    stroke: var(--text-muted, #9ca3af);
  }

  @media (max-width: 768px), (hover: none) {
    .menu-backdrop.visible {
      display: block;
    }

    .sheet-handle {
      display: block;
    }

    .menu {
      position: fixed;
      left: 0 !important;
      right: 0;
      bottom: 0;
      top: auto !important;
      width: 100%;
      max-height: 85dvh;
      overflow-y: auto;
      border-radius: var(--radius-sheet, 20px) var(--radius-sheet, 20px) 0 0;
      border-bottom: none;
      border-left: none;
      border-right: none;
      box-shadow: var(--shadow-modal, 0 20px 45px rgba(15, 23, 42, 0.16));
      padding: 10px 14px calc(18px + env(safe-area-inset-bottom)) 14px;
      gap: 10px;
      animation: sheet-up 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes sheet-up {
      from { transform: translateY(24px); opacity: 0.7; }
      to { transform: translateY(0); opacity: 1; }
    }

    .menu-task-title {
      font-size: 14px;
    }

    .menu-button {
      min-height: 44px;
      font-size: 14.5px;
      padding: 10px 12px;
    }

    .menu-button.quick-tile {
      min-height: 56px;
      padding: 10px 4px;
      font-size: 12px;
      border-radius: 12px;
    }

    .menu-button.quick-tile svg {
      width: 18px;
      height: 18px;
    }

    .menu-button.submenu {
      padding-right: 12px;
    }

    .compact-grid .menu-button {
      min-height: 40px;
      font-size: 13.5px;
    }

    .menu-sub-list {
      position: static;
      width: 100%;
      border: 1px solid var(--border-subtle, #f1f5f9);
      border-radius: 12px;
      box-shadow: none;
      background-color: var(--surface-subtle, #f3f4f6);
      padding: 6px;
      margin-top: 4px;
      display: none;
    }

    .menu-sub-list:hover,
    .menu-button:hover+.menu-sub-list {
      display: none;
    }

    .menu-sub-list.open,
    .menu-sub-list.open:hover,
    .menu-button:hover+.menu-sub-list.open {
      display: flex;
    }
  }
</style>

<div id="menu-backdrop" class="menu-backdrop"></div>
<div id="custom-menu" class="menu">
  <div class="sheet-handle"></div>
  <div class="menu-task-header">
    <span id="menu-task-title" class="menu-task-title">Opciones de tarea</span>
  </div>

  <div class="quick-grid">
    <button data-action="edit" class="menu-button quick-tile">
      <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M11.8536 1.14645C11.6583 0.951184 11.3417 0.951184 11.1465 1.14645L3.71455 8.57836C3.62459 8.66832 3.55263 8.77461 3.50251 8.89155L2.04044 12.303C1.9599 12.491 2.00189 12.709 2.14646 12.8536C2.29103 12.9981 2.50905 13.0401 2.69697 12.9596L6.10847 11.4975C6.2254 11.4474 6.3317 11.3754 6.42166 11.2855L13.8536 3.85355C14.0488 3.65829 14.0488 3.34171 13.8536 3.14645L11.8536 1.14645ZM4.42166 9.28547L11.5 2.20711L12.7929 3.5L5.71455 10.5784L4.21924 11.2192L3.78081 10.7808L4.42166 9.28547Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
      </svg>
      <span>Editar</span>
    </button>
    <button data-action="due-date" class="menu-button quick-tile">
      <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.5 1C4.77614 1 5 1.22386 5 1.5V2H10V1.5C10 1.22386 10.2239 1 10.5 1C10.7761 1 11 1.22386 11 1.5V2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H4V1.5C4 1.22386 4.22386 1 4.5 1ZM10 3V3.5C10 3.77614 10.2239 4 10.5 4C10.7761 4 11 3.77614 11 3.5V3H12.5C12.7761 3 13 3.22386 13 3.5V5H2V3.5C2 3.22386 2.22386 3 2.5 3H4V3.5C4 3.77614 4.22386 4 4.5 4C4.77614 4 5 3.77614 5 3.5V3H10ZM2 6V12.5C2 12.7761 2.22386 13 2.5 13H12.5C12.7761 13 13 12.7761 13 12.5V6H2Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
      </svg>
      <span>Fecha</span>
    </button>
    <button data-action="detail" class="menu-button quick-tile">
      <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.2 1H10.8C12.2 1 13 1.8 13 3.2V11.8C13 13.2 12.2 14 10.8 14H4.2C2.8 14 2 13.2 2 11.8V3.2C2 1.8 2.8 1 4.2 1ZM3 3.2V11.8C3 12.6 3.4 13 4.2 13H10.8C11.6 13 12 12.6 12 11.8V3.2C12 2.4 11.6 2 10.8 2H4.2C3.4 2 3 2.4 3 3.2ZM5 10C4.72386 10 4.5 10.2239 4.5 10.5C4.5 10.7761 4.72386 11 5 11H8C8.27614 11 8.5 10.7761 8.5 10.5C8.5 10.2239 8.27614 10 8 10H5ZM4.5 7.5C4.5 7.22386 4.72386 7 5 7H10C10.2761 7 10.5 7.22386 10.5 7.5C10.5 7.77614 10.2761 8 10 8H5C4.72386 8 4.5 7.77614 4.5 7.5ZM5 4C4.72386 4 4.5 4.22386 4.5 4.5C4.5 4.77614 4.72386 5 5 5H10C10.2761 5 10.5 4.77614 10.5 4.5C10.5 4.22386 10.2761 4 10 4H5Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
      </svg>
      <span>Detalle</span>
    </button>
    <button data-action="focus" class="menu-button quick-tile">
      <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M5.5 1.5C5.22386 1.5 5 1.72386 5 2C5 2.27614 5.22386 2.5 5.5 2.5H9.5C9.77614 2.5 10 2.27614 10 2C10 1.72386 9.77614 1.5 9.5 1.5H5.5ZM7.5 3.5C4.73858 3.5 2.5 5.73858 2.5 8.5C2.5 11.2614 4.73858 13.5 7.5 13.5C10.2614 13.5 12.5 11.2614 12.5 8.5C12.5 5.73858 10.2614 3.5 7.5 3.5ZM3.5 8.5C3.5 6.29086 5.29086 4.5 7.5 4.5C9.70914 4.5 11.5 6.29086 11.5 8.5C11.5 10.7091 9.70914 12.5 7.5 12.5C5.29086 12.5 3.5 10.7091 3.5 8.5ZM7.5 5.75C7.77614 5.75 8 5.97386 8 6.25V8.29289L9.35355 9.64645C9.54882 9.84171 9.54882 10.1583 9.35355 10.3536C9.15829 10.5488 8.84171 10.5488 8.64645 10.3536L7.14645 8.85355C7.05268 8.75979 7 8.63261 7 8.5V6.25C7 5.97386 7.22386 5.75 7.5 5.75Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
      </svg>
      <span>Enfoque</span>
    </button>
  </div>

  <ul class="menu-list">
    <li class="menu-item">
      <button class="submenu menu-button menu-button--black">
        <div style="display: flex; align-items: center; width: 100%;">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.5 9.125C8.39746 9.125 9.125 8.39746 9.125 7.5C9.125 6.60254 8.39746 5.875 7.5 5.875C6.60254 5.875 5.875 6.60254 5.875 7.5C5.875 8.39746 6.60254 9.125 7.5 9.125ZM7.5 10.125C8.94975 10.125 10.125 8.94975 10.125 7.5C10.125 6.05025 8.94975 4.875 7.5 4.875C6.05025 4.875 4.875 6.05025 4.875 7.5C4.875 8.94975 6.05025 10.125 7.5 10.125Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
          <div style="flex-grow: 1;">Estado</div>
          <span id="menu-status-val" class="submenu-val"></span>
          <svg class="chevron-icon" width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6.18194 4.18185C6.35767 4.00611 6.6426 4.00611 6.81833 4.18185L9.81833 7.18185C9.90272 7.26624 9.95013 7.3807 9.95013 7.50005C9.95013 7.6194 9.90272 7.73386 9.81833 7.81825L6.81833 10.8182C6.6426 10.994 6.35767 10.994 6.18194 10.8182C6.0062 10.6425 6.0062 10.3576 6.18194 10.1819L8.86374 7.50005L6.18194 4.81825C6.0062 4.64251 6.0062 4.35759 6.18194 4.18185Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
        </div>
      </button>
      <ul class="menu-sub-list">
        <li class="menu-item">
          <button data-action="status" data-status="progress" class="menu-button menu-button--green">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.875 7.5C9.875 8.81168 8.81168 9.875 7.5 9.875C6.18832 9.875 5.125 8.81168 5.125 7.5C5.125 6.18832 6.18832 5.125 7.5 5.125C8.81168 5.125 9.875 6.18832 9.875 7.5Z" fill="#16a34a"></path></svg>
            Progress
          </button>
        </li>
        <li class="menu-item">
          <button data-action="status" data-status="pending" class="menu-button menu-button--yellow">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.875 7.5C9.875 8.81168 8.81168 9.875 7.5 9.875C6.18832 9.875 5.125 8.81168 5.125 7.5C5.125 6.18832 6.18832 5.125 7.5 5.125C8.81168 5.125 9.875 6.18832 9.875 7.5Z" fill="#facc15"></path></svg>
            Pending
          </button>
        </li>
        <li class="menu-item">
          <button data-action="status" data-status="planned" class="menu-button menu-button--blue">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.875 7.5C9.875 8.81168 8.81168 9.875 7.5 9.875C6.18832 9.875 5.125 8.81168 5.125 7.5C5.125 6.18832 6.18832 5.125 7.5 5.125C8.81168 5.125 9.875 6.18832 9.875 7.5Z" fill="#2563eb"></path></svg>
            Planned
          </button>
        </li>
        <li class="menu-item">
          <button data-action="status" data-status="stopped" class="menu-button menu-button--red">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.875 7.5C9.875 8.81168 8.81168 9.875 7.5 9.875C6.18832 9.875 5.125 8.81168 5.125 7.5C5.125 6.18832 6.18832 5.125 7.5 5.125C8.81168 5.125 9.875 6.18832 9.875 7.5Z" fill="#ef4444"></path></svg>
            Stopped
          </button>
        </li>
        <li class="menu-item">
          <button data-action="status" data-status="null" class="menu-button menu-button--white menu-button--checked">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.875 7.5C9.875 8.81168 8.81168 9.875 7.5 9.875C6.18832 9.875 5.125 8.81168 5.125 7.5C5.125 6.18832 6.18832 5.125 7.5 5.125C8.81168 5.125 9.875 6.18832 9.875 7.5Z" fill="#f9fafb"></path></svg>
            Sin estado
          </button>
        </li>
      </ul>
    </li>

    <li class="menu-item">
      <button class="submenu menu-button menu-button--black">
        <div style="display: flex; align-items: center; width: 100%;">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
          </svg>
          <div style="flex-grow: 1;">Prioridad</div>
          <span id="menu-priority-val" class="submenu-val"></span>
          <svg class="chevron-icon" width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6.18194 4.18185C6.35767 4.00611 6.6426 4.00611 6.81833 4.18185L9.81833 7.18185C9.90272 7.26624 9.95013 7.3807 9.95013 7.50005C9.95013 7.6194 9.90272 7.73386 9.81833 7.81825L6.81833 10.8182C6.6426 10.994 6.35767 10.994 6.18194 10.8182C6.0062 10.6425 6.0062 10.3576 6.18194 10.1819L8.86374 7.50005L6.18194 4.81825C6.0062 4.64251 6.0062 4.35759 6.18194 4.18185Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
        </div>
      </button>
      <ul class="menu-sub-list">
        <li class="menu-item">
          <button data-action="priority" data-priority="blocker" class="menu-button menu-button--prio-blocker">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
            Blocker
          </button>
        </li>
        <li class="menu-item">
          <button data-action="priority" data-priority="high" class="menu-button menu-button--prio-high">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l7.5-7.5 7.5 7.5m-15 6l7.5-7.5 7.5 7.5" /></svg>
            Alta
          </button>
        </li>
        <li class="menu-item">
          <button data-action="priority" data-priority="medium" class="menu-button menu-button--prio-medium">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" /></svg>
            Media
          </button>
        </li>
        <li class="menu-item">
          <button data-action="priority" data-priority="low" class="menu-button menu-button--prio-low">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 5.25l-7.5 7.5-7.5-7.5m15 6l-7.5 7.5-7.5-7.5" /></svg>
            Baja
          </button>
        </li>
        <li class="menu-item">
          <button data-action="priority" data-priority="null" class="menu-button menu-button--white menu-button--checked">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="7.5" cy="7.5" r="3" fill="none" stroke="currentColor" stroke-width="1.5"></circle></svg>
            Sin prioridad
          </button>
        </li>
      </ul>
    </li>

    <li class="menu-item">
      <button class="submenu menu-button menu-button--black">
        <div style="display: flex; align-items: center; width: 100%;">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 3.5C2 2.67157 2.67157 2 3.5 2H5.79289C6.19072 2 6.57225 2.15804 6.85355 2.43934L7.70711 3.29289C7.80088 3.38666 7.92805 3.43934 8.06066 3.43934H11.5C12.3284 3.43934 13 4.11091 13 4.93934V11.5C13 12.3284 12.3284 13 11.5 13H3.5C2.67157 13 2 12.3284 2 11.5V3.5ZM3.5 3C3.22386 3 3 3.22386 3 3.5V11.5C3 11.7761 3.22386 12 3.5 12H11.5C11.7761 12 12 11.7761 12 11.5V4.93934C12 4.6632 11.7761 4.43934 11.5 4.43934H8.06066C7.66284 4.43934 7.28131 4.2813 7 4L6.14645 3.14645C6.05268 3.05268 5.9255 3 5.79289 3H3.5Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
          <div style="flex-grow: 1;">Mover a workspace</div>
          <svg class="chevron-icon" width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6.18194 4.18185C6.35767 4.00611 6.6426 4.00611 6.81833 4.18185L9.81833 7.18185C9.90272 7.26624 9.95013 7.3807 9.95013 7.50005C9.95013 7.6194 9.90272 7.73386 9.81833 7.81825L6.81833 10.8182C6.6426 10.994 6.35767 10.994 6.18194 10.8182C6.0062 10.6425 6.0062 10.3576 6.18194 10.1819L8.86374 7.50005L6.18194 4.81825C6.0062 4.64251 6.0062 4.35759 6.18194 4.18185Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
        </div>
      </button>
      <ul id="ws-submenu-list" class="menu-sub-list"></ul>
    </li>
  </ul>

  <div class="compact-grid">
    <button data-action="copy" class="menu-button">
      <svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 9.50006C1 10.3285 1.67157 11.0001 2.5 11.0001H4L4 10.0001H2.5C2.22386 10.0001 2 9.7762 2 9.50006L2 2.50006C2 2.22392 2.22386 2.00006 2.5 2.00006L9.5 2.00006C9.77614 2.00006 10 2.22392 10 2.50006V4.00002H5.5C4.67158 4.00002 4 4.67159 4 5.50002V12.5C4 13.3284 4.67158 14 5.5 14H12.5C13.3284 14 14 13.3284 14 12.5V5.50002C14 4.67159 13.3284 4.00002 12.5 4.00002H11V2.50006C11 1.67163 10.3284 1.00006 9.5 1.00006H2.5C1.67157 1.00006 1 1.67163 1 2.50006V9.50006ZM5 5.50002C5 5.22388 5.22386 5.00002 5.5 5.00002H12.5C12.7761 5.00002 13 5.22388 13 5.50002V12.5C13 12.7762 12.7761 13 12.5 13H5.5C5.22386 13 5 12.7762 5 12.5V5.50002Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
      Copiar
    </button>
    <button data-action="duplicate" class="menu-button">
      <svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 2C3.89543 2 3 2.89543 3 4V10C3 11.1046 3.89543 12 5 12H11C12.1046 12 13 11.1046 13 10V4C13 2.89543 12.1046 2 11 2H5ZM4 4C4 3.44772 4.44772 3 5 3H11C11.5523 3 12 3.44772 12 4V10C12 10.5523 11.5523 11 11 11H5C4.44772 11 4 10.5523 4 10V4ZM8 4.75C8.27614 4.75 8.5 4.97386 8.5 5.25V6.5H9.75C10.0261 6.5 10.25 6.72386 10.25 7C10.25 7.27614 10.0261 7.5 9.75 7.5H8.5V8.75C8.5 9.02614 8.27614 9.25 8 9.25C7.72386 9.25 7.5 9.02614 7.5 8.75V7.5H6.25C5.97386 7.5 5.75 7.27614 5.75 7C5.75 6.72386 5.97386 6.5 6.25 6.5H7.5V5.25C7.5 4.97386 7.72386 4.75 8 4.75Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
      Duplicar
    </button>
    <button data-action="move-up" class="menu-button">
      <svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.14645 2.14645C7.34171 1.95118 7.65829 1.95118 7.85355 2.14645L11.8536 6.14645C12.0488 6.34171 12.0488 6.65829 11.8536 6.85355C11.6583 7.04882 11.3417 7.04882 11.1464 6.85355L8 3.70711L8 12.5C8 12.7761 7.77614 13 7.5 13C7.22386 13 7 12.7761 7 12.5L7 3.70711L3.85355 6.85355C3.65829 7.04882 3.34171 7.04882 3.14645 6.85355C2.95118 6.65829 2.95118 6.34171 3.14645 6.14645L7.14645 2.14645Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
      Subir
    </button>
    <button data-action="move-down" class="menu-button">
      <svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 2C7.77614 2 8 2.22386 8 2.5L8 11.2929L11.1464 8.14645C11.3417 7.95118 11.6583 7.95118 11.8536 8.14645C12.0488 8.34171 12.0488 8.65829 11.8536 8.85355L7.85355 12.8536C7.65829 13.0488 7.34171 13.0488 7.14645 12.8536L3.14645 8.85355C2.95118 8.65829 2.95118 8.34171 3.14645 8.14645C3.34171 7.95118 3.65829 7.95118 3.85355 8.14645L7 11.2929L7 2.5C7 2.22386 7.22386 2 7.5 2Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
      Bajar
    </button>
  </div>

  <ul class="menu-list">
    <li class="menu-item">
      <button data-action="delete" class="menu-button menu-button--delete">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
        Eliminar tarea
      </button>
    </li>
  </ul>
</div>`;

    this.menu = this.shadowRoot.getElementById('custom-menu');
    this.backdrop = this.shadowRoot.getElementById('menu-backdrop');
    this.wsSubmenuList = this.shadowRoot.getElementById('ws-submenu-list');
    this.taskTitleEl = this.shadowRoot.getElementById('menu-task-title');
    this.statusValEl = this.shadowRoot.getElementById('menu-status-val');
    this.priorityValEl = this.shadowRoot.getElementById('menu-priority-val');

    this.backdrop.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideMenu();
    });

    this.menu.addEventListener('click', (e) => {
      const item = e.target.closest('.menu-button');
      if (!item || item.disabled) return;

      if (item.classList.contains('submenu')) {
        e.stopPropagation();
        const subList = item.nextElementSibling;
        if (subList && subList.classList.contains('menu-sub-list')) {
          const willOpen = !subList.classList.contains('open');
          this.collapseSubmenus();
          if (willOpen) {
            subList.classList.add('open');
            item.classList.add('open');
          }
        }
        return;
      }

      e.stopPropagation();
      const action = item.dataset.action;
      const status = item.dataset.status;
      const priority = item.dataset.priority;
      const workspace = item.dataset.workspace;
      this.hideMenu();
      if (action === 'edit') this.editTask();
      if (action === 'delete') this.deleteTask();
      if (action === 'detail') this.detailTask();
      if (action === 'due-date') this.dueDateTask();
      if (action === 'copy') this.copyTask();
      if (action === 'focus') this.focusTask();
      if (action === 'duplicate') this.duplicateTaskItem();
      if (action === 'move-up') this.moveTask('up');
      if (action === 'move-down') this.moveTask('down');
      if (action === 'move-workspace' && workspace) this.moveToWorkspace(workspace);
      if (action === 'status') this.changeStatus(status);
      if (action === 'priority') this.changePriority(priority);
    });

    document.addEventListener('contextmenu', this.showMenu.bind(this));
    document.addEventListener('open-task-menu', this.handleOpenTaskMenu.bind(this));
    document.addEventListener('click', (e) => {
      if (!this.isOpen) return;
      if (e.composedPath().includes(this.menu)) return;
      this.hideMenu();
    });
  }

  collapseSubmenus() {
    this.shadowRoot.querySelectorAll('.menu-sub-list.open, .submenu.open').forEach(el => {
      el.classList.remove('open');
    });
  }

  populateWorkspaceSubmenu() {
    if (!this.wsSubmenuList) return;
    this.wsSubmenuList.innerHTML = '';
    const currentWs = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : null;
    const otherWorkspaces = typeof getWorkspaces === 'function'
      ? getWorkspaces().filter(w => w !== currentWs)
      : [];

    if (otherWorkspaces.length === 0) {
      const li = document.createElement('li');
      li.className = 'menu-item';
      const btn = document.createElement('button');
      btn.className = 'menu-button';
      btn.disabled = true;
      btn.textContent = 'Sin otros workspaces';
      li.appendChild(btn);
      this.wsSubmenuList.appendChild(li);
      return;
    }

    otherWorkspaces.forEach(ws => {
      const li = document.createElement('li');
      li.className = 'menu-item';
      const btn = document.createElement('button');
      btn.className = 'menu-button';
      btn.dataset.action = 'move-workspace';
      btn.dataset.workspace = ws;
      btn.textContent = ws;
      li.appendChild(btn);
      this.wsSubmenuList.appendChild(li);
    });
  }

  openMenuAt(taskElement, x, y) {
    if (!taskElement) return;
    this.lastTaskClicked = taskElement;
    const taskData = typeof getTask === 'function' ? getTask(Number(taskElement.id)) : null;
    if (this.taskTitleEl) {
      this.taskTitleEl.textContent = taskData?.text || taskElement.getAttribute('text') || 'Opciones de tarea';
    }
    if (this.statusValEl) {
      const statusLabels = { progress: 'Progress', pending: 'Pending', planned: 'Planned', stopped: 'Stopped' };
      this.statusValEl.textContent = statusLabels[taskData?.status] || '';
    }
    if (this.priorityValEl) {
      const prioLabels = { blocker: 'Blocker', high: 'Alta', medium: 'Media', low: 'Baja' };
      const p = taskData?.priority;
      this.priorityValEl.innerHTML = p && prioLabels[p]
        ? `<span class="prio-dot prio-dot--${p}"></span>${prioLabels[p]}`
        : '';
    }
    this.populateWorkspaceSubmenu();
    this.collapseSubmenus();
    this.menu.classList.remove('flip-left');

    const isBottomSheet = window.matchMedia('(max-width: 768px), (hover: none)').matches;
    if (isBottomSheet) {
      this.menu.style.left = '';
      this.menu.style.top = '';
      this.menu.style.display = 'flex';
    } else {
      this.menu.style.left = `${x}px`;
      this.menu.style.top = `${y}px`;
      this.menu.style.display = 'flex';

      const padding = 8;
      const rect = this.menu.getBoundingClientRect();
      let left = x;
      let top = y;

      if (left + rect.width + padding > window.innerWidth) {
        left = Math.max(padding, window.innerWidth - rect.width - padding);
      }
      if (top + rect.height + padding > window.innerHeight) {
        top = Math.max(padding, window.innerHeight - rect.height - padding);
      }

      if (left + rect.width + 170 > window.innerWidth) {
        this.menu.classList.add('flip-left');
      }

      this.menu.style.left = `${left}px`;
      this.menu.style.top = `${top}px`;
    }

    this.backdrop.classList.add('visible');

    if (!this.isOpen) {
      this.isOpen = true;
      window.DailyDocketHistory?.push('contextual-menu', () => this.hideMenu(true));
    }
  }

  handleOpenTaskMenu(event) {
    const detail = event.detail || {};
    this.openMenuAt(detail.taskElement, detail.x ?? 0, detail.y ?? 0);
  }

  showMenu(event) {
    if (window.isCoarsePointer?.()) return;
    const x = event.clientX;
    const y = event.clientY;
    const targetElement = document.elementFromPoint(x, y);
    const closestTaskList = targetElement ? targetElement.closest('task-list') : null;
    if (closestTaskList) {
      event.preventDefault();
      this.openMenuAt(closestTaskList, x, y);
    }
  }

  hideMenu(fromPopState = false) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.menu.style.display = 'none';
    this.backdrop.classList.remove('visible');
    this.collapseSubmenus();
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('contextual-menu');
    }
  }

  editTask() {
    const event = new CustomEvent('input-edit', {
      detail: getTask(Number(this.lastTaskClicked.id))
    });
    document.dispatchEvent(event);
  }

  deleteTask() {
    deleteTaskWithUndo(Number(this.lastTaskClicked.id));
  }

  focusTask() {
    const task = getTask(Number(this.lastTaskClicked.id));
    if (!task) return;
    startFocusTimer(25, task.text, true);
  }

  duplicateTaskItem() {
    duplicateTask(Number(this.lastTaskClicked.id));
  }

  moveTask(direction) {
    moveOpenTask(Number(this.lastTaskClicked.id), direction);
  }

  moveToWorkspace(targetWorkspace) {
    moveTaskToWorkspace(Number(this.lastTaskClicked.id), targetWorkspace);
  }


  detailTask() {
    const event = new CustomEvent('detail-message', {
      detail:
        getTask(Number(this.lastTaskClicked.id))

    });
    document.dispatchEvent(event);
  }

  dueDateTask() {
    const taskDueDate = document.createElement('task-due-date');
    document.getElementById('mix-container').append(taskDueDate);

    const event = new CustomEvent('due-date-message', {
      detail:
        getTask(Number(this.lastTaskClicked.id))

    });
    document.dispatchEvent(event);
  }

  copyTask() {
    const text = getText(Number(this.lastTaskClicked.id));
    copyTextToClipboard(text);
    const event = new CustomEvent('toast-message', {
      detail: `"${text}" copiado a portapapeles`
    });
    document.dispatchEvent(event);
  }

  changeStatus(status) {
    changeTaskStatus(Number(this.lastTaskClicked.id), status);
  }

  changePriority(priority) {
    changeTaskPriority(Number(this.lastTaskClicked.id), priority);
  }
}
customElements.define('contextual-menu', ContextualMenu);