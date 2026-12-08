
class TaskDueDate extends HTMLElement {
  constructor() {
    super();
    const template = document.createElement('template');
    let taskId;

    template.innerHTML = `<style>
  .modal {
    display: none;
    position: fixed;
    z-index: 999;
    inset: 0;
    width: 100%;
    height: 100dvh;
    padding: 16px;
    box-sizing: border-box;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background-color: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(4px);
    color: #6b7280;
  }

  .modal-content {
    background-color: #f3f4f6;
    margin: 0;
    padding: 20px;
    border-radius: 16px;
    border: 1px solid #9ca3af;
    width: 100%;
    max-width: 450px;
    height: auto;
    max-height: 85dvh;
    overflow-y: auto;
    box-sizing: border-box;
  }

  .sheet-handle {
    display: none;
    width: 38px;
    height: 4px;
    border-radius: 999px;
    background-color: #cbd5e1;
    margin: 0 auto 12px auto;
  }

  .close {
    color: #aaa;
    cursor: pointer;
    padding: 3px;
    border-radius: 8px;
    min-width: 36px;
    min-height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    box-sizing: border-box;
  }

  .close:hover,
  .close:focus {
    color: #6b7280;
    background-color: #e5e7eb;
    text-decoration: none;
    cursor: pointer;
  }

  .modal-title {
    flex-grow: 1;
    font-size: large;
    font-weight: 600;
    color: #4b5563;
  }

  .modal-title-container {
    display: flex;
    align-items: center;
  }

  .modal-body {
    font-size: 16px;
    line-height: 1.5;
    margin-bottom: 20px;
    margin: auto;
    overflow: auto;
    max-height: 40vh;
    display: flex;
    justify-content: center;
  }

  .date, .date-picker{
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 8px 10px;
    gap: 10px;
    border-radius: 8px;
    font-size: small;
    box-sizing: border-box;
  }

  .date:hover, .date-picker:hover {
    background-color: #e5e7eb;
    cursor: pointer;
    color: #374151;
  }

  .remove-date {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 8px 10px;
    gap: 10px;
    border-radius: 8px;
    font-size: small;
    box-sizing: border-box;
  }

  .remove-date:hover {
    background-color: #e5e7eb;
    cursor: pointer;
    color: #374151;
  }

  .input-date {
    margin-top: 20px;
    margin-bottom: 10px;
    font-size: 16px;
    color: #6b7280;
    border: 0;
    outline: 0;
    background-color: transparent;
    width: 100%;
    min-height: 44px;
    box-sizing: border-box;
  }

  #date {
    border: 0;
    background-color: transparent;
    color: #6b7280;
  }

  .remove-date:hover {
    background-color: #fee2e2;
    color: #b91c1c;
  }

  @keyframes sheetUp {
    from {
      transform: translateY(24px);
      opacity: 0.9;
    }
    to {
      transform: translateY(0);
      opacity: 1;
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
      margin: 0;
      max-height: 88dvh;
      overflow-y: auto;
      border-radius: 20px 20px 0 0;
      padding-bottom: calc(16px + env(safe-area-inset-bottom));
      animation: sheetUp 0.2s ease-out;
    }

    .sheet-handle {
      display: block;
    }
  }

  @media (prefers-color-scheme: dark) {
    .modal-content {
      background-color: #111827;
      border: 1px solid #4b5563;
    }

    .sheet-handle {
      background-color: #475569;
    }

    .close:hover,
    .close:focus {
      color: #d1d5db;
      background-color: #374151;
    }

    .modal-title {
      color: #f9fafb;
    }

    .date, .date-picker, .remove-date {
      color: #d1d5db;
    }

    .date:hover, .date-picker:hover {
      background-color: #374151;
      color: #e5e7eb;
    }

    .remove-date:hover {
      background-color: #374151;
      color: #ef4444;
    }

  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-title-container">
      <div class="modal-title"></div>
      <div class="close">${ICONS.close(15)}</div>
    </div>
    <input class="input-date" type="text" placeholder="Introduce una fecha..."></input>
    <div style="border-top: 1px solid #e5e7eb; margin-top: 8px;">
      <div class="date" style="margin-top: 8px;">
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