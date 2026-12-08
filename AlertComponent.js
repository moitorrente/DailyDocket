class AlertComponent extends HTMLElement {
    constructor() {
        super();
        const template = `<style>
  :host {
    display: flex;
    align-items: center;
    position: relative;
    cursor: pointer;
    font-family: var(--font-family, sans-serif);
  }

  .alert-wrapper {
    position: relative;
    min-width: 36px;
    min-height: 36px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary, #374151);
    transition: background-color 0.15s ease, color 0.15s ease;
  }

  .alert-wrapper:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  svg {
    width: 18px;
    height: 18px;
  }

  .tooltip {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    left: auto;
    width: 280px;
    max-width: calc(100vw - 24px);
    z-index: 1000;
    box-sizing: border-box;
    padding: 12px 14px;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.08));
    color: var(--text-secondary, #374151);
    font-size: 13px;
    border-radius: var(--radius-md, 10px);
    display: none;
  }

  .tooltip.open {
    display: block;
  }

  @media (hover: hover) {
    .alert-wrapper:hover .tooltip {
      display: block;
    }
  }

  .counter {
    position: absolute;
    top: 2px;
    right: 2px;
    background-color: var(--accent, #2563eb);
    color: #ffffff;
    font-size: 9px;
    font-weight: 700;
    min-width: 15px;
    height: 15px;
    padding: 0 3px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }
</style>
<div class="alert-wrapper">
  ${ICONS.calendar(18)}
  <div class="counter"></div>
  <div class="tooltip">Contenido</div>
</div>`;

        const shadowRoot = this.attachShadow({ mode: 'open' });
        shadowRoot.innerHTML = template;

        this.wrapper = this.shadowRoot.querySelector('.alert-wrapper');
        this.counter = this.shadowRoot.querySelector('.counter');
        this.svg = this.shadowRoot.querySelector('svg');
        this.tooltipDiv = this.shadowRoot.querySelector('.tooltip');

        this.handleToggleClick = (event) => {
            if (this.tooltipDiv.contains(event.target)) return;
            event.stopPropagation();
            this.tooltipDiv.classList.toggle('open');
        };

        this.handleOutsideClick = (event) => {
            if (!event.composedPath().includes(this)) {
                this.tooltipDiv.classList.remove('open');
            }
        };

        this.handleStorageUpdate = () => {
            this.updateAlerts();
        };
    }

    updateAlerts() {
        const dueToday = checkDueToday();
        if (!dueToday.length) {
            this.style.display = 'none';
            this.tooltipDiv.classList.remove('open');
        } else {
            this.style.display = 'flex';
            this.counter.textContent = dueToday.length;
            this.tooltipDiv.innerHTML = '<div style="margin-bottom: 10px; font-weight: bold;">Tareas que vencen hoy</div> <ul>' + dueToday.map(task => task.title).reduce((prev, curr) => prev + '<li style="margin-top: 15px;">' + curr + '</li>', '') + '</ul>';
        }
    }

    connectedCallback() {
        this.wrapper.addEventListener('click', this.handleToggleClick);
        document.addEventListener('click', this.handleOutsideClick);
        document.addEventListener('updated-storage', this.handleStorageUpdate);
        this.updateAlerts();
    }

    disconnectedCallback() {
        this.wrapper.removeEventListener('click', this.handleToggleClick);
        document.removeEventListener('click', this.handleOutsideClick);
        document.removeEventListener('updated-storage', this.handleStorageUpdate);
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