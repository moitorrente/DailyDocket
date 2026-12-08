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
}

function notifyWorkspaceChange(workspace, reason) {
    updateWorkspaceIndicator(workspace);
    createTasks();
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: reason }));
    document.dispatchEvent(new CustomEvent('workspace-changed', { detail: { workspace } }));
}

function setCurrentWorkspace(name) {
    const target = getWorkspaces().includes(name) ? name : DEFAULT_WORKSPACE;
    localStorage.setItem('current-workspace', target);
    notifyWorkspaceChange(target, 'workspace-switch');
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

// --- Renderizado de tareas y notas ---
function createSlot(name, html) {
    const span = document.createElement('span');
    span.setAttribute('slot', name);
    span.innerHTML = html;
    return span;
}

function buildTaskElement(task) {
    const taskList = document.createElement('task-list');
    taskList.shadowRoot.querySelector('input').checked = Boolean(task.completed);
    taskList.setAttribute('id', task.id);
    taskList.setAttribute('raw', task.raw);
    taskList.setAttribute('text', task.text);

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
    readJSON('openTasks', []).filter(inWorkspace).forEach(task => {
        openContainer.prepend(buildTaskElement(task));
    });

    closedContainer.innerHTML = '';
    readJSON('closedTasks', []).filter(inWorkspace).forEach(task => {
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
};

// --- Persistencia y CRUD de tareas ---
const saveTasksToLocalStorage = () => {
    writeJSON('openTasks', openTasks);
    writeJSON('closedTasks', closedTasks);
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'updates' }));
    createTasks();
};

const rewriteTasksToLocalStorage = (nextOpenTasks, nextClosedTasks, nextStickyNotes, nextWorkspaces) => {
    openTasks = Array.isArray(nextOpenTasks) ? nextOpenTasks : [];
    closedTasks = Array.isArray(nextClosedTasks) ? nextClosedTasks : [];
    writeJSON('openTasks', openTasks);
    writeJSON('closedTasks', closedTasks);
    writeJSON('stickyNotes', Array.isArray(nextStickyNotes) ? nextStickyNotes : []);
    if (Array.isArray(nextWorkspaces)) {
        saveWorkspaces(nextWorkspaces);
    }
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'updates' }));
    createTasks();
};

function getTask(id) {
    return openTasks.find(task => task.id === id) || closedTasks.find(task => task.id === id);
}

function getText(id) {
    return getTask(id)?.text || '';
}

const createOpenTask = (title, raw, text, date, id) => {
    openTasks.push({
        title, raw, text, date, id,
        completed: false,
        closed: null,
        status: null,
        description: null,
        due: null,
        priority: null,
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
    }
};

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
            document.querySelector('sidebar-navigation')?.showSidebar();
        }
        try {
            history.replaceState({}, '', window.location.pathname);
        } catch (e) {}
    });
})();
