// Estado global de tareas, workspaces e integración PWA
const DEFAULT_WORKSPACE = 'Default';
let openTasks = readJSON('openTasks', []);
let closedTasks = readJSON('closedTasks', []);

// Instalación PWA
window.DailyDocketInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.DailyDocketInstallPrompt = e;
});

window.triggerInstallPrompt = async () => {
    const promptEvent = window.DailyDocketInstallPrompt;
    if (!promptEvent) return false;
    promptEvent.prompt();
    const choice = await promptEvent.userChoice.catch(() => ({ outcome: 'dismissed' }));
    window.DailyDocketInstallPrompt = null;
    if (choice && choice.outcome === 'accepted') {
        showToast('DailyDocket instalada');
        return true;
    }
    return false;
};

window.addEventListener('appinstalled', () => {
    window.DailyDocketInstallPrompt = null;
    showToast('DailyDocket instalada');
});

if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
}

// Estado online / offline
const syncOfflineStatus = (notify = false) => {
    const isOffline = !navigator.onLine;
    document.body.classList.toggle('is-offline', isOffline);
    if (notify) {
        showToast(isOffline ? 'Sin conexión — tus datos se guardan en local' : 'Conexión recuperada');
    }
};
syncOfflineStatus(false);
window.addEventListener('offline', () => syncOfflineStatus(true));
window.addEventListener('online', () => syncOfflineStatus(true));

// --- Workspaces ---
const WORKSPACE_COLORS = ['#2563eb', '#16a34a', '#ea580c', '#9333ea', '#e11d48', '#0891b2'];

function getWorkspaceMeta() {
    const meta = readJSON('workspaceMeta', {});
    return meta && typeof meta === 'object' ? meta : {};
}

function getWorkspaceColor(name) {
    const meta = getWorkspaceMeta();
    return meta[name]?.color || WORKSPACE_COLORS[0];
}

function setWorkspaceColor(name, color) {
    const meta = getWorkspaceMeta();
    meta[name] = { ...(meta[name] || {}), color };
    writeJSON('workspaceMeta', meta);
    updateWorkspaceIndicator(getCurrentWorkspace());
    document.dispatchEvent(new CustomEvent('workspaces-updated'));
}

function normalizeWorkspaces(list) {
    if (!Array.isArray(list)) return [DEFAULT_WORKSPACE];
    const cleaned = list
        .map(w => (typeof w === 'string' ? w.trim() : ''))
        .filter(w => w && w !== DEFAULT_WORKSPACE);
    return [DEFAULT_WORKSPACE, ...Array.from(new Set(cleaned))];
}

function getWorkspaces() {
    return normalizeWorkspaces(readJSON('workspaces', []));
}

function saveWorkspaces(workspaces) {
    const normalized = normalizeWorkspaces(workspaces);
    writeJSON('workspaces', normalized);
    document.dispatchEvent(new CustomEvent('workspaces-updated', { detail: { workspaces: normalized } }));
    return normalized;
}

function getCurrentWorkspace() {
    const current = localStorage.getItem('current-workspace') || DEFAULT_WORKSPACE;
    return getWorkspaces().includes(current) ? current : DEFAULT_WORKSPACE;
}

function updateWorkspaceIndicator(workspace) {
    const label = document.getElementById('current-workspace-label');
    if (label) label.textContent = workspace;
    const dot = document.getElementById('current-workspace-dot');
    if (dot) dot.style.backgroundColor = getWorkspaceColor(workspace);
}

function notifyWorkspaceChange(workspace, reason) {
    updateWorkspaceIndicator(workspace);
    createTasks();
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: reason }));
    document.dispatchEvent(new CustomEvent('workspace-changed', { detail: { workspace } }));
}

function playWorkspaceTransition(direction = 0) {
    const cls = direction > 0 ? 'ws-anim-next' : (direction < 0 ? 'ws-anim-prev' : 'ws-anim-fade');
    const targets = [
        document.getElementById('workspace-trigger'),
        document.getElementById('open'),
        document.querySelector('details')
    ].filter(Boolean);

    targets.forEach(el => {
        el.classList.remove('ws-anim-next', 'ws-anim-prev', 'ws-anim-fade');
        void el.offsetWidth;
        el.classList.add(cls);
        el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
    });
}

function setCurrentWorkspace(name, direction = 0) {
    const prev = getCurrentWorkspace();
    const target = getWorkspaces().includes(name) ? name : DEFAULT_WORKSPACE;
    localStorage.setItem('current-workspace', target);
    notifyWorkspaceChange(target, 'workspace-switch');
    if (target !== prev) {
        playWorkspaceTransition(direction);
    }
    return target;
}

function addWorkspaceItem(rawName) {
    const name = (rawName || '').trim();
    if (!name) return { ok: false, reason: 'El nombre no puede estar vacío' };
    const list = getWorkspaces();
    if (list.some(w => w.toLowerCase() === name.toLowerCase())) {
        return { ok: false, reason: `El workspace "${name}" ya existe` };
    }
    saveWorkspaces([...list, name]);
    return { ok: true, workspace: name };
}

function renameWorkspaceItem(oldName, rawNewName) {
    const newName = (rawNewName || '').trim();
    if (!oldName || oldName === DEFAULT_WORKSPACE) {
        return { ok: false, reason: 'No se puede renombrar el workspace Default' };
    }
    if (!newName) return { ok: false, reason: 'El nombre no puede estar vacío' };
    const list = getWorkspaces();
    if (list.some(w => w.toLowerCase() === newName.toLowerCase() && w !== oldName)) {
        return { ok: false, reason: `El workspace "${newName}" ya existe` };
    }

    saveWorkspaces(list.map(w => (w === oldName ? newName : w)));

    const meta = getWorkspaceMeta();
    if (meta[oldName]) {
        meta[newName] = meta[oldName];
        delete meta[oldName];
        writeJSON('workspaceMeta', meta);
    }

    const pads = readJSON('dd-scratchpad', {});
    if (typeof pads[oldName] === 'string') {
        pads[newName] = pads[oldName];
        delete pads[oldName];
        writeJSON('dd-scratchpad', pads);
    }

    const migrate = item => ((item.workspace || DEFAULT_WORKSPACE) === oldName ? { ...item, workspace: newName } : item);
    openTasks = openTasks.map(migrate);
    closedTasks = closedTasks.map(migrate);
    writeJSON('openTasks', openTasks);
    writeJSON('closedTasks', closedTasks);
    writeJSON('stickyNotes', readJSON('stickyNotes', []).map(migrate));

    if (localStorage.getItem('current-workspace') === oldName) {
        localStorage.setItem('current-workspace', newName);
    }

    notifyWorkspaceChange(getCurrentWorkspace(), 'workspace-rename');
    return { ok: true, workspace: newName };
}

