class AlertComponent extends HTMLElement {
    constructor() {
        super();
        const template = `<style>
  :host {
    display: flex;
    align-items: center;
    position: relative;
    cursor: pointer;
  }

  .alert-wrapper {
    position: relative;
    min-width: 36px;
    min-height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  svg {
    width: 18px;
    height: 18px;
    fill: #4b5563;
  }

  .tooltip {
    position: absolute;
    top: 100%;
    right: 0;
    left: auto;
    transform: none;
    width: 280px;
    max-width: calc(100vw - 24px);
    z-index: 1000;
    box-sizing: border-box;
    padding: .8rem;
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #374151;
    font-size: 0.7rem;
    border-radius: 0.2rem;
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
    background-color: #1e3a8a;
    color: #e5e7eb;
    font-size: 8px;
    font-weight: 800;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }


  @media (prefers-color-scheme: dark) {
    .counter {
      background-color: #e5e7eb;
      color: #1f2937;
    }

    svg {
      fill: #e5e7eb;
    }

    svg:hover{
        fill: #f9fafb;
    }

    .tooltip {
        background-color: #111827;
        border: 1px solid #4b5563;
        color: #f3f4f6;
    }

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