class CalendarView extends HTMLElement {
    constructor() {
        super();

        const template = document.createElement('template');
        this.taskId;
        template.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal {
    display: none;
  }

  .modal-content {
    max-width: 340px;
  }

  custom-calendar {
    display: flex;
    justify-content: center;
    align-self: center;
    width: 100%;
  }
</style>

<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        ${ICONS.calendar(16)}
        Calendario
      </div>
      <button class="close-btn close" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body">
      <custom-calendar></custom-calendar>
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

    }

    closeModal(fromPopState = false) {
        if (this._closed) return;
        this._closed = true;
        if (!fromPopState) {
            window.DailyDocketHistory?.pop('calendar-view');
        }
        this.remove();
    }

    disconnectedCallback() {
        document.removeEventListener('keydown', this.handleKeyDown);
        document.removeEventListener('date-selected', this.handleDateSelected);
    }

    handleKeyDown(event) {
        if (event.key === 'Escape') this.closeModal();
    }

    handleDateSelected() {
        this.closeModal();
    }

    connectedCallback() {
        this.shadowRoot.querySelector('.modal').style.display = 'flex';
        document.addEventListener('keydown', this.handleKeyDown);
        document.addEventListener('date-selected', this.handleDateSelected);
        window.DailyDocketHistory?.push('calendar-view', () => this.closeModal(true));

        this.shadowRoot.addEventListener('click', (event) => {
            if (!event.target.closest('.modal-content')) {
                this.closeModal();
            }
        });
    }
}
customElements.define('calendar-view', CalendarView);