function deleteWorkspaceItem(name) {
    if (!name || name === DEFAULT_WORKSPACE) {
        return { ok: false, reason: 'No se puede eliminar el workspace Default' };
    }
    saveWorkspaces(getWorkspaces().filter(w => w !== name));

    const meta = getWorkspaceMeta();
    if (meta[name]) {
        delete meta[name];
        writeJSON('workspaceMeta', meta);
    }

    const pads = readJSON('dd-scratchpad', {});
    if (Object.prototype.hasOwnProperty.call(pads, name)) {
        delete pads[name];
        writeJSON('dd-scratchpad', pads);
    }

    const keepOther = item => (item.workspace || DEFAULT_WORKSPACE) !== name;
    openTasks = openTasks.filter(keepOther);
    closedTasks = closedTasks.filter(keepOther);
    writeJSON('openTasks', openTasks);
    writeJSON('closedTasks', closedTasks);
    writeJSON('stickyNotes', readJSON('stickyNotes', []).filter(keepOther));

    const nextActive = localStorage.getItem('current-workspace') === name ? DEFAULT_WORKSPACE : getCurrentWorkspace();
    localStorage.setItem('current-workspace', nextActive);
    notifyWorkspaceChange(nextActive, 'workspace-delete');
    return { ok: true, workspace: nextActive };
}

// --- Filtros y ordenación ---
window.DailyDocketFilter = {
    query: '',
    status: 'all',
    priority: 'all',
    due: 'all',
    tag: null
};

function hasActiveTaskFilter() {
    const f = window.DailyDocketFilter;
    return Boolean(f.query || f.status !== 'all' || f.priority !== 'all' || f.due !== 'all' || f.tag);
}

function setTaskFilter(partial) {
    Object.assign(window.DailyDocketFilter, partial);
    createTasks();
    document.dispatchEvent(new CustomEvent('filter-changed', { detail: { ...window.DailyDocketFilter } }));
}

function clearTaskFilter() {
    window.DailyDocketFilter = { query: '', status: 'all', priority: 'all', due: 'all', tag: null };
    createTasks();
    document.dispatchEvent(new CustomEvent('filter-changed', { detail: { ...window.DailyDocketFilter } }));
}

function getAllWorkspaceTags() {
    const workspace = getCurrentWorkspace();
    const tags = new Set();
    openTasks
        .filter(t => (t.workspace || DEFAULT_WORKSPACE) === workspace)
        .forEach(t => extractTags(t.raw || t.text).forEach(tag => tags.add(tag)));
    return [...tags];
}

