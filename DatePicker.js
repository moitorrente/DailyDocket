class DatePicker extends HTMLElement {
  constructor() {
    super();

    const template = document.createElement('template');
    this.taskId;
    template.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal {
    display: none;
    z-index: 9999;
  }

  .modal-content {
    max-width: 340px;
  }

  .secondary-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
  }

  custom-calendar {
    display: flex;
    justify-content: center;
    align-self: center;
    width: 100%;
  }

  input {
    background-color: var(--surface-input, #f8fafc);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 15px;
    padding: 9px 12px;
    min-height: 44px;
    width: 100%;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  input::-webkit-calendar-picker-indicator {
    display: none;
  }

  input::-moz-calendar-picker-indicator {
    display: none;
  }

  input::-ms-clear {
    display: none;
  }

  input:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  button.select {
    background-color: var(--accent, #2563eb);
    border: none;
    border-radius: var(--radius-md, 10px);
    color: #ffffff;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    min-height: 44px;
    padding: 10px 14px;
    width: 100%;
    cursor: pointer;
    transition: background-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  button.select:hover {
    background-color: var(--accent-hover, #1d4ed8);
  }
</style>

<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        ${ICONS.calendar(16)}
        Selecciona una fecha
      </div>
      <button class="close-btn close" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body">
      <div class="secondary-title">Fecha de finalización</div>
      <input type="date" name="" id="date-picker-text">
      <custom-calendar></custom-calendar>
      <button type="button" class="select">Seleccionar fecha</button>
    </div>
  </div>
</div>`;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    const closeButton = this.shadowRoot.querySelector('.close');
    closeButton.addEventListener('click', () => this.closeModal());

    this._closed = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleDateSelected = this.handleDateSelected.bind(this);
    this.handleLaunchDatepicker = this.handleLaunchDatepicker.bind(this);

  }

  closeModal(fromPopState = false) {
    if (this._closed) return;
    this._closed = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('date-picker');
    }
    this.remove();
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('date-selected', this.handleDateSelected);
    document.removeEventListener('launch-datepicker', this.handleLaunchDatepicker);
  }

  handleKeyDown(event) {
    if (event.key === 'Escape') this.closeModal();
  }

  handleDateSelected(event) {
    this.shadowRoot.querySelector('input').value = event.detail;
    taskEditDue(this.taskid, formatDate(event.detail));
    this.closeModal();
    const eventClose = new CustomEvent('close-task-due', {});
    document.dispatchEvent(eventClose);
  }

  handleLaunchDatepicker(event) {
    this.taskid = event.detail.id;
    this.shadowRoot.querySelector('.modal').style.display = 'flex';
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('date-selected', this.handleDateSelected);
    document.addEventListener('launch-datepicker', this.handleLaunchDatepicker);
    window.DailyDocketHistory?.push('date-picker', () => this.closeModal(true));

    const datepickerText = this.shadowRoot.querySelector('#date-picker-text');
    const selectButton = this.shadowRoot.querySelector('.select');
    selectButton.addEventListener('click', () => {
      if (!datepickerText.value) {
        showToast('Fecha no válida');
      } else {
        const partes = datepickerText.value.split('-');
        const fecha = `${partes[2]}/${partes[1]}/${partes[0]}`;
        taskEditDue(this.taskid, fecha);
        this.closeModal();
        document.dispatchEvent(new CustomEvent('close-task-due'));
      }
    });

    this.shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
        this.closeModal();
      }
    });
  }
}
customElements.define('date-picker', DatePicker);