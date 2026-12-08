// Obtiene las tareas desde el localStorage (si existen)
const DEFAULT_WORKSPACE = 'Default';
let openTasks = JSON.parse(localStorage.getItem('openTasks')) || [];
let closedTasks = JSON.parse(localStorage.getItem('closedTasks')) || [];

window.isCoarsePointer = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

window.vibrateFeedback = (pattern = 10) => {
    if (window.DailyDocketPrefs && window.DailyDocketPrefs.get().haptics === false) {
        return;
    }
    if (navigator.vibrate) {
        try {
            navigator.vibrate(pattern);
        } catch (e) {}
    }
};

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
        document.dispatchEvent(new CustomEvent('toast-message', {
            detail: 'DailyDocket instalada'
        }));
        return true;
    }
    return false;
};

window.addEventListener('appinstalled', () => {
    window.DailyDocketInstallPrompt = null;
    document.dispatchEvent(new CustomEvent('toast-message', {
        detail: 'DailyDocket instalada'
    }));
});

if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
}

const syncOfflineStatus = (notify = false) => {
    const isOffline = !navigator.onLine;
    document.body.classList.toggle('is-offline', isOffline);
    if (notify) {
        document.dispatchEvent(new CustomEvent('toast-message', {
            detail: isOffline
                ? 'Sin conexión — tus datos se guardan en local'
                : 'Conexión recuperada'
        }));
    }
};
syncOfflineStatus(false);
window.addEventListener('offline', () => syncOfflineStatus(true));
window.addEventListener('online', () => syncOfflineStatus(true));

window.DailyDocketHistory = (() => {
    const stack = [];
    let ignoringPop = 0;

    window.addEventListener('popstate', () => {
        if (ignoringPop > 0) {
            ignoringPop--;
            return;
        }
        if (stack.length > 0) {
            const entry = stack.pop();
            if (entry && typeof entry.onBack === 'function') {
                entry.onBack();
            }
        }
    });

    return {
        push(key, onBack) {
            if (!key) return;
            if (stack.length > 0 && stack[stack.length - 1].key === key) {
                stack[stack.length - 1].onBack = onBack;
                return;
            }
            stack.push({ key, onBack });
            try {
                history.pushState({ ddModal: key }, '');
            } catch (e) {
                // Ignore history errors in restricted contexts
            }
        },
        pop(key) {
            let index = -1;
            for (let i = stack.length - 1; i >= 0; i--) {
                if (stack[i].key === key) {
                    index = i;
                    break;
                }
            }
            if (index === -1) return;
            stack.splice(index, 1);
            ignoringPop++;
            try {
                history.back();
            } catch (e) {
                ignoringPop = Math.max(0, ignoringPop - 1);
            }
        }
    };
})();

function getWorkspaces() {
    let stored = [];
    try {
        stored = JSON.parse(localStorage.getItem('workspaces')) || [];
    } catch (e) {
        stored = [];
    }
    if (!Array.isArray(stored)) stored = [];
    const cleaned = stored
        .map(w => (typeof w === 'string' ? w.trim() : ''))
        .filter(w => w && w !== DEFAULT_WORKSPACE);
    const unique = Array.from(new Set(cleaned));
    return [DEFAULT_WORKSPACE, ...unique];
}

function saveWorkspaces(workspaces) {
    const cleaned = workspaces
        .map(w => (typeof w === 'string' ? w.trim() : ''))
        .filter(w => w && w !== DEFAULT_WORKSPACE);
    const normalized = [DEFAULT_WORKSPACE, ...Array.from(new Set(cleaned))];
    localStorage.setItem('workspaces', JSON.stringify(normalized));
    document.dispatchEvent(new CustomEvent('workspaces-updated', { detail: { workspaces: normalized } }));
    return normalized;
}

function getCurrentWorkspace() {
    const current = localStorage.getItem('current-workspace') || DEFAULT_WORKSPACE;
    const list = getWorkspaces();
    return list.includes(current) ? current : DEFAULT_WORKSPACE;
}

function updateWorkspaceIndicator(workspace) {
    const label = document.getElementById('current-workspace-label');
    if (label) {
        label.textContent = workspace;
    }
}

