class TaskList extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: "open" });

    const template = `<style>
  :host {
    box-sizing: border-box;
    display: block;
  }

  .task-swipe-wrap {
    position: relative;
    overflow: hidden;
    border-radius: var(--radius-sm, 8px);
  }

  .swipe-bg {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 14px;
    font-size: 12px;
    font-weight: 600;
    border-radius: var(--radius-sm, 8px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.12s ease, background-color 0.15s ease;
    z-index: 1;
  }

  .swipe-bg.swipe-right {
    opacity: 1;
    background-color: rgba(16, 185, 129, 0.13);
    color: #059669;
    box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.24);
  }

  .swipe-bg.swipe-right.swipe-ready {
    background-color: rgba(16, 185, 129, 0.22);
    box-shadow: inset 0 0 0 1px rgba(16, 185, 129, 0.38);
  }

  .swipe-bg.swipe-left {
    opacity: 1;
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #dc2626);
    box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.22);
  }

  .swipe-bg.swipe-left.swipe-ready {
    background-color: rgba(239, 68, 68, 0.22);
    box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.36);
  }

  @media (prefers-color-scheme: dark) {
    .swipe-bg.swipe-right {
      color: #34d399;
      background-color: rgba(16, 185, 129, 0.16);
    }
    .swipe-bg.swipe-right.swipe-ready {
      background-color: rgba(16, 185, 129, 0.26);
    }
  }

  .swipe-hint-left,
  .swipe-hint-right {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    opacity: 0;
    transition: opacity 0.12s ease, transform 0.12s ease;
  }

  .swipe-bg.swipe-right .swipe-hint-left {
    opacity: 0.85;
  }

  .swipe-bg.swipe-right.swipe-ready .swipe-hint-left {
    opacity: 1;
    transform: scale(1.04);
  }

  .swipe-bg.swipe-left .swipe-hint-right {
    opacity: 0.85;
  }

  .swipe-bg.swipe-left.swipe-ready .swipe-hint-right {
    opacity: 1;
    transform: scale(1.04);
  }

  .task {
    display: flex;
    align-items: center;
    gap: .5rem;
    border-radius: var(--radius-sm, 8px);
    padding: 2px .5rem;
    transition: background-color 0.2s ease, opacity 0.15s ease;
    background-color: var(--surface-page, #f8fafc);
    position: relative;
    z-index: 2;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }

  .task.dragging {
    opacity: 0.45;
  }

  .task.drag-over {
    box-shadow: inset 0 2px 0 0 var(--accent, #2563eb);
    background-color: var(--accent-soft, rgba(37, 99, 235, 0.08));
  }

  :host([bulk-selected]) .task {
    background-color: var(--accent-soft, #eff6ff);
    box-shadow: inset 0 0 0 1.5px var(--accent, #2563eb);
  }

  .task::before {
    content: "";
    position: absolute;
    left: 2%;
    top: -1px;
    height: 1px;
    width: 96%;
    z-index: 1;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
  }

  .task-text {
    color: var(--text-secondary, #374151);
    flex: 1;
    font-size: var(--task-font-size, 1rem);
    padding: .5rem 0;
    word-wrap: break-word;
    min-width: 0;
  }

  .task-badges {
    display: none;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .task-badge {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 20px;
    padding: 0 6px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-muted, #6b7280);
    font-size: 10px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .task-badge--done {
    color: #16a34a;
    border-color: rgba(22, 163, 74, 0.3);
    background-color: rgba(22, 163, 74, 0.08);
  }

  .task-badge--recurrence {
    font-size: 11px;
    padding: 0 5px;
    color: var(--accent, #2563eb);
    border-color: var(--border-color, #e5e7eb);
    background-color: var(--accent-soft, rgba(37, 99, 235, 0.08));
  }

  .task-date {
    opacity: 0;
    font-size: 11px;
    color: var(--text-muted, #6b7280);
    white-space: nowrap;
    transition: opacity 0.2s ease;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    pointer-events: none;
  }

  .task:hover {
    background-color: var(--surface-subtle, #f3f4f6);
  }

  @media (hover: hover) {
    .task:hover .task-date {
      opacity: 1;
    }
  }

  @media (hover: none), (pointer: coarse) {
    .task-date {
      display: none;
    }
  }

  input[type="checkbox"] {
    display: none;
  }

  label[for="myCheckbox"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    margin: -4px -4px -4px -6px;
    flex-shrink: 0;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  label[for="myCheckbox"]::after {
    content: "";
    display: block;
    width: 17px;
    height: 17px;
    background-color: var(--surface-card, #ffffff);
    border-radius: 5px;
    border: 1.5px solid var(--border-color, #d1d5db);
    box-sizing: border-box;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  label[for="myCheckbox"]:hover::after {
    border-color: var(--accent, #2563eb);
  }

  input[type="checkbox"]:checked+label::after {
    background-color: var(--text-muted, #6b7280);
    border-color: var(--text-muted, #6b7280);
    background-image: url("check.svg");
  }

  input[type="checkbox"]:checked:hover+label::after {
    border-color: var(--text-secondary, #374151);
    background-image: url("check.svg");
  }

  .task-menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm, 8px);
    background: transparent;
    color: var(--text-muted, #6b7280);
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 0.2s ease, background-color 0.15s ease, color 0.15s ease;
  }

  .task-menu-btn:hover,
  .task-menu-btn:focus-visible {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  @media (hover: hover) {
    .task-menu-btn {
      opacity: 0.35;
    }

    .task:hover .task-menu-btn,
    .task-menu-btn:focus-visible {
      opacity: 1;
    }
  }

  @media (hover: none), (pointer: coarse) {
    .task-menu-btn {
      opacity: 1;
      min-width: 36px;
      min-height: 36px;
      width: 36px;
      height: 36px;
    }
  }

  .task-priority {
    color: var(--text-secondary, #374151);
  }

  .task-status {
    display: flex;
    justify-content: center;
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-muted, #6b7280);
    font-size: 10px;
    font-weight: 500;
    align-items: center;
    gap: 4px;
    height: 20px;
    padding: 0 7px 0 5px;
    flex-shrink: 0;
    border-radius: 999px;
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .task-status-desc {
    line-height: 1;
    display: flex;
    align-items: center;
  }

  .point {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    border-radius: 50%;
  }

  .yellow { background: #eab308; }
  .green { background: #16a34a; }
  .red { background: #ef4444; }
  .blue { background: #2563eb; }
</style>

<div class="task-swipe-wrap">
  <div class="swipe-bg" aria-hidden="true">
    <span class="swipe-hint-left">✓ Completar</span>
    <span class="swipe-hint-right">Eliminar ✕</span>
  </div>
  <div class="task" id="">
    <input type="checkbox" id="myCheckbox">
    <label for="myCheckbox"></label>
    <div name="priority" class="task-priority" style="visibility: hidden"></div>
    <slot name="priority" style="display: none"></slot>
    <div class="task-text">
      <slot name="title"></slot>
    </div>
    <slot name="status" style="display: none"></slot>
    <slot name="due" style="display: none"></slot>
    <slot name="description" style="display: none"></slot>
    <div class="task-badges"></div>
    <div class="task-date">
      <slot name="date"></slot>
    </div>
    <div name="status" style="display: none" class="task-status"></div>
    <button type="button" class="task-menu-btn" aria-label="Opciones de tarea">⋮</button>
  </div>
</div>`;
    shadowRoot.innerHTML = template;

    const task = shadowRoot.querySelector('.task');
    const swipeBg = shadowRoot.querySelector('.swipe-bg');
    const swipeHintLeft = shadowRoot.querySelector('.swipe-hint-left');
    const checkbox = shadowRoot.querySelector("input[type='checkbox']");
    this._justSwiped = false;
    this._justLongPressed = false;

    task.addEventListener('click', (e) => {
      if (this._justSwiped || this._justLongPressed) return;
      if (window.DailyDocketSelection?.isActive()) {
        e.preventDefault();
        e.stopPropagation();
        window.DailyDocketSelection.toggle(this.taskId);
        return;
      }
      const path = e.composedPath();

      const tagEl = path.find(el => el instanceof HTMLElement && el.classList && el.classList.contains('task-tag'));
      if (tagEl) {
        e.stopPropagation();
        const tag = (tagEl.dataset.tag || tagEl.textContent || '').trim().toLowerCase();
        if (tag && typeof setTaskFilter === 'function') {
          setTaskFilter({ tag });
        }
        return;
      }

      const isInteractive = path.some(el =>
        el instanceof HTMLElement &&
        (el.id === 'myCheckbox' || el.getAttribute('for') === 'myCheckbox' || el.tagName === 'A' || el.tagName === 'POPUP-INFO' || el.tagName === 'BUTTON' || el.classList.contains('task-menu-btn'))
      );
      if (isInteractive) return;
      const taskData = getTask(this.taskId);
      if (!taskData) return;
      document.dispatchEvent(new CustomEvent('detail-message', { detail: taskData }));
    });

    // Desktop Drag & Drop reordering (open tasks only)
    task.addEventListener('dragstart', (e) => {
      if (checkbox.checked) {
        e.preventDefault();
        return;
      }
      window.__ddDraggedTaskId = this.taskId;
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(this.taskId));
      }
      task.classList.add('dragging');
    });

    task.addEventListener('dragover', (e) => {
      if (checkbox.checked) return;
      if (window.__ddDraggedTaskId == null || window.__ddDraggedTaskId === this.taskId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      task.classList.add('drag-over');
    });

    task.addEventListener('dragleave', () => {
      task.classList.remove('drag-over');
    });

    task.addEventListener('drop', (e) => {
      if (checkbox.checked) return;
      e.preventDefault();
      task.classList.remove('drag-over');
      const rawId = window.__ddDraggedTaskId ?? Number(e.dataTransfer?.getData('text/plain'));
      window.__ddDraggedTaskId = null;
      if (rawId != null && !Number.isNaN(rawId) && rawId !== this.taskId) {
        reorderOpenTask(rawId, this.taskId);
      }
    });

    task.addEventListener('dragend', () => {
      task.classList.remove('dragging', 'drag-over');
      window.__ddDraggedTaskId = null;
    });

    // Mobile touch swipe gestures & long-press multi-select (preserves vertical scrolling)
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeAxis = null;
    let swipeDx = 0;
    let longPressTimer = null;

    const clearLongPress = () => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    };

    const resetSwipe = () => {
      task.style.transition = 'transform 0.2s ease';
      task.style.transform = '';
      swipeBg.classList.remove('swipe-right', 'swipe-left', 'swipe-ready');
      swipeAxis = null;
      swipeDx = 0;
    };

    task.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      swipeAxis = null;
      swipeDx = 0;
      swipeHintLeft.textContent = checkbox.checked ? '↺ Reabrir' : '✓ Completar';

      clearLongPress();
      const path = e.composedPath ? e.composedPath() : [];
      const onControl = path.some(el => el instanceof HTMLElement && (
        el.id === 'myCheckbox' || el.getAttribute('for') === 'myCheckbox' || el.tagName === 'BUTTON' || el.tagName === 'A'
      ));
      if (!onControl) {
        longPressTimer = setTimeout(() => {
          longPressTimer = null;
          this._justLongPressed = true;
          setTimeout(() => { this._justLongPressed = false; }, 350);
          window.vibrateFeedback?.(18);
          window.DailyDocketSelection?.toggle(this.taskId);
        }, 450);
      }
    }, { passive: true });

    task.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        clearLongPress();
      }

      if (window.DailyDocketSelection?.isActive()) return;

      if (swipeAxis === null) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          swipeAxis = 'y';
          return;
        }
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          swipeAxis = 'x';
        } else {
          return;
        }
      }

      if (swipeAxis !== 'x') return;
      e.preventDefault();

      swipeDx = Math.max(-96, Math.min(96, dx));
      task.style.transition = 'none';
      task.style.transform = `translateX(${swipeDx}px)`;

      swipeBg.classList.toggle('swipe-right', swipeDx > 0);
      swipeBg.classList.toggle('swipe-left', swipeDx < 0);
      swipeBg.classList.toggle('swipe-ready', Math.abs(swipeDx) >= 72);
    }, { passive: false });

    task.addEventListener('touchend', () => {
      clearLongPress();
      if (swipeAxis !== 'x') {
        swipeAxis = null;
        return;
      }
      const finalDx = swipeDx;
      this._justSwiped = true;
      setTimeout(() => { this._justSwiped = false; }, 250);
      resetSwipe();

      if (finalDx >= 72) {
        window.vibrateFeedback?.(15);
        toggleTaskWithUndo(this.taskId);
      } else if (finalDx <= -72) {
        window.vibrateFeedback?.(20);
        deleteTaskWithUndo(this.taskId);
      }
    });

    task.addEventListener('touchcancel', () => {
      clearLongPress();
      if (swipeAxis === 'x') resetSwipe();
      swipeAxis = null;
    });

    const menuBtn = shadowRoot.querySelector('.task-menu-btn');
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      document.dispatchEvent(new CustomEvent('open-task-menu', {
        detail: { taskElement: this, x: rect.right, y: rect.bottom }
      }));
    });

    // Escuchar los cambios en el estado del checkbox
    checkbox.addEventListener('click', () => {
      window.vibrateFeedback?.(10);
      toggleTaskWithUndo(this.taskId);
    });
  }
  connectedCallback() {
    const slotText = name => this.shadowRoot.querySelector(`slot[name="${name}"]`).assignedNodes()[0]?.textContent;

    const titleNode = this.shadowRoot.querySelector('slot[name="title"]').assignedNodes()[0];
    this.taskTitle = titleNode ? titleNode.outerHTML : '';
    this.taskDate = slotText('date') || '';
    this.taskId = Number(this.getAttribute('id'));
    this.taskRaw = this.getAttribute('raw');
    this.taskText = this.getAttribute('text');
    this.taskStatus = slotText('status');
    this.taskPriority = slotText('priority');
    this.taskDue = slotText('due');
    this.taskDescription = slotText('description');

    const taskEl = this.shadowRoot.querySelector('.task');
    const checkbox = this.shadowRoot.querySelector("input[type='checkbox']");
    if (!checkbox.checked) {
      taskEl.setAttribute('draggable', 'true');
    } else {
      taskEl.removeAttribute('draggable');
    }

    // Subtask progress & recurrence badges
    const badgesContainer = this.shadowRoot.querySelector('.task-badges');
    badgesContainer.innerHTML = '';
    const subtasksAttr = this.getAttribute('subtasks');
    const recurrenceAttr = this.getAttribute('recurrence');
    let hasBadges = false;

    if (subtasksAttr) {
      const [doneStr, totalStr] = subtasksAttr.split('/');
      const isAllDone = Number(totalStr) > 0 && Number(doneStr) === Number(totalStr);
      const pill = document.createElement('span');
      pill.className = `task-badge${isAllDone ? ' task-badge--done' : ''}`;
      pill.title = `Subtareas completadas: ${subtasksAttr}`;
      pill.textContent = `☑ ${subtasksAttr}`;
      badgesContainer.appendChild(pill);
      hasBadges = true;
    }

    if (recurrenceAttr && TASK_RECURRENCE_LABELS[recurrenceAttr]) {
      const pill = document.createElement('span');
      pill.className = 'task-badge task-badge--recurrence';
      pill.title = `Recurrente: ${TASK_RECURRENCE_LABELS[recurrenceAttr]}`;
      pill.textContent = '↻';
      badgesContainer.appendChild(pill);
      hasBadges = true;
    }

    badgesContainer.style.display = hasBadges ? 'flex' : 'none';

    const contenedor = this.shadowRoot.querySelector('div[name="status"]');
    const contenedorPriority = this.shadowRoot.querySelector('div[name="priority"]');

    const statusMeta = TASK_STATUS_META[this.taskStatus];
    if (statusMeta) {
      contenedor.style.display = 'flex';
      contenedor.innerHTML = `<div class="point ${statusMeta.color}"></div><div class="task-status-desc">${statusMeta.label}</div>`;
      this.statusContainer = contenedor.innerHTML;
    }

    if (this.taskDue && this.taskDue !== 'undefined' && this.taskDue !== 'null') {
      contenedor.style.display = 'flex';
      const { texto, dias } = calculateDateDifferenceText(new Date().toLocaleDateString('es-ES'), this.taskDue);
      const icon = ICONS.calendar(10).replace(/"/g, "'");
      contenedor.innerHTML += `<popup-info data-icon="${icon}" data-type="date" data-number-days="${dias}" data-task-id="${this.taskId}" data-text="Fecha planificada: ${this.taskDue}<div class='due-translated'>${texto}</div>"></popup-info>`;
    }

    const priorityIcon = TASK_PRIORITY_ICONS[this.taskPriority];
    if (!priorityIcon) {
      contenedorPriority.style.visibility = 'hidden';
      contenedorPriority.style.display = 'none';
      contenedorPriority.style.width = '12px';
      contenedorPriority.style.flexShrink = '0';
    } else {
      contenedorPriority.style.visibility = 'visible';
      contenedorPriority.style.width = '12px';
      contenedorPriority.innerHTML += `<popup-info data-icon="${priorityIcon}" data-number-days="2" data-text="Prioridad: ${this.taskPriority}"></popup-info>`;
    }
  }
}

