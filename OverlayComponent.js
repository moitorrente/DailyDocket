class OverlayComponent extends HTMLElement {
    constructor() {
        super();

        // Crear el shadow DOM y agregar el contenido HTML y CSS
        const shadow = this.attachShadow({ mode: "open" });
        shadow.innerHTML = `<style>
    .wrapper {
        background-color: var(--surface-card, #ffffff);
        border: 1px solid var(--border-color, #e5e7eb);
        color: var(--text-secondary, #374151);
        padding: 10px 14px;
        border-radius: var(--radius-md, 10px);
        margin-top: 6px;
        font-family: var(--font-family, sans-serif);
        font-size: 13px;
        font-weight: 600;
        box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.08));
    }

    .container {
        position: relative;
        display: flex;
        color: var(--text-primary, #111827);
        background-color: var(--surface-subtle, #f3f4f6);
        border: 1px solid var(--border-subtle, #f1f5f9);
        align-items: center;
        justify-content: space-around;
        padding: 0;
        border-radius: var(--radius-sm, 8px);
        margin-top: 8px;
        overflow: hidden;
    }

    .card {
        display: flex;
        text-align: center;
        flex-direction: column;
        align-items: center;
        padding: 16px 12px 12px 12px;
        gap: 10px;
        width: 100%;
        height: 100%;
        transition: background-color 0.15s ease;
    }

    .separator {
        position: absolute;
        background-color: var(--surface-subtle, #f3f4f6);
        left: 50%;
        border-radius: 999px;
        display: flex;
        align-items: center;
        justify-content: center;
        transform: translateX(-50%);
        width: 24px;
        height: 24px;
        color: var(--text-muted, #6b7280);
    }

    .pill {
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--text-muted, #6b7280);
        background-color: var(--surface-card, #ffffff);
        border: 1px solid var(--border-color, #e5e7eb);
        padding: 2px 8px;
        border-radius: 999px;
    }

    .border-right {
        border-right: 1px solid var(--border-color, #e5e7eb);
    }

    .title {
        margin-left: 2px;
        color: var(--text-primary, #111827);
    }

    .output-card:hover {
        cursor: pointer;
        background-color: var(--surface-hover, #e5e7eb);
    }

    .icon {
        font-size: 10px;
        background-color: var(--text-muted, #6b7280);
        color: #ffffff;
        padding: 4px;
        width: 18px;
        height: 18px;
        border-radius: 5px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
    }
</style>
<div class="wrapper">
    <span class="title"></span>
    <div class="container">
        <div class="card border-right">
            <div class="input" style="font-size: large; font-weight: 600;"></div>
            <div class="pill">
                Input
            </div>
        </div>
        <div class="separator">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M8.14645 3.14645C8.34171 2.95118 8.65829 2.95118 8.85355 3.14645L12.8536 7.14645C13.0488 7.34171 13.0488 7.65829 12.8536 7.85355L8.85355 11.8536C8.65829 12.0488 8.34171 12.0488 8.14645 11.8536C7.95118 11.6583 7.95118 11.3417 8.14645 11.1464L11.2929 8H2.5C2.22386 8 2 7.77614 2 7.5C2 7.22386 2.22386 7 2.5 7H11.2929L8.14645 3.85355C7.95118 3.65829 7.95118 3.34171 8.14645 3.14645Z"
                    fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path>
            </svg>
        </div>
        <div class="card output-card">
            <div class="output" style="font-size: large; font-weight: 600;"></div>
            <div class="pill">
                Output
            </div>
        </div>
    </div>
    <div style="align-items: center; gap: 5px; font-size: 8px; display: flex; justify-content: end; margin-top: 5px;">
        <div class="copy">
            Copiar resultado
        </div>
        <div class="icon">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 2V1H10V2H5ZM4.75 0C4.33579 0 4 0.335786 4 0.75V1H3.5C2.67157 1 2 1.67157 2 2.5V12.5C2 13.3284 2.67157 14 3.5 14H11.5C12.3284 14 13 13.3284 13 12.5V2.5C13 1.67157 12.3284 1 11.5 1H11V0.75C11 0.335786 10.6642 0 10.25 0H4.75ZM11 2V2.25C11 2.66421 10.6642 3 10.25 3H4.75C4.33579 3 4 2.66421 4 2.25V2H3.5C3.22386 2 3 2.22386 3 2.5V12.5C3 12.7761 3.22386 13 3.5 13H11.5C11.7761 13 12 12.7761 12 12.5V2.5C12 2.22386 11.7761 2 11.5 2H11Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
        </div>

    </div>

</div>`;

        this.input = this.shadowRoot.querySelector('.input');
        this.output = this.shadowRoot.querySelector('.output');
        this.outputCard = this.shadowRoot.querySelector('.output-card');
        this.changeOverlay = this.changeOverlay.bind(this);
        this.outputCard.addEventListener('click', this.copyOutput.bind(this))
        this.icon = this.shadowRoot.querySelector('.icon');
        this.copy = this.shadowRoot.querySelector('.copy');
    }

    copyOutput() {
        copyTextToClipboard(this.output.textContent);
        const self = this;
        this.icon.style.backgroundColor = '#059669';
        this.copy.textContent = '¡Copiado!'
        this.icon.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="feather feather-check"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        setTimeout(function () {
            self.icon.innerHTML = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 2V1H10V2H5ZM4.75 0C4.33579 0 4 0.335786 4 0.75V1H3.5C2.67157 1 2 1.67157 2 2.5V12.5C2 13.3284 2.67157 14 3.5 14H11.5C12.3284 14 13 13.3284 13 12.5V2.5C13 1.67157 12.3284 1 11.5 1H11V0.75C11 0.335786 10.6642 0 10.25 0H4.75ZM11 2V2.25C11 2.66421 10.6642 3 10.25 3H4.75C4.33579 3 4 2.66421 4 2.25V2H3.5C3.22386 2 3 2.22386 3 2.5V12.5C3 12.7761 3.22386 13 3.5 13H11.5C11.7761 13 12 12.7761 12 12.5V2.5C12 2.22386 11.7761 2 11.5 2H11Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`;
            self.copy.textContent = 'Copiar resultado'
            self.icon.style.backgroundColor = '#6b7280';

        }, 1200);
    }

    changeOverlay(event) {
        const { input, output } = event.detail;
        this.input.textContent = input;
        this.output.textContent = (output !== undefined && output !== null) ? output : '';
    }

    connectedCallback() {
        document.addEventListener('change-overlay', this.changeOverlay);
        const title = this.getAttribute('title');
        this.shadowRoot.querySelector('.title').textContent = title;
    }

    disconnectedCallback() {
        document.removeEventListener('change-overlay', this.changeOverlay);
    }
}
customElements.define('overlay-component', OverlayComponent);
