class PreferencesModal extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });
    this.isClosing = false;

    const prefs = window.DailyDocketPrefs ? window.DailyDocketPrefs.get() : {
      theme: 'system',
      haptics: true,
      sound: true,
      fontSize: 'normal',
      sortBy: 'manual',
      closedOpen: false
    };
    const sortBy = prefs.sortBy || 'manual';
    const pullAction = prefs.pullAction || 'filter';
    const soundEnabled = prefs.sound !== false;

    shadowRoot.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal-content {
    max-width: 460px;
  }

  .modal-body {
    gap: 18px;
  }

  .section-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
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
    color: var(--text-primary, #111827);
  }

  .pref-desc {
    font-size: 12px;
    color: var(--text-muted, #6b7280);
  }

  .segmented {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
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
    border-radius: var(--radius-sm, 8px);
    background: transparent;
    color: var(--text-muted, #6b7280);
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .seg-btn.active {
    background-color: var(--surface-card, #ffffff);
    color: var(--text-primary, #111827);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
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
    background-color: var(--border-color, #d1d5db);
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
    background-color: var(--accent, #2563eb);
  }

  .switch input:checked + .slider::before {
    transform: translateX(18px);
  }

  .divider {
    border: none;
    border-top: 1px solid var(--border-subtle, #f1f5f9);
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
    border-radius: var(--radius-md, 10px);
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .action-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .pref-select {
    appearance: none;
    -webkit-appearance: none;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 13px;
    font-weight: 500;
    padding: 7px 10px;
    border-radius: var(--radius-md, 10px);
    outline: none;
    cursor: pointer;
    width: 100%;
  }

  .pref-select:focus {
    border-color: var(--accent, #2563eb);
  }

  .version-badge {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted, #6b7280);
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    padding: 2px 7px;
    border-radius: 999px;
    line-height: 1.3;
  }

  @media (prefers-color-scheme: dark) {
    .seg-btn.active {
      background-color: var(--surface-hover, #374151);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
    }
  }

  @media (max-width: 768px) {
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
        <span class="version-badge">${typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''}</span>
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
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
          <div class="pref-row column">
            <div class="pref-info">
              <span class="pref-label">Orden de tareas</span>
              <span class="pref-desc">Ordena las tareas abiertas automáticamente</span>
            </div>
            <div class="segmented" data-pref="sortBy">
              <button type="button" class="seg-btn ${sortBy === 'manual' ? 'active' : ''}" data-value="manual">Manual</button>
              <button type="button" class="seg-btn ${sortBy === 'priority' ? 'active' : ''}" data-value="priority">Prioridad</button>
              <button type="button" class="seg-btn ${sortBy === 'due' ? 'active' : ''}" data-value="due">Fecha</button>
            </div>
          </div>

          <div class="pref-row column">
            <div class="pref-info">
              <span class="pref-label">Gesto al tirar hacia abajo</span>
              <span class="pref-desc">Acción rápida al estirar desde el tope superior en móvil</span>
            </div>
            <select id="pref-pull-action" class="pref-select" aria-label="Gesto al tirar hacia abajo">
              <option value="filter" ${pullAction === 'filter' ? 'selected' : ''}>Buscar y filtrar</option>
              <option value="today" ${pullAction === 'today' ? 'selected' : ''}>Filtrar tareas de hoy</option>
              <option value="pad" ${pullAction === 'pad' ? 'selected' : ''}>Abrir Bloc de notas</option>
              <option value="new" ${pullAction === 'new' ? 'selected' : ''}>Escribir nueva tarea</option>
              <option value="off" ${pullAction === 'off' ? 'selected' : ''}>Desactivado</option>
            </select>
          </div>

          <div class="pref-row">
            <div class="pref-info">
              <span class="pref-label">Sonido de aviso</span>
              <span class="pref-desc">Tono suave al finalizar el temporizador</span>
            </div>
            <label class="switch">
              <input type="checkbox" id="pref-sound" ${soundEnabled ? 'checked' : ''}>
              <span class="slider"></span>
            </label>
          </div>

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

    shadowRoot.querySelector('#pref-pull-action').addEventListener('change', (e) => {
      window.DailyDocketPrefs?.set({ pullAction: e.target.value });
      window.vibrateFeedback?.(8);
    });

    shadowRoot.querySelector('#pref-sound').addEventListener('change', (e) => {
      window.DailyDocketPrefs?.set({ sound: e.target.checked });
      if (e.target.checked && typeof playChime === 'function') {
        playChime();
      }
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
        if (inputEl) {
          if (action === 'export') inputEl.export();
          if (action === 'import') inputEl.import();
          if (action === 'update') inputEl.update();
        }
        this.closeModal();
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
