class TaskList extends HTMLElement {
  constructor() {
    super();
    const shadowRoot = this.attachShadow({ mode: "open" });

    const template = `<style>
  :host {
    --bg-color: #f8fafc;
    --gray-50: #f9fafb;
    --gray-100: #f3f4f6;
    --gray-200: #e5e7eb;
    --gray-300: #d1d5db;
    --gray-400: #9ca3af;
    --gray-500: #6b7280;
    --gray-600: #4b5563;
    --gray-700: #374151;
    --gray-800: #1f2937;
    --gray-900: #111827;
    box-sizing: border-box;
  }
  

  .task {
    display: flex;
    align-items: center;
    gap: .5rem;
    border-radius: 5px;
    padding: 0 .5rem 0 .5rem;
    transition: background-color 0.4s ease;
    background-color: var(--bg-color);
    position: relative;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .task::before {
    content: "";
    position: absolute;
    left: 5%;
    top: -1px;
    bottom: 0px;
    height: 1px;
    width: 90%;
    z-index: 9;
    /* or 100px */
    border-bottom: 1px solid var(--gray-100);
  }

  /* estilos para el texto */
  .task-text {
    color: var(--gray-500);
    flex: 1;
    font-size: var(--task-font-size, medium);
    padding: .5rem 0 .5rem 0;
    word-wrap: break-word;
    min-width: 0;
  }

  /* estilos para la fecha */
  .task-date {
    opacity: 0;
    font-size: xx-small;
    color: var(--gray-500);
    white-space: nowrap;
    transition: opacity 0.25s ease;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    pointer-events: none;
  }

  .task:hover {
    background-color: var(--gray-100);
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
    /* ocultar el checkbox real */
  }

  /* estilo del label que lo sustituye */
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
    width: 16px;
    height: 16px;
    background-color: var(--gray-50);
    border-radius: 5px;
    border: 1px solid var(--gray-300);
    box-shadow: 0px 1px 2px rgb(0 0 0 / 10%);
    box-sizing: border-box;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    transition: border 0.2s ease;
  }

  label[for="myCheckbox"]:hover::after {
    border: 1px solid var(--gray-400);
  }

  input[type="checkbox"]:checked+label::after {
    background-color: var(--gray-400);
    border: 1px solid var(--gray-400);
    background-image: url("check.svg");
  }

  input[type="checkbox"]:checked:hover+label::after {
    border: 1px solid var(--gray-500);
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
    border-radius: 6px;
    background: transparent;
    color: var(--gray-500);
    font-size: 18px;
    line-height: 1;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 0.2s ease, background-color 0.2s ease, color 0.2s ease;
  }

  .task-menu-btn:hover,
  .task-menu-btn:focus-visible {
    background-color: var(--gray-200);
    color: var(--gray-700);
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



  .task-status {
    display: flex;
    justify-content: center;
    outline: 1px solid var(--gray-200);
    color: var(--gray-400);
    font-size: 9px;
    font-weight: 400;
    align-items: center;
    gap: 4px;
    height: 15px;
    padding: 0px 6px 1px 4px;
    flex-shrink: 0;
    border-radius: 25px;
    flex-basis: 5%;
    background-color: var(--bg-color);
  }

  .task-status-desc {
    height: 10px;
    line-height: 10px;
    display: flex;
    align-items: center;
  }

  .point {
    width: 6px;
    height: 6px;
    flex-shrink: 0;
    flex-grow: 0;
    border-radius: 50%;
  }

  .yellow {
    background: #facc15;
  }

  .green {
    background: #16a34a;
  }

  .red {
    background: #ef4444;
  }
  .blue {
    background: #2563eb;
  }

  @media (prefers-color-scheme: dark) {
    :host {
      --bg-color: #f8fafc;
      --gray-50: #f9fafb;
      --gray-100: #f3f4f6;
      --gray-200: #e5e7eb;
      --gray-300: #d1d5db;
      --gray-400: #9ca3af;
      --gray-500: #6b7280;
      --gray-600: #4b5563;
      --gray-700: #374151;
      --gray-800: #1f2937;
      --gray-900: #111827;
    }

    .task::before {
      border-bottom: 1px solid var(--gray-800);
    }

    .task {
      background-color: var(--gray-900);
    }

    .task:hover {
      background-color: var(--gray-800);
    }

    .task::before:hover {
      border-bottom: 1px solid blue;
    }

    .task-text {
      /* box-shadow: inset 0px 1px 0px var(--gray-800); */
      color: var(--gray-100);
    }

    .task-date {
      color: var(--gray-100);
    }

    .task-status {
      outline: 1px solid var(--gray-700);
      color: var(--gray-400);
      background-color: var(--gray-800);
    }

    .task-priority {
      color: var(--gray-200);
    }

    input[type="checkbox"]+label::after {
      background-color: var(--gray-600);
      border: 1px solid var(--gray-600);
    }

    input[type="checkbox"]:checked+label::after {
      background-color: var(--gray-600);
      border: 1px solid var(--gray-600);
    }

    input[type="checkbox"]:checked:hover+label::after {
      border: 1px solid var(--gray-500);
    }

    .task-menu-btn {
      color: var(--gray-400);
    }

    .task-menu-btn:hover,
    .task-menu-btn:focus-visible {
      background-color: var(--gray-700);
      color: var(--gray-100);
    }
  }
</style>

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
  <div class="task-date">
  <slot name="date"></slot>
</div>
  <div name="status" style="display: none" class="task-status"></div>
  <!-- <div class="task-status">
    <slot name="status"></slot>
    <div class="point"></div>
    <div class="task-status-desc">Pending</div>
  </div> -->
  <button type="button" class="task-menu-btn" aria-label="Opciones de tarea">⋮</button>

</div>`;
    shadowRoot.innerHTML = template;

    const task = shadowRoot.querySelector('.task');
    task.addEventListener('click', (e) => {
      const path = e.composedPath();
      const isInteractive = path.some(el =>
        el instanceof HTMLElement &&
        (el.id === 'myCheckbox' || el.getAttribute('for') === 'myCheckbox' || el.tagName === 'A' || el.tagName === 'POPUP-INFO' || el.tagName === 'BUTTON' || el.classList.contains('task-menu-btn'))
      );
      if (isInteractive) return;
      const taskData = getTask(this.taskId);
      if (!taskData) return;
      document.dispatchEvent(new CustomEvent('detail-message', { detail: taskData }));
    });

    const menuBtn = shadowRoot.querySelector('.task-menu-btn');
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const rect = menuBtn.getBoundingClientRect();
      document.dispatchEvent(new CustomEvent('open-task-menu', {
        detail: { taskElement: this, x: rect.right, y: rect.bottom }
      }));
    });

    const checkbox = shadowRoot.querySelector("input[type='checkbox']");

    // Escuchar los cambios en el estado del checkbox
    checkbox.addEventListener('click', (event) => {
      // const { taskId } = this;
      window.vibrateFeedback?.(10);
      changeStateTask(this.taskId);
      saveTasksToLocalStorage();
    })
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