function setCurrentWorkspace(name) {
    const list = getWorkspaces();
    const target = list.includes(name) ? name : DEFAULT_WORKSPACE;
    localStorage.setItem('current-workspace', target);
    updateWorkspaceIndicator(target);
    createTasks();
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'workspace-switch' }));
    document.dispatchEvent(new CustomEvent('workspace-changed', { detail: { workspace: target } }));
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
    if (!newName) {
        return { ok: false, reason: 'El nombre no puede estar vacío' };
    }
    const list = getWorkspaces();
    if (list.some(w => w.toLowerCase() === newName.toLowerCase() && w !== oldName)) {
        return { ok: false, reason: `El workspace "${newName}" ya existe` };
    }

    const updatedList = list.map(w => (w === oldName ? newName : w));
    saveWorkspaces(updatedList);

    openTasks = openTasks.map(task =>
        (task.workspace || DEFAULT_WORKSPACE) === oldName ? { ...task, workspace: newName } : task
    );
    closedTasks = closedTasks.map(task =>
        (task.workspace || DEFAULT_WORKSPACE) === oldName ? { ...task, workspace: newName } : task
    );
    localStorage.setItem('openTasks', JSON.stringify(openTasks));
    localStorage.setItem('closedTasks', JSON.stringify(closedTasks));

    const stickyNotes = JSON.parse(localStorage.getItem('stickyNotes')) || [];
    const updatedStickies = stickyNotes.map(sticky =>
        (sticky.workspace || DEFAULT_WORKSPACE) === oldName ? { ...sticky, workspace: newName } : sticky
    );
    localStorage.setItem('stickyNotes', JSON.stringify(updatedStickies));

    if (getCurrentWorkspace() === oldName || localStorage.getItem('current-workspace') === oldName) {
        localStorage.setItem('current-workspace', newName);
    }

    const active = getCurrentWorkspace();
    updateWorkspaceIndicator(active);
    createTasks();
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'workspace-rename' }));
    document.dispatchEvent(new CustomEvent('workspace-changed', { detail: { workspace: active } }));
    return { ok: true, workspace: newName };
}

function deleteWorkspaceItem(name) {
    if (!name || name === DEFAULT_WORKSPACE) {
        return { ok: false, reason: 'No se puede eliminar el workspace Default' };
    }
    const list = getWorkspaces().filter(w => w !== name);
    saveWorkspaces(list);

    openTasks = openTasks.filter(task => (task.workspace || DEFAULT_WORKSPACE) !== name);
    closedTasks = closedTasks.filter(task => (task.workspace || DEFAULT_WORKSPACE) !== name);
    localStorage.setItem('openTasks', JSON.stringify(openTasks));
    localStorage.setItem('closedTasks', JSON.stringify(closedTasks));

    const stickyNotes = JSON.parse(localStorage.getItem('stickyNotes')) || [];
    const remainingStickies = stickyNotes.filter(sticky => (sticky.workspace || DEFAULT_WORKSPACE) !== name);
    localStorage.setItem('stickyNotes', JSON.stringify(remainingStickies));

    const nextActive = localStorage.getItem('current-workspace') === name ? DEFAULT_WORKSPACE : getCurrentWorkspace();
    localStorage.setItem('current-workspace', nextActive);
    updateWorkspaceIndicator(nextActive);
    createTasks();
    document.dispatchEvent(new CustomEvent('updated-storage', { detail: 'workspace-delete' }));
    document.dispatchEvent(new CustomEvent('workspace-changed', { detail: { workspace: nextActive } }));
    return { ok: true, workspace: nextActive };
}

