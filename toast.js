class ToastComponent extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: 'open' });

        const template = document.createElement('template');
        template.innerHTML = `<style>
    .toast {
        position: fixed;
        top: calc(22px + env(safe-area-inset-top));
        left: 50%;
        transform: translateX(-50%);
        max-width: 480px;
        width: calc(100% - 32px);
        z-index: 10000;
        pointer-events: none;
        margin: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--font-family, sans-serif);
        animation: slide-up .26s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes slide-up {
        0% {
            opacity: 0;
            transform: translate(-50%, -18px) scale(0.96);
        }

        100% {
            opacity: 1;
            transform: translate(-50%, 0) scale(1);
        }
    }

    .toast_message {
        pointer-events: auto;
        color: var(--text-primary, #111827);
        padding: 12px 14px 12px 18px;
        min-height: 46px;
        align-items: center;
        display: flex;
        gap: 12px;
        background-color: var(--surface-card, #ffffff);
        border: 1px solid var(--border-color, #e5e7eb);
        font-size: 14px;
        font-weight: 500;
        line-height: 1.4;
        text-align: left;
        border-radius: 14px;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14), 0 2px 8px rgba(15, 23, 42, 0.06);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
    }

    .toast_text {
        font-size: 14px;
        line-height: 1.4;
    }

    .toast_action {
        display: none;
        border: none;
        background-color: var(--text-primary, #111827);
        color: var(--surface-card, #ffffff);
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        padding: 6px 12px;
        border-radius: 9px;
        cursor: pointer;
        flex-shrink: 0;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        transition: opacity .15s ease, transform .12s ease;
    }

    .toast_action.visible {
        display: inline-flex;
        align-items: center;
    }

    .toast_action:hover {
        opacity: 0.88;
    }

    .toast_action:active {
        transform: scale(0.96);
    }

    .toast_close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: none;
        background: transparent;
        cursor: pointer;
        color: var(--text-muted, #6b7280);
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: 8px;
        flex-shrink: 0;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        transition: background-color .15s ease, color .15s ease;
    }

    .toast_close:hover {
        color: var(--text-primary, #111827);
        background-color: var(--surface-subtle, #f3f4f6);
    }

    .hidden {
        animation: slide-down .22s ease-in forwards;
    }

    .hide {
        display: none;
    }

    @keyframes slide-down {
        0% {
            opacity: 1;
            transform: translate(-50%, 0) scale(1);
        }

        100% {
            opacity: 0;
            transform: translate(-50%, -14px) scale(0.96);
        }
    }

    @media (max-width: 768px) {
        .toast {
            top: calc(20px + env(safe-area-inset-top));
            width: calc(100% - 28px);
        }

        .toast_message {
            width: 100%;
            justify-content: space-between;
            padding: 13px 12px 13px 16px;
        }
    }
</style>
<div class="toast hidden hide">
    <div class="toast_message">
        <span class="toast_text"></span>
        <button type="button" class="toast_action"></button>
        <button type="button" class="toast_close" aria-label="Cerrar notificación">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none"
                xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z"
                    fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
            </svg>
        </button>
    </div>
</div>`;

        this.shadowRoot.appendChild(template.content.cloneNode(true));

        this.toastEl = this.shadowRoot.querySelector('.toast');
        this.textEl = this.shadowRoot.querySelector('.toast_text');
        this.actionEl = this.shadowRoot.querySelector('.toast_action');
        this.closeEl = this.shadowRoot.querySelector('.toast_close');
        this.currentAction = null;
        this.hideTimer = null;

        this.actionEl.addEventListener('click', () => {
            const cb = this.currentAction;
            this.currentAction = null;
            this.hide();
            if (typeof cb === 'function') cb();
        });

        this.closeEl.addEventListener('click', () => {
            this.hide();
        });
    }

    static get observedAttributes() {
        return ['text'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'text' && newValue !== '') {
            this.showMessage(newValue);
        }
    }

    showMessage(message, options = {}) {
        clearTimeout(this.timeout);
        clearTimeout(this.hideTimer);
        this.textEl.textContent = message;
        if (options.actionLabel && typeof options.onAction === 'function') {
            this.actionEl.textContent = options.actionLabel;
            this.actionEl.classList.add('visible');
            this.currentAction = options.onAction;
        } else {
            this.actionEl.classList.remove('visible');
            this.currentAction = null;
        }
        this.show(options.duration || (this.currentAction ? 5500 : 3500));
    }

    show(duration = 3500) {
        this.duration = duration;
        this.toastEl.classList.remove('hidden', 'hide');
        clearTimeout(this.timeout);
        this.timeout = setTimeout(() => {
            this.hide();
        }, duration);
    }

    hide() {
        clearTimeout(this.timeout);
        this.toastEl.classList.add('hidden');
        clearTimeout(this.hideTimer);
        this.hideTimer = setTimeout(() => {
            this.toastEl.classList.add('hide');
        }, 300);
    }

    connectedCallback() {
        document.addEventListener('toast-message', (event) => {
            const detail = event.detail;
            if (detail && typeof detail === 'object') {
                this.showMessage(detail.message || '', detail);
            } else if (detail) {
                this.showMessage(String(detail));
            }
        });

        this.toastEl.addEventListener('mouseover', () => {
            clearTimeout(this.timeout);
        });

        this.toastEl.addEventListener('mouseleave', () => {
            clearTimeout(this.timeout);
            this.timeout = setTimeout(() => {
                this.hide();
            }, this.duration || 3500);
        });
    }
}

customElements.define('toast-component', ToastComponent);
