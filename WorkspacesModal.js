class WorkspacesModal extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });
    this.isClosing = false;
    this.filterText = '';
    this.editingWorkspace = null;
    this.colorPickerWorkspace = null;

    shadowRoot.innerHTML = `<style>
  ${MODAL_BASE_CSS}

  .search-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 14px 20px 10px 20px;
  }

  input[type="text"] {
    padding: 9px 12px;
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-md, 10px);
    width: 100%;
    min-width: 0;
    background-color: var(--surface-input, #f8fafc);
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  input[type="text"]:focus {
    border-color: var(--accent, #2563eb);
    background-color: var(--surface-card, #ffffff);
  }

  #add {
    cursor: pointer;
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-secondary, #374151);
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    background-color: var(--surface-subtle, #f3f4f6);
    border-radius: var(--radius-md, 10px);
    display: inline-flex;
    justify-content: center;
    align-items: center;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  #add:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  ul {
    list-style: none;
    padding: 4px 12px 16px 12px;
    margin: 0;
    overflow-y: auto;
    flex-grow: 1;
  }

  li.ws-item {
    margin: 4px 0;
    padding: 9px 12px;
    border-radius: var(--radius-md, 10px);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    color: var(--text-secondary, #374151);
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  li.ws-item:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  li.ws-item.active {
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
    font-weight: 600;
  }

  .ws-dot-btn {
    background: transparent;
    border: none;
    padding: 0;
    width: 24px;
    height: 24px;
    margin-left: -4px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s ease, transform 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .ws-dot-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
    transform: scale(1.1);
  }

  .ws-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex-shrink: 0;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08);
  }

  li.ws-color-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px 10px 34px;
    margin: -2px 0 6px 0;
    border-radius: var(--radius-md, 10px);
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .ws-swatch {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid transparent;
    padding: 0;
    cursor: pointer;
    flex-shrink: 0;
    transition: transform 0.12s ease, box-shadow 0.12s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .ws-swatch:hover {
    transform: scale(1.12);
  }

  .ws-swatch.selected {
    box-shadow: 0 0 0 2px var(--surface-card, #ffffff), 0 0 0 4px var(--text-primary, #111827);
  }

  .ws-name {
    flex-grow: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .ws-rename-input {
    flex-grow: 1;
    padding: 5px 8px !important;
    font-size: 14px !important;
  }

  .ws-count {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted, #6b7280);
    background-color: var(--surface-subtle, #f3f4f6);
    padding: 2px 7px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  li.ws-item.active .ws-count {
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
  }

  .ws-actions {
    display: none;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
  }

  li.ws-item:hover .ws-actions {
    display: flex;
  }

  .ws-action-btn {
    background: transparent;
    border: none;
    color: var(--text-muted, #6b7280);
    cursor: pointer;
    width: 30px;
    height: 30px;
    border-radius: var(--radius-sm, 8px);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .ws-action-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .ws-action-btn.delete:hover {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #ef4444);
  }

  .empty-state {
    margin: 14px 8px;
    font-size: 13px;
    color: var(--text-muted, #6b7280);
    text-align: center;
  }

  @media (hover: none), (pointer: coarse) {
    .ws-actions {
      display: flex;
    }
  }

  @media (pointer: coarse) {
    li.ws-item {
      min-height: 46px;
    }
    .ws-dot-btn {
      width: 32px;
      height: 32px;
    }
    .ws-swatch {
      width: 30px;
      height: 30px;
    }
    li.ws-color-row {
      gap: 10px;
      padding: 10px 12px 12px 16px;
    }
    .ws-action-btn {
      width: 36px;
      height: 36px;
    }
    #add {
      width: 42px;
      height: 42px;
    }
  }

  @media (max-width: 768px) {
    .search-row {
      padding: 12px 16px 8px 16px;
    }

    input[type="text"] {
      font-size: 16px;
      min-height: 42px;
    }

    ul {
      padding: 4px 10px 16px 10px;
    }
  }
</style>
<div class="modal">
  <div class="modal-content">
    <div class="sheet-handle"></div>
    <div class="modal-header">
      <div class="modal-title">
        <svg width="17" height="17" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M1.5 3C1.22386 3 1 3.22386 1 3.5V11.5C1 11.7761 1.22386 12 1.5 12H13.5C13.7761 12 14 11.7761 14 11.5V3.5C14 3.22386 13.7761 3 13.5 3H1.5ZM2 4H5V11H2V4ZM6 4H13V11H6V4Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
        </svg>
        Workspaces
      </div>
      <button class="close-btn" type="button" aria-label="Cerrar" title="Cerrar (Esc)">${ICONS.close(16)}</button>
    </div>
    <form class="search-row">
      <input type="text" enterkeyhint="done" placeholder="Buscar o crear workspace...">
      <button id="add" type="submit" title="Crear workspace" aria-label="Crear workspace">
        <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 2.75C8 2.47386 7.77614 2.25 7.5 2.25C7.22386 2.25 7 2.47386 7 2.75V7H2.75C2.47386 7 2.25 7.22386 2.25 7.5C2.25 7.77614 2.47386 8 2.75 8H7V12.25C7 12.5261 7.22386 12.75 7.5 12.75C7.77614 12.75 8 12.5261 8 12.25V8H12.25C12.5261 8 12.75 7.77614 12.75 7.5C12.75 7.22386 12.5261 7 12.25 7H8V2.75Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
        </svg>
      </button>
    </form>
    <ul></ul>
  </div>
</div>`;

    this.modalEl = shadowRoot.querySelector('.modal');
    this.searchForm = shadowRoot.querySelector('.search-row');
    this.input = shadowRoot.querySelector('input');
    this.listContainer = shadowRoot.querySelector('ul');
    this.addBtn = shadowRoot.querySelector('#add');
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.renderList = this.renderList.bind(this);

    shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
    this.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addWorkspace();
    });

    this.input.addEventListener('input', () => {
      this.filterText = this.input.value.trim().toLowerCase();
      this.renderList();
    });

    shadowRoot.addEventListener('click', (event) => {
      if (event.target === this.modalEl) {
        this.closeModal();
      }
    });
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('updated-storage', this.renderList);
    document.addEventListener('workspaces-updated', this.renderList);
    document.addEventListener('workspace-changed', this.renderList);
    window.DailyDocketHistory?.push('workspaces-modal', () => this.closeModal(true));
    this.renderList();
    if (!window.isCoarsePointer?.()) {
      setTimeout(() => this.input.focus(), 40);
    }
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('updated-storage', this.renderList);
    document.removeEventListener('workspaces-updated', this.renderList);
    document.removeEventListener('workspace-changed', this.renderList);
  }

  handleKeyDown(event) {
    if (event.key === 'Escape') {
      if (this.editingWorkspace) {
        this.editingWorkspace = null;
        this.renderList();
        return;
      }
      if (this.colorPickerWorkspace) {
        this.colorPickerWorkspace = null;
        this.renderList();
        return;
      }
      this.closeModal();
    }
  }

  closeModal(fromPopState = false) {
    if (this.isClosing) return;
    this.isClosing = true;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('workspaces-modal');
    }
    this.remove();
    if (!window.isCoarsePointer?.()) {
      document.querySelector('input-text')?.input?.focus();
    }
  }

  addWorkspace() {
    const rawName = this.input.value.trim();
    if (!rawName) return;

    const existing = getWorkspaces().find(w => w.toLowerCase() === rawName.toLowerCase());
    if (existing) {
      setCurrentWorkspace(existing);
      this.closeModal();
      return;
    }

    const res = addWorkspaceItem(rawName);
    if (res.ok) {
      setCurrentWorkspace(res.workspace);
      this.input.value = '';
      this.filterText = '';
      this.renderList();
      showToast(`Workspace "${res.workspace}" creado`);
      this.closeModal();
    } else {
      showToast(res.reason);
    }
  }

  startRename(workspace) {
    this.editingWorkspace = workspace;
    this.renderList();
  }

  commitRename(oldName, newName) {
    if (this.editingWorkspace !== oldName) return;
    this.editingWorkspace = null;
    const trimmed = (newName || '').trim();
    if (trimmed && trimmed !== oldName) {
      const res = renameWorkspaceItem(oldName, trimmed);
      showToast(res.ok ? `Workspace renombrado a "${res.workspace}"` : res.reason);
    }
    this.renderList();
  }

  renderList() {
    if (typeof getWorkspaces !== 'function' || typeof getCurrentWorkspace !== 'function') return;

    const workspaces = getWorkspaces();
    const currentWorkspace = getCurrentWorkspace();
    const allOpen = readJSON('openTasks', []);
    const filtered = this.filterText
      ? workspaces.filter(w => w.toLowerCase().includes(this.filterText))
      : workspaces;

    this.listContainer.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Pulsa + o Enter para crear este workspace';
      this.listContainer.appendChild(empty);
      return;
    }

    filtered.forEach(workspace => {
      const li = document.createElement('li');
      li.className = `ws-item${workspace === currentWorkspace ? ' active' : ''}`;
      li.setAttribute('data-workspace', workspace);

      const wsColor = typeof getWorkspaceColor === 'function' ? getWorkspaceColor(workspace) : '#2563eb';
      const dotBtn = document.createElement('button');
      dotBtn.type = 'button';
      dotBtn.className = 'ws-dot-btn';
      dotBtn.title = 'Cambiar color';
      dotBtn.setAttribute('aria-label', `Cambiar color de ${workspace}`);
      const dot = document.createElement('span');
      dot.className = 'ws-dot';
      dot.style.backgroundColor = wsColor;
      dotBtn.appendChild(dot);
      dotBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.colorPickerWorkspace = this.colorPickerWorkspace === workspace ? null : workspace;
        this.renderList();
      });
      li.appendChild(dotBtn);

      if (this.editingWorkspace === workspace) {
        const renameInput = document.createElement('input');
        renameInput.type = 'text';
        renameInput.className = 'ws-rename-input';
        renameInput.value = workspace;
        renameInput.addEventListener('click', (e) => e.stopPropagation());
        renameInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.commitRename(workspace, renameInput.value);
          } else if (e.key === 'Escape') {
            e.stopPropagation();
            this.editingWorkspace = null;
            this.renderList();
          }
        });
        renameInput.addEventListener('blur', () => this.commitRename(workspace, renameInput.value));
        li.appendChild(renameInput);
        this.listContainer.appendChild(li);
        setTimeout(() => {
          renameInput.focus();
          renameInput.select();
        }, 0);
        return;
      }

      const nameSpan = document.createElement('span');
      nameSpan.className = 'ws-name';
      nameSpan.textContent = workspace;
      li.appendChild(nameSpan);

      const openCount = allOpen.filter(t => (t.workspace || DEFAULT_WORKSPACE) === workspace).length;
      if (openCount > 0) {
        const countBadge = document.createElement('span');
        countBadge.className = 'ws-count';
        countBadge.textContent = openCount;
        li.appendChild(countBadge);
      }

      if (workspace !== DEFAULT_WORKSPACE) {
        const actions = document.createElement('div');
        actions.className = 'ws-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'ws-action-btn edit';
        editBtn.title = 'Renombrar';
        editBtn.setAttribute('aria-label', `Renombrar ${workspace}`);
        editBtn.innerHTML = ICONS.edit(14);
        editBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.startRename(workspace);
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'ws-action-btn delete';
        deleteBtn.title = 'Eliminar';
        deleteBtn.setAttribute('aria-label', `Eliminar ${workspace}`);
        deleteBtn.innerHTML = ICONS.trash(14);
        deleteBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm(`¿Eliminar el workspace "${workspace}" y todas sus tareas?`)) {
            const res = deleteWorkspaceItem(workspace);
            if (res.ok) showToast(`Workspace "${workspace}" eliminado`);
          }
        });

        actions.append(editBtn, deleteBtn);
        li.appendChild(actions);
      }

      li.addEventListener('click', () => {
        setCurrentWorkspace(workspace);
        window.vibrateFeedback?.(8);
        this.closeModal();
      });

      this.listContainer.appendChild(li);

      if (this.colorPickerWorkspace === workspace && typeof WORKSPACE_COLORS !== 'undefined') {
        const colorRow = document.createElement('li');
        colorRow.className = 'ws-color-row';
        colorRow.addEventListener('click', (e) => e.stopPropagation());

        WORKSPACE_COLORS.forEach(color => {
          const swatch = document.createElement('button');
          swatch.type = 'button';
          swatch.className = `ws-swatch${color === wsColor ? ' selected' : ''}`;
          swatch.style.backgroundColor = color;
          swatch.title = `Color ${color}`;
          swatch.setAttribute('aria-label', `Elegir color ${color}`);
          swatch.addEventListener('click', (e) => {
            e.stopPropagation();
            this.colorPickerWorkspace = null;
            setWorkspaceColor(workspace, color);
            window.vibrateFeedback?.(6);
          });
          colorRow.appendChild(swatch);
        });

        this.listContainer.appendChild(colorRow);
      }
    });
  }
}

customElements.define('workspaces-modal', WorkspacesModal);

window.openWorkspacesModal = function () {
  const container = document.querySelector('.app-hub') || document.body;
  if (!container.querySelector('workspaces-modal')) {
    container.appendChild(document.createElement('workspaces-modal'));
  }
};
