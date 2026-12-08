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

        .modal {
            display: flex;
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
          }
        
          .modal-content {
            align-items: center;
            background-color: #f3f4f6;
            border: 1px solid #9ca3af;
            margin: 0;
            padding: 16px;
            border-radius: 16px;
            width: 100%;
            max-width: 410px;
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

          .grid-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(30%, 1fr)); /* Columnas de ancho flexible */
            grid-auto-rows: minmax(100px, auto); /* Ajusta la altura de las filas según su contenido, con un mínimo de 100px */
            gap: 15px; /* Agrega un espacio de 20px entre las celdas */
          }
          
          .grid-item {
            border-radius: 5px;
            padding-bottom: 100%; /* Establece una relación de aspecto cuadrada */
          }
        
          .modal-title {
            display: flex;
            align-items: center;
            gap: 5px;
            flex-grow: 1;
            font-size: medium;
            font-weight: 500;
            color: #6b7280;
            margin-left: 10px;
            margin-bottom: 10px;
          }
        
          .modal-title-container {
            display: flex;
            align-items: center;
          }

          .button {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 6px;
            background-color: #e5e7eb;
            border: none;
            font-size: 11px;
            line-height: 18px;
            color: #374151;
            border-radius: 10px;
            cursor: pointer;
            outline: none;
            padding: 16px 12px;
            min-height: 84px;
            box-sizing: border-box;
          }
          
          .button:focus,
          .button:hover {
            background-color: #6b7280;
            color: #e5e7eb;
          }
          
          .button svg {
            width: 24px;
            height: 24px;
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

              .modal-title {
                color: #e5e7eb;
              }

              .button{
                background-color: #1f2937;
                color: #f9fafb;
              }

              .button:focus,
              .button:hover {
                background-color: #374151;
              }
          }
        </style>
      `;

    // Crear los botones con los iconos y los nombres de las aplicaciones
    const buttons = appList.map((app, index) => {
      const button = `
          <button class="button grid-element" tabindex="${index + 1}">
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
    <div class="modal-title-container">
      <div class="modal-title">
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M4.75 8L12 4.75L19.25 8L12 11.25L4.75 8Z"></path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
            d="M4.75 16L12 19.25L19.25 16"></path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.25 8V16">
          </path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.75 8V16">
          </path>
          <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 11.5V19">
          </path>
        </svg>

        App hub
      </div>
    </div>

    <div class="grid-container">
      ${buttons.join('')}
    </div>

  </div>
</div>`;

    // Añadir el evento click a cada botón
    const modal = shadowRoot.querySelector(".modal");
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