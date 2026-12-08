class AppHub extends HTMLElement {
  constructor() {
    super();
    // Crear el shadow DOM
    const shadowRoot = this.attachShadow({ mode: "open" });

    // Crear la lista de aplicaciones
    const stickyIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V9L14 4.75H7.75C6.64543 4.75 5.75 5.64543 5.75 6.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25Z"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18 9.25H13.75V5"></path>
    </svg>
      `;
    const clockIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="7.25" stroke="currentColor" stroke-width="1.5"></circle>
      <path stroke="currentColor" stroke-width="1.5" d="M12 8V12L14 14"></path>
    </svg>
      
      `;
    const countIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.75 12C4.75 7.99594 7.99594 4.75 12 4.75V4.75C16.0041 4.75 19.25 7.99594 19.25 12V12C19.25 16.0041 16.0041 19.25 12 19.25V19.25C7.99594 19.25 4.75 16.0041 4.75 12V12Z"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8.75003V15.25"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.25 12L8.75 12"></path>
    </svg>
      `;
    const exportIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.75 14.75V16.25C4.75 17.9069 6.09315 19.25 7.75 19.25H16.25C17.9069 19.25 19.25 17.9069 19.25 16.25V14.75"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 14.25L12 4.75"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8.75 10.75L12 14.25L15.25 10.75"></path>
    </svg>
    `;

    const importIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.75 14.75V16.25C4.75 17.9069 6.09315 19.25 7.75 19.25H16.25C17.9069 19.25 19.25 17.9069 19.25 16.25V14.75"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 14.25L12 5"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8.75 8.25L12 4.75L15.25 8.25"></path>
    </svg>
  `;

    const textIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V9L14 4.75H7.75C6.64543 4.75 5.75 5.64543 5.75 6.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25Z"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18 9.25H13.75V5"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 15.25H14.25"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.75 12.25H14.25"></path>
    </svg>
  `;

    const workspaceIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <rect x="4.75" y="5.75" width="14.5" height="12.5" rx="2" stroke="currentColor" stroke-width="1.5"></rect>
      <path stroke="currentColor" stroke-width="1.5" d="M9.25 6V18"></path>
    </svg>
  `;

    const installIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4.75V14.25"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8.75 11L12 14.25L15.25 11"></path>
      <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5.75 15.75V17.25C5.75 18.3546 6.64543 19.25 7.75 19.25H16.25C17.3546 19.25 18.25 18.3546 18.25 17.25V15.75"></path>
    </svg>
  `;

    const settingsIcon = `
    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  `;

    const input = document.querySelector('input-text');
    const appList = [
      { name: "Workspaces", icon: workspaceIcon, action: () => input.sidebar() },
      { name: "Preferencias", icon: settingsIcon, action: () => input.preferences() },
      { name: "Sticky note", icon: stickyIcon, action: () => document.querySelector('.sticky-notes').appendChild(document.createElement('sticky-note')) },
      { name: "Reloj", icon: clockIcon, action: () => input.clock() },
      { name: "Contador", icon: countIcon, action: () => input.counter() },
      { name: "Exportar", icon: exportIcon, action: () => input.export() },
      { name: "Importar", icon: importIcon, action: () => input.import() },
      { name: "Texto", icon: textIcon, action: () => input.exportText() },
    ];

    if (window.DailyDocketInstallPrompt) {
      appList.push({
        name: "Instalar app",
        icon: installIcon,
        action: () => window.triggerInstallPrompt?.(),
      });
    }

    // Crear el estilo para los botones
    const style = `
        <style>
          ${MODAL_BASE_CSS}

          .modal-content {
            max-width: 420px;
          }

          .grid-container {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 10px;
          }

          .button {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 8px;
            background-color: var(--surface-subtle, #f3f4f6);
            border: 1px solid var(--border-color, #e5e7eb);
            font-family: inherit;
            font-size: 12px;
            font-weight: 500;
            line-height: 1.3;
            color: var(--text-secondary, #374151);
            border-radius: var(--radius-md, 10px);
            cursor: pointer;
            outline: none;
            padding: 14px 10px;
            min-height: 84px;
            transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
            touch-action: manipulation;
            -webkit-tap-highlight-color: transparent;
          }

          .button:focus-visible,
          .button:hover {
            background-color: var(--surface-hover, #e5e7eb);
            color: var(--text-primary, #111827);
          }

          .button svg {
            width: 22px;
            height: 22px;
            flex-shrink: 0;
          }
        </style>
      `;

    // Crear los botones con los iconos y los nombres de las aplicaciones
    const buttons = appList.map((app, index) => {
      const button = `
          <button type="button" class="button grid-element" tabindex="${index + 1}">
              ${app.icon}
            <div>${app.name}</div>
          </button>
        `;
      return button;
    });

    // Agregar los elementos al shadow DOM
    shadowRoot.innerHTML = `${style}
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"
            d="M4.75 8L12 4.75L19.25 8L12 11.25L4.75 8Z"></path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"
            d="M4.75 16L12 19.25L19.25 16"></path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M19.25 8V16">
          </path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M4.75 8V16">
          </path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M12 11.5V19">
          </path>
        </svg>
        App hub
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <div class="modal-body">
      <div class="grid-container">
        ${buttons.join('')}
      </div>
    </div>
  </div>
</div>`;

    // Añadir el evento click a cada botón
    const modal = shadowRoot.querySelector(".modal");
    shadowRoot.querySelector(".close-btn").addEventListener("click", () => this.closeModal());
    appList.forEach((app, index) => {
      const button = modal.querySelector(`.button:nth-of-type(${index + 1})`);
      button.addEventListener("click", () => {
        this.closeModal(); // Eliminar el componente del DOM
        app.action(); // Ejecutar la acción de la aplicación
      });
    });

    this._closed = false;
    this.handleKeyDown = this.handleKeyDown.bind(this);

    this.shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
        this.closeModal();
      }
    });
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
    this.focus();
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }
}
// Definir el elemento personalizado
customElements.define("app-hub", AppHub);