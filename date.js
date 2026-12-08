class MyDate extends HTMLElement {
    constructor() {
        super();
        const shadowRoot = this.attachShadow({ mode: 'open' });
        const template = `
<style>
  div {
    color: var(--text-secondary, #374151);
    font-family: var(--font-family, sans-serif);
    font-weight: 500;
    font-size: 17px;
  }
</style>
<div>
  <span></span>
</div>`;

        shadowRoot.innerHTML = template;
    }

    connectedCallback() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const date = new Date().toLocaleDateString('es-ES', options).replace(/ de /g, ' ');;
        this.shadowRoot.querySelector('span').textContent = date;
    }
}

customElements.define('my-date', MyDate);