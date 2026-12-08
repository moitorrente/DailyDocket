class SidebarNavigation extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    const template = document.createElement("template");
    template.innerHTML = `
    <style>
    .backdrop {
      display: none;
      position: fixed;
      inset: 0;
      background-color: rgba(0, 0, 0, 0.25);
      z-index: 998;
    }
    .backdrop.show {
      display: block;
    }
    .sidebar {
      position: fixed;
      top: 0;
      left: -270px;
      width: 265px;
      height: 100%;
      background-color: #f9fafb;
      border-right: 1px solid #d1d5db;
      color: #374151;
      z-index: 999;
      transition: left 0.25s ease-in-out;
      display: flex;
      flex-direction: column;
      box-shadow: 4px 0 16px rgba(0, 0, 0, 0.08);
    }
    .sidebar.show {
      left: 0;
    }
    .sidebar ul {
      list-style: none;
      padding: 6px 0;
      margin: 0;
      overflow-y: auto;
      flex-grow: 1;
    }
    #title {
      padding: 14px 14px 10px 14px;
      font-size: 15px;
      font-weight: 600;
      color: #374151;
      display: flex;
      align-items: center;
    }
    #close {
      cursor: pointer;
      color: #6b7280;
      padding: 4px;
      border-radius: 5px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
    }
    #close:hover {
      background-color: #e5e7eb;
      color: #111827;
    }
    .search-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 4px 12px 10px 12px;
    }
    input[type="text"] {
      padding: 7px 10px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      width: 100%;
      background-color: #ffffff;
      color: #374151;
      font-size: 13px;
      outline: none;
      box-sizing: border-box;
    }
    input[type="text"]:focus {
      border-color: #9ca3af;
    }
    #add {
      cursor: pointer;
      border: 1px solid #d1d5db;
      color: #4b5563;
      padding: 7px;
      width: 30px;
      height: 30px;
      flex-shrink: 0;
      box-sizing: border-box;
      background-color: #e5e7eb;
      border-radius: 6px;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    #add:hover {
      background-color: #d1d5db;
      color: #111827;
    }
    li.ws-item {
      margin: 4px 10px;
      padding: 8px 10px;
      border-radius: 6px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #4b5563;
      transition: background-color 0.15s ease;
    }
    li.ws-item:hover {
      background-color: #e5e7eb;
      color: #111827;
    }
    li.ws-item.active {
      background-color: #e5e7eb;
      color: #111827;
      font-weight: 600;
    }
    .ws-dot {
      width: 6px;
      height: 6px;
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
      padding: 2px 6px !important;
      font-size: 13px !important;
      margin: 0 !important;
    }
    .ws-count {
      font-size: 11px;
      color: #9ca3af;
      font-weight: 500;
      flex-shrink: 0;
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
      padding: 3px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ws-action-btn:hover {
      background-color: #d1d5db;
      color: #111827;
    }
    .ws-action-btn.delete:hover {
      color: #ef4444;
    }
    .empty-state {
      margin: 12px 14px;
      font-size: 12px;
      color: #9ca3af;
      text-align: center;
    }
    hr {
      border: none;
      border-top: 1px solid #e5e7eb;
      margin: 0;
    }

    @media (hover: none), (pointer: coarse) {
      .ws-actions {
        display: flex;
      }
    }

    @media (pointer: coarse) {
      li.ws-item {
        min-height: 44px;
        box-sizing: border-box;
      }
      .ws-action-btn {
        min-width: 36px;
        min-height: 36px;
      }
      #close {
        min-width: 36px;
        min-height: 36px;
      }
      #add {
        width: 38px;
        height: 38px;
      }
    }

    @media (prefers-color-scheme: dark) {
      .sidebar {
        background-color: #111827;
        border-right: 1px solid #374151;
        color: #f9fafb;
      }
      #title {
        color: #e5e7eb;
      }
      #close {
        color: #9ca3af;
      }
      #close:hover {
        background-color: #374151;
        color: #f9fafb;
      }
      input[type="text"] {
        background-color: #1f2937;
        border-color: #374151;
        color: #f9fafb;
      }
      input[type="text"]:focus {
        border-color: #6b7280;
      }
      #add {
        background-color: #374151;
        border-color: #4b5563;
        color: #e5e7eb;
      }
      #add:hover {
        border-color: #9ca3af;
        background-color: #4b5563;
      }
      li.ws-item {
        color: #d1d5db;
      }
      li.ws-item:hover,
      li.ws-item.active {
        background-color: #1f2937;
        color: #f9fafb;
      }
      li.ws-item.active .ws-dot {
        background-color: #60a5fa;
      }
      .ws-action-btn {
        color: #9ca3af;
      }
      .ws-action-btn:hover {
        background-color: #374151;
        color: #f9fafb;
      }
      hr {
        border-top-color: #374151;
      }
    }
  </style>
        <div class="backdrop"></div>
        <div class="sidebar">
          <div id="title">
            <div style="flex-grow: 1;">Workspaces</div>
            <button id="close" aria-label="Cerrar barra lateral" title="Cerrar (Esc)">
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
            </button>
          </div>
          <div class="search-row">
            <input type="text" placeholder="Buscar o crear...">
            <button id="add" title="Crear workspace" aria-label="Crear workspace">
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 2.75C8 2.47386 7.77614 2.25 7.5 2.25C7.22386 2.25 7 2.47386 7 2.75V7H2.75C2.47386 7 2.25 7.22386 2.25 7.5C2.25 7.77614 2.47386 8 2.75 8H7V12.25C7 12.5261 7.22386 12.75 7.5 12.75C7.77614 12.75 8 12.5261 8 12.25V8H12.25C12.5261 8 12.75 7.77614 12.75 7.5C12.75 7.22386 12.5261 7 12.25 7H8V2.75Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
            </button>
          </div>
          <hr>
          <ul></ul>
        </div>
      `;

    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.backdrop = this.shadowRoot.querySelector(".backdrop");
    this.sidebar = this.shadowRoot.querySelector(".sidebar");
    this.close = this.shadowRoot.querySelector("#close");
    this.input = this.shadowRoot.querySelector("input");
    this.input.disabled = true;
    this.listContainer = this.shadowRoot.querySelector("ul");
    this.add = this.shadowRoot.querySelector("#add");
    this.filterText = "";
    this.editingWorkspace = null;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleExternalUpdate = this.renderList.bind(this);

    this.close.addEventListener('click', () => this.hideSidebar());
    this.backdrop.addEventListener('click', () => this.hideSidebar());
    this.add.addEventListener('click', () => this.addWorkspace());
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
  }

  connectedCallback() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('updated-storage', this.handleExternalUpdate);
    document.addEventListener('workspaces-updated', this.handleExternalUpdate);
    document.addEventListener('workspace-changed', this.handleExternalUpdate);
    this.renderList();
  }

  disconnectedCallback() {
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('updated-storage', this.handleExternalUpdate);
    document.removeEventListener('workspaces-updated', this.handleExternalUpdate);
    document.removeEventListener('workspace-changed', this.handleExternalUpdate);
  }

  handleKeyDown(event) {
    if (event.key === 'Escape' && this.sidebar.classList.contains('show')) {
      if (this.editingWorkspace) {
        this.editingWorkspace = null;
        this.renderList();
        return;
      }
      this.hideSidebar();
    }
  }

  toggleSidebar() {
    if (this.sidebar.classList.contains("show")) {
      this.hideSidebar();
    } else {
      this.showSidebar();
    }
  }

  showSidebar() {
    this.sidebar.classList.add("show");
    this.backdrop.classList.add("show");
    this.input.disabled = false;
    this.renderList();
    window.DailyDocketHistory?.push('sidebar', () => this.hideSidebar(true));
    if (!window.matchMedia('(pointer: coarse)').matches) {
      setTimeout(() => this.input.focus(), 50);
    }
  }

  hideSidebar(fromPopState = false) {
    this.sidebar.classList.remove("show");
    this.backdrop.classList.remove("show");
    this.input.disabled = true;
    this.editingWorkspace = null;
    if (!fromPopState) {
      window.DailyDocketHistory?.pop('sidebar');
    }
    if (!window.matchMedia('(pointer: coarse)').matches) {
      const mainInput = document.querySelector('input-text')?.shadowRoot?.querySelector('input');
      if (mainInput) mainInput.focus();
    }
  }

  addWorkspace() {
    const rawName = this.input.value.trim();
    if (!rawName) return;

    const existing = getWorkspaces().find(w => w.toLowerCase() === rawName.toLowerCase());
    if (existing) {
      setCurrentWorkspace(existing);
      this.input.value = "";
      this.filterText = "";
      this.hideSidebar();
      return;
    }

    const res = addWorkspaceItem(rawName);
    if (res.ok) {
      setCurrentWorkspace(res.workspace);
      this.input.value = "";
      this.filterText = "";
      this.renderList();
      document.dispatchEvent(new CustomEvent('toast-message', {
        detail: `Workspace "${res.workspace}" creado`
      }));
    } else {
      document.dispatchEvent(new CustomEvent('toast-message', { detail: res.reason }));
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
      document.dispatchEvent(new CustomEvent('toast-message', {
        detail: res.ok ? `Workspace renombrado a "${res.workspace}"` : res.reason
      }));
    }
    this.renderList();
  }

  renderList() {
    if (typeof getWorkspaces !== 'function' || typeof getCurrentWorkspace !== 'function') {
      return;
    }
    const workspaces = getWorkspaces();
    const currentWorkspace = getCurrentWorkspace();
    const allOpen = JSON.parse(localStorage.getItem('openTasks')) || [];

    const filtered = this.filterText
      ? workspaces.filter(w => w.toLowerCase().includes(this.filterText))
      : workspaces;

    this.listContainer.innerHTML = "";

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Pulsa + o Enter para crear este workspace';
      this.listContainer.appendChild(empty);
      return;
    }

    filtered.forEach(workspace => {
      const li = document.createElement("li");
      li.className = `ws-item${workspace === currentWorkspace ? ' active' : ''}`;
      li.setAttribute('data-workspace', workspace);

      const dot = document.createElement("span");
      dot.className = "ws-dot";
      li.appendChild(dot);

      if (this.editingWorkspace === workspace) {
        const renameInput = document.createElement("input");
        renameInput.type = "text";
        renameInput.className = "ws-rename-input";
        renameInput.value = workspace;
        renameInput.addEventListener("click", (e) => e.stopPropagation());
        renameInput.addEventListener("keydown", (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.commitRename(workspace, renameInput.value);
          } else if (e.key === 'Escape') {
            e.stopPropagation();
            this.editingWorkspace = null;
            this.renderList();
          }
        });
        renameInput.addEventListener("blur", () => this.commitRename(workspace, renameInput.value));
        li.appendChild(renameInput);
        this.listContainer.appendChild(li);
        setTimeout(() => {
          renameInput.focus();
          renameInput.select();
        }, 0);
        return;
      }

      const nameSpan = document.createElement("span");
      nameSpan.className = "ws-name";
      nameSpan.textContent = workspace;
      li.appendChild(nameSpan);

      const openCount = allOpen.filter(t => (t.workspace || DEFAULT_WORKSPACE) === workspace).length;
      if (openCount > 0) {
        const countBadge = document.createElement("span");
        countBadge.className = "ws-count";
        countBadge.textContent = openCount;
        li.appendChild(countBadge);
      }

      if (workspace !== DEFAULT_WORKSPACE) {
        const actions = document.createElement("div");
        actions.className = "ws-actions";

        const editBtn = document.createElement("button");
        editBtn.className = "ws-action-btn edit";
        editBtn.title = "Renombrar";
        editBtn.setAttribute("aria-label", `Renombrar ${workspace}`);
        editBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.8536 1.14645C11.6583 0.951184 11.3417 0.951184 11.1465 1.14645L3.71455 8.57836C3.62459 8.66832 3.55263 8.77461 3.50251 8.89155L2.04044 12.303C1.9599 12.491 2.00189 12.709 2.14646 12.8536C2.29103 12.9981 2.50905 13.0401 2.69697 12.9596L6.10847 11.4975C6.2254 11.4474 6.3317 11.3754 6.42166 11.2855L13.8536 3.85355C14.0488 3.65829 14.0488 3.34171 13.8536 3.14645L11.8536 1.14645ZM4.42166 9.28547L11.5 2.20711L12.7929 3.5L5.71455 10.5784L4.21924 11.2192L3.78081 10.7808L4.42166 9.28547Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`;
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.startRename(workspace);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "ws-action-btn delete";
        deleteBtn.title = "Eliminar";
        deleteBtn.setAttribute("aria-label", `Eliminar ${workspace}`);
        deleteBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`;
        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (confirm(`¿Eliminar el workspace "${workspace}" y todas sus tareas?`)) {
            const res = deleteWorkspaceItem(workspace);
            if (res.ok) {
              document.dispatchEvent(new CustomEvent('toast-message', {
                detail: `Workspace "${workspace}" eliminado`
              }));
            }
          }
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        li.appendChild(actions);
      }

      li.addEventListener("click", () => {
        setCurrentWorkspace(workspace);
        this.hideSidebar();
      });

      this.listContainer.appendChild(li);
    });
  }
}

customElements.define("sidebar-navigation", SidebarNavigation);