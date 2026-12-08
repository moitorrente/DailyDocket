class TaskDescription extends HTMLElement {
  constructor() {
    super();
    const template = document.createElement('template');
    template.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  ::-webkit-scrollbar {
    width: 5px;
    border-radius: 20px;
  }

  ::-webkit-scrollbar-track {
    background-color: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background-color: var(--border-color, #cbd5e1);
    border-radius: 20px;
  }

  .modal {
    display: none;
    z-index: 9990;
  }

  .modal-content {
    max-width: 520px;
  }

  .modal-title-container {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 16px 20px 14px 20px;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
  }

  .modal-title {
    display: block;
    flex-grow: 1;
    min-width: 0;
    font-size: 16px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--text-primary, #111827);
    cursor: pointer;
    word-break: break-word;
    padding-top: 2px;
  }

  .modal-title a {
    color: var(--accent, #2563eb);
    text-decoration: none;
  }

  .modal-title a:hover {
    text-decoration: underline;
  }

  .modal-title .task-tag {
    color: var(--text-secondary, #374151) !important;
    background-color: var(--surface-subtle, #f3f4f6) !important;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 999px;
    padding: 1px 7px;
    font-size: 0.82em;
    font-weight: 500;
  }

  .complete-toggle-btn {
    width: 22px;
    height: 22px;
    margin-top: 3px;
    padding: 0;
    border-radius: 50%;
    border: 1.75px solid var(--text-muted, #9ca3af);
    background-color: transparent;
    cursor: pointer;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .complete-toggle-btn:hover {
    border-color: var(--text-primary, #111827);
  }

  .complete-toggle-btn.prio-blocker { border-color: #ef4444; background-color: rgba(239, 68, 68, 0.08); }
  .complete-toggle-btn.prio-high { border-color: #f97316; background-color: rgba(249, 115, 22, 0.07); }
  .complete-toggle-btn.prio-medium { border-color: #eab308; background-color: rgba(234, 179, 8, 0.07); }
  .complete-toggle-btn.prio-low { border-color: #3b82f6; background-color: rgba(59, 130, 246, 0.07); }

  .complete-toggle-btn.is-done {
    background-color: var(--accent, #2563eb);
    border-color: var(--accent, #2563eb);
    color: #ffffff;
  }

  .complete-toggle-btn svg {
    display: none;
  }

  .complete-toggle-btn.is-done svg {
    display: block;
  }

  .modal-title-input {
    display: none;
    flex-grow: 1;
    min-width: 0;
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary, #111827);
    background-color: var(--surface-input, #f8fafc);
    border: 1.5px solid var(--accent, #2563eb);
    border-radius: var(--radius-sm, 8px);
    padding: 6px 10px;
    outline: none;
  }

  .title-actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .icon-btn {
    color: var(--text-muted, #6b7280);
    cursor: pointer;
    width: 34px;
    height: 34px;
    border-radius: var(--radius-sm, 8px);
    border: none;
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .icon-btn:hover {
    color: var(--text-primary, #111827);
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .modal-body-scroll {
    padding: 16px 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .sub {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .sub-extra {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: -8px;
  }

  .meta-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .meta-label {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    padding-left: 2px;
  }

  .point {
    width: 8px;
    height: 8px;
    flex-shrink: 0;
    border-radius: 50%;
  }

  .yellow { background: #eab308; }
  .green { background: #16a34a; }
  .red { background: #ef4444; }
  .blue { background: #2563eb; }

  .task-status,
  .task-due,
  .task-priority,
  .task-recurrence,
  .task-workspace {
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-width: 0;
    height: 36px;
    padding: 0 10px;
    border-radius: var(--radius-md, 10px);
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    font-size: 13px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    transition: background-color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .task-status:hover,
  .task-due:hover,
  .task-priority:hover,
  .task-recurrence:hover,
  .task-workspace:hover {
    background-color: var(--surface-hover, #e5e7eb);
  }

  .task-due {
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .task-due svg,
  .task-priority svg,
  .task-recurrence svg {
    flex-shrink: 0;
  }

  .ws-pill-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    background-color: var(--accent, #2563eb);
  }

  .prio-pill-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex-shrink: 0;
    border: 1.75px solid var(--text-muted, #9ca3af);
    background-color: transparent;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .prio-pill-dot.prio-blocker { background-color: #ef4444; border-color: #ef4444; }
  .prio-pill-dot.prio-high { background-color: #f97316; border-color: #f97316; }
  .prio-pill-dot.prio-medium { background-color: #eab308; border-color: #eab308; }
  .prio-pill-dot.prio-low { background-color: #3b82f6; border-color: #3b82f6; }

  .select-chevron {
    margin-left: auto;
    flex-shrink: 0;
    color: var(--text-muted, #6b7280);
    pointer-events: none;
  }

  .pill-select {
    appearance: none;
    -webkit-appearance: none;
    -moz-appearance: none;
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    color: inherit;
    background: transparent;
    border: none;
    outline: none;
    cursor: pointer;
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 100%;
    padding: 0 4px 0 0;
    text-overflow: ellipsis;
  }

  .pill-select option {
    background-color: var(--surface-card, #ffffff);
    color: var(--text-primary, #111827);
  }

  .section-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    margin-bottom: 6px;
  }

  .subtasks-section {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .subtasks-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .subtasks-header .section-label {
    margin-bottom: 0;
  }

  .subtasks-progress {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-secondary, #374151);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    padding: 1px 8px;
    border-radius: 999px;
    display: none;
  }

  .subtasks-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .subtask-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 6px 8px;
    border-radius: var(--radius-sm, 8px);
    background-color: var(--surface-subtle, #f3f4f6);
    cursor: pointer;
    font-size: 13px;
    line-height: 1.4;
    color: var(--text-primary, #111827);
    transition: background-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .subtask-item:hover {
    background-color: var(--surface-hover, #e5e7eb);
  }

  .subtask-checkbox {
    appearance: none;
    -webkit-appearance: none;
    margin: 2px 0 0 0;
    width: 17px;
    height: 17px;
    border-radius: 50%;
    border: 1.75px solid var(--text-muted, #9ca3af);
    background-color: transparent;
    background-size: 11px 11px;
    background-position: center;
    background-repeat: no-repeat;
    cursor: pointer;
    flex-shrink: 0;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .subtask-checkbox:checked {
    background-color: var(--accent, #2563eb);
    border-color: var(--accent, #2563eb);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.2L6.5 11.2L12.5 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  }

  .subtask-text {
    flex: 1;
    min-width: 0;
    word-break: break-word;
  }

  .subtask-item.done {
    opacity: 0.65;
  }

  .subtask-item.done .subtask-text {
    color: var(--text-muted, #6b7280);
  }

  .subtask-add-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .subtask-add-input {
    flex: 1;
    min-width: 0;
    height: 34px;
    padding: 0 10px;
    font-family: inherit;
    font-size: 13px;
    color: var(--text-primary, #111827);
    background-color: var(--surface-input, #f8fafc);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-sm, 8px);
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .subtask-add-input::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .subtask-add-input:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  .subtask-add-btn {
    width: 34px;
    height: 34px;
    flex-shrink: 0;
    border-radius: var(--radius-sm, 8px);
    border: none;
    background-color: var(--text-primary, #111827);
    color: var(--surface-card, #ffffff);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: opacity 0.15s ease, transform 0.1s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .subtask-add-btn:hover {
    opacity: 0.88;
  }

  .subtask-add-btn:active {
    transform: scale(0.94);
  }

  .description {
    font-family: inherit;
    width: 100%;
    min-height: 140px;
    max-height: 40dvh;
    padding: 12px 14px;
    border-radius: var(--radius-md, 10px);
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-secondary, #374151);
    font-size: 14px;
    line-height: 1.55;
    resize: vertical;
    overflow-y: auto;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .description::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .description:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  .modal-footer {
    padding: 10px 16px;
    border-top: 1px solid var(--border-subtle, #f1f5f9);
    background-color: var(--surface-card, #ffffff);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .footer-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
  }

  .footer-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 32px;
    padding: 0 10px;
    border-radius: var(--radius-sm, 8px);
    border: 1px solid transparent;
    background-color: transparent;
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .footer-btn:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  .footer-btn.danger {
    color: var(--danger, #dc2626);
  }

  .footer-btn.danger:hover {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #dc2626);
  }

  .task-date {
    color: var(--text-muted, #6b7280);
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  @media (max-width: 768px) {
    .modal-title-container {
      padding: 12px 16px;
      align-items: center;
    }

    .modal-body-scroll {
      padding: 14px 16px 16px 16px;
      gap: 14px;
    }

    .sub {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }

    .meta-field.meta-due {
      grid-column: 1 / -1;
    }

    .task-status,
    .task-due,
    .task-priority,
    .task-recurrence,
    .task-workspace {
      height: 42px;
      padding: 0 12px;
      font-size: 14px;
    }

    .pill-select {
      font-size: 14px;
    }

    .subtask-add-input {
      height: 40px;
      font-size: 15px;
    }

    .subtask-add-btn {
      width: 40px;
      height: 40px;
    }

    .subtask-item {
      padding: 8px 10px;
      font-size: 14px;
    }

    .subtask-checkbox {
      width: 17px;
      height: 17px;
    }

    .description {
      font-size: 16px;
      min-height: 120px;
      max-height: 32dvh;
      resize: none;
    }

    .modal-footer {
      padding: 12px 16px;
    }
  }

  @media (pointer: coarse) {
    .icon-btn {
      width: 38px;
      height: 38px;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-title-container">
      <button class="complete-toggle-btn" type="button" title="Completar / reabrir tarea" aria-label="Completar o reabrir tarea">
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.2L6.5 11.2L12.5 4.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="modal-title" title="Doble clic para editar el título"></div>
      <input type="text" class="modal-title-input" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" placeholder="Título de la tarea...">
      <div class="title-actions">
        <button class="icon-btn duplicate-btn" type="button" title="Duplicar tarea" aria-label="Duplicar tarea">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 2V1H10V2H5ZM4.75 0C4.33579 0 4 0.335786 4 0.75V1H3.5C2.67157 1 2 1.67157 2 2.5V12.5C2 13.3284 2.67157 14 3.5 14H11.5C12.3284 14 13 13.3284 13 12.5V2.5C13 1.67157 12.3284 1 11.5 1H11V0.75C11 0.335786 10.6642 0 10.25 0H4.75ZM11 2V2.25C11 2.66421 10.6642 3 10.25 3H4.75C4.33579 3 4 2.66421 4 2.25V2H3.5C3.22386 2 3 2.22386 3 2.5V12.5C3 12.7761 3.22386 13 3.5 13H11.5C11.7761 13 12 12.7761 12 12.5V2.5C12 2.22386 11.7761 2 11.5 2H11Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
        </button>
        <button class="icon-btn edit-title-btn" type="button" title="Editar título" aria-label="Editar título">${ICONS.edit(15)}</button>
        <button class="icon-btn close-btn" type="button" title="Cerrar (Esc)" aria-label="Cerrar">${ICONS.close(16)}</button>
      </div>
    </div>
    <div class="modal-body-scroll">
      <div class="sub">
        <div class="meta-field">
          <span class="meta-label">Estado</span>
          <div class="task-status">
            <span class="status-dot"></span>
            <select class="pill-select status-select" aria-label="Estado">
              <option value="null">Sin estado</option>
              <option value="progress">Progress</option>
              <option value="pending">Pending</option>
              <option value="planned">Planned</option>
              <option value="stopped">Stopped</option>
            </select>
            <svg class="select-chevron status-chevron" width="12" height="12" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
            </svg>
          </div>
        </div>
        <div class="meta-field">
          <span class="meta-label">Prioridad</span>
          <div class="task-priority">
            <span class="prio-pill-dot"></span>
            <select class="pill-select priority-select" aria-label="Prioridad">
              <option value="null">Sin prioridad</option>
              <option value="blocker" style="color: #ef4444;">● Blocker</option>
              <option value="high" style="color: #f97316;">● Alta</option>
              <option value="medium" style="color: #ca8a04;">● Media</option>
              <option value="low" style="color: #3b82f6;">● Baja</option>
            </select>
            <svg class="select-chevron" width="12" height="12" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
            </svg>
          </div>
        </div>
        <div class="meta-field meta-due">
          <span class="meta-label">Fecha entrega</span>
          <div class="task-due" title="Cambiar fecha de entrega"></div>
        </div>
      </div>
      <div class="sub-extra">
        <div class="meta-field">
          <span class="meta-label">Recurrencia</span>
          <div class="task-recurrence">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17 2l4 4-4 4"></path>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"></path>
              <path d="M7 22l-4-4 4-4"></path>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
            </svg>
            <select class="pill-select recurrence-select" aria-label="Recurrencia">
              <option value="null">Sin repetición</option>
              <option value="daily">Diaria</option>
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensual</option>
            </select>
            <svg class="select-chevron" width="12" height="12" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
            </svg>
          </div>
        </div>
        <div class="meta-field">
          <span class="meta-label">Workspace</span>
          <div class="task-workspace">
            <span class="ws-pill-dot"></span>
            <select class="pill-select workspace-select" aria-label="Workspace"></select>
            <svg class="select-chevron" width="12" height="12" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
            </svg>
          </div>
        </div>
      </div>
      <div class="subtasks-section">
        <div class="subtasks-header">
          <div class="section-label">Subtareas</div>
          <span class="subtasks-progress"></span>
        </div>
        <div class="subtasks-list"></div>
        <div class="subtask-add-row">
          <input type="text" class="subtask-add-input" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="Añadir subtarea..." enterkeyhint="done">
          <button type="button" class="subtask-add-btn" title="Añadir subtarea" aria-label="Añadir subtarea">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="6 11 12 5 18 11"></polyline></svg>
          </button>
        </div>
      </div>
      <div>
        <div class="section-label">Descripción</div>
        <textarea class="description" placeholder="Añade notas o detalles de la tarea..."></textarea>
      </div>
    </div>
    <div class="modal-footer">
      <div class="task-date"></div>
      <div class="footer-actions">
        <button type="button" class="footer-btn focus-btn" title="Iniciar Pomodoro 25 min">
          <svg width="14" height="14" viewBox="0 0 15 15" fill="none"><path d="M5.5 1.5C5.22386 1.5 5 1.72386 5 2C5 2.27614 5.22386 2.5 5.5 2.5H9.5C9.77614 2.5 10 2.27614 10 2C10 1.72386 9.77614 1.5 9.5 1.5H5.5ZM7.5 3.5C4.73858 3.5 2.5 5.73858 2.5 8.5C2.5 11.2614 4.73858 13.5 7.5 13.5C10.2614 13.5 12.5 11.2614 12.5 8.5C12.5 5.73858 10.2614 3.5 7.5 3.5ZM3.5 8.5C3.5 6.29086 5.29086 4.5 7.5 4.5C9.70914 4.5 11.5 6.29086 11.5 8.5C11.5 10.7091 9.70914 12.5 7.5 12.5C5.29086 12.5 3.5 10.7091 3.5 8.5ZM7.5 5.75C7.77614 5.75 8 5.97386 8 6.25V8.29289L9.35355 9.64645C9.54882 9.84171 9.54882 10.1583 9.35355 10.3536C9.15829 10.5488 8.84171 10.5488 8.64645 10.3536L7.14645 8.85355C7.05268 8.75979 7 8.63261 7 8.5V6.25C7 5.97386 7.22386 5.75 7.5 5.75Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
          Enfoque
        </button>
        <button type="button" class="footer-btn danger delete-btn" title="Eliminar tarea">
          ${ICONS.trash(14)}
          Eliminar
        </button>
      </div>
    </div>
  </div>
</div>`;

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.taskId = null;
    this.descriptionDirty = false;
    this.isOpen = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleDetailMessage = this.handleDetailMessage.bind(this);
    this.handleUpdatedStorage = this.handleUpdatedStorage.bind(this);

    const textarea = this.shadowRoot.querySelector('.description');

    const arrow = '\u2192';
    textarea.addEventListener("input", () => {
      textarea.value = textarea.value.replace(/->/g, arrow);
      if (this.taskId !== null && this.taskId !== undefined) {
        this.descriptionDirty = true;
        editDescription(this.taskId, textarea.value, true);
      }
      this.renderSubtasks();
    });


  }

  handleKeyDown(event) {
    if (!this.isOpen) return;
    if (event.key === 'Escape') {
      const titleInput = this.shadowRoot.querySelector('.modal-title-input');
      if (titleInput.style.display === 'block') {
        this.cancelTitleEdit();
        return;
      }
      // Si hay un modal de fecha abierto encima, dejar que se cierre primero
      if (document.querySelector('task-due-date') || document.querySelector('date-picker')) {
        return;
      }
      this.close();
    }
  }

  handleUpdatedStorage() {
    if (!this.isOpen || this.taskId === null || this.taskId === undefined) return;
    const updatedTask = getTask(this.taskId);
    if (updatedTask) {
      this.renderDue(updatedTask.due);
      const recurrenceSelect = this.shadowRoot.querySelector('.recurrence-select');
      if (recurrenceSelect) {
        recurrenceSelect.value = updatedTask.recurrence && updatedTask.recurrence !== 'null' ? updatedTask.recurrence : 'null';
      }
      this.renderWorkspaceSelect(updatedTask.workspace);
    }
  }

  handleDetailMessage(event) {
    this.populateModal(event.detail);
    this.show();
  }

  populateModal(task) {
    const { id, title, status, date, description, closed, completed, due, priority, recurrence, workspace } = task;
    this.taskId = id;
    this.descriptionDirty = false;

    const modalTitle = this.shadowRoot.querySelector('.modal-title');
    const titleInput = this.shadowRoot.querySelector('.modal-title-input');
    const completeBtn = this.shadowRoot.querySelector('.complete-toggle-btn');
    if (completeBtn) {
      completeBtn.classList.toggle('is-done', Boolean(completed && completed !== 'null'));
      completeBtn.classList.remove('prio-blocker', 'prio-high', 'prio-medium', 'prio-low');
      if (priority && ['blocker', 'high', 'medium', 'low'].includes(priority)) {
        completeBtn.classList.add(`prio-${priority}`);
      }
    }
    modalTitle.innerHTML = title;
    modalTitle.style.display = 'block';
    titleInput.style.display = 'none';
    titleInput.value = task.raw || '';

    const textarea = this.shadowRoot.querySelector('.description');
    textarea.value = description ? description : '';

    const subtaskInput = this.shadowRoot.querySelector('.subtask-add-input');
    if (subtaskInput) subtaskInput.value = '';
    this.renderSubtasks();

    const statusContainer = this.shadowRoot.querySelector('.task-status');
    const statusDot = this.shadowRoot.querySelector('.status-dot');
    const statusSelect = this.shadowRoot.querySelector('.status-select');
    const statusChevron = this.shadowRoot.querySelector('.status-chevron');

    if (completed && completed !== 'null') {
      statusContainer.style.display = 'flex';
      statusSelect.style.display = 'none';
      if (statusChevron) statusChevron.style.display = 'none';
      statusDot.innerHTML = createPill('done');
      statusDot.style.display = 'flex';
      statusDot.style.alignItems = 'center';
      statusDot.style.gap = '6px';
    } else {
      statusContainer.style.display = 'flex';
      statusSelect.style.display = 'block';
      if (statusChevron) statusChevron.style.display = 'block';
      statusSelect.value = status && status !== 'null' ? status : 'null';
      this.renderStatusDot(statusSelect.value);
    }

    this.renderDue(due);

    const prioritySelect = this.shadowRoot.querySelector('.task-priority .priority-select');
    this.shadowRoot.querySelector('.task-priority').style.display = 'flex';
    prioritySelect.value = priority && priority !== 'null' ? priority : 'null';
    this.renderPriorityDot(prioritySelect.value);

    const recurrenceSelect = this.shadowRoot.querySelector('.recurrence-select');
    if (recurrenceSelect) {
      recurrenceSelect.value = recurrence && recurrence !== 'null' ? recurrence : 'null';
    }

    this.renderWorkspaceSelect(workspace);

    let dateText = `Creada el ${date}`;
    if (closed) {
      dateText += ` - Cerrada el ${closed}  ·  ${diffDays(date, closed)} días`;
    }
    this.shadowRoot.querySelector('.task-date').textContent = dateText;
  }

  renderPriorityDot(priority) {
    const dot = this.shadowRoot.querySelector('.prio-pill-dot');
    if (!dot) return;
    dot.classList.remove('prio-blocker', 'prio-high', 'prio-medium', 'prio-low');
    if (priority && ['blocker', 'high', 'medium', 'low'].includes(priority)) {
      dot.classList.add(`prio-${priority}`);
    }
  }

  renderWorkspaceSelect(taskWorkspace) {
    const workspaceSelect = this.shadowRoot.querySelector('.workspace-select');
    const wsDot = this.shadowRoot.querySelector('.ws-pill-dot');
    if (!workspaceSelect) return;

    const workspaces = typeof getWorkspaces === 'function' ? getWorkspaces() : ['Default'];
    const current = taskWorkspace || (typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : 'Default');
    workspaceSelect.innerHTML = '';
    workspaces.forEach(ws => {
      const opt = document.createElement('option');
      opt.value = ws;
      opt.textContent = ws;
      workspaceSelect.appendChild(opt);
    });
    workspaceSelect.value = workspaces.includes(current) ? current : workspaces[0];
    if (wsDot && typeof getWorkspaceColor === 'function') {
      wsDot.style.backgroundColor = getWorkspaceColor(workspaceSelect.value);
    }
  }

  renderSubtasks() {
    const textarea = this.shadowRoot.querySelector('.description');
    const listEl = this.shadowRoot.querySelector('.subtasks-list');
    const progressEl = this.shadowRoot.querySelector('.subtasks-progress');
    if (!textarea || !listEl || typeof parseSubtasks !== 'function') return;

    const { total, done, items } = parseSubtasks(textarea.value);
    listEl.innerHTML = '';

    if (progressEl) {
      if (total > 0) {
        progressEl.textContent = `${done}/${total}`;
        progressEl.style.display = 'inline-block';
      } else {
        progressEl.style.display = 'none';
      }
    }

    listEl.style.display = total > 0 ? 'flex' : 'none';

    items.forEach(item => {
      const label = document.createElement('label');
      label.className = `subtask-item${item.done ? ' done' : ''}`;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'subtask-checkbox';
      checkbox.checked = item.done;
      checkbox.addEventListener('change', () => {
        if (this.taskId === null || this.taskId === undefined) return;
        textarea.value = toggleSubtaskLine(textarea.value, item.lineIndex);
        this.descriptionDirty = false;
        editDescription(this.taskId, textarea.value, false);
        window.vibrateFeedback?.(6);
        this.renderSubtasks();
      });

      const textSpan = document.createElement('span');
      textSpan.className = 'subtask-text';
      textSpan.textContent = item.text;

      label.append(checkbox, textSpan);
      listEl.appendChild(label);
    });
  }

  addSubtask() {
    const addInput = this.shadowRoot.querySelector('.subtask-add-input');
    const textarea = this.shadowRoot.querySelector('.description');
    if (!addInput || !textarea || this.taskId === null || this.taskId === undefined) return;

    const text = addInput.value.trim();
    if (!text) return;

    const current = textarea.value;
    const prefix = current.length === 0 || current.endsWith('\n') ? '' : '\n';
    textarea.value = `${current}${prefix}- [ ] ${text}`;
    addInput.value = '';
    this.descriptionDirty = false;
    editDescription(this.taskId, textarea.value, false);
    window.vibrateFeedback?.(6);
    this.renderSubtasks();
  }

  renderStatusDot(status) {
    const statusDot = this.shadowRoot.querySelector('.status-dot');
    statusDot.style.display = 'inline-flex';
    const colors = { pending: 'yellow', stopped: 'red', progress: 'green', planned: 'blue' };
    if (colors[status]) {
      statusDot.innerHTML = `<div class="point ${colors[status]}"></div>`;
    } else {
      statusDot.innerHTML = '';
      statusDot.style.display = 'none';
    }
  }

  renderDue(due) {
    const dueEl = this.shadowRoot.querySelector('.task-due');
    dueEl.style.display = 'flex';
    const calendarSvg = ICONS.calendar(13);
    dueEl.innerHTML = due && due !== 'null'
      ? `${calendarSvg} ${due}`
      : `${calendarSvg} Sin fecha`;
  }

  startTitleEdit() {
    const modalTitle = this.shadowRoot.querySelector('.modal-title');
    const titleInput = this.shadowRoot.querySelector('.modal-title-input');
    const task = getTask(this.taskId);
    if (!task) return;
    titleInput.value = task.raw || '';
    modalTitle.style.display = 'none';
    titleInput.style.display = 'block';
    titleInput.focus();
    titleInput.select();
  }

  commitTitleEdit() {
    const modalTitle = this.shadowRoot.querySelector('.modal-title');
    const titleInput = this.shadowRoot.querySelector('.modal-title-input');
    if (titleInput.style.display !== 'block') return;
    const raw = titleInput.value.trim();
    const task = getTask(this.taskId);
    if (raw && task && raw !== task.raw) {
      const inputEl = document.querySelector('input-text');
      const htmlToShow = inputEl ? inputEl.transformMDtoHTML(raw) : raw;
      const onlyText = inputEl ? inputEl.removeMarkdown(raw) : raw;
      editTask(this.taskId, htmlToShow, raw, onlyText, task.date);
      modalTitle.innerHTML = htmlToShow;
    }
    titleInput.style.display = 'none';
    modalTitle.style.display = 'block';
  }

  cancelTitleEdit() {
    const modalTitle = this.shadowRoot.querySelector('.modal-title');
    const titleInput = this.shadowRoot.querySelector('.modal-title-input');
    titleInput.style.display = 'none';
    modalTitle.style.display = 'block';
  }

  connectedCallback() {
    document.addEventListener('detail-message', this.handleDetailMessage);
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('updated-storage', this.handleUpdatedStorage);

    const closeBtn = this.shadowRoot.querySelector('.close-btn');
    closeBtn.addEventListener('click', () => this.close());

    const completeBtn = this.shadowRoot.querySelector('.complete-toggle-btn');
    completeBtn.addEventListener('click', () => {
      if (this.taskId === null || this.taskId === undefined) return;
      window.vibrateFeedback?.(10);
      toggleTaskWithUndo(this.taskId);
      const updated = getTask(this.taskId);
      if (updated) {
        this.populateModal(updated);
      } else {
        this.close();
      }
    });

    const focusBtn = this.shadowRoot.querySelector('.focus-btn');
    focusBtn.addEventListener('click', () => {
      const task = getTask(this.taskId);
      if (!task) return;
      this.close();
      startFocusTimer(25, task.text || task.raw || '', true);
    });

    const deleteBtn = this.shadowRoot.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
      if (this.taskId === null || this.taskId === undefined) return;
      const targetId = this.taskId;
      this.close();
      deleteTaskWithUndo(targetId);
    });

    const duplicateBtn = this.shadowRoot.querySelector('.duplicate-btn');
    duplicateBtn.addEventListener('click', () => {
      if (this.taskId === null || this.taskId === undefined) return;
      this.commitTitleEdit();
      const desc = this.shadowRoot.querySelector('.description');
      if (this.descriptionDirty && desc) {
        editDescription(this.taskId, desc.value, true);
        this.descriptionDirty = false;
      }
      duplicateTask(this.taskId);
      this.close();
    });

    const editTitleBtn = this.shadowRoot.querySelector('.edit-title-btn');
    const modalTitle = this.shadowRoot.querySelector('.modal-title');
    const titleInput = this.shadowRoot.querySelector('.modal-title-input');

    editTitleBtn.addEventListener('click', () => this.startTitleEdit());
    modalTitle.addEventListener('dblclick', () => this.startTitleEdit());
    titleInput.addEventListener('blur', () => this.commitTitleEdit());
    titleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.commitTitleEdit();
      }
    });

    const statusSelect = this.shadowRoot.querySelector('.status-select');
    statusSelect.addEventListener('change', () => {
      const val = statusSelect.value === 'null' ? null : statusSelect.value;
      this.renderStatusDot(statusSelect.value);
      changeTaskStatus(this.taskId, val);
    });

    const prioritySelect = this.shadowRoot.querySelector('.priority-select');
    prioritySelect.addEventListener('change', () => {
      const val = prioritySelect.value === 'null' ? null : prioritySelect.value;
      this.renderPriorityDot(val);
      changeTaskPriority(this.taskId, val);
      const completeBtnEl = this.shadowRoot.querySelector('.complete-toggle-btn');
      if (completeBtnEl) {
        completeBtnEl.classList.remove('prio-blocker', 'prio-high', 'prio-medium', 'prio-low');
        if (val) completeBtnEl.classList.add(`prio-${val}`);
      }
    });

    const recurrenceSelect = this.shadowRoot.querySelector('.recurrence-select');
    recurrenceSelect.addEventListener('change', () => {
      const val = recurrenceSelect.value === 'null' ? null : recurrenceSelect.value;
      changeTaskRecurrence(this.taskId, val);
    });

    const workspaceSelect = this.shadowRoot.querySelector('.workspace-select');
    workspaceSelect.addEventListener('change', () => {
      const val = workspaceSelect.value;
      const wsDot = this.shadowRoot.querySelector('.ws-pill-dot');
      if (wsDot && typeof getWorkspaceColor === 'function') {
        wsDot.style.backgroundColor = getWorkspaceColor(val);
      }
      moveTaskToWorkspace(this.taskId, val);
    });

    const subtaskAddBtn = this.shadowRoot.querySelector('.subtask-add-btn');
    const subtaskAddInput = this.shadowRoot.querySelector('.subtask-add-input');
    subtaskAddBtn.addEventListener('click', () => this.addSubtask());
    subtaskAddInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.addSubtask();
      }
    });

    this.shadowRoot.querySelector('.task-due').addEventListener('click', () => {
      const task = getTask(this.taskId);
      if (!task) return;
      const taskDueDate = document.createElement('task-due-date');
      document.getElementById('mix-container').append(taskDueDate);
      document.dispatchEvent(new CustomEvent('due-date-message', { detail: task }));
    });

    this.shadowRoot.addEventListener('click', (event) => {
      if (this.isOpen && !event.target.closest('.modal-content')) {
        this.close();
      }
    });
  }

  disconnectedCallback() {
    document.removeEventListener('detail-message', this.handleDetailMessage);
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('updated-storage', this.handleUpdatedStorage);
  }

  show() {
    this.isOpen = true;
    this.shadowRoot.querySelector('.modal').style.display = 'flex';
    window.DailyDocketHistory?.push('task-description', () => this.close(true));
  }

  close(fromPopState = false) {
    if (!this.isOpen) return;
    this.commitTitleEdit();
    const description = this.shadowRoot.querySelector('.description');
    if (this.descriptionDirty && this.taskId !== null && this.taskId !== undefined) {
      editDescription(this.taskId, description.value);
    }
    this.isOpen = false;
    this.shadowRoot.querySelector('.modal').style.display = 'none';
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('task-description');
    }
  }
}

customElements.define('task-description', TaskDescription);

function createPill(value) {
  if (value === 'done') {
    return `<svg width="15" height="15" viewBox="0 0 15 15" fill="#16a34a" xmlns="http://www.w3.org/2000/svg"><path d="M11.4669 3.72684C11.7558 3.91574 11.8369 4.30308 11.648 4.59198L7.39799 11.092C7.29783 11.2452 7.13556 11.3467 6.95402 11.3699C6.77247 11.3931 6.58989 11.3355 6.45446 11.2124L3.70446 8.71241C3.44905 8.48022 3.43023 8.08494 3.66242 7.82953C3.89461 7.57412 4.28989 7.55529 4.5453 7.78749L6.75292 9.79441L10.6018 3.90792C10.7907 3.61902 11.178 3.53795 11.4669 3.72684Z" fill="#16a34a" fill-rule="evenodd" clip-rule="evenodd"></path></svg><div class="task-status-desc">Finalizada</div>`;
  }
  return '';
}