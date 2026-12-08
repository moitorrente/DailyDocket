class ScratchpadModal extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });
    this.isClosing = false;
    this.workspace = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : 'Default';
    this.wsColor = typeof getWorkspaceColor === 'function' ? getWorkspaceColor(this.workspace) : 'var(--accent, #2563eb)';

    const copyIcon = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 9.50006C1 10.3285 1.67157 11.0001 2.5 11.0001H4L4 10.0001H2.5C2.22386 10.0001 2 9.7762 2 9.50006L2 2.50006C2 2.22392 2.22386 2.00006 2.5 2.00006L9.5 2.00006C9.77614 2.00006 10 2.22392 10 2.50006V4.00002H5.5C4.67158 4.00002 4 4.67159 4 5.50002V12.5C4 13.3284 4.67158 14 5.5 14H12.5C13.3284 14 14 13.3284 14 12.5V5.50002C14 4.67159 13.3284 4.00002 12.5 4.00002H11V2.50006C11 1.67163 10.3284 1.00006 9.5 1.00006H2.5C1.67157 1.00006 1 1.67163 1 2.50006V9.50006ZM5 5.50002C5 5.22388 5.22386 5.00002 5.5 5.00002H12.5C12.7761 5.00002 13 5.22388 13 5.50002V12.5C13 12.7762 12.7761 13 12.5 13H5.5C5.22386 13 5 12.7762 5 12.5V5.50002Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`;

    shadowRoot.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .modal-content {
    max-width: 560px;
  }

  .ws-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 999px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    font-size: 11px;
    font-weight: 500;
    color: var(--text-muted, #6b7280);
    max-width: 130px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ws-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .header-actions {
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
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  .icon-btn.danger:hover {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #ef4444);
  }

  .modal-body {
    padding: 14px 20px;
  }

  .pad-textarea {
    width: 100%;
    min-height: 280px;
    max-height: 55dvh;
    padding: 14px;
    border-radius: var(--radius-md, 10px);
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 14px;
    line-height: 1.6;
    resize: vertical;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .pad-textarea::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .pad-textarea:focus {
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
    gap: 10px;
    flex-wrap: wrap;
  }

  .pad-stats {
    font-size: 12px;
    color: var(--text-muted, #6b7280);
  }

  .to-tasks-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 12px;
    min-height: 34px;
    border-radius: var(--radius-sm, 8px);
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-card, #ffffff);
    color: var(--text-secondary, #374151);
    font-family: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .to-tasks-btn:hover {
    border-color: var(--accent, #2563eb);
    color: var(--accent, #2563eb);
    background-color: var(--accent-soft, #eff6ff);
  }

  @media (max-width: 768px) {
    .modal-body {
      padding: 12px 16px;
    }

    .pad-textarea {
      font-size: 16px;
      min-height: 220px;
      max-height: 46dvh;
      resize: none;
    }

    .modal-footer {
      padding: 12px 16px;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="8" y1="13" x2="16" y2="13"></line>
          <line x1="8" y1="17" x2="13" y2="17"></line>
        </svg>
        Bloc de notas
        <span class="ws-badge"><span class="ws-dot" style="background-color: ${this.wsColor}"></span>${this.workspace}</span>
      </div>
      <div class="header-actions">
        <button class="icon-btn copy-btn" type="button" title="Copiar todo" aria-label="Copiar todo">${copyIcon}</button>
        <button class="icon-btn danger clear-btn" type="button" title="Vaciar bloc" aria-label="Vaciar bloc">${ICONS.trash(15)}</button>
        <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
      </div>
    </div>
    <div class="modal-body">
      <textarea class="pad-textarea" placeholder="Apunta ideas rápidas, borradores o listas para este workspace..."></textarea>
    </div>
    <div class="modal-footer">
      <span class="pad-stats">0 palabras · 0 caracteres</span>
      <button class="to-tasks-btn" type="button" title="Convierte el texto seleccionado (o todas las líneas) en tareas">+ Pasar a tareas</button>
    </div>
  </div>
</div>`;

    this.modalEl = shadowRoot.querySelector('.modal');
    this.textarea = shadowRoot.querySelector('.pad-textarea');
    this.statsEl = shadowRoot.querySelector('.pad-stats');
    this.handleKeyDown = this.handleKeyDown.bind(this);

    this.loadContent();

    this.textarea.addEventListener('input', () => {
      const arrow = '\u2192';
      if (this.textarea.value.includes('->')) {
        const pos = this.textarea.selectionStart;
        this.textarea.value = this.textarea.value.replace(/->/g, arrow);
        this.textarea.setSelectionRange(Math.max(0, pos - 1), Math.max(0, pos - 1));
      }
      this.saveContent();
      this.updateStats();
    });

    shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());

    shadowRoot.querySelector('.copy-btn').addEventListener('click', () => {
      if (!this.textarea.value.trim()) {
        showToast('El bloc está vacío');
        return;
      }
      copyTextToClipboard(this.textarea.value);
      window.vibrateFeedback?.(8);
      showToast('Bloc copiado al portapapeles');
    });

    shadowRoot.querySelector('.clear-btn').addEventListener('click', () => {
      const prev = this.textarea.value;
      if (!prev) return;
      this.textarea.value = '';
      this.saveContent();
      this.updateStats();
      window.vibrateFeedback?.(10);
      showToast('Bloc vaciado', {
        actionLabel: 'Deshacer',
        onAction: () => {
          const pads = readJSON('dd-scratchpad', {});
          pads[this.workspace] = prev;
          writeJSON('dd-scratchpad', pads);
          if (this.isConnected) {
            this.textarea.value = prev;
            this.updateStats();
          }
        }
      });
    });

    shadowRoot.querySelector('.to-tasks-btn').addEventListener('click', () => this.convertToTasks());

    shadowRoot.addEventListener('click', (event) => {
      if (event.target === this.modalEl) {
        this.closeModal();
      }
    });
  }

  loadContent() {
    const pads = readJSON('dd-scratchpad', {});
    this.textarea.value = typeof pads[this.workspace] === 'string' ? pads[this.workspace] : '';
    this.updateStats();
  }

  saveContent() {
    const pads = readJSON('dd-scratchpad', {});
    pads[this.workspace] = this.textarea.value;
    writeJSON('dd-scratchpad', pads);
  }

  updateStats() {
    const val = this.textarea.value;
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    const chars = val.length;
    this.statsEl.textContent = `${words} ${words === 1 ? 'palabra' : 'palabras'} · ${chars} caracteres`;
  }

  convertToTasks() {
    const start = this.textarea.selectionStart;
    const end = this.textarea.selectionEnd;
    const source = start !== end
      ? this.textarea.value.slice(start, end)
      : this.textarea.value;

    const lines = source
      .split(/\r?\n/)
      .map(l => l.replace(/^\s*([-*]\s*(\[[ xX]\]\s*)?)?/, '').trim())
      .filter(Boolean);

    if (lines.length === 0) {
      showToast('Escribe o selecciona alguna línea primero');
      return;
    }

    const inputEl = document.querySelector('input-text');
    if (!inputEl) return;
    const today = new Date().toLocaleDateString('es-ES');
    lines.forEach(line => {
      inputEl.createTask(inputEl.taskId++, line, today);
    });
    window.vibrateFeedback?.(10);
    showToast(lines.length === 1 ? '1 tarea creada desde el bloc' : `${lines.length} tareas creadas desde el bloc`);
  }

  handleKeyDown(event) {
    if (event.key === 'Escape') {
      this.closeModal();
    }
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    window.DailyDocketHistory?.push('scratchpad-modal', () => this.closeModal(true));
    if (!window.isCoarsePointer?.()) {
      setTimeout(() => this.textarea.focus(), 40);
    }
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  closeModal(fromPopState = false) {
    if (this.isClosing) return;
    this.isClosing = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('scratchpad-modal');
    }
    this.remove();
  }
}

customElements.define('scratchpad-modal', ScratchpadModal);

window.openScratchpadModal = function () {
  const container = document.querySelector('.app-hub') || document.body;
  if (!container.querySelector('scratchpad-modal')) {
    container.appendChild(document.createElement('scratchpad-modal'));
  }
};