const TASK_RECURRENCE_LABELS = {
  daily: 'Diaria',
  weekly: 'Semanal',
  monthly: 'Mensual'
};

const TASK_STATUS_META = {
  pending: { color: 'yellow', label: 'Pending' },
  stopped: { color: 'red', label: 'Stopped' },
  progress: { color: 'green', label: 'Progress' },
  planned: { color: 'blue', label: 'Planned' }
};

const TASK_PRIORITY_ICONS = {
  blocker: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#facc15'><path stroke-linecap='round' stroke-linejoin='round' d='M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z' /></svg>`,
  high: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#ef4444'><path stroke-linecap='round' stroke-linejoin='round' d='M4.5 12.75l7.5-7.5 7.5 7.5m-15 6l7.5-7.5 7.5 7.5' /></svg>`,
  medium: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#16a34a'><path stroke-linecap='round' stroke-linejoin='round' d='M3.75 9h16.5m-16.5 6.75h16.5' /></svg>`,
  low: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#2563eb'><path stroke-linecap='round' stroke-linejoin='round' d='M19.5 5.25l-7.5 7.5-7.5-7.5m15 6l-7.5 7.5-7.5-7.5' /></svg>`
};

customElements.define("task-list", TaskList);

const MONTH_WORDS = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];

function calculateDateDifferenceText(date1, date2) {
  const days = diffDays(date1, date2);

  if (days > 365) return { texto: 'Dentro de más de un año', dias: days };
  if (days > 60) {
    const months = Math.min(11, Math.floor((days - 1) / 30));
    return { texto: `Dentro de ${MONTH_WORDS[months]} meses`, dias: days };
  }
  if (days > 31) return { texto: 'Dentro de más de un mes', dias: days };
  if (days > 1) return { texto: `Dentro de ${days} días`, dias: days };
  if (days === 1) return { texto: 'Mañana', dias: days };
  if (days === 0) return { texto: 'Hoy', dias: days };
  if (days === -1) return { texto: 'Ayer', dias: days };
  if (days > -31) return { texto: `Hace ${-days} días`, dias: days };
  return { texto: 'Hace más de un mes', dias: days };
}
