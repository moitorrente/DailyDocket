class CalendarView extends HTMLElement {
    constructor() {
        super();

        const template = document.createElement('template');
        this.taskId;
        template.innerHTML = `<style>
  .modal {
    display: none;
    position: fixed;
    z-index: 9999;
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
    color: #4b5563;
  }

  .modal-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 0;
  }

  .sheet-handle {
    display: none;
    width: 38px;
    height: 4px;
    border-radius: 999px;
    background-color: #cbd5e1;
    margin: 0 auto 8px auto;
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

  .modal-content {
    background-color: #f9fafb;
    margin: 0;
    padding: 20px;
    border-radius: 16px;
    border: 1px solid #9ca3af;
    width: 100%;
    height: auto;
    max-height: 85dvh;
    overflow-y: auto;
    box-sizing: border-box;
    gap: 10px;
    max-width: 320px;
    display: flex;
    flex-direction: column;
  }


  .modal-title-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 8px;
  }

  custom-calendar {
    display: flex;
    justify-content: center;
    align-self: center;
    width: 100%;
  }

  .modal-body {
    font-size: 16px;
    line-height: 1.5;
    margin: auto;
    overflow: auto;
    max-height: 30vh;
    display: flex;
    justify-content: center;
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

    .modal-title-container {
      border-bottom: 1px solid #374151;

    }

    .modal-title {
      color: #d1d5db;
    }

    .secondary-title {
      color: #d1d5db;
    }

  }
</style>

<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-title-container">
      <div class="modal-title">Calendario</div>
      <div class="close">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12.8536 2.85355C13.0488 2.65829 13.0488 2.34171 12.8536 2.14645C12.6583 1.95118 12.3417 1.95118 12.1464 2.14645L7.5 6.79289L2.85355 2.14645C2.65829 1.95118 2.34171 1.95118 2.14645 2.14645C1.95118 2.34171 1.95118 2.65829 2.14645 2.85355L6.79289 7.5L2.14645 12.1464C1.95118 12.3417 1.95118 12.6583 2.14645 12.8536C2.34171 13.0488 2.65829 13.0488 2.85355 12.8536L7.5 8.20711L12.1464 12.8536C12.3417 13.0488 12.6583 13.0488 12.8536 12.8536C13.0488 12.6583 13.0488 12.3417 12.8536 12.1464L8.20711 7.5L12.8536 2.85355Z"
            fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
        </svg>
      </div>
    </div>
    <custom-calendar></custom-calendar>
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
