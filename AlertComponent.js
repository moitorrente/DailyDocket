class AlertComponent extends HTMLElement {
    constructor() {
        super();
        const template = `<style>
  :host {
    display: inline-flex;
    align-items: center;
    position: relative;
    font-family: var(--font-family, sans-serif);
  }

  .alert-wrapper {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  .alert-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 36px;
    min-height: 36px;
    padding: 6px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-secondary, #374151);
    cursor: pointer;
    box-sizing: border-box;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .alert-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .alert-btn svg {
    width: 16px;
    height: 16px;
  }

  .tooltip {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    left: auto;
    width: 260px;
    max-width: calc(100vw - 24px);
    z-index: 1000;
    box-sizing: border-box;
    padding: 12px 14px;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.08));
    color: var(--text-secondary, #374151);
    font-size: 12px;
    border-radius: var(--radius-md, 10px);
    display: none;
    pointer-events: none;
  }

  .tooltip-title {
    font-weight: 600;
    color: var(--text-primary, #111827);
    margin-bottom: 6px;
  }

  .tooltip ul {
    margin: 0;
    padding-left: 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  @media (hover: hover) {
    .alert-wrapper.has-alerts:hover .tooltip {
      display: block;
    }
  }

  .counter {
    position: absolute;
    top: -3px;
    right: -3px;
    background-color: var(--accent, #2563eb);
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    display: none;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    pointer-events: none;
    border: 1.5px solid var(--surface-page, #f8fafc);
  }

  .alert-wrapper.has-alerts .counter {
    display: flex;
  }
</style>
<div class="alert-wrapper">
  <button class="alert-btn" type="button" title="Calendario (/calendar · Alt+C)" aria-label="Calendario">
    ${ICONS.calendar(16)}
  </button>
  <div class="counter"></div>
  <div class="tooltip"></div>
</div>`;

        const shadowRoot = this.attachShadow({ mode: 'open' });
        shadowRoot.innerHTML = template;

        this.wrapper = this.shadowRoot.querySelector('.alert-wrapper');
        this.btn = this.shadowRoot.querySelector('.alert-btn');
        this.counter = this.shadowRoot.querySelector('.counter');
        this.tooltipDiv = this.shadowRoot.querySelector('.tooltip');

        this.handleClick = () => {
            document.querySelector('input-text')?.calendar();
        };

        this.handleStorageUpdate = () => {
            this.updateAlerts();
        };
    }

    updateAlerts() {
        const dueToday = checkDueToday();
        if (!dueToday.length) {
            this.wrapper.classList.remove('has-alerts');
            this.counter.textContent = '';
            this.tooltipDiv.innerHTML = '';
            this.btn.title = 'Calendario (/calendar · Alt+C)';
        } else {
            this.wrapper.classList.add('has-alerts');
            this.counter.textContent = dueToday.length;
            this.btn.title = `Calendario · ${dueToday.length} ${dueToday.length === 1 ? 'tarea vence hoy' : 'tareas vencen hoy'} (/calendar · Alt+C)`;
            const items = dueToday.map(task => `<li>${task.text || task.title}</li>`).join('');
            this.tooltipDiv.innerHTML = `<div class="tooltip-title">Vencen hoy (${dueToday.length})</div><ul>${items}</ul>`;
        }
    }

    connectedCallback() {
        this.btn.addEventListener('click', this.handleClick);
        document.addEventListener('updated-storage', this.handleStorageUpdate);
        document.addEventListener('workspace-changed', this.handleStorageUpdate);
        this.updateAlerts();
    }

    disconnectedCallback() {
        this.btn.removeEventListener('click', this.handleClick);
        document.removeEventListener('updated-storage', this.handleStorageUpdate);
        document.removeEventListener('workspace-changed', this.handleStorageUpdate);
    }
}

customElements.define('alert-component', AlertComponent);

function compareDate(dateString) {
    const target = parseESDate(dateString);
    if (!target) return false;
    const now = new Date();
    return now.getDate() === target.getDate()
        && now.getMonth() === target.getMonth()
        && now.getFullYear() === target.getFullYear();
}

function checkDueToday() {
    const openTasks = readJSON('openTasks', []);
    const defaultWs = typeof DEFAULT_WORKSPACE !== 'undefined' ? DEFAULT_WORKSPACE : 'Default';
    const workspace = typeof getCurrentWorkspace === 'function'
        ? getCurrentWorkspace()
        : (localStorage.getItem('current-workspace') || defaultWs);
    return openTasks.filter(task => (task.workspace || defaultWs) === workspace && task.due && compareDate(task.due));
}