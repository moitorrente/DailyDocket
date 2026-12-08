class PreferencesModal extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });
    this.isClosing = false;

    const prefs = window.DailyDocketPrefs ? window.DailyDocketPrefs.get() : {
      theme: 'system',
      haptics: true,
      fontSize: 'normal',
      closedOpen: false
    };

    shadowRoot.innerHTML = `<style>
  * {
    box-sizing: border-box;
  }

  .modal {
    position: fixed;
    z-index: 9999;
    inset: 0;
    width: 100%;
    height: 100dvh;
    padding: 16px;
    display: flex;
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
    max-width: 460px;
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

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px 14px 20px;
    border-bottom: 1px solid #f1f5f9;
  }

  .modal-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    font-weight: 600;
    color: #111827;
  }

  .close-btn {
    color: #6b7280;
    cursor: pointer;
    width: 36px;
    height: 36px;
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

  .close-btn:hover {
    background-color: #f3f4f6;
    color: #111827;
  }

  .modal-body {
    padding: 16px 20px 20px 20px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .section-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #9ca3af;
    margin-bottom: 8px;
  }

  .pref-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .pref-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 40px;
  }

  .pref-row.column {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .pref-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .pref-label {
    font-size: 14px;
    font-weight: 500;
    color: #1f2937;
  }

  .pref-desc {
    font-size: 12px;
    color: #6b7280;
  }

  .segmented {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: 10px;
    background-color: #f3f4f6;
    border: 1px solid #e5e7eb;
  }

  .segmented.two-cols {
    grid-template-columns: repeat(2, 1fr);
  }

  .seg-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 6px 10px;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: #4b5563;
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .seg-btn.active {
    background-color: #ffffff;
    color: #111827;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }

  /* Toggle switch */
  .switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 26px;
    flex-shrink: 0;
  }

  .switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background-color: #d1d5db;
    transition: background-color 0.2s ease;
    border-radius: 999px;
  }

  .slider::before {
    position: absolute;
    content: "";
    height: 20px;
    width: 20px;
    left: 3px;
    bottom: 3px;
    background-color: #ffffff;
    transition: transform 0.2s ease;
    border-radius: 50%;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  }

  .switch input:checked + .slider {
    background-color: #2563eb;
  }

  .switch input:checked + .slider::before {
    transform: translateX(18px);
  }

  .divider {
    border: none;
    border-top: 1px solid #f1f5f9;
    margin: 0;
  }

  .action-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 60px;
    padding: 10px 8px;
    border-radius: 10px;
    border: 1px solid #e5e7eb;
    background-color: #f9fafb;
    color: #374151;
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .action-btn:hover {
    background-color: #e5e7eb;
    color: #111827;
  }

  @media (prefers-color-scheme: dark) {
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

    .modal-header {
      border-bottom-color: #1f2937;
    }

    .modal-title {
      color: #f9fafb;
    }

    .close-btn {
      color: #9ca3af;
    }

    .close-btn:hover {
      background-color: #1f2937;
      color: #f9fafb;
    }

    .pref-label {
      color: #f3f4f6;
    }

    .pref-desc {
      color: #9ca3af;
    }

    .segmented {
      background-color: #1f2937;
      border-color: #374151;
    }

    .seg-btn {
      color: #9ca3af;
    }

    .seg-btn.active {
      background-color: #374151;
      color: #f9fafb;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    }

    .slider {
      background-color: #374151;
    }

    .switch input:checked + .slider {
      background-color: #3b82f6;
    }

    .divider {
      border-top-color: #1f2937;
    }

    .action-btn {
      background-color: #1f2937;
      border-color: #374151;
      color: #e5e7eb;
    }

    .action-btn:hover {
      background-color: #374151;
      color: #ffffff;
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

    .modal-header {
      padding: 12px 16px;
    }

    .modal-body {
      padding: 14px 16px 20px 16px;
    }

    .seg-btn {
      min-height: 40px;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
        Preferencias
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">
        <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
        </svg>
      </button>
    </div>

    <div class="modal-body">
      <div>
        <div class="section-title">Apariencia</div>
        <div class="pref-group">
          <div class="pref-row column">
            <div class="pref-info">
              <span class="pref-label">Tema</span>
              <span class="pref-desc">Elige modo claro, oscuro o el del sistema</span>
            </div>
            <div class="segmented" data-pref="theme">
              <button type="button" class="seg-btn ${prefs.theme === 'system' ? 'active' : ''}" data-value="system">Sistema</button>
              <button type="button" class="seg-btn ${prefs.theme === 'light' ? 'active' : ''}" data-value="light">Claro</button>
              <button type="button" class="seg-btn ${prefs.theme === 'dark' ? 'active' : ''}" data-value="dark">Oscuro</button>
            </div>
          </div>

          <div class="pref-row column">
            <div class="pref-info">
              <span class="pref-label">Tamaño de texto</span>
              <span class="pref-desc">Ajusta la legibilidad de las tareas</span>
            </div>
            <div class="segmented two-cols" data-pref="fontSize">
              <button type="button" class="seg-btn ${prefs.fontSize === 'normal' ? 'active' : ''}" data-value="normal">Normal</button>
              <button type="button" class="seg-btn ${prefs.fontSize === 'large' ? 'active' : ''}" data-value="large">Grande</button>
            </div>
          </div>
        </div>
      </div>

      <hr class="divider">

      <div>
        <div class="section-title">Comportamiento</div>
        <div class="pref-group">
          <div class="pref-row">
            <div class="pref-info">
              <span class="pref-label">Vibración háptica</span>
              <span class="pref-desc">Feedback táctil al completar tareas o temporizador</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="pref-haptics" ${prefs.haptics ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>

          <div class="pref-row">
            <div class="pref-info">
              <span class="pref-label">Mostrar tareas cerradas al abrir</span>
              <span class="pref-desc">Despliega automáticamente la lista de completadas</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="pref-closed-open" ${prefs.closedOpen ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>
        </div>
      </div>

      <hr class="divider">

      <div>
        <div class="section-title">Datos y PWA</div>
        <div class="action-grid">
          <button type="button" class="action-btn" data-action="export">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.75 14.75V16.25C4.75 17.9069 6.09315 19.25 7.75 19.25H16.25C17.9069 19.25 19.25 17.9069 19.25 16.25V14.75M12 14.25V4.75M8.75 10.75L12 14.25L15.25 10.75"></path>
            </svg>
            Exportar
          </button>
          <button type="button" class="action-btn" data-action="import">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.75 14.75V16.25C4.75 17.9069 6.09315 19.25 7.75 19.25H16.25C17.9069 19.25 19.25 17.9069 19.25 16.25V14.75M12 14.25V5M8.75 8.25L12 4.75L15.25 8.25"></path>
            </svg>
            Importar
          </button>
          <button type="button" class="action-btn" data-action="update">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
            Actualizar
          </button>
        </div>
      </div>
    </div>
  </div>
</div>`;

    this.handleKeyDown = this.handleKeyDown.bind(this);

    shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());

    shadowRoot.querySelectorAll('.segmented').forEach(group => {
      const prefKey = group.dataset.pref;
      group.querySelectorAll('.seg-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          group.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          window.DailyDocketPrefs?.set({ [prefKey]: btn.dataset.value });
          window.vibrateFeedback?.(8);
        });
      });
    });

    shadowRoot.querySelector('#pref-haptics').addEventListener('change', (e) => {
      window.DailyDocketPrefs?.set({ haptics: e.target.checked });
      if (e.target.checked) window.vibrateFeedback?.(10);
    });

    shadowRoot.querySelector('#pref-closed-open').addEventListener('change', (e) => {
      window.DailyDocketPrefs?.set({ closedOpen: e.target.checked });
      const closedDetails = document.querySelector('details');
      if (closedDetails) {
        closedDetails.open = e.target.checked;
      }
    });

    shadowRoot.querySelectorAll('.action-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const inputEl = document.querySelector('input-text');
        const action = btn.dataset.action;
        this.closeModal();
        if (!inputEl) return;
        if (action === 'export') inputEl.export();
        if (action === 'import') inputEl.import();
        if (action === 'update') inputEl.update();
      });
    });

    shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
        this.closeModal();
      }
    });
  }

  handleKeyDown(event) {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    window.DailyDocketHistory?.push('preferences-modal', () => this.closeModal(true));
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  closeModal(fromPopState = false) {
    if (this.isClosing) return;
    this.isClosing = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('preferences-modal');
    }
    this.remove();
  }
}

customElements.define('preferences-modal', PreferencesModal);

window.openPreferencesModal = function () {
  const container = document.querySelector('.app-hub') || document.body;
  if (!container.querySelector('preferences-modal')) {
    container.appendChild(document.createElement('preferences-modal'));
  }
};
