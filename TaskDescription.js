class TaskDescription extends HTMLElement {
  constructor() {
    super();
    const template = document.createElement('template');
    template.innerHTML = `<style>
  * {
    box-sizing: border-box;
  }

  ::-webkit-scrollbar {
    width: 5px;
    border-radius: 20px;
  }

  ::-webkit-scrollbar-track {
    background-color: transparent;
  }

  ::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 20px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background-color: #94a3b8;
  }

  .modal {
    display: none;
    position: fixed;
    z-index: 999;
    inset: 0;
    width: 100%;
    height: 100dvh;
    padding: 16px;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background-color: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .modal-content {
    background-color: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 16px;
    width: 100%;
    max-width: 520px;
    max-height: 85dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 20px 45px rgba(15, 23, 42, 0.16);
    animation: modal-in 0.18s ease-out;
  }

  @keyframes modal-in {
    from {
      opacity: 0;
      transform: translateY(10px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .sheet-handle {
    display: none;
    width: 38px;
    height: 4px;
    border-radius: 999px;
    background-color: #d1d5db;
    margin: 10px auto 2px auto;
    flex-shrink: 0;
  }

  .modal-title-container {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 18px 20px 14px 20px;
    border-bottom: 1px solid #f1f5f9;
  }

  .modal-title {
    flex-grow: 1;
    min-width: 0;
    font-size: 17px;
    font-weight: 600;
    line-height: 1.4;
    color: #111827;
    cursor: pointer;
    word-break: break-word;
    padding-top: 2px;
  }

  .modal-title a {
    color: #2563eb;
    text-decoration: none;
  }

  .modal-title a:hover {
    text-decoration: underline;
  }

  .modal-title-input {
    display: none;
    flex-grow: 1;
    min-width: 0;
    font-family: inherit;
    font-size: 16px;
    font-weight: 600;
    color: #111827;
    background-color: #f8fafc;
    border: 1.5px solid #2563eb;
    border-radius: 8px;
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
    color: #6b7280;
    cursor: pointer;
    width: 32px;
    height: 32px;
    border-radius: 8px;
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
    color: #111827;
    background-color: #f3f4f6;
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
    color: #9ca3af;
    padding-left: 2px;
  }

  .point {
    width: 8px;
    height: 8px;
    flex-shrink: 0;
    border-radius: 50%;
  }

  .yellow {
    background: #eab308;
  }

  .green {
    background: #16a34a;
  }

  .red {
    background: #ef4444;
  }

  .blue {
    background: #2563eb;
  }

  .task-status,
  .task-due,
  .task-priority {
    position: relative;
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-width: 0;
    height: 36px;
    padding: 0 10px;
    border-radius: 10px;
    border: 1px solid #e5e7eb;
    background-color: #f3f4f6;
    color: #374151;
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
  .task-priority:hover {
    background-color: #e5e7eb;
    border-color: #d1d5db;
  }

  .task-due {
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .task-due svg,
  .task-priority svg {
    flex-shrink: 0;
  }

  .select-chevron {
    margin-left: auto;
    flex-shrink: 0;
    color: #9ca3af;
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
    background-color: #ffffff;
    color: #1f2937;
  }

  .section-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #9ca3af;
    margin-bottom: 6px;
  }

  .description {
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
    width: 100%;
    min-height: 140px;
    max-height: 40dvh;
    padding: 12px 14px;
    border-radius: 10px;
    border: 1px solid #e5e7eb;
    background-color: #f8fafc;
    color: #374151;
    font-size: 14px;
    line-height: 1.55;
    resize: vertical;
    overflow-y: auto;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .description::placeholder {
    color: #9ca3af;
  }

  .description:focus {
    border-color: #93c5fd;
    background-color: #ffffff;
  }

  .modal-footer {
    padding: 12px 20px;
    border-top: 1px solid #f1f5f9;
    background-color: #f9fafb;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .task-date {
    color: #6b7280;
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  @media (prefers-color-scheme: dark) {
    ::-webkit-scrollbar-thumb {
      background-color: #4b5563;
    }

    .modal {
      background-color: rgba(0, 0, 0, 0.6);
    }

    .modal-content {
      background-color: #111827;
      border-color: #374151;
      box-shadow: 0 24px 50px rgba(0, 0, 0, 0.55);
    }

    .sheet-handle {
      background-color: #4b5563;
    }

    .modal-title-container {
      border-bottom-color: #1f2937;
    }

    .modal-title {
      color: #f9fafb;
    }

    .modal-title a {
      color: #60a5fa;
    }

    .modal-title-input {
      color: #f9fafb;
      background-color: #1f2937;
      border-color: #60a5fa;
    }

    .icon-btn {
      color: #9ca3af;
    }

    .icon-btn:hover {
      color: #f9fafb;
      background-color: #1f2937;
    }

    .task-status,
    .task-due,
    .task-priority {
      border-color: #374151;
      color: #e5e7eb;
      background-color: #1f2937;
    }

    .task-status:hover,
    .task-due:hover,
    .task-priority:hover {
      background-color: #374151;
      border-color: #4b5563;
    }

    .pill-select option {
      background-color: #1f2937;
      color: #f9fafb;
    }

    .section-label {
      color: #6b7280;
    }

    .description {
      color: #e5e7eb;
      background-color: #1f2937;
      border-color: #374151;
    }

    .description::placeholder {
      color: #6b7280;
    }

    .description:focus {
      border-color: #60a5fa;
      background-color: #182234;
    }

    .modal-footer {
      border-top-color: #1f2937;
      background-color: #0f172a;
    }

    .task-date {
      color: #9ca3af;
    }
  }

  @media (max-width: 768px) {
    .modal {
      padding: 0;
      align-items: flex-end;
    }

    .modal-content {
      max-width: 100%;
      width: 100%;
      max-height: 90dvh;
      border-radius: 20px 20px 0 0;
      border-bottom: none;
      border-left: none;
      border-right: none;
      padding-bottom: env(safe-area-inset-bottom);
      animation: sheet-in 0.2s ease-out;
    }

    @keyframes sheet-in {
      from {
        transform: translateY(100%);
      }
      to {
        transform: translateY(0);
      }
    }

    .sheet-handle {
      display: block;
    }

    .modal-title-container {
      padding: 12px 16px;
      align-items: center;
    }

    .modal-title {
      font-size: 16px;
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
    .task-priority {
      height: 42px;
      padding: 0 12px;
      font-size: 14px;
    }

    .pill-select {
      font-size: 14px;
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
      <div class="modal-title" title="Doble clic para editar el título"></div>
      <input type="text" class="modal-title-input" placeholder="Título de la tarea...">
      <div class="title-actions">
        <button class="icon-btn edit-title-btn" type="button" title="Editar título" aria-label="Editar título">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.8536 1.14645C11.6583 0.951184 11.3417 0.951184 11.1465 1.14645L3.71455 8.57836C3.62459 8.66832 3.55263 8.77461 3.50251 8.89155L2.04044 12.303C1.9599 12.491 2.00189 12.709 2.14646 12.8536C2.29103 12.9981 2.50905 13.0401 2.69697 12.9596L6.10847 11.4975C6.2254 11.4474 6.3317 11.3754 6.42166 11.2855L13.8536 3.85355C14.0488 3.65829 14.0488 3.34171 13.8536 3.14645L11.8536 1.14645ZM4.42166 9.28547L11.5 2.20711L12.7929 3.5L5.71455 10.5784L4.21924 11.2192L3.78081 10.7808L4.42166 9.28547Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
        </button>
        <button class="icon-btn close-btn" type="button" title="Cerrar (Esc)" aria-label="Cerrar">
          <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
          </svg>
        </button>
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
            <svg width="13" height="13" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
            <select class="pill-select priority-select" aria-label="Prioridad">
              <option value="null">Sin prioridad</option>
              <option value="blocker">Blocker</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja</option>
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
      <div>
        <div class="section-label">Descripción</div>
        <textarea class="description" placeholder="Añade notas o detalles de la tarea..."></textarea>
      </div>
    </div>
    <div class="modal-footer">
      <div class="task-date"></div>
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
    }
  }

  handleDetailMessage(event) {
    this.populateModal(event.detail);
    this.show();
  }

  populateModal(task) {
    const { id, title, status, date, description, closed, completed, due, priority } = task;
    this.taskId = id;
    this.descriptionDirty = false;

    const modalTitle = this.shadowRoot.querySelector('.modal-title');
    const titleInput = this.shadowRoot.querySelector('.modal-title-input');
    modalTitle.innerHTML = title;
    modalTitle.style.display = 'block';
    titleInput.style.display = 'none';
    titleInput.value = task.raw || '';

    const textarea = this.shadowRoot.querySelector('.description');
    textarea.value = description ? description : '';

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

    let dateText = `Creada el ${date}`;
    if (closed) {
      dateText += ` - Cerrada el ${closed}  ·  ${calculateDateDifference(date, closed)} días`;
    }
    this.shadowRoot.querySelector('.task-date').textContent = dateText;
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
    const calendarSvg = `<svg width="13" height="13" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 1C4.77614 1 5 1.22386 5 1.5V2H10V1.5C10 1.22386 10.2239 1 10.5 1C10.7761 1 11 1.22386 11 1.5V2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H4V1.5C4 1.22386 4.22386 1 4.5 1ZM10 3V3.5C10 3.77614 10.2239 4 10.5 4C10.7761 4 11 3.77614 11 3.5V3H12.5C12.7761 3 13 3.22386 13 3.5V5H2V3.5C2 3.22386 2.22386 3 2.5 3H4V3.5C4 3.77614 4.22386 4 4.5 4C4.77614 4 5 3.77614 5 3.5V3H10ZM2 6V12.5C2 12.7761 2.22386 13 2.5 13H12.5C12.7761 13 13 12.7761 13 12.5V6H2ZM7 7.5C7 7.22386 7.22386 7 7.5 7C7.77614 7 8 7.22386 8 7.5C8 7.77614 7.77614 8 7.5 8C7.22386 8 7 7.77614 7 7.5ZM9.5 7C9.22386 7 9 7.22386 9 7.5C9 7.77614 9.22386 8 9.5 8C9.77614 8 10 7.77614 10 7.5C10 7.22386 9.77614 7 9.5 7ZM11 7.5C11 7.22386 11.2239 7 11.5 7C11.7761 7 12 7.22386 12 7.5C12 7.77614 11.7761 8 11.5 8C11.2239 8 11 7.77614 11 7.5ZM11.5 9C11.2239 9 11 9.22386 11 9.5C11 9.77614 11.2239 10 11.5 10C11.7761 10 12 9.77614 12 9.5C12 9.22386 11.7761 9 11.5 9ZM9 9.5C9 9.22386 9.22386 9 9.5 9C9.77614 9 10 9.22386 10 9.5C10 9.77614 9.77614 10 9.5 10C9.22386 10 9 9.77614 9 9.5ZM7.5 9C7.22386 9 7 9.22386 7 9.5C7 9.77614 7.22386 10 7.5 10C7.77614 10 8 9.77614 8 9.5C8 9.22386 7.77614 9 7.5 9ZM5 9.5C5 9.22386 5.22386 9 5.5 9C5.77614 9 6 9.22386 6 9.5C6 9.77614 5.77614 10 5.5 10C5.22386 10 5 9.77614 5 9.5ZM3.5 9C3.22386 9 3 9.22386 3 9.5C3 9.77614 3.22386 10 3.5 10C3.77614 10 4 9.77614 4 9.5C4 9.22386 3.77614 9 3.5 9ZM3 11.5C3 11.2239 3.22386 11 3.5 11C3.77614 11 4 11.2239 4 11.5C4 11.7761 3.77614 12 3.5 12C3.22386 12 3 11.7761 3 11.5ZM5.5 11C5.22386 11 5 11.2239 5 11.5C5 11.7761 5.22386 12 5.5 12C5.77614 12 6 11.7761 6 11.5C6 11.2239 5.77614 11 5.5 11ZM7 11.5C7 11.2239 7.22386 11 7.5 11C7.77614 11 8 11.2239 8 11.5C8 11.7761 7.77614 12 7.5 12C7.22386 12 7 11.7761 7 11.5ZM9.5 11C9.22386 11 9 11.2239 9 11.5C9 11.7761 9.22386 12 9.5 12C9.77614 12 10 11.7761 10 11.5C10 11.2239 9.77614 11 9.5 11Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`;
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
      changeTaskPriority(this.taskId, val);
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
      updateDescription(this.taskId, description.value);
    }
    this.isOpen = false;
    this.shadowRoot.querySelector('.modal').style.display = 'none';
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('task-description');
    }
  }


}

customElements.define('task-description', TaskDescription);

function updateDescription(id, value) {
  editDescription(id, value)
}

function createPill(value) {
  if (value === 'pending') {
    return `<div class="point yellow"></div>
    <div class="task-status-desc">Pending</div>`;
  }
  if (value === 'stopped') {
    return `<div class="point red"></div>
    <div class="task-status-desc">Stopped</div>`;
  }
  if (value === 'progress') {
    return `<div class="point green"></div>
    <div class="task-status-desc">Progress</div>`;
  }

  if (value === 'done') {
    return `<svg width="15" height="15" viewBox="0 0 15 15" fill="#16a34a" xmlns="http://www.w3.org/2000/svg"><path d="M11.4669 3.72684C11.7558 3.91574 11.8369 4.30308 11.648 4.59198L7.39799 11.092C7.29783 11.2452 7.13556 11.3467 6.95402 11.3699C6.77247 11.3931 6.58989 11.3355 6.45446 11.2124L3.70446 8.71241C3.44905 8.48022 3.43023 8.08494 3.66242 7.82953C3.89461 7.57412 4.28989 7.55529 4.5453 7.78749L6.75292 9.79441L10.6018 3.90792C10.7907 3.61902 11.178 3.53795 11.4669 3.72684Z" fill="#16a34a" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
    <div class="task-status-desc">Finalizada</div>`;
  }
  if (value === 'planned') {
    return `<div class="point blue"></div>
        <div class="task-status-desc">Planned</div>`;
  }

}

function calculateDateDifference(date1, date2) {
  // Convert the input dates to Date objects
  const startDate = new Date(date1.split("/").reverse().join("-"));
  const endDate = new Date(date2.split("/").reverse().join("-"));

  // Convert the dates to milliseconds
  const startDateMs = startDate.getTime();
  const endDateMs = endDate.getTime();

  // Calculate the difference in milliseconds
  const dateDifferenceMs = endDateMs - startDateMs;

  // Convert the difference to days
  const days = Math.round(dateDifferenceMs / 86400000);

  return days;
}