
class TaskDueDate extends HTMLElement {
  constructor() {
    super();
    const template = document.createElement('template');
    let taskId;

    template.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal {
    display: none;
    z-index: 9995;
  }

  .modal-content {
    max-width: 420px;
  }

  .modal-title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .input-date {
    padding: 10px 12px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 15px;
    width: 100%;
    min-height: 44px;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .input-date::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .input-date:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  .due-options {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 8px;
    border-top: 1px solid var(--border-subtle, #f1f5f9);
  }

  .date,
  .date-picker,
  .remove-date {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 8px 12px;
    gap: 10px;
    border-radius: var(--radius-md, 10px);
    font-size: 14px;
    color: var(--text-secondary, #374151);
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .date:hover,
  .date-picker:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  .date-value {
    font-size: 12px;
    color: var(--text-muted, #6b7280);
  }

  .remove-date:hover {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #ef4444);
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title"></div>
      <button class="close-btn close" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body">
      <input class="input-date" type="text" placeholder="Introduce una fecha (dd/mm/aaaa)...">
      <div class="due-options">
        <div class="date">
          ${ICONS.calendar(15)}
          <div style="flex-grow: 1;">Mañana</div>
          <div class="tomorrow date-value"></div>
        </div>
        <div class="date">
          ${ICONS.calendar(15)}
          <div style="flex-grow: 1;">En una semana</div>
          <div class="week date-value"></div>
        </div>
        <div id="datepicker" class="date-picker">
          ${ICONS.calendar(15)}
          <div style="flex-grow: 1;">Seleccionar una fecha</div>
        </div>
        <div class="remove-date">
          ${ICONS.trash(15)}
          <div style="flex-grow: 1;">Quitar fecha</div>
        </div>
      </div>
    </div>
  </div>
</div>`;

    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    const closeButton = this.shadowRoot.querySelector('.close');
    closeButton.addEventListener('click', () => this.closeModal());
    this.taskId;

    const tomorrow = this.shadowRoot.querySelector('.tomorrow');
    tomorrow.textContent = getDateAfterDays(1);
    const week = this.shadowRoot.querySelector('.week');
    week.textContent = getDateAfterDays(7);
    this.taskId;

    this._closed = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleCloseTaskDue = this.handleCloseTaskDue.bind(this);
    this.handleDueDateMessage = this.handleDueDateMessage.bind(this);
  }

  closeModal(fromPopState = false) {
    if (this._closed) return;
    this._closed = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('task-due-date');
    }
    this.remove();
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('close-task-due', this.handleCloseTaskDue);
    document.removeEventListener('due-date-message', this.handleDueDateMessage);
  }

  handleKeyDown(event) {
    const exists = document.querySelector('date-picker');
    if (event.key === 'Escape' && !exists) {
      this.closeModal();
    }
  }

  handleCloseTaskDue() {
    this.closeModal();
  }

  handleDueDateMessage(event) {
    const { id, title } = event.detail;
    this.taskId = id;
    this.shadowRoot.querySelector('.modal-title').innerHTML = title;
    this.show();
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('close-task-due', this.handleCloseTaskDue);
    document.addEventListener('due-date-message', this.handleDueDateMessage);
    window.DailyDocketHistory?.push('task-due-date', () => this.closeModal(true));

    this.shadowRoot.querySelector('.remove-date').addEventListener('click', () => {
      if (this.taskId !== undefined && this.taskId !== null) {
        taskEditDue(this.taskId, null);
      }
      this.closeModal();
    });

    const dateDiv = [...this.shadowRoot.querySelectorAll('.date')];
    dateDiv.forEach(div => div.addEventListener('click', () => {
      const dateValue = div.querySelector('.date-value').textContent;
      if (dateValue && this.taskId !== undefined && this.taskId !== null) {
        taskEditDue(this.taskId, dateValue);
        this.closeModal();
      }
    }));

    this.shadowRoot.querySelector('#datepicker').addEventListener('click', () => {
      const datePicker = document.createElement('date-picker');
      document.getElementById('mix-container').append(datePicker);

      const event = new CustomEvent('launch-datepicker', {
        detail: {
          id: this.taskId
        }
      });
      document.dispatchEvent(event);
    });

    this.shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
        this.closeModal();
      }
    });
  }

  show() {
    this.shadowRoot.querySelector('.modal').style.display = 'flex';
  }

  hide() {
    this.shadowRoot.querySelector('.modal').style.display = 'none';
  }

}

customElements.define('task-due-date', TaskDueDate);