// Create a class for the element
class PopUpInfo extends HTMLElement {
    constructor() {
        // Always call super first in constructor
        super();

        // Create a shadow root
        const shadow = this.attachShadow({ mode: 'open' });

        // Create spans
        const wrapper = document.createElement('span');
        wrapper.setAttribute('class', 'wrapper');

        const icon = document.createElement('div');
        icon.setAttribute('class', 'icon');
        icon.setAttribute('tabindex', 0);

        const info = document.createElement('span');
        info.setAttribute('class', 'info');

        // Take attribute content and put it inside the info span
        const text = this.getAttribute('data-text');
        info.innerHTML = text;

        const iconElement = this.getAttribute('data-icon');
        icon.innerHTML = iconElement;

        this.taskId = this.getAttribute('data-task-id');

        const dataType = this.getAttribute('data-type');

        this.dataType = dataType;

        if (dataType === 'date') {
            const days = Number(this.getAttribute('data-number-days'));

            if (days < 0) icon.classList.add('red');
            if (days === 0) {
                icon.classList.add('orange');
                icon.innerHTML = `<svg width='10' height='10' xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" />
              </svg>
              `;
            }
        }




        // Create some CSS to apply to the shadow dom
        const style = document.createElement('style');

        style.textContent = `.wrapper {
position: relative;
display: flex;
align-items: center;
font-family: var(--font-family, sans-serif);
}

.wrapper:hover {
cursor: pointer;
}

.red {
color: var(--danger, #dc2626);
}

.orange {
color: #f59e0b;
}

.info {
font-size: 11px;
width: 130px;
max-width: 180px;
display: none;
background-color: var(--surface-card, #ffffff);
border: 1px solid var(--border-color, #e5e7eb);
color: var(--text-secondary, #374151);
box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.08));
padding: 8px 10px;
border-radius: var(--radius-sm, 8px);
opacity: 0;
transition: opacity 0.15s ease;
position: absolute;
bottom: 20px;
left: -105px;
z-index: 113;
box-sizing: border-box;
}

.icon {
display: flex;
align-items: center;
color: var(--text-muted, #6b7280);
transition: color 0.15s ease;
}

.due-translated {
color: var(--text-primary, #111827);
font-weight: 500;
margin-top: 4px;
}

.icon:hover {
color: var(--text-primary, #111827);
}

@media (hover: hover) {
.icon:hover + .info, .icon:focus + .info {
opacity: 1;
display: inline-block;
}
}

.info.open {
opacity: 1;
display: inline-block;
}

.icon.red:hover {
color: var(--danger, #ef4444);
}

.icon.orange:hover {
color: #d97706;
}

.priority-icon {
color: var(--text-secondary, #374151);
}`;
        this.info = info;
        this.handleOutsideClick = (e) => {
            if (!e.composedPath().includes(this)) {
                this.info.classList.remove('open');
            }
        };

        // Attach the created elements to the shadow dom
        shadow.appendChild(style);
        if (this.dataType === 'date') {
            wrapper.addEventListener('click', () => {

                const taskDueDate = document.createElement('task-due-date');
                document.getElementById('mix-container').append(taskDueDate);

                const event = new CustomEvent('due-date-message', {
                    detail: getTask(Number(this.taskId))
                });
                document.dispatchEvent(event);
            });
        } else {
            wrapper.addEventListener('click', (e) => {
                e.stopPropagation();
                this.info.classList.toggle('open');
            });
        }

        shadow.appendChild(wrapper);
        wrapper.appendChild(icon);
        wrapper.appendChild(info);
    }

    connectedCallback() {
        if (this.dataType !== 'date') {
            document.addEventListener('click', this.handleOutsideClick, true);
        }
    }

    disconnectedCallback() {
        if (this.dataType !== 'date') {
            document.removeEventListener('click', this.handleOutsideClick, true);
        }
    }
}

// Define the new element
customElements.define('popup-info', PopUpInfo);