const createTasks = () => {
    document.querySelector('.open').innerHTML = '';

    let openTasks = JSON.parse(localStorage.getItem('openTasks')) || [];
    let closedTasks = JSON.parse(localStorage.getItem('closedTasks')) || [];
    const workspace = getCurrentWorkspace();
    updateWorkspaceIndicator(workspace);

    const openFiltered = openTasks.filter(task => (task.workspace || DEFAULT_WORKSPACE) === workspace);
    openFiltered.forEach(task => {
        const taskList = document.createElement('task-list');
        taskList.shadowRoot.querySelector('input').checked = task.completed;
        taskList.setAttribute('id', task.id);
        taskList.setAttribute('raw', task.raw);
        taskList.setAttribute('text', task.text);
        const title = document.createElement('span');
        title.setAttribute('slot', 'title');
        title.innerHTML = task.title;

        const date = document.createElement('span');
        date.setAttribute('slot', 'date');
        date.innerHTML = task.date;

        const status = document.createElement('span');
        status.setAttribute('slot', 'status');
        status.innerHTML = task.status;
        const priority = document.createElement('span');
        priority.setAttribute('slot', 'priority');
        priority.innerHTML = task.priority;
        const due = document.createElement('span');
        due.setAttribute('slot', 'due');
        due.innerHTML = task.due;
        const description = document.createElement('span');
        description.setAttribute('slot', 'description');
        description.innerHTML = task.description;


        taskList.appendChild(title);
        taskList.appendChild(description);
        taskList.appendChild(date);
        taskList.appendChild(status);
        taskList.appendChild(priority);
        taskList.appendChild(due);
        document.querySelector('.open').prepend(taskList);
    });

    document.querySelector('.closed').innerHTML = '';
    const closedFiltered = closedTasks.filter(task => (task.workspace || DEFAULT_WORKSPACE) === workspace);
    closedFiltered.forEach(task => {
        const taskList = document.createElement('task-list');
        taskList.shadowRoot.querySelector('input').checked = task.completed;
        taskList.setAttribute('id', task.id);
        taskList.setAttribute('raw', task.raw);
        taskList.setAttribute('text', task.text);
        const title = document.createElement('span');
        title.setAttribute('slot', 'title');
        title.innerHTML = task.title;
        const date = document.createElement('span');
        date.setAttribute('slot', 'date');
        date.innerHTML = task.date;
        const status = document.createElement('span');
        status.setAttribute('slot', 'status');
        status.innerHTML = task.status ?? 'null';
        const priority = document.createElement('span');
        priority.setAttribute('slot', 'priority');
        priority.innerHTML = task.priority ?? 'null';
        const due = document.createElement('span');
        due.setAttribute('slot', 'due');
        due.innerHTML = task.due ?? '';
        const description = document.createElement('span');
        description.setAttribute('slot', 'description');
        description.innerHTML = task.description ?? '';

        taskList.appendChild(title);
        taskList.appendChild(description);
        taskList.appendChild(date);
        taskList.appendChild(status);
        taskList.appendChild(priority);
        taskList.appendChild(due);
        document.querySelector('.closed').prepend(taskList);
    });


    const stickyNotescontainer = document.querySelector('.sticky-notes');
    let stickyNotes = JSON.parse(localStorage.getItem('stickyNotes')) || [];
    stickyNotescontainer.innerHTML = '';
    const stickyFiltered = stickyNotes.filter(sticky => (sticky.workspace || DEFAULT_WORKSPACE) === workspace);
    stickyFiltered.forEach(sticky => {
        const stickyNote = document.createElement('sticky-note');
        stickyNote.setAttribute('id', sticky.id);
        stickyNote.setAttribute('x', sticky.x);
        stickyNote.setAttribute('y', sticky.y);
        stickyNote.setAttribute('content', sticky.content);
        stickyNote.setAttribute('workspace', sticky.workspace || DEFAULT_WORKSPACE);
        stickyNotescontainer.appendChild(stickyNote);
    });
}
createTasks();
document.dispatchEvent(new CustomEvent('workspaces-updated'));

// Restaurar widgets persistidos
if (localStorage.getItem('clock-visible') === 'true') {
    const widgetsContainer = document.querySelector('.widgets');
    if (widgetsContainer && !widgetsContainer.querySelector('digital-clock')) {
        widgetsContainer.appendChild(document.createElement('digital-clock'));
    }
}