function matchesTaskFilter(task) {
    const f = window.DailyDocketFilter;
    if (f.query) {
        const q = f.query.toLowerCase();
        const hay = `${task.text || ''} ${task.raw || ''} ${task.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
    }
    if (f.status !== 'all') {
        if (f.status === 'none' && task.status) return false;
        if (f.status !== 'none' && task.status !== f.status) return false;
    }
    if (f.priority !== 'all') {
        if (f.priority === 'none' && task.priority) return false;
        if (f.priority !== 'none' && task.priority !== f.priority) return false;
    }
    if (f.due !== 'all') {
        if (!task.due) return false;
        const todayStr = new Date().toLocaleDateString('es-ES');
        const days = diffDays(todayStr, task.due);
        if (f.due === 'today' && days !== 0) return false;
        if (f.due === 'overdue' && days >= 0) return false;
        if (f.due === 'upcoming' && days < 0) return false;
    }
    if (f.tag) {
        const tags = extractTags(task.raw || task.text);
        if (!tags.includes(f.tag.toLowerCase())) return false;
    }
    return true;
}

const PRIORITY_RANK = { blocker: 4, high: 3, medium: 2, low: 1 };

function sortOpenTasksForDisplay(tasks) {
    const sortBy = window.DailyDocketPrefs?.get().sortBy || 'manual';
    if (sortBy === 'manual') return tasks;
    // Note: createTasks uses prepend(), so array order is reversed visually (last item renders first).
    return [...tasks].sort((a, b) => {
        if (sortBy === 'priority') {
            return (PRIORITY_RANK[a.priority] || 0) - (PRIORITY_RANK[b.priority] || 0);
        }
        if (sortBy === 'due') {
            const da = a.due ? parseESDate(a.due)?.getTime() : Infinity;
            const db = b.due ? parseESDate(b.due)?.getTime() : Infinity;
            return (db || Infinity) - (da || Infinity);
        }
        return 0;
    });
}

// --- Renderizado de tareas y notas ---
function createSlot(name, html) {
    const span = document.createElement('span');
    span.setAttribute('slot', name);
    span.innerHTML = html;
    return span;
}

function buildTaskElement(task) {
    const taskList = document.createElement('task-list');
    if (window.__ddLastCreatedTaskId !== null && window.__ddLastCreatedTaskId === task.id) {
        taskList.classList.add('task-just-added');
        window.__ddLastCreatedTaskId = null;
    }
    taskList.shadowRoot.querySelector('input').checked = Boolean(task.completed);
    taskList.setAttribute('id', task.id);
    taskList.setAttribute('raw', task.raw);
    taskList.setAttribute('text', task.text);
    if (task.recurrence) taskList.setAttribute('recurrence', task.recurrence);
    const sub = parseSubtasks(task.description);
    if (sub.total > 0) taskList.setAttribute('subtasks', `${sub.done}/${sub.total}`);

    taskList.append(
        createSlot('title', task.title),
        createSlot('description', task.description ?? ''),
        createSlot('date', task.date),
        createSlot('status', task.status ?? 'null'),
        createSlot('priority', task.priority ?? 'null'),
        createSlot('due', task.due ?? '')
    );
    return taskList;
}

const createTasks = () => {
    const openContainer = document.querySelector('.open');
    const closedContainer = document.querySelector('.closed');
    const stickyContainer = document.querySelector('.sticky-notes');
    const workspace = getCurrentWorkspace();
    const inWorkspace = item => (item.workspace || DEFAULT_WORKSPACE) === workspace;

    updateWorkspaceIndicator(workspace);

    openContainer.innerHTML = '';
    const visibleOpen = sortOpenTasksForDisplay(
        readJSON('openTasks', []).filter(inWorkspace).filter(matchesTaskFilter)
    );
    openContainer.classList.toggle('is-empty', visibleOpen.length === 0);
    if (visibleOpen.length === 0) {
        const filtering = hasActiveTaskFilter();
        const empty = document.createElement('div');
        empty.className = 'empty-tasks-state';
        empty.innerHTML = `
          <div class="empty-tasks-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              ${filtering
                ? '<circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>'
                : '<polyline points="20 6 9 17 4 12"></polyline>'}
            </svg>
          </div>
          <div class="empty-tasks-title">${filtering ? 'Sin tareas que coincidan' : 'Todo al día'}</div>
          <div class="empty-tasks-sub">${filtering ? 'Prueba a cambiar o limpiar los filtros activos' : 'Escribe abajo para añadir tu próxima tarea'}</div>
        `;
        openContainer.appendChild(empty);
    } else {
        const sortBy = window.DailyDocketPrefs?.get().sortBy || 'manual';
        const hasAnyDue = visibleOpen.some(t => t.due);
        if (sortBy === 'due' && hasAnyDue) {
            const todayStr = new Date().toLocaleDateString('es-ES');
            const groups = [
                { key: 'overdue', label: 'Vencidas', cls: 'is-overdue', items: [] },
                { key: 'today', label: 'Hoy', cls: '', items: [] },
                { key: 'upcoming', label: 'Próximas', cls: '', items: [] },
                { key: 'none', label: 'Sin fecha', cls: '', items: [] }
            ];
            [...visibleOpen].reverse().forEach(task => {
                if (!task.due) {
                    groups[3].items.push(task);
                } else {
                    const d = diffDays(todayStr, task.due);
                    if (d < 0) groups[0].items.push(task);
                    else if (d === 0) groups[1].items.push(task);
                    else groups[2].items.push(task);
                }
            });
            groups.forEach(g => {
                if (!g.items.length) return;
                const h = document.createElement('div');
                h.className = `task-group-header${g.cls ? ' ' + g.cls : ''}`;
                h.textContent = `${g.label} · ${g.items.length}`;
                openContainer.appendChild(h);
                g.items.forEach(task => openContainer.appendChild(buildTaskElement(task)));
            });
        } else {
            visibleOpen.forEach(task => {
                openContainer.prepend(buildTaskElement(task));
            });
        }
    }

    closedContainer.innerHTML = '';
    readJSON('closedTasks', []).filter(inWorkspace).filter(matchesTaskFilter).forEach(task => {
        closedContainer.prepend(buildTaskElement(task));
    });

    stickyContainer.innerHTML = '';
    readJSON('stickyNotes', []).filter(inWorkspace).forEach(sticky => {
        const note = document.createElement('sticky-note');
        note.setAttribute('id', sticky.id);
        note.setAttribute('x', sticky.x);
        note.setAttribute('y', sticky.y);
        note.setAttribute('content', sticky.content);
        note.setAttribute('workspace', sticky.workspace || DEFAULT_WORKSPACE);
        stickyContainer.appendChild(note);
    });

    window.DailyDocketSelection?.syncDOM();
};

// --- Persistencia y CRUD de tareas ---
const saveTasksToLocalStorage = () => {
    writeJSON('openTasks', openTasks);
    writeJSON('closedTasks', closedTasks);
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'updates' }));
    createTasks();
};

function normalizeImportedTask(task, fallbackId, completed) {
    const safeText = typeof task?.text === 'string' ? task.text : (typeof task?.raw === 'string' ? task.raw : '');
    const safeRaw = typeof task?.raw === 'string' ? task.raw : safeText;
    const safeTitle = typeof task?.title === 'string' && task.title.length > 0 ? task.title : safeText;
    const numericId = Number(task?.id);
    return {
        ...task,
        id: Number.isFinite(numericId) ? numericId : fallbackId,
        title: safeTitle,
        raw: safeRaw,
        text: safeText,
        date: typeof task?.date === 'string' && task.date ? task.date : new Date().toLocaleDateString('es-ES'),
        completed: Boolean(completed),
        closed: completed ? (task?.closed || new Date().toLocaleDateString('es-ES')) : null,
        status: task?.status || null,
        description: task?.description ?? null,
        due: task?.due || null,
        priority: task?.priority || null,
        recurrence: task?.recurrence || null,
        workspace: (typeof task?.workspace === 'string' && task.workspace.trim()) ? task.workspace.trim() : DEFAULT_WORKSPACE
    };
}

function collectImportedWorkspaces(openList, closedList, stickyList, explicitWorkspaces) {
    const found = new Set(Array.isArray(explicitWorkspaces) ? explicitWorkspaces : []);
    [...openList, ...closedList, ...stickyList].forEach(item => {
        if (typeof item?.workspace === 'string' && item.workspace.trim()) {
            found.add(item.workspace.trim());
        }
    });
    return Array.from(found);
}

const rewriteTasksToLocalStorage = (nextOpenTasks, nextClosedTasks, nextStickyNotes, nextWorkspaces, extra = {}) => {
    const rawOpen = Array.isArray(nextOpenTasks) ? nextOpenTasks : [];
    const rawClosed = Array.isArray(nextClosedTasks) ? nextClosedTasks : [];
    const rawStickies = Array.isArray(nextStickyNotes) ? nextStickyNotes : [];

    let fallbackId = 0;
    const usedIds = new Set();
    const assignUniqueId = (item, completed) => {
        const normalized = normalizeImportedTask(item, fallbackId, completed);
        if (usedIds.has(normalized.id)) {
            while (usedIds.has(fallbackId)) fallbackId++;
            normalized.id = fallbackId++;
        }
        usedIds.add(normalized.id);
        if (normalized.id >= fallbackId) fallbackId = normalized.id + 1;
        return normalized;
    };

    openTasks = rawOpen.map(t => assignUniqueId(t, false));
    closedTasks = rawClosed.map(t => assignUniqueId(t, true));

    const normalizedStickies = rawStickies.map((s, idx) => ({
        ...s,
        id: String(s?.id ?? (idx + 1)),
        workspace: (typeof s?.workspace === 'string' && s.workspace.trim()) ? s.workspace.trim() : DEFAULT_WORKSPACE
    }));

    const allWorkspaces = collectImportedWorkspaces(openTasks, closedTasks, normalizedStickies, nextWorkspaces);
    saveWorkspaces(allWorkspaces);
    localStorage.setItem('current-workspace', getCurrentWorkspace());

    if (extra.workspaceMeta && typeof extra.workspaceMeta === 'object') {
        writeJSON('workspaceMeta', extra.workspaceMeta);
    }
    if (extra.scratchpads && typeof extra.scratchpads === 'object') {
        writeJSON('dd-scratchpad', extra.scratchpads);
    }

    localStorage.setItem('maxId', fallbackId);
    const inputEl = document.querySelector('input-text');
    if (inputEl) inputEl.taskId = fallbackId;

    const maxStickyId = normalizedStickies.reduce((max, s) => {
        const n = Number(s.id);
        return Number.isFinite(n) && n > max ? n : max;
    }, 0);
    localStorage.setItem('sticky-counter', maxStickyId);

    writeJSON('openTasks', openTasks);
    writeJSON('closedTasks', closedTasks);
    writeJSON('stickyNotes', normalizedStickies);
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'updates' }));
    createTasks();
};

const mergeTasksToLocalStorage = (nextOpenTasks, nextClosedTasks, nextStickyNotes, nextWorkspaces, extra = {}) => {
    const safeOpen = Array.isArray(nextOpenTasks) ? nextOpenTasks : [];
    const safeClosed = Array.isArray(nextClosedTasks) ? nextClosedTasks : [];
    const safeStickies = Array.isArray(nextStickyNotes) ? nextStickyNotes : [];

    const discoveredWorkspaces = collectImportedWorkspaces(safeOpen, safeClosed, safeStickies, nextWorkspaces);
    saveWorkspaces([...getWorkspaces(), ...discoveredWorkspaces]);

    if (extra.workspaceMeta && typeof extra.workspaceMeta === 'object') {
        writeJSON('workspaceMeta', { ...extra.workspaceMeta, ...getWorkspaceMeta() });
    }
    if (extra.scratchpads && typeof extra.scratchpads === 'object') {
        const currentPads = readJSON('dd-scratchpad', {});
        const mergedPads = { ...currentPads };
        Object.entries(extra.scratchpads).forEach(([ws, content]) => {
            if (typeof content === 'string' && content.trim() && !mergedPads[ws]) {
                mergedPads[ws] = content;
            }
        });
        writeJSON('dd-scratchpad', mergedPads);
    }

    let nextId = Math.max(
        Number(localStorage.getItem('maxId')) || 0,
        ...[...openTasks, ...closedTasks].map(t => (Number.isFinite(Number(t.id)) ? Number(t.id) + 1 : 0))
    );

    const existingKey = t => `${t.workspace || DEFAULT_WORKSPACE}||${t.text || ''}||${t.date || ''}`;
    const openSet = new Set(openTasks.map(existingKey));
    const closedSet = new Set(closedTasks.map(existingKey));
    let added = 0;

    safeOpen.forEach(t => {
        const normalized = normalizeImportedTask(t, nextId, false);
        const key = existingKey(normalized);
        if (!openSet.has(key)) {
            normalized.id = nextId++;
            openTasks.push(normalized);
            openSet.add(key);
            added++;
        }
    });
    safeClosed.forEach(t => {
        const normalized = normalizeImportedTask(t, nextId, true);
        const key = existingKey(normalized);
        if (!closedSet.has(key)) {
            normalized.id = nextId++;
            closedTasks.push(normalized);
            closedSet.add(key);
            added++;
        }
    });

    const curStickies = readJSON('stickyNotes', []);
    let nextStickyId = Math.max(
        Number(localStorage.getItem('sticky-counter')) || 0,
        ...curStickies.map(s => (Number.isFinite(Number(s.id)) ? Number(s.id) : 0))
    );
    const stickySet = new Set(curStickies.map(s => `${s.workspace || DEFAULT_WORKSPACE}||${s.content || ''}`));
    safeStickies.forEach(s => {
        const ws = (typeof s?.workspace === 'string' && s.workspace.trim()) ? s.workspace.trim() : DEFAULT_WORKSPACE;
        const key = `${ws}||${s?.content || ''}`;
        if (!stickySet.has(key)) {
            curStickies.push({ ...s, id: String(++nextStickyId), workspace: ws });
            stickySet.add(key);
        }
    });

    localStorage.setItem('maxId', nextId);
    localStorage.setItem('sticky-counter', nextStickyId);
    const inputEl = document.querySelector('input-text');
    if (inputEl) inputEl.taskId = nextId;
    writeJSON('stickyNotes', curStickies);
    saveTasksToLocalStorage();
    return added;
};

function getTask(id) {
    return openTasks.find(task => task.id === id) || closedTasks.find(task => task.id === id);
}

function getText(id) {
    return getTask(id)?.text || '';
}

const createOpenTask = (title, raw, text, date, id, meta = {}) => {
    window.__ddLastCreatedTaskId = id;
    openTasks.push({
        title, raw, text, date, id,
        completed: false,
        closed: null,
        status: meta.status || null,
        description: null,
        due: meta.due || null,
        priority: meta.priority || null,
        workspace: getCurrentWorkspace()
    });
    logTaskEvent('CREATE', id);
};

const changeStateTask = (id) => {
    const task = getTask(id);
    if (!task) return;
    if (task.completed) {
        task.completed = false;
        task.closed = null;
        removeClosedTask(id);
        openTasks.push(task);
        logTaskEvent('TO_OPEN', id);
    } else {
        task.completed = true;
        task.closed = new Date().toLocaleDateString('es-ES');
        removeOpenTask(id);
        closedTasks.push(task);
        logTaskEvent('TO_CLOSE', id);

        if (task.recurrence) {
            const nextDue = addRecurrenceToDate(task.due, task.recurrence);
            const nextId = Math.max(
                Number(localStorage.getItem('maxId')) || 0,
                ...[...openTasks, ...closedTasks].map(t => Number(t.id) + 1 || 0)
            );
            localStorage.setItem('maxId', nextId + 1);
            const inputEl = document.querySelector('input-text');
            if (inputEl) inputEl.taskId = nextId + 1;
            openTasks.push({
                ...task,
                id: nextId,
                completed: false,
                closed: null,
                date: new Date().toLocaleDateString('es-ES'),
                due: nextDue,
                description: (task.description || '').replace(/^(\s*[-*]\s*\[)[xX](\])/gm, '$1 $2') || null
            });
            logTaskEvent('CREATE', nextId);
        }
    }
};

const toggleTaskWithUndo = (id) => {
    const snapOpen = JSON.parse(JSON.stringify(openTasks));
    const snapClosed = JSON.parse(JSON.stringify(closedTasks));
    const task = getTask(id);
    if (!task) return;
    const wasCompleted = Boolean(task.completed);
    const wasRecurring = Boolean(task.recurrence && !wasCompleted);
    changeStateTask(id);
    saveTasksToLocalStorage();
    showToast(
        wasCompleted ? 'Tarea reabierta' : (wasRecurring ? 'Completada · Siguiente ocurrencia creada' : 'Tarea completada'),
        {
            actionLabel: 'Deshacer',
            onAction: () => {
                openTasks = snapOpen;
                closedTasks = snapClosed;
                saveTasksToLocalStorage();
            }
        }
    );
};

function showDeleteTaskConfirm(task, onConfirm) {
    document.querySelector('.dd-delete-dialog')?.remove();

    const host = document.createElement('div');
    host.className = 'dd-delete-dialog';
    const shadow = host.attachShadow({ mode: 'open' });

    shadow.innerHTML = `<style>
      ${MODAL_BASE_CSS}
      .modal-content { max-width: 380px; }
      .task-preview {
        padding: 10px 12px;
        border-radius: var(--radius-md, 10px);
        background-color: var(--surface-subtle, #f3f4f6);
        border: 1px solid var(--border-color, #e5e7eb);
        font-size: 13px;
        font-weight: 500;
        color: var(--text-primary, #111827);
        word-break: break-word;
      }
      .confirm-desc {
        margin: 0;
        font-size: 13px;
        line-height: 1.45;
        color: var(--text-muted, #6b7280);
      }
      .confirm-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
      }
      .btn {
        flex: 1;
        padding: 10px 14px;
        border-radius: var(--radius-md, 10px);
        border: 1px solid var(--border-color, #e5e7eb);
        background-color: var(--surface-card, #ffffff);
        color: var(--text-primary, #111827);
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        transition: background-color 0.15s ease, opacity 0.15s ease;
      }
      .btn:hover { background-color: var(--surface-subtle, #f3f4f6); }
      .btn-danger {
        background-color: var(--danger, #dc2626);
        border-color: transparent;
        color: #ffffff;
      }
      .btn-danger:hover {
        background-color: var(--danger, #dc2626);
        opacity: 0.9;
      }
    </style>
    <div class="modal">
      <div class="modal-content">
        <div class="sheet-handle"></div>
        <div class="modal-header">
          <div class="modal-title">Eliminar tarea</div>
          <button class="close-btn" type="button" aria-label="Cerrar">${ICONS.close(16)}</button>
        </div>
        <div class="modal-body">
          <div class="task-preview"></div>
          <p class="confirm-desc">¿Seguro que quieres eliminar esta tarea?</p>
          <div class="confirm-actions">
            <button type="button" class="btn" data-action="cancel">Cancelar</button>
            <button type="button" class="btn btn-danger" data-action="confirm">Eliminar</button>
          </div>
        </div>
      </div>
    </div>`;

    let closed = false;
    const close = (fromPopState = false) => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKeyDown);
        if (!fromPopState) {
            window.DailyDocketHistory?.pop('delete-task-dialog');
        }
        host.remove();
    };
    const onKeyDown = (e) => {
        if (e.key === 'Escape') close();
    };

    shadow.querySelector('.task-preview').textContent = task?.text || task?.raw || 'Tarea';
    shadow.querySelector('.close-btn').addEventListener('click', () => close());
    shadow.querySelector('[data-action="cancel"]').addEventListener('click', () => close());
    shadow.querySelector('[data-action="confirm"]').addEventListener('click', () => {
        close();
        onConfirm?.();
    });
    shadow.addEventListener('click', (e) => {
        if (!e.target.closest('.modal-content')) close();
    });

    document.addEventListener('keydown', onKeyDown);
    window.DailyDocketHistory?.push('delete-task-dialog', () => close(true));
    document.body.appendChild(host);
}

const deleteTaskWithUndo = (id) => {
    const task = getTask(id);
    if (!task) return;
    showDeleteTaskConfirm(task, () => {
        const snapOpen = JSON.parse(JSON.stringify(openTasks));
        const snapClosed = JSON.parse(JSON.stringify(closedTasks));
        removeOpenTask(id);
        removeClosedTask(id);
        saveTasksToLocalStorage();
        showToast('Tarea eliminada', {
            actionLabel: 'Deshacer',
            onAction: () => {
                openTasks = snapOpen;
                closedTasks = snapClosed;
                saveTasksToLocalStorage();
            }
        });
    });
};

const changeTaskRecurrence = (id, recurrence) => {
    const task = getTask(id);
    if (!task) return;
    task.recurrence = recurrence || null;
    saveTasksToLocalStorage();
};

const moveTaskToWorkspace = (id, targetWorkspace) => {
    const task = getTask(id);
    if (!task || !getWorkspaces().includes(targetWorkspace)) return;
    task.workspace = targetWorkspace;
    saveTasksToLocalStorage();
    showToast(`Tarea movida a "${targetWorkspace}"`);
};

const duplicateTask = (id) => {
    const task = getTask(id);
    if (!task) return;
    const nextId = Math.max(
        Number(localStorage.getItem('maxId')) || 0,
        ...[...openTasks, ...closedTasks].map(t => Number(t.id) + 1 || 0)
    );
    localStorage.setItem('maxId', nextId + 1);
    const inputEl = document.querySelector('input-text');
    if (inputEl) inputEl.taskId = nextId + 1;
    openTasks.push({
        ...task,
        id: nextId,
        completed: false,
        closed: null,
        date: new Date().toLocaleDateString('es-ES')
    });
    logTaskEvent('CREATE', nextId);
    saveTasksToLocalStorage();
    showToast('Tarea duplicada');
};

const reorderOpenTask = (draggedId, targetId) => {
    const fromIdx = openTasks.findIndex(t => t.id === draggedId);
    const toIdx = openTasks.findIndex(t => t.id === targetId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;
    const [moved] = openTasks.splice(fromIdx, 1);
    openTasks.splice(toIdx, 0, moved);
    if (window.DailyDocketPrefs && window.DailyDocketPrefs.get().sortBy !== 'manual') {
        window.DailyDocketPrefs.set({ sortBy: 'manual' });
    }
    saveTasksToLocalStorage();
};

const moveOpenTask = (id, direction) => {
    // Visual order is reversed (prepend), so moving UP visually means moving to a HIGHER index in openTasks.
    const workspace = getCurrentWorkspace();
    const wsIndices = [];
    openTasks.forEach((t, i) => {
        if ((t.workspace || DEFAULT_WORKSPACE) === workspace) wsIndices.push(i);
    });
    const pos = wsIndices.findIndex(i => openTasks[i].id === id);
    if (pos === -1) return;
    const nextPos = direction === 'up' ? pos + 1 : pos - 1;
    if (nextPos < 0 || nextPos >= wsIndices.length) return;
    const i1 = wsIndices[pos];
    const i2 = wsIndices[nextPos];
    [openTasks[i1], openTasks[i2]] = [openTasks[i2], openTasks[i1]];
    if (window.DailyDocketPrefs && window.DailyDocketPrefs.get().sortBy !== 'manual') {
        window.DailyDocketPrefs.set({ sortBy: 'manual' });
    }
    saveTasksToLocalStorage();
};

const startFocusTimer = (minutes = 25, taskTitle = '', pomodoro = false) => {
    const timer = document.querySelector('timer-component');
    if (!timer) return;
    if (typeof timer.startFocus === 'function') {
        timer.startFocus({ minutes, taskTitle, pomodoro });
    } else {
        timer.setAttribute('time', String(minutes));
    }
};

window.toggleZenMode = (force) => {
    const next = typeof force === 'boolean' ? force : !document.body.classList.contains('zen-mode');
    document.body.classList.toggle('zen-mode', next);
    const exitBtn = document.getElementById('zen-exit-btn');
    if (exitBtn) exitBtn.hidden = !next;
    window.vibrateFeedback?.(8);
    showToast(next ? 'Modo Zen activado (Esc o Alt+Z para salir)' : 'Modo Zen desactivado');
    return next;
};

document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !document.body.classList.contains('zen-mode')) return;
    const hasOpenModal = document.querySelector('app-hub, workspaces-modal, preferences-modal, calendar-view, stats-modal, scratchpad-modal, focus-modal, task-due-date, date-picker')
        || document.querySelector('task-description')?.isOpen
        || document.querySelector('contextual-menu')?.isOpen;
    if (hasOpenModal) return;
    const inputEl = document.querySelector('input-text');
    if (inputEl && (inputEl.editing || inputEl.state !== 'initial' || inputEl.menu?.style.display === 'block')) return;
    window.toggleZenMode(false);
});

const editTask = (id, title, raw, text, date) => {
    const task = getTask(id);
    if (!task) return;
    Object.assign(task, { title, raw, text, date });
    saveTasksToLocalStorage();
};

const editDescription = (id, description, skipRender = false) => {
    const task = getTask(id);
    if (!task) return;
    task.description = description;
    if (skipRender) {
        writeJSON('openTasks', openTasks);
        writeJSON('closedTasks', closedTasks);
    } else {
        saveTasksToLocalStorage();
    }
};

const taskEditDue = (id, value) => {
    const task = getTask(id);
    if (!task) return;
    task.due = value;
    saveTasksToLocalStorage();
};

const changeTaskStatus = (id, status) => {
    const task = getTask(id);
    if (!task) return;
    task.status = status;
    saveTasksToLocalStorage();
};

const changeTaskPriority = (id, priority) => {
    const task = getTask(id);
    if (!task) return;
    task.priority = priority;
    saveTasksToLocalStorage();
};

const removeOpenTask = (id) => {
    openTasks = openTasks.filter(task => task.id !== id);
};

const removeClosedTask = (id) => {
    closedTasks = closedTasks.filter(task => task.id !== id);
};

const removeAllTasks = () => {
    openTasks = [];
    closedTasks = [];
    saveTasksToLocalStorage();
};

const removeWorkspaceTasks = (workspace = getCurrentWorkspace()) => {
    const keepOther = item => (item.workspace || DEFAULT_WORKSPACE) !== workspace;
    openTasks = openTasks.filter(keepOther);
    closedTasks = closedTasks.filter(keepOther);
    writeJSON('stickyNotes', readJSON('stickyNotes', []).filter(keepOther));
    saveTasksToLocalStorage();
};

function logTaskEvent(type, task) {
    const events = readJSON('taskEvents', []);
    events.push({ type, task, timestamp: new Date().toISOString() });
    writeJSON('taskEvents', events);
}

// --- Inicialización ---
createTasks();
document.dispatchEvent(new CustomEvent('workspaces-updated'));

document.addEventListener('preferences-changed', () => {
    createTasks();
});

// Recordatorio diario de tareas que vencen hoy (una vez al día)
(() => {
    const todayKey = new Date().toLocaleDateString('es-ES');
    if (localStorage.getItem('dd-last-reminder-date') === todayKey) return;
    const dueToday = openTasks.filter(t => t.due && diffDays(todayKey, t.due) === 0);
    if (dueToday.length > 0) {
        localStorage.setItem('dd-last-reminder-date', todayKey);
        setTimeout(() => {
            showToast(
                dueToday.length === 1
                    ? `Hoy vence: ${dueToday[0].text}`
                    : `Tienes ${dueToday.length} tareas que vencen hoy`
            );
        }, 700);
    }
})();

if (localStorage.getItem('clock-visible') === 'true') {
    const widgetsContainer = document.querySelector('.widgets');
    if (widgetsContainer && !widgetsContainer.querySelector('digital-clock')) {
        widgetsContainer.appendChild(document.createElement('digital-clock'));
    }
}

// Manejar accesos directos de PWA (?action=new|calendar|workspaces)
(() => {
    const action = new URLSearchParams(window.location.search).get('action');
    if (!action) return;

    requestAnimationFrame(() => {
        if (action === 'new') {
            const inputEl = document.querySelector('input-text')?.input;
            if (inputEl) inputEl.focus();
        } else if (action === 'calendar') {
            document.querySelector('input-text')?.calendar();
        } else if (action === 'workspaces') {
            window.openWorkspacesModal?.();
        }
        try {
            history.replaceState({}, '', window.location.pathname);
        } catch (e) {}
    });
})();

// Deslizar horizontalmente sobre la cabecera para cambiar de workspace en móvil
(() => {
    const header = document.querySelector('header.header');
    const trigger = document.getElementById('workspace-trigger');
    if (!header) return;

    let startX = 0;
    let startY = 0;
    let axis = null;
    let lastDx = 0;
    let justSwiped = false;

    const resetVisual = () => {
        if (trigger) {
            trigger.style.transition = 'transform 0.18s ease';
            trigger.style.transform = '';
        }
        axis = null;
        lastDx = 0;
    };

    header.addEventListener('click', (e) => {
        if (justSwiped) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);

    header.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1 || getWorkspaces().length <= 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        axis = null;
        lastDx = 0;
    }, { passive: true });

    header.addEventListener('touchmove', (e) => {
        if (e.touches.length !== 1 || getWorkspaces().length <= 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (axis === null) {
            if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
                axis = 'y';
                return;
            }
            if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                axis = 'x';
            } else {
                return;
            }
        }

        if (axis !== 'x') return;
        lastDx = dx;
        if (trigger) {
            const clamped = Math.max(-18, Math.min(18, dx * 0.25));
            trigger.style.transition = 'none';
            trigger.style.transform = `translateX(${clamped}px)`;
        }
    }, { passive: true });

    header.addEventListener('touchend', () => {
        if (axis !== 'x') {
            axis = null;
            return;
        }
        const finalDx = lastDx;
        resetVisual();

        if (Math.abs(finalDx) >= 48) {
            const list = getWorkspaces();
            if (list.length > 1) {
                const idx = list.indexOf(getCurrentWorkspace());
                const step = finalDx < 0 ? 1 : -1;
                const nextWs = list[(idx + step + list.length) % list.length];
                justSwiped = true;
                setTimeout(() => { justSwiped = false; }, 250);
                setCurrentWorkspace(nextWs, step);
                window.vibrateFeedback?.(10);
            }
        }
    }, { passive: true });

    header.addEventListener('touchcancel', () => {
        if (axis === 'x') resetVisual();
        axis = null;
    }, { passive: true });
})();

// Gesto configurable al tirar hacia abajo en el tope superior en móvil
(() => {
    const PULL_ACTIONS = {
        filter: {
            pullLabel: 'Tirar para buscar',
            readyLabel: 'Soltar para buscar',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`
        },
        today: {
            pullLabel: 'Tirar para ver Hoy',
            readyLabel: 'Soltar para alternar Hoy',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>`
        },
        pad: {
            pullLabel: 'Tirar para Bloc de notas',
            readyLabel: 'Soltar para abrir Bloc',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`
        },
        new: {
            pullLabel: 'Tirar para nueva tarea',
            readyLabel: 'Soltar para escribir',
            icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`
        }
    };

    const indicator = document.createElement('div');
    indicator.className = 'pull-filter-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    indicator.innerHTML = `<span class="pull-icon"></span><span class="pull-label"></span>`;
    document.body.appendChild(indicator);
    const iconEl = indicator.querySelector('.pull-icon');
    const labelEl = indicator.querySelector('.pull-label');

    const THRESHOLD = 58;
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let pulling = false;
    let ready = false;
    let currentActionKey = 'filter';

    const getPullAction = () => window.DailyDocketPrefs?.get().pullAction || 'filter';

    const hasBlockingOverlay = () => Boolean(
        document.querySelector('app-hub, workspaces-modal, preferences-modal, calendar-view, stats-modal, scratchpad-modal, focus-modal, task-due-date, date-picker, .dd-import-dialog, .dd-delete-dialog')
        || document.querySelector('task-description')?.isOpen
        || document.querySelector('contextual-menu')?.isOpen
    );

    const resetIndicator = () => {
        indicator.style.transition = 'transform 0.2s ease, opacity 0.2s ease, background-color 0.15s ease, color 0.15s ease';
        indicator.style.opacity = '0';
        indicator.style.transform = 'translate(-50%, -28px) scale(0.92)';
        indicator.classList.remove('ready');
        tracking = false;
        pulling = false;
        ready = false;
    };

    document.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1 || window.scrollY > 2 || hasBlockingOverlay()) return;
        const actionKey = getPullAction();
        if (actionKey === 'off' || !PULL_ACTIONS[actionKey]) return;
        if (actionKey === 'filter') {
            const filterBar = document.querySelector('filter-bar');
            if (!filterBar || filterBar.isOpen || filterBar.classList.contains('visible')) return;
        }
        const path = e.composedPath ? e.composedPath() : [];
        const ignored = path.some(el => el instanceof HTMLElement && (
            el.tagName === 'HEADER' || el.tagName === 'INPUT-TEXT' || el.tagName === 'FILTER-BAR'
        ));
        if (ignored) return;
        currentActionKey = actionKey;
        const cfg = PULL_ACTIONS[currentActionKey];
        iconEl.innerHTML = cfg.icon;
        labelEl.textContent = cfg.pullLabel;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
        pulling = false;
        ready = false;
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
        if (!tracking || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (!pulling) {
            if (dy < 0 || window.scrollY > 2) {
                tracking = false;
                return;
            }
            if (Math.abs(dx) > 12 && Math.abs(dx) >= dy) {
                tracking = false;
                return;
            }
            if (dy > 16 && dy > Math.abs(dx) * 1.4) {
                pulling = true;
            } else {
                return;
            }
        }

        if (e.cancelable) e.preventDefault();

        const cfg = PULL_ACTIONS[currentActionKey] || PULL_ACTIONS.filter;
        const clamped = Math.max(0, Math.min(84, dy * 0.6));
        const progress = Math.min(1, dy / THRESHOLD);
        const isReady = dy >= THRESHOLD;

        if (isReady !== ready) {
            ready = isReady;
            indicator.classList.toggle('ready', ready);
            labelEl.textContent = ready ? cfg.readyLabel : cfg.pullLabel;
            if (ready) window.vibrateFeedback?.(8);
        }

        indicator.style.transition = 'background-color 0.15s ease, color 0.15s ease';
        indicator.style.opacity = String(Math.min(1, progress * 1.15));
        indicator.style.transform = `translate(-50%, ${-20 + clamped * 0.52}px) scale(${0.92 + progress * 0.08})`;
    }, { passive: false });

    document.addEventListener('touchend', () => {
        if (!tracking) return;
        const shouldRun = pulling && ready;
        const actionKey = currentActionKey;
        resetIndicator();
        if (!shouldRun) return;

        window.vibrateFeedback?.(12);
        if (actionKey === 'filter') {
            const filterBar = document.querySelector('filter-bar');
            if (filterBar) {
                filterBar.toggle(true);
                setTimeout(() => filterBar.searchInput?.focus(), 40);
            }
        } else if (actionKey === 'today') {
            const isTodayActive = window.DailyDocketFilter?.due === 'today';
            if (isTodayActive) {
                clearTaskFilter();
                showToast('Mostrando todas las tareas');
            } else {
                setTaskFilter({ due: 'today' });
                showToast('Filtrado: tareas de hoy');
            }
        } else if (actionKey === 'pad') {
            document.querySelector('input-text')?.pad();
        } else if (actionKey === 'new') {
            document.querySelector('input-text')?.input?.focus();
        }
    }, { passive: true });

    document.addEventListener('touchcancel', () => {
        if (tracking || pulling) resetIndicator();
    }, { passive: true });
})();

// Selección múltiple mediante long-press + barra de acciones en lote
window.DailyDocketSelection = (() => {
    const selected = new Set();
    let historyPushed = false;

    const bar = document.createElement('div');
    bar.id = 'bulk-action-bar';
    bar.className = 'bulk-action-bar';
    bar.innerHTML = `
      <div class="bulk-bar-top">
        <span class="bulk-count"></span>
        <div class="bulk-top-btns">
          <button type="button" class="bulk-link-btn" data-bulk="all">Todas</button>
          <button type="button" class="bulk-link-btn" data-bulk="cancel">Cancelar</button>
        </div>
      </div>
      <div class="bulk-actions-row">
        <button type="button" class="bulk-btn" data-bulk="complete">✓ Completar</button>
        <button type="button" class="bulk-btn" data-bulk="tomorrow">Mañana</button>
        <button type="button" class="bulk-btn" data-bulk="move">Mover</button>
        <button type="button" class="bulk-btn danger" data-bulk="delete">Eliminar</button>
      </div>
      <div class="bulk-ws-picker"></div>
    `;
    document.body.appendChild(bar);

    const countEl = bar.querySelector('.bulk-count');
    const moveBtn = bar.querySelector('[data-bulk="move"]');
    const wsPicker = bar.querySelector('.bulk-ws-picker');

    function syncDOM() {
        const validIds = new Set([...openTasks, ...closedTasks].map(t => t.id));
        for (const id of [...selected]) {
            if (!validIds.has(id)) selected.delete(id);
        }

        document.querySelectorAll('task-list').forEach(el => {
            const id = Number(el.getAttribute('id'));
            if (selected.has(id)) el.setAttribute('bulk-selected', '');
            else el.removeAttribute('bulk-selected');
        });

        const n = selected.size;
        const active = n > 0;
        bar.classList.toggle('visible', active);
        document.body.classList.toggle('has-bulk-selection', active);

        if (active) {
            countEl.textContent = `${n} ${n === 1 ? 'tarea seleccionada' : 'tareas seleccionadas'}`;
            moveBtn.style.display = getWorkspaces().length > 1 ? '' : 'none';
            if (!historyPushed) {
                historyPushed = true;
                window.DailyDocketHistory?.push('bulk-selection', () => clear(true));
            }
        } else {
            wsPicker.classList.remove('visible');
            if (historyPushed) {
                historyPushed = false;
                window.DailyDocketHistory?.pop('bulk-selection');
            }
        }
    }

    function clear(fromPopState = false) {
        selected.clear();
        wsPicker.classList.remove('visible');
        if (fromPopState) historyPushed = false;
        syncDOM();
    }

    function toggle(id) {
        if (selected.has(id)) selected.delete(id);
        else selected.add(id);
        syncDOM();
    }

    bar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bulk]');
        if (!btn) return;
        const action = btn.dataset.bulk;
        const ids = [...selected];

        if (action === 'cancel') {
            clear();
            return;
        }
        if (action === 'all') {
            document.querySelectorAll('#open task-list').forEach(el => {
                const id = Number(el.getAttribute('id'));
                if (!Number.isNaN(id)) selected.add(id);
            });
            syncDOM();
            return;
        }
        if (!ids.length) return;

        if (action === 'complete') {
            const snapOpen = JSON.parse(JSON.stringify(openTasks));
            const snapClosed = JSON.parse(JSON.stringify(closedTasks));
            ids.forEach(id => {
                const t = getTask(id);
                if (t) changeStateTask(id);
            });
            clear();
            saveTasksToLocalStorage();
            window.vibrateFeedback?.(14);
            showToast(`${ids.length} ${ids.length === 1 ? 'tarea actualizada' : 'tareas actualizadas'}`, {
                actionLabel: 'Deshacer',
                onAction: () => {
                    openTasks = snapOpen;
                    closedTasks = snapClosed;
                    saveTasksToLocalStorage();
                }
            });
            return;
        }

        if (action === 'tomorrow') {
            const tomorrow = getDateAfterDays(1);
            ids.forEach(id => {
                const t = getTask(id);
                if (t) t.due = tomorrow;
            });
            clear();
            saveTasksToLocalStorage();
            window.vibrateFeedback?.(10);
            showToast(`${ids.length} ${ids.length === 1 ? 'tarea pospuesta' : 'tareas pospuestas'} a mañana`);
            return;
        }

        if (action === 'move') {
            const others = getWorkspaces().filter(w => w !== getCurrentWorkspace());
            if (!others.length) return;
            wsPicker.innerHTML = '';
            others.forEach(ws => {
                const chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'bulk-ws-chip';
                const dot = document.createElement('span');
                dot.className = 'bulk-ws-dot';
                dot.style.backgroundColor = getWorkspaceColor(ws);
                chip.append(dot, document.createTextNode(ws));
                chip.addEventListener('click', () => {
                    ids.forEach(id => {
                        const t = getTask(id);
                        if (t) t.workspace = ws;
                    });
                    clear();
                    saveTasksToLocalStorage();
                    window.vibrateFeedback?.(10);
                    showToast(`${ids.length} ${ids.length === 1 ? 'tarea movida' : 'tareas movidas'} a "${ws}"`);
                });
                wsPicker.appendChild(chip);
            });
            wsPicker.classList.toggle('visible');
            return;
        }

        if (action === 'delete') {
            const fakeTask = { text: `${ids.length} ${ids.length === 1 ? 'tarea seleccionada' : 'tareas seleccionadas'}` };
            showDeleteTaskConfirm(fakeTask, () => {
                const snapOpen = JSON.parse(JSON.stringify(openTasks));
                const snapClosed = JSON.parse(JSON.stringify(closedTasks));
                ids.forEach(id => {
                    removeOpenTask(id);
                    removeClosedTask(id);
                });
                clear();
                saveTasksToLocalStorage();
                window.vibrateFeedback?.(16);
                showToast(`${ids.length} ${ids.length === 1 ? 'tarea eliminada' : 'tareas eliminadas'}`, {
                    actionLabel: 'Deshacer',
                    onAction: () => {
                        openTasks = snapOpen;
                        closedTasks = snapClosed;
                        saveTasksToLocalStorage();
                    }
                });
            });
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && selected.size > 0) {
            e.preventDefault();
            clear();
        }
    });

    document.addEventListener('workspace-changed', () => {
        if (selected.size > 0) clear();
    });

    return {
        isActive: () => selected.size > 0,
        toggle,
        clear,
        syncDOM
    };
})();

// Sincronizar altura exacta y elevación al hacer scroll en la cabecera fija en móvil
(() => {
    const topBar = document.querySelector('.top-sticky-bar');
    if (!topBar) return;
    const syncTopOffset = () => {
        if (window.innerWidth <= 768) {
            document.documentElement.style.setProperty('--mobile-top-offset', `${topBar.offsetHeight}px`);
        } else {
            document.documentElement.style.removeProperty('--mobile-top-offset');
        }
    };
    const syncScrollShadow = () => {
        topBar.classList.toggle('is-scrolled', window.scrollY > 4);
    };
    syncTopOffset();
    syncScrollShadow();
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(syncTopOffset).observe(topBar);
    }
    window.addEventListener('resize', syncTopOffset);
    window.addEventListener('scroll', syncScrollShadow, { passive: true });
})();
