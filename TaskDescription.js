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
  .task-priority {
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
  .task-priority:hover {
    background-color: var(--surface-hover, #e5e7eb);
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
    padding: 12px 20px;
    border-top: 1px solid var(--border-subtle, #f1f5f9);
    background-color: var(--surface-subtle, #f3f4f6);
    display: flex;
    align-items: center;
    justify-content: space-between;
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
      dateText += ` - Cerrada el ${closed}  ·  ${diffDays(date, closed)} días`;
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