// Manejar accesos directos de PWA (?action=new|calendar|workspaces)
(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    if (!action) return;

    requestAnimationFrame(() => {
        if (action === 'new') {
            const inputComponent = document.querySelector('input-text');
            const inputEl = inputComponent?.input || inputComponent?.shadowRoot?.querySelector('input');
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

async function copyTextToClipboard(text) {
    if (text === undefined || text === null) return;
    const value = String(text);
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(value);
            return;
        } catch (err) {
            // Fallback si el navegador bloquea el acceso a Clipboard API
        }
    }
    const tempElement = document.createElement("textarea");
    tempElement.value = value;
    tempElement.setAttribute("readonly", "");
    tempElement.style.position = "fixed";
    tempElement.style.left = "-9999px";
    document.body.appendChild(tempElement);
    tempElement.select();
    document.execCommand("copy");
    document.body.removeChild(tempElement);
}

// Función para guardar las tareas en el localStorage
const saveTasksToLocalStorage = () => {
    localStorage.setItem('openTasks', JSON.stringify(openTasks));
    localStorage.setItem('closedTasks', JSON.stringify(closedTasks));
    const event = new CustomEvent('updated-storage', {
        detail: 'updates'
    });
    document.dispatchEvent(event);
    createTasks();
};

const rewriteTasksToLocalStorage = (nextOpenTasks, nextClosedTasks, nextStickyNotes, nextWorkspaces) => {
    openTasks = Array.isArray(nextOpenTasks) ? nextOpenTasks : [];
    closedTasks = Array.isArray(nextClosedTasks) ? nextClosedTasks : [];
    const stickies = Array.isArray(nextStickyNotes) ? nextStickyNotes : [];
    localStorage.setItem('openTasks', JSON.stringify(openTasks));
    localStorage.setItem('closedTasks', JSON.stringify(closedTasks));
    localStorage.setItem('stickyNotes', JSON.stringify(stickies));
    if (Array.isArray(nextWorkspaces)) {
        saveWorkspaces(nextWorkspaces);
    }
    const event = new CustomEvent('updated-storage', {
        detail: 'updates'
    });
    document.dispatchEvent(event);
    createTasks();
};

const changeStateTask = (id, state) => {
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
}

// Función para agregar una nueva tarea abierta
const addOpenTask = (title, raw, text, date, id) => {
    openTasks.push({ title, raw, text, date, id, completed: false, closed: null, status: null, description: null, due: null, priority: null, workspace: getCurrentWorkspace() });
    logTaskEvent('TO_OPEN', id)
    // saveTasksToLocalStorage();
};
// this.editing, htmlToShow, inputText, onlyText, date.innerHTML
const editTask = (id, title, raw, text, date) => {
    const task = getTask(id);
    task.title = title;
    task.raw = raw;
    task.text = text;
    task.date = date;
    saveTasksToLocalStorage();
}

const getTaskDescription = (id) => {
    const task = getTask(id);
    return task.description;
}

const editDescription = (id, description, skipRender = false) => {
    const task = getTask(id);
    if (!task) return;
    task.description = description;
    if (skipRender) {
        localStorage.setItem('openTasks', JSON.stringify(openTasks));
        localStorage.setItem('closedTasks', JSON.stringify(closedTasks));
    } else {
        saveTasksToLocalStorage();
    }
}

const taskEditDue = (id, value) => {
    const task = getTask(id);
    task.due = value;
    saveTasksToLocalStorage();
}

const changeTaskStatus = (id, status) => {
    const task = getTask(id);
    task.status = status;
    saveTasksToLocalStorage();
}
const changeTaskPriority = (id, priority) => {
    const task = getTask(id);
    task.priority = priority;
    saveTasksToLocalStorage();
}

const createOpenTask = (title, raw, text, date, id) => {
    openTasks.push({ title, raw, text, date, id, completed: false, closed: null, status: null, description: null, due: null, priority: null, workspace: getCurrentWorkspace() });
    logTaskEvent('CREATE', id)
    // saveTasksToLocalStorage();
};

// Función para agregar una nueva tarea cerrada
const addClosedTask = (title, raw, text, date, id) => {
    closedTasks.push({ title, raw, text, date, id, completed: true, closed: new Date().toLocaleDateString('es-ES'), status: null, description: null, due: null, priority: null, workspace: getCurrentWorkspace() });
    logTaskEvent('TO_CLOSE', id)
    // saveTasksToLocalStorage();
};

// Función para eliminar una tarea abierta
const removeOpenTask = (id) => {
    openTasks = openTasks.filter(task => task.id !== id);
    // saveTasksToLocalStorage();
};

// Función para eliminar una tarea cerrada
const removeClosedTask = (id) => {
    closedTasks = closedTasks.filter(task => task.id !== id);
    // saveTasksToLocalStorage();
};

const removeAllTasks = () => {
    openTasks = [];
    closedTasks = [];
    saveTasksToLocalStorage();
}

const removeWorkspaceTasks = (workspace = getCurrentWorkspace()) => {
    openTasks = openTasks.filter(task => (task.workspace || DEFAULT_WORKSPACE) !== workspace);
    closedTasks = closedTasks.filter(task => (task.workspace || DEFAULT_WORKSPACE) !== workspace);
    const stickyNotes = JSON.parse(localStorage.getItem('stickyNotes')) || [];
    const remainingStickies = stickyNotes.filter(sticky => (sticky.workspace || DEFAULT_WORKSPACE) !== workspace);
    localStorage.setItem('stickyNotes', JSON.stringify(remainingStickies));
    saveTasksToLocalStorage();
}

function getTask(id) {
    return openTasks.find(task => task.id === id) || closedTasks.find(task => task.id === id);
}

function getText(id) {
    const task = openTasks.find(task => task.id === id) || closedTasks.find(task => task.id === id);
    return task.text;
}

function getRaw(id) {
    const task = openTasks.find(task => task.id === id) || closedTasks.find(task => task.id === id);
    return task.raw;
}


function Event(type, task, timestamp) {
    this.type = type;
    this.task = task;
    this.timestamp = timestamp;
}

// Define una función para registrar eventos de las tareas
function logTaskEvent(eventType, task) {
    const timestamp = new Date().toISOString();
    const event = new Event(eventType, task, timestamp);
    const events = JSON.parse(localStorage.getItem('taskEvents')) || [];
    events.push(event);
    localStorage.setItem('taskEvents', JSON.stringify(events));
}