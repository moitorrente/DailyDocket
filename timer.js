class TimerComponent extends HTMLElement {
  static get observedAttributes() {
    return ['time'];
  }
  constructor() {
    super();

    this.innerHTML = `<div class="timer-container hidden">
    <div class="pie" style="--p:0;--c:var(--accent, #2563eb);--b:4px"></div>
  <div class="timer">15:00</div>
  <div class="navigation">

    <button id="stop" type="button" aria-label="Detener temporizador">${ICONS.close(15)}</button>
  </div>
</div>`;

    this.timerContainer = this.querySelector('.timer-container');
    this.chart = this.querySelector('#chart')
    this.timerEl = this.querySelector('.timer');
    this.stopBtn = this.querySelector('#stop');

    this.timerEl.addEventListener('click', this.startTimer.bind(this));
    this.stopBtn.addEventListener('click', this.stopTimer.bind(this));

    this.running = false;
    this.time = 15 * 60;
  }

  connectedCallback() {
    this.insertAdjacentHTML('beforeend', `<style>
  @property --p {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }

  timer-component .pie {
    --p: 20;
    --b: 4px;
    --c: var(--accent, #2563eb);
    --w: 20px;

    width: var(--w);
    aspect-ratio: 1;
    position: relative;
    display: inline-grid;
    place-content: center;
    flex-shrink: 0;
  }

  timer-component .pie:before,
  timer-component .pie:after {
    content: "";
    position: absolute;
    border-radius: 50%;
  }

  timer-component .pie:before {
    inset: 0;
    background:
      radial-gradient(farthest-side, var(--c) 98%, #0000) top/var(--b) var(--b) no-repeat,
      conic-gradient(var(--c) calc(var(--p)*1%), var(--border-color, #e5e7eb) 0);
    -webkit-mask: radial-gradient(farthest-side, #0000 calc(99% - var(--b)), #000 calc(100% - var(--b)));
    mask: radial-gradient(farthest-side, #0000 calc(99% - var(--b)), #000 calc(100% - var(--b)));
  }

  timer-component .pie:after {
    inset: calc(50% - var(--b)/2);
    background: var(--c);
    transform: rotate(calc(var(--p)*3.6deg)) translateY(calc(50% - var(--w)/2));
  }

  timer-component .timer-container {
    font-family: 'Roboto Mono', ui-monospace, monospace;
    min-width: 170px;
    height: 42px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-primary, #111827);
    border-radius: var(--radius-md, 10px);
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: row;
    padding: 4px 8px;
    gap: 8px;
    box-sizing: border-box;
  }

  timer-component .timer {
    display: flex;
    flex-grow: 1;
    font-size: 19px;
    border-radius: var(--radius-sm, 8px);
    font-weight: 500;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 2px 6px;
    transition: background-color 0.15s ease;
  }

  timer-component .timer:hover {
    background-color: var(--surface-hover, #e5e7eb);
    cursor: pointer;
  }

  timer-component .navigation {
    display: flex;
    justify-content: center;
    gap: 3px;
  }

  timer-component button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background-color: transparent;
    color: var(--text-muted, #6b7280);
    border: none;
    border-radius: var(--radius-sm, 8px);
    padding: 6px;
    cursor: pointer;
    transition: background-color .15s ease, color .15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  timer-component button:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  timer-component .hidden {
    display: none;
  }
</style>`);

  }

  startTimer() {
    const pie = this.querySelector('.pie');
    if (this.running) {
      clearInterval(this.intervalId);
    } else {
      this.intervalId = setInterval(() => {
        if (this.time > 0) {
          this.time--;
          this.timerEl.textContent = secondsToTime(this.time);
          if (pie && this.originalTime > 0) {
            pie.style.setProperty('--p', ((this.originalTime - this.time) / this.originalTime * 100));
          }
        } else {
          clearInterval(this.intervalId);
          this.running = false;
          window.vibrateFeedback?.([200, 100, 200]);
          document.dispatchEvent(new CustomEvent('toast-message', {
            detail: 'Fin del temporizador'
          }));
          if ('Notification' in window) {
            // Pedir permiso para mostrar notificaciones
            Notification.requestPermission().then(function (permission) {

              // Si el usuario da permiso
              if (permission === "granted") {
                // Crear la notificación
                const notification = new Notification("Fin del timer", {
                  body: "Se ha finalizado el timer",
                  icon: "icon.svg",
                  vibrate: [200, 100, 200]
                });

                // Mostrar la notificación
                notification.onclick = function () {
                  window.focus();
                  notification.close();
                };
              }
            });
          }
        }
      }, 1000);
    }
    this.running = !this.running;
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'time') {
      const minutes = parseInt(newValue, 10);
      if (Number.isNaN(minutes) || minutes <= 0) return;
      this.stopTimer();
      this.time = minutes * 60;
      this.originalTime = this.time;
      this.timerEl.textContent = secondsToTime(this.time);
      const pie = this.querySelector('.pie');
      if (pie) pie.style.setProperty('--p', 0);
      this.running = false;
      this.show();
      this.startTimer();
    }
  }

  stopTimer() {
    clearInterval(this.intervalId);
    this.hide();
  }

  hide() {
    this.timerContainer.classList.add("hidden");
  }

  show() {
    this.timerContainer.classList.remove("hidden");
  }


}

function secondsToTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const formattedHours = hours > 0 ? `${hours < 10 ? `0${hours}` : `${hours}`}:` : '';
  const formattedMinutes = `${minutes < 10 ? `0${minutes}` : `${minutes}`}:`;
  const formattedSeconds = remainingSeconds < 10 ? `0${remainingSeconds}` : `${remainingSeconds}`;

  return `${formattedHours}${formattedMinutes}${formattedSeconds}`;
}

window.customElements.define('timer-component', TimerComponent);
