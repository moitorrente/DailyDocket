class MyDate extends HTMLElement {
    constructor() {
        super();
        const shadowRoot = this.attachShadow({ mode: 'open' });
        shadowRoot.innerHTML = `<style>
  :host {
    display: inline-flex;
    align-items: center;
    position: relative;
  }

  .date-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 8px;
    margin-left: -8px;
    border: none;
    border-radius: var(--radius-md, 10px);
    background: transparent;
    color: var(--text-secondary, #374151);
    font-family: var(--font-family, sans-serif);
    font-weight: 500;
    font-size: 16px;
    cursor: pointer;
    text-align: left;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .date-btn:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  .due-badge {
    display: none;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 600;
    color: var(--danger, #dc2626);
    background-color: var(--danger-soft, #fee2e2);
    padding: 2px 7px;
    border-radius: 999px;
    line-height: 1.3;
    white-space: nowrap;
  }

  .date-btn.has-due .due-badge {
    display: inline-flex;
  }

  .tooltip {
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    width: 250px;
    max-width: calc(100vw - 24px);
    z-index: 1000;
    box-sizing: border-box;
    padding: 10px 12px;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.08));
    color: var(--text-secondary, #374151);
    font-family: var(--font-family, sans-serif);
    font-size: 12px;
    border-radius: var(--radius-md, 10px);
    display: none;
    pointer-events: none;
  }

  .tooltip-title {
    font-weight: 600;
    color: var(--text-primary, #111827);
    margin-bottom: 5px;
  }

  .tooltip ul {
    margin: 0;
    padding-left: 16px;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  @media (hover: hover) {
    .date-wrap.has-due:hover .tooltip {
      display: block;
    }
  }

  @media (max-width: 768px) {
    .date-btn {
      font-size: 15px;
      gap: 6px;
    }
  }
</style>
<div class="date-wrap">
  <button class="date-btn" type="button" title="Abrir calendario (/calendar · Alt+C)" aria-label="Abrir calendario">
    <span class="date-label"></span>
    <span class="due-badge"></span>
  </button>
  <div class="tooltip"></div>
</div>`;

        this.wrap = shadowRoot.querySelector('.date-wrap');
        this.btn = shadowRoot.querySelector('.date-btn');
        this.label = shadowRoot.querySelector('.date-label');
        this.badge = shadowRoot.querySelector('.due-badge');
        this.tooltip = shadowRoot.querySelector('.tooltip');

        this.handleClick = () => {
            document.querySelector('input-text')?.calendar();
        };
        this.handleUpdate = () => {
            this.updateDueBadge();
        };
    }

    getDueTodayTasks() {
        if (typeof checkDueToday === 'function') return checkDueToday();
        const openTasks = readJSON('openTasks', []);
        const defaultWs = typeof DEFAULT_WORKSPACE !== 'undefined' ? DEFAULT_WORKSPACE : 'Default';
        const workspace = typeof getCurrentWorkspace === 'function'
            ? getCurrentWorkspace()
            : (localStorage.getItem('current-workspace') || defaultWs);
        const now = new Date();
        return openTasks.filter(task => {
            if ((task.workspace || defaultWs) !== workspace || !task.due) return false;
            const target = parseESDate(task.due);
            return target
                && now.getDate() === target.getDate()
                && now.getMonth() === target.getMonth()
                && now.getFullYear() === target.getFullYear();
        });
    }

    updateDueBadge() {
        const dueToday = this.getDueTodayTasks();
        if (!dueToday.length) {
            this.wrap.classList.remove('has-due');
            this.btn.classList.remove('has-due');
            this.badge.textContent = '';
            this.tooltip.innerHTML = '';
            this.btn.title = 'Abrir calendario (/calendar · Alt+C)';
            return;
        }
        this.wrap.classList.add('has-due');
        this.btn.classList.add('has-due');
        this.badge.textContent = `${dueToday.length} hoy`;
        this.btn.title = `Calendario · ${dueToday.length} ${dueToday.length === 1 ? 'tarea vence hoy' : 'tareas vencen hoy'} (/calendar · Alt+C)`;
        const items = dueToday.map(t => `<li>${t.text || t.title}</li>`).join('');
        this.tooltip.innerHTML = `<div class="tooltip-title">Vencen hoy (${dueToday.length})</div><ul>${items}</ul>`;
    }

    connectedCallback() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const date = new Date().toLocaleDateString('es-ES', options).replace(/ de /g, ' ');
        this.label.textContent = date;
        this.btn.addEventListener('click', this.handleClick);
        document.addEventListener('updated-storage', this.handleUpdate);
        document.addEventListener('workspace-changed', this.handleUpdate);
        this.updateDueBadge();
    }

    disconnectedCallback() {
        this.btn.removeEventListener('click', this.handleClick);
        document.removeEventListener('updated-storage', this.handleUpdate);
        document.removeEventListener('workspace-changed', this.handleUpdate);
    }
}

customElements.define('my-date', MyDate);