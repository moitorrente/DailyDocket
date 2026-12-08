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
    border-radius: var(--radius-md, 10px);
  }

  .task-swipe-wrap.touch-dragging {
    overflow: visible;
    z-index: 60;
  }

  .task.touch-lifted {
    background-color: var(--surface-card, #ffffff);
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16), 0 0 0 1px var(--border-color, #e5e7eb);
    transform: scale(1.015);
    z-index: 60;
  }

  .swipe-bg {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 16px;
    font-size: 12px;
    font-weight: 600;
    border-radius: var(--radius-md, 10px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.12s ease, background-color 0.15s ease;
    z-index: 1;
  }

  .swipe-bg.swipe-right {
    opacity: 1;
    background-color: var(--accent-soft, rgba(37, 99, 235, 0.13));
    color: var(--accent, #2563eb);
    box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.24);
  }

  .swipe-bg.swipe-right.swipe-ready {
    background-color: rgba(37, 99, 235, 0.22);
    box-shadow: inset 0 0 0 1px rgba(37, 99, 235, 0.38);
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
      color: #60a5fa;
      background-color: rgba(59, 130, 246, 0.18);
    }
    .swipe-bg.swipe-right.swipe-ready {
      background-color: rgba(59, 130, 246, 0.28);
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
    gap: 10px;
    padding: 12px 8px 12px 12px;
    border-radius: var(--radius-md, 10px);
    transition: background-color 0.18s ease, opacity 0.2s ease, transform 0.2s ease;
    background-color: var(--surface-page, #f8fafc);
    position: relative;
    z-index: 2;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
  }

  .task.has-extra {
    align-items: flex-start;
  }

  .task.completing {
    opacity: 0.25;
    transform: translateX(8px);
  }

  .task.completing label[for="myCheckbox"]::after {
    animation: check-pop 0.22s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes check-pop {
    0% { transform: scale(0.85); }
    55% { transform: scale(1.2); }
    100% { transform: scale(1); }
  }

  .task.accent-danger::after,
  .task.accent-high::after {
    content: "";
    position: absolute;
    left: 2px;
    top: 11px;
    bottom: 11px;
    width: 3px;
    border-radius: 999px;
    pointer-events: none;
  }

  .task.accent-danger::after {
    background-color: var(--danger, #ef4444);
  }

  .task.accent-high::after {
    background-color: #f97316;
  }

  .task.is-completed {
    opacity: 0.62;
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
    left: 44px;
    right: 12px;
    top: 0;
    height: 1px;
    z-index: 1;
    background-color: var(--border-subtle, #f1f5f9);
  }

  :host(:first-child) .task::before {
    display: none;
  }

  .task-main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    padding-top: 0;
  }

  .task.has-extra .task-main {
    padding-top: 1px;
  }

  .task-text {
    color: var(--text-primary, #111827);
    font-size: var(--task-font-size, 0.96rem);
    font-weight: 450;
    letter-spacing: -0.01em;
    line-height: 1.44;
    word-wrap: break-word;
    min-width: 0;
  }

  .task-preview {
    display: none;
    font-size: 12.5px;
    line-height: 1.38;
    color: var(--text-muted, #6b7280);
    margin-top: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .task-preview.visible {
    display: block;
  }

  .subtask-track {
    display: inline-block;
    width: 28px;
    height: 4px;
    border-radius: 999px;
    background-color: var(--border-color, #e5e7eb);
    overflow: hidden;
    margin-left: 2px;
  }

  .subtask-fill {
    display: block;
    height: 100%;
    border-radius: 999px;
    background-color: var(--text-secondary, #374151);
    transition: width 0.2s ease;
  }

  .task-badge--done .subtask-fill {
    background-color: var(--accent, #2563eb);
  }

  .task.is-completed .task-text {
    color: var(--text-muted, #6b7280);
  }

  .task-meta {
    display: none;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    margin-top: 5px;
  }

  .task-meta.visible {
    display: flex;
  }

  .task-badges {
    display: contents;
  }

  .task-badge {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 20px;
    padding: 0 7px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-muted, #6b7280);
    font-size: 10.5px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .task-badge--done {
    color: var(--accent, #2563eb);
    border-color: rgba(37, 99, 235, 0.28);
    background-color: var(--accent-soft, rgba(37, 99, 235, 0.1));
  }

  .task-badge--subtasks {
    cursor: pointer;
    font-family: inherit;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .task-badge--subtasks:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .sub-chev {
    display: inline-flex;
    transition: transform 0.18s ease;
    opacity: 0.7;
  }

  .task-badge--subtasks.expanded .sub-chev {
    transform: rotate(180deg);
  }

  .inline-subtasks {
    display: none;
    flex-direction: column;
    gap: 2px;
    margin-top: 8px;
    margin-left: 2px;
    padding: 2px 0 2px 12px;
    border-left: 2px solid var(--border-color, #e5e7eb);
    background: transparent;
  }

  .inline-subtasks.open {
    display: flex;
  }

  .inline-sub-row {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    padding: 5px 6px;
    margin-left: -6px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 450;
    line-height: 1.4;
    color: var(--text-primary, #111827);
    cursor: pointer;
    transition: background-color 0.14s ease, opacity 0.18s ease, color 0.18s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .inline-sub-row:hover {
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .inline-sub-row.done {
    opacity: 0.55;
    color: var(--text-muted, #6b7280);
    font-weight: 400;
  }

  .inline-sub-cb {
    appearance: none;
    -webkit-appearance: none;
    margin: 2px 0 0 0;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 1.75px solid var(--text-muted, #9ca3af);
    background-color: transparent;
    background-size: 10px 10px;
    background-position: center;
    background-repeat: no-repeat;
    cursor: pointer;
    flex-shrink: 0;
    transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.14s ease;
  }

  .inline-sub-cb:active {
    transform: scale(0.88);
  }

  .inline-sub-cb:checked {
    background-color: var(--accent, #2563eb);
    border-color: var(--accent, #2563eb);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.2L6.5 11.2L12.5 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  }

  .inline-sub-text {
    flex: 1;
    min-width: 0;
    word-break: break-word;
  }

  .inline-sub-form {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
    padding: 2px 0;
  }

  .inline-sub-input {
    flex: 1;
    min-width: 0;
    height: 28px;
    padding: 0 6px;
    margin-left: -6px;
    border: 1px solid transparent;
    border-radius: 7px;
    background-color: transparent;
    color: var(--text-primary, #111827);
    font-family: inherit;
    font-size: 12.5px;
    outline: none;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .inline-sub-input::placeholder {
    color: var(--text-muted, #9ca3af);
  }

  .inline-sub-input:focus {
    background-color: var(--surface-card, #ffffff);
    border-color: var(--border-color, #e5e7eb);
  }

  .inline-sub-btn {
    width: 26px;
    height: 26px;
    flex-shrink: 0;
    border: none;
    border-radius: 7px;
    background-color: var(--text-primary, #111827);
    color: var(--surface-card, #ffffff);
    display: none;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .inline-sub-btn.visible {
    display: inline-flex;
  }

  .inline-sub-btn:hover { opacity: 0.88; }

  @media (max-width: 768px) {
    .inline-sub-input { font-size: 15px; height: 34px; }
    .inline-sub-btn { width: 32px; height: 32px; }
    .inline-sub-row { padding: 7px 6px; font-size: 13.5px; }
  }

  .task-badge--recurrence {
    font-size: 11px;
    padding: 0 6px;
    color: var(--accent, #2563eb);
    border-color: transparent;
    background-color: var(--accent-soft, rgba(37, 99, 235, 0.08));
  }

  .task-badge--due {
    cursor: pointer;
    border-color: var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
  }

  .task-badge--due.is-today {
    background-color: var(--accent-soft, #eff6ff);
    border-color: transparent;
    color: var(--accent, #2563eb);
    font-weight: 600;
  }

  .task-badge--due.is-overdue {
    background-color: var(--danger-soft, #fee2e2);
    border-color: transparent;
    color: var(--danger, #dc2626);
    font-weight: 600;
  }

  .task-badge--blocker {
    background-color: var(--danger-soft, #fee2e2);
    border-color: transparent;
    color: var(--danger, #dc2626);
    font-weight: 600;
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
    padding-top: 5px;
    pointer-events: none;
  }

  .task:hover {
    background-color: var(--surface-subtle, #f9fafb);
  }

  @media (hover: hover) {
    .task:hover .task-date {
      opacity: 1;
    }
  }

  @media (hover: none), (pointer: coarse) {
    .task {
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    .task-date {
      display: none;
    }
  }

  #myCheckbox {
    display: none;
  }

  label[for="myCheckbox"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    margin: -4px -4px -4px -6px;
    flex-shrink: 0;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  label[for="myCheckbox"]::after {
    content: "";
    display: block;
    width: 19px;
    height: 19px;
    background-color: transparent;
    border-radius: 50%;
    border: 1.75px solid var(--text-muted, #9ca3af);
    box-sizing: border-box;
    background-size: 13px 13px;
    background-position: center;
    background-repeat: no-repeat;
    transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
  }

  .task.prio-blocker label[for="myCheckbox"]::after {
    border-color: #ef4444;
    background-color: rgba(239, 68, 68, 0.08);
  }

  .task.prio-high label[for="myCheckbox"]::after {
    border-color: #f97316;
    background-color: rgba(249, 115, 22, 0.07);
  }

  .task.prio-medium label[for="myCheckbox"]::after {
    border-color: #eab308;
    background-color: rgba(234, 179, 8, 0.07);
  }

  .task.prio-low label[for="myCheckbox"]::after {
    border-color: #3b82f6;
    background-color: rgba(59, 130, 246, 0.07);
  }

  label[for="myCheckbox"]:hover::after {
    border-color: var(--text-primary, #111827);
  }

  input[type="checkbox"]:checked+label::after {
    background-color: var(--accent, #2563eb);
    border-color: var(--accent, #2563eb);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M3.5 8.2L6.5 11.2L12.5 4.8' stroke='%23ffffff' stroke-width='2.3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  }

  input[type="checkbox"]:checked:hover+label::after {
    background-color: var(--accent-hover, #1d4ed8);
    border-color: var(--accent-hover, #1d4ed8);
  }

  .task-menu-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 30px;
    height: 30px;
    margin: -3px 0;
    padding: 0;
    border: none;
    border-radius: var(--radius-sm, 8px);
    background: transparent;
    color: var(--text-muted, #6b7280);
    font-size: 17px;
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
    opacity: 1;
  }

  @media (hover: hover) {
    .task-menu-btn {
      opacity: 0.24;
    }

    .task:hover .task-menu-btn,
    .task-menu-btn:focus-visible {
      opacity: 0.9;
    }
  }

  @media (hover: none), (pointer: coarse) {
    .task-menu-btn {
      opacity: 0.36;
      min-width: 32px;
      min-height: 32px;
      width: 32px;
      height: 32px;
    }
  }

  .task-status {
    display: none;
    justify-content: center;
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-muted, #6b7280);
    font-size: 10.5px;
    font-weight: 500;
    align-items: center;
    gap: 4px;
    height: 20px;
    padding: 0 7px 0 6px;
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
    <slot name="priority" style="display: none"></slot>
    <slot name="status" style="display: none"></slot>
    <slot name="due" style="display: none"></slot>
    <slot name="description" style="display: none"></slot>
    <div class="task-main">
      <div class="task-text">
        <slot name="title"></slot>
      </div>
      <div class="task-preview"></div>
      <div class="task-meta">
        <div name="status" class="task-status"></div>
        <div class="task-badges"></div>
      </div>
      <div class="inline-subtasks"></div>
    </div>
    <div class="task-date">
      <slot name="date"></slot>
    </div>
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
        (el.id === 'myCheckbox' || el.getAttribute('for') === 'myCheckbox' || el.tagName === 'A' || el.tagName === 'POPUP-INFO' || el.tagName === 'BUTTON' || el.tagName === 'INPUT' || el.classList.contains('task-menu-btn') || el.classList.contains('inline-subtasks'))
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

    // Mobile touch swipe gestures, long-press multi-select & touch drag-to-reorder
    const swipeWrap = shadowRoot.querySelector('.task-swipe-wrap');
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeAxis = null;
    let swipeDx = 0;
    let longPressTimer = null;
    let longPressArmed = false;
    let isTouchDragging = false;
    let dropTargetEl = null;

    const clearLongPress = () => {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    };

    const clearDropTarget = () => {
      if (dropTargetEl) {
        dropTargetEl.shadowRoot?.querySelector('.task')?.classList.remove('drag-over');
        dropTargetEl = null;
      }
    };

    const resetTouchDrag = () => {
      clearDropTarget();
      swipeWrap.classList.remove('touch-dragging');
      task.classList.remove('touch-lifted');
      task.style.transition = '';
      task.style.transform = '';
      longPressArmed = false;
      isTouchDragging = false;
    };

    const resetSwipe = () => {
      task.style.transition = 'transform 0.2s ease';
      task.style.transform = '';
      swipeBg.classList.remove('swipe-right', 'swipe-left', 'swipe-ready');
      swipeAxis = null;
      swipeDx = 0;
    };

    task.addEventListener('contextmenu', (e) => {
      if (window.isCoarsePointer?.()) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    task.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      swipeAxis = null;
      swipeDx = 0;
      longPressArmed = false;
      isTouchDragging = false;
      swipeHintLeft.textContent = checkbox.checked ? '↺ Reabrir' : '✓ Completar';

      clearLongPress();
      const path = e.composedPath ? e.composedPath() : [];
      const onControl = path.some(el => el instanceof HTMLElement && (
        el.id === 'myCheckbox' || el.getAttribute('for') === 'myCheckbox' || el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'INPUT' || el.classList.contains('inline-subtasks')
      ));
      if (!onControl && !window.DailyDocketSelection?.isActive()) {
        longPressTimer = setTimeout(() => {
          longPressTimer = null;
          longPressArmed = true;
          swipeWrap.classList.add('touch-dragging');
          task.classList.add('touch-lifted');
          window.vibrateFeedback?.(18);
        }, 380);
      }
    }, { passive: true });

    task.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (longPressArmed) {
        if (checkbox.checked) return;
        e.preventDefault();
        if (Math.abs(dy) > 10) isTouchDragging = true;
        if (!isTouchDragging) return;

        task.style.transition = 'none';
        task.style.transform = `translateY(${dy}px) scale(1.015)`;

        this.style.pointerEvents = 'none';
        const hit = document.elementFromPoint(t.clientX, t.clientY);
        this.style.pointerEvents = '';
        const target = hit ? hit.closest('#open task-list') : null;

        if (target && target !== this) {
          if (dropTargetEl !== target) {
            clearDropTarget();
            dropTargetEl = target;
            dropTargetEl.shadowRoot?.querySelector('.task')?.classList.add('drag-over');
            window.vibrateFeedback?.(6);
          }
        } else {
          clearDropTarget();
        }
        return;
      }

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

    task.addEventListener('touchend', (e) => {
      clearLongPress();
      if (longPressArmed) {
        if (e.cancelable) e.preventDefault();
        const dragged = isTouchDragging;
        const target = dropTargetEl;
        this._justLongPressed = true;
        setTimeout(() => { this._justLongPressed = false; }, 650);
        resetTouchDrag();

        if (dragged && target && target !== this) {
          const targetId = Number(target.getAttribute('id'));
          if (!Number.isNaN(targetId) && targetId !== this.taskId) {
            window.vibrateFeedback?.(12);
            reorderOpenTask(this.taskId, targetId);
          }
        } else if (!dragged) {
          window.DailyDocketSelection?.toggle(this.taskId);
        }
        return;
      }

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
      if (longPressArmed) resetTouchDrag();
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

    // Escuchar los cambios en el estado del checkbox con micro-animación
    checkbox.addEventListener('click', () => {
      window.vibrateFeedback?.(10);
      task.classList.add('completing');
      setTimeout(() => {
        toggleTaskWithUndo(this.taskId);
      }, 190);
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
    taskEl.classList.toggle('is-completed', checkbox.checked);
    taskEl.classList.remove('prio-blocker', 'prio-high', 'prio-medium', 'prio-low', 'accent-danger', 'accent-high');
    if (this.taskPriority && ['blocker', 'high', 'medium', 'low'].includes(this.taskPriority)) {
      taskEl.classList.add(`prio-${this.taskPriority}`);
    }
    if (!checkbox.checked) {
      taskEl.setAttribute('draggable', 'true');
    } else {
      taskEl.removeAttribute('draggable');
    }

    // Vista previa de descripción (primera línea útil que no sea subtarea)
    const previewEl = this.shadowRoot.querySelector('.task-preview');
    if (previewEl) {
      const descLines = (this.taskDescription || '')
        .split('\n')
        .map(l => l.trim())
        .filter(l => l && !/^[-*]\s*\[[ xX]\]/.test(l));
      if (descLines.length > 0) {
        previewEl.textContent = descLines[0].replace(/^[#>*\-\s]+/, '').replace(/\*\*|__/g, '');
        previewEl.classList.add('visible');
      } else {
        previewEl.textContent = '';
        previewEl.classList.remove('visible');
      }
    }

    // Sub-line metadata: due date, status, subtasks, recurrence, blocker
    const metaRow = this.shadowRoot.querySelector('.task-meta');
    const badgesContainer = this.shadowRoot.querySelector('.task-badges');
    const statusEl = this.shadowRoot.querySelector('div[name="status"]');
    badgesContainer.innerHTML = '';
    statusEl.innerHTML = '';
    statusEl.style.display = 'none';
    let hasMeta = false;
    let isOverdue = false;

    const statusMeta = TASK_STATUS_META[this.taskStatus];
    if (statusMeta) {
      statusEl.style.display = 'inline-flex';
      statusEl.innerHTML = `<div class="point ${statusMeta.color}"></div><div class="task-status-desc">${statusMeta.label}</div>`;
      this.statusContainer = statusEl.innerHTML;
      hasMeta = true;
    }

    if (this.taskDue && this.taskDue !== 'undefined' && this.taskDue !== 'null') {
      const { texto, dias } = calculateDateDifferenceText(new Date().toLocaleDateString('es-ES'), this.taskDue);
      if (dias < 0) isOverdue = true;
      const dueBtn = document.createElement('button');
      dueBtn.type = 'button';
      dueBtn.className = `task-badge task-badge--due${dias === 0 ? ' is-today' : (dias < 0 ? ' is-overdue' : '')}`;
      dueBtn.title = `Fecha planificada: ${this.taskDue}`;
      dueBtn.innerHTML = `${ICONS.calendar(10)} <span>${texto}</span>`;
      dueBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const container = document.getElementById('mix-container') || document.body;
        if (!container.querySelector('task-due-date')) {
          container.append(document.createElement('task-due-date'));
        }
        document.dispatchEvent(new CustomEvent('due-date-message', {
          detail: { id: this.taskId, title: this.taskText || this.taskTitle || '' }
        }));
      });
      badgesContainer.appendChild(dueBtn);
      hasMeta = true;
    }

    if (!checkbox.checked) {
      if (isOverdue || this.taskPriority === 'blocker') {
        taskEl.classList.add('accent-danger');
      } else if (this.taskPriority === 'high') {
        taskEl.classList.add('accent-high');
      }
    }

    if (this.taskPriority === 'blocker') {
      const pill = document.createElement('span');
      pill.className = 'task-badge task-badge--blocker';
      pill.textContent = 'Blocker';
      badgesContainer.appendChild(pill);
      hasMeta = true;
    }

    const subtasksAttr = this.getAttribute('subtasks');
    const recurrenceAttr = this.getAttribute('recurrence');

    const inlineSubEl = this.shadowRoot.querySelector('.inline-subtasks');
    inlineSubEl.innerHTML = '';
    inlineSubEl.classList.remove('open');

    if (subtasksAttr) {
      if (!window.__ddExpandedSubtasks) window.__ddExpandedSubtasks = new Set();
      const [doneStr, totalStr] = subtasksAttr.split('/');
      const done = Number(doneStr) || 0;
      const total = Number(totalStr) || 0;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const isAllDone = total > 0 && done === total;
      const isExpanded = window.__ddExpandedSubtasks.has(this.taskId);

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `task-badge task-badge--subtasks${isAllDone ? ' task-badge--done' : ''}${isExpanded ? ' expanded' : ''}`;
      pill.title = `Ver subtareas (${subtasksAttr})`;
      pill.innerHTML = `<span class="sub-count-label">${subtasksAttr}</span><span class="subtask-track"><span class="subtask-fill" style="width:${pct}%"></span></span><span class="sub-chev"><svg width="10" height="10" viewBox="0 0 15 15" fill="none"><path d="M4.18179 6.18181C4.35753 6.00608 4.64245 6.00608 4.81819 6.18181L7.49999 8.86362L10.1818 6.18181C10.3575 6.00608 10.6424 6.00608 10.8182 6.18181C10.9939 6.35755 10.9939 6.64247 10.8182 6.81821L7.81819 9.81821C7.73379 9.9026 7.61934 9.95001 7.49999 9.95001C7.38064 9.95001 7.26618 9.9026 7.18179 9.81821L4.18179 6.81821C4.00605 6.64247 4.00605 6.35755 4.18179 6.18181Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/></svg></span>`;

      const updatePillInPlace = (desc) => {
        const parsed = typeof parseSubtasks === 'function' ? parseSubtasks(desc || '') : { done: 0, total: 0 };
        const nextPct = parsed.total > 0 ? Math.round((parsed.done / parsed.total) * 100) : 0;
        const allDone = parsed.total > 0 && parsed.done === parsed.total;
        const label = pill.querySelector('.sub-count-label');
        const fill = pill.querySelector('.subtask-fill');
        if (label) label.textContent = `${parsed.done}/${parsed.total}`;
        if (fill) fill.style.width = `${nextPct}%`;
        pill.classList.toggle('task-badge--done', allDone);
        pill.title = `Ver subtareas (${parsed.done}/${parsed.total})`;
        this.setAttribute('subtasks', `${parsed.done}/${parsed.total}`);
      };

      const renderInlineList = (keepFocus = false) => {
        inlineSubEl.innerHTML = '';
        const taskData = typeof getTask === 'function' ? getTask(this.taskId) : null;
        const parsed = typeof parseSubtasks === 'function' ? parseSubtasks(taskData?.description || this.taskDescription || '') : { items: [] };

        parsed.items.forEach(item => {
          const row = document.createElement('label');
          row.className = `inline-sub-row${item.done ? ' done' : ''}`;
          row.addEventListener('click', (e) => e.stopPropagation());
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'inline-sub-cb';
          cb.checked = item.done;
          cb.addEventListener('change', (e) => {
            e.stopPropagation();
            const fresh = getTask(this.taskId);
            if (!fresh) return;
            const nextDesc = toggleSubtaskLine(fresh.description || '', item.lineIndex);
            editDescription(this.taskId, nextDesc, true);
            this.taskDescription = nextDesc;
            row.classList.toggle('done', cb.checked);
            updatePillInPlace(nextDesc);
            window.vibrateFeedback?.(8);
          });
          const txt = document.createElement('span');
          txt.className = 'inline-sub-text';
          txt.textContent = item.text;
          row.append(cb, txt);
          inlineSubEl.appendChild(row);
        });

        const form = document.createElement('form');
        form.className = 'inline-sub-form';
        form.addEventListener('click', (e) => e.stopPropagation());
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'inline-sub-input';
        input.placeholder = '+ Añadir subtarea...';
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('autocapitalize', 'none');
        input.setAttribute('spellcheck', 'false');
        input.setAttribute('enterkeyhint', 'done');
        const addBtn = document.createElement('button');
        addBtn.type = 'submit';
        addBtn.className = 'inline-sub-btn';
        addBtn.setAttribute('aria-label', 'Añadir subtarea');
        addBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="6 11 12 5 18 11"></polyline></svg>`;

        input.addEventListener('input', () => {
          addBtn.classList.toggle('visible', input.value.trim().length > 0);
        });

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const val = input.value.trim();
          if (!val) return;
          const fresh = getTask(this.taskId);
          if (!fresh) return;
          const cur = (fresh.description || '').trimEnd();
          const nextDesc = cur ? `${cur}\n- [ ] ${val}` : `- [ ] ${val}`;
          editDescription(this.taskId, nextDesc, true);
          this.taskDescription = nextDesc;
          updatePillInPlace(nextDesc);
          window.vibrateFeedback?.(8);
          renderInlineList(true);
        });

        form.append(input, addBtn);
        inlineSubEl.appendChild(form);
        if (keepFocus) input.focus();
      };

      if (isExpanded) {
        renderInlineList();
        inlineSubEl.classList.add('open');
      }

      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        const nowOpen = !inlineSubEl.classList.contains('open');
        if (nowOpen) {
          window.__ddExpandedSubtasks.add(this.taskId);
          renderInlineList();
          inlineSubEl.classList.add('open');
          pill.classList.add('expanded');
        } else {
          window.__ddExpandedSubtasks.delete(this.taskId);
          inlineSubEl.classList.remove('open');
          pill.classList.remove('expanded');
        }
        window.vibrateFeedback?.(6);
      });
      badgesContainer.appendChild(pill);
      hasMeta = true;
    }

    if (recurrenceAttr && TASK_RECURRENCE_LABELS[recurrenceAttr]) {
      const pill = document.createElement('span');
      pill.className = 'task-badge task-badge--recurrence';
      pill.title = `Recurrente: ${TASK_RECURRENCE_LABELS[recurrenceAttr]}`;
      pill.textContent = '↻';
      badgesContainer.appendChild(pill);
      hasMeta = true;
    }

    metaRow.classList.toggle('visible', hasMeta);
    const hasPreview = Boolean(previewEl && previewEl.classList.contains('visible'));
    taskEl.classList.toggle('has-extra', hasMeta || hasPreview);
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
  blocker: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#ef4444'><path stroke-linecap='round' stroke-linejoin='round' d='M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z' /></svg>`,
  high: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#f97316'><path stroke-linecap='round' stroke-linejoin='round' d='M4.5 12.75l7.5-7.5 7.5 7.5m-15 6l7.5-7.5 7.5 7.5' /></svg>`,
  medium: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#eab308'><path stroke-linecap='round' stroke-linejoin='round' d='M3.75 9h16.5m-16.5 6.75h16.5' /></svg>`,
  low: `<svg width='12' height='12' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke-width='2' stroke='#3b82f6'><path stroke-linecap='round' stroke-linejoin='round' d='M19.5 5.25l-7.5 7.5-7.5-7.5m15 6l-7.5 7.5-7.5-7.5' /></svg>`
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
