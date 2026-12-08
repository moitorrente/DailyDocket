class WorkspacesModal extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: 'open' });
    this.isClosing = false;
    this.filterText = '';
    this.editingWorkspace = null;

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
    max-width: 440px;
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

  .search-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 20px 10px 20px;
  }

  input[type="text"] {
    padding: 9px 12px;
    border: 1px solid #d1d5db;
    border-radius: 10px;
    width: 100%;
    min-width: 0;
    background-color: #f8fafc;
    color: #111827;
    font-family: inherit;
    font-size: 14px;
    outline: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  input[type="text"]:focus {
    border-color: #2563eb;
    background-color: #ffffff;
  }

  #add {
    cursor: pointer;
    border: 1px solid #d1d5db;
    color: #374151;
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    background-color: #f3f4f6;
    border-radius: 10px;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  #add:hover {
    background-color: #e5e7eb;
    color: #111827;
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
    border-radius: 10px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    color: #374151;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  li.ws-item:hover {
    background-color: #f3f4f6;
    color: #111827;
  }

  li.ws-item.active {
    background-color: #eff6ff;
    color: #1d4ed8;
    font-weight: 600;
  }

  .ws-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background-color: transparent;
    flex-shrink: 0;
  }

  li.ws-item.active .ws-dot {
    background-color: #2563eb;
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
    color: #6b7280;
    background-color: #e5e7eb;
    padding: 2px 7px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  li.ws-item.active .ws-count {
    background-color: #dbeafe;
    color: #1d4ed8;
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
    color: #6b7280;
    cursor: pointer;
    width: 30px;
    height: 30px;
    border-radius: 7px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .ws-action-btn:hover {
    background-color: #e5e7eb;
    color: #111827;
  }

  .ws-action-btn.delete:hover {
    color: #ef4444;
  }

  .empty-state {
    margin: 14px 8px;
    font-size: 13px;
    color: #9ca3af;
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
    .modal {
      padding: 0;
      align-items: flex-end;
    }

    .modal-content {
      max-width: 100%;
      width: 100%;
      max-height: 88dvh;
      border-radius: 20px 20px 0 0;
      border-bottom: none;
      border-left: none;
      border-right: none;
      padding-bottom: env(safe-area-inset-bottom);
      animation: sheet-in 0.2s ease-out;
    }

    @keyframes sheet-in {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
    }

    .sheet-handle {
      display: block;
    }

    .modal-header {
      padding: 12px 16px;
    }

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

    input[type="text"] {
      background-color: #1f2937;
      border-color: #374151;
      color: #f9fafb;
    }

    input[type="text"]:focus {
      border-color: #60a5fa;
      background-color: #182234;
    }

    #add {
      background-color: #1f2937;
      border-color: #374151;
      color: #e5e7eb;
    }

    #add:hover {
      background-color: #374151;
      color: #ffffff;
    }

    li.ws-item {
      color: #d1d5db;
    }

    li.ws-item:hover {
      background-color: #1f2937;
      color: #f9fafb;
    }

    li.ws-item.active {
      background-color: rgba(37, 99, 235, 0.18);
      color: #93c5fd;
    }

    li.ws-item.active .ws-dot {
      background-color: #60a5fa;
    }

    .ws-count {
      background-color: #1f2937;
      color: #9ca3af;
    }

    li.ws-item.active .ws-count {
      background-color: rgba(59, 130, 246, 0.25);
      color: #93c5fd;
    }

    .ws-action-btn {
      color: #9ca3af;
    }

    .ws-action-btn:hover {
      background-color: #374151;
      color: #f9fafb;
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
    <div class="search-row">
      <input type="text" placeholder="Buscar o crear workspace...">
      <button id="add" type="button" title="Crear workspace" aria-label="Crear workspace">
        <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 2.75C8 2.47386 7.77614 2.25 7.5 2.25C7.22386 2.25 7 2.47386 7 2.75V7H2.75C2.47386 7 2.25 7.22386 2.25 7.5C2.25 7.77614 2.47386 8 2.75 8H7V12.25C7 12.5261 7.22386 12.75 7.5 12.75C7.77614 12.75 8 12.5261 8 12.25V8H12.25C12.5261 8 12.75 7.77614 12.75 7.5C12.75 7.22386 12.5261 7 12.25 7H8V2.75Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
        </svg>
      </button>
    </div>
    <ul></ul>
  </div>
</div>`;

    this.input = shadowRoot.querySelector('input');
    this.listContainer = shadowRoot.querySelector('ul');
    this.addBtn = shadowRoot.querySelector('#add');
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.renderList = this.renderList.bind(this);

    shadowRoot.querySelector('.close-btn').addEventListener('click', () => this.closeModal());
    this.addBtn.addEventListener('click', () => this.addWorkspace());

    this.input.addEventListener('input', () => {
      this.filterText = this.input.value.trim().toLowerCase();
      this.renderList();
    });
    this.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.addWorkspace();
      }
    });

    shadowRoot.addEventListener('click', (event) => {
      if (!event.target.closest('.modal-content')) {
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

      const dot = document.createElement('span');
      dot.className = 'ws-dot';
      li.appendChild(dot);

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
