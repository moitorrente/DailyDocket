const TIMER_ICONS = {
  pause: `<svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 3C5.77614 3 6 3.22386 6 3.5V11.5C6 11.7761 5.77614 12 5.5 12C5.22386 12 5 11.7761 5 11.5V3.5C5 3.22386 5.22386 3 5.5 3ZM9.5 3C9.77614 3 10 3.22386 10 3.5V11.5C10 11.7761 9.77614 12 9.5 12C9.22386 12 9 11.7761 9 11.5V3.5C9 3.22386 9.22386 3 9.5 3Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`,
  play: `<svg width="14" height="14" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3.24182 2.32181C3.3919 2.23132 3.5784 2.22601 3.73338 2.30781L12.7334 7.05781C12.8974 7.14436 13 7.31457 13 7.5C13 7.68543 12.8974 7.85564 12.7334 7.94219L3.73338 12.6922C3.5784 12.774 3.3919 12.7687 3.24182 12.6782C3.09175 12.5877 3 12.4252 3 12.25V2.75C3 2.57476 3.09175 2.4123 3.24182 2.32181Z" fill="currentColor"></path></svg>`
};

class TimerComponent extends HTMLElement {
  static get observedAttributes() {
    return ['time'];
  }

  constructor() {
    super();

    this.innerHTML = `<div class="timer-container hidden">
  <div class="pie" style="--p:0;--c:var(--accent, #2563eb);--b:4px"></div>
  <div class="timer" title="Pausar / Reanudar">15:00</div>
  <span class="timer-task hidden" title=""></span>
  <button id="toggle-pomodoro" class="pomodoro-btn" type="button" aria-label="Modo Pomodoro 25/5" title="Activar modo Pomodoro (25/5)">🍅 25/5</button>
  <div class="navigation">
    <button id="toggle-pause" type="button" aria-label="Pausar temporizador" title="Pausar">${TIMER_ICONS.pause}</button>
    <button id="stop" type="button" aria-label="Detener temporizador" title="Detener">${ICONS.close(15)}</button>
  </div>
</div>`;

    this.timerContainer = this.querySelector('.timer-container');
    this.pie = this.querySelector('.pie');
    this.timerEl = this.querySelector('.timer');
    this.taskChipEl = this.querySelector('.timer-task');
    this.pomodoroBtn = this.querySelector('#toggle-pomodoro');
    this.pauseBtn = this.querySelector('#toggle-pause');
    this.stopBtn = this.querySelector('#stop');

    this.timerEl.addEventListener('click', this.startTimer.bind(this));
    this.pauseBtn.addEventListener('click', this.startTimer.bind(this));
    this.pomodoroBtn.addEventListener('click', this.togglePomodoro.bind(this));
    this.stopBtn.addEventListener('click', this.stopTimer.bind(this));

    this.intervalId = null;
    this.running = false;
    this.time = 15 * 60;
    this.originalTime = 15 * 60;
    this.pomodoroMode = false;
    this.pomodoroPhase = 'focus';
    this.pomodoroCycle = 1;
    this.taskTitle = '';
  }

  connectedCallback() {
    if (this.querySelector('style')) return;
    this.insertAdjacentHTML('beforeend', `<style>
  @property --p {
    syntax: '<number>';
    inherits: true;
    initial-value: 0;
  }

  timer-component .pie {
    --p: 0;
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
    min-height: 42px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-primary, #111827);
    border-radius: var(--radius-md, 10px);
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: row;
    flex-wrap: wrap;
    padding: 4px 8px;
    gap: 6px;
    box-sizing: border-box;
    transition: border-color 0.15s ease, opacity 0.15s ease;
  }

  timer-component .timer-container.is-paused .timer {
    opacity: 0.6;
  }

  timer-component .timer-container.is-break {
    border-color: rgba(22, 163, 74, 0.4);
  }

  timer-component .timer {
    display: flex;
    font-size: 18px;
    border-radius: var(--radius-sm, 8px);
    font-weight: 500;
    justify-content: center;
    align-items: center;
    text-align: center;
    padding: 2px 6px;
    transition: background-color 0.15s ease, opacity 0.15s ease;
    user-select: none;
  }

  timer-component .timer:hover {
    background-color: var(--surface-hover, #e5e7eb);
    cursor: pointer;
  }

  timer-component .timer-task {
    font-family: var(--font-family, sans-serif);
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary, #374151);
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 999px;
    padding: 2px 8px;
    max-width: 130px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  timer-component .pomodoro-btn {
    font-family: var(--font-family, sans-serif);
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    padding: 5px 8px;
    border-radius: 999px;
    border: 1px solid var(--border-color, #e5e7eb);
    background-color: var(--surface-card, #ffffff);
    color: var(--text-secondary, #374151);
    white-space: nowrap;
  }

  timer-component .pomodoro-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  timer-component .pomodoro-btn.active {
    background-color: var(--accent-soft, #eff6ff);
    border-color: var(--accent, #2563eb);
    color: var(--accent, #2563eb);
  }

  timer-component .pomodoro-btn.is-break {
    background-color: rgba(22, 163, 74, 0.14);
    border-color: #16a34a;
    color: #16a34a;
  }

  timer-component .navigation {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 2px;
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
    transition: background-color .15s ease, color .15s ease, border-color .15s ease;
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

  disconnectedCallback() {
    clearInterval(this.intervalId);
    this.intervalId = null;
  }

  startFocus({ minutes = 25, taskTitle = '', pomodoro = false } = {}) {
    const parsedMinutes = Number(minutes);
    const validMinutes = !Number.isNaN(parsedMinutes) && parsedMinutes > 0 ? parsedMinutes : 25;

    clearInterval(this.intervalId);
    this.intervalId = null;
    this.running = false;

    this.pomodoroMode = Boolean(pomodoro);
    this.pomodoroPhase = 'focus';
    this.pomodoroCycle = 1;
    this.taskTitle = typeof taskTitle === 'string' ? taskTitle.trim() : '';

    this.time = Math.round(validMinutes * 60);
    this.originalTime = this.time;

    this.updateUI();
    this.show();
    this.startTimer();
  }

  togglePomodoro() {
    if (this.pomodoroMode) {
      this.pomodoroMode = false;
      this.pomodoroPhase = 'focus';
      this.pomodoroCycle = 1;
      this.updateUI();
      return;
    }

    clearInterval(this.intervalId);
    this.intervalId = null;
    this.running = false;

    this.pomodoroMode = true;
    this.pomodoroPhase = 'focus';
    this.pomodoroCycle = 1;
    this.time = 25 * 60;
    this.originalTime = this.time;

    this.updateUI();
    this.startTimer();
  }

  updateUI() {
    this.timerEl.textContent = secondsToTime(this.time);

    if (this.pie) {
      const progress = this.originalTime > 0
        ? ((this.originalTime - this.time) / this.originalTime) * 100
        : 0;
      this.pie.style.setProperty('--p', progress);
      this.pie.style.setProperty(
        '--c',
        this.pomodoroMode && this.pomodoroPhase === 'break' ? '#16a34a' : 'var(--accent, #2563eb)'
      );
    }

    if (this.taskChipEl) {
      if (this.taskTitle) {
        this.taskChipEl.textContent = this.taskTitle;
        this.taskChipEl.title = this.taskTitle;
        this.taskChipEl.classList.remove('hidden');
      } else {
        this.taskChipEl.textContent = '';
        this.taskChipEl.title = '';
        this.taskChipEl.classList.add('hidden');
      }
    }

    if (this.pomodoroBtn) {
      this.pomodoroBtn.classList.toggle('active', this.pomodoroMode && this.pomodoroPhase === 'focus');
      this.pomodoroBtn.classList.toggle('is-break', this.pomodoroMode && this.pomodoroPhase === 'break');
      if (!this.pomodoroMode) {
        this.pomodoroBtn.textContent = '🍅 25/5';
        this.pomodoroBtn.title = 'Activar modo Pomodoro (25/5)';
      } else if (this.pomodoroPhase === 'break') {
        this.pomodoroBtn.textContent = '☕ Descanso';
        this.pomodoroBtn.title = 'Desactivar modo Pomodoro';
      } else {
        this.pomodoroBtn.textContent = `🍅 Focus #${this.pomodoroCycle}`;
        this.pomodoroBtn.title = 'Desactivar modo Pomodoro';
      }
    }

    if (this.pauseBtn) {
      this.pauseBtn.innerHTML = this.running ? TIMER_ICONS.pause : TIMER_ICONS.play;
      this.pauseBtn.setAttribute('aria-label', this.running ? 'Pausar temporizador' : 'Reanudar temporizador');
      this.pauseBtn.title = this.running ? 'Pausar' : 'Reanudar';
    }

    if (this.timerContainer) {
      this.timerContainer.classList.toggle('is-paused', !this.running);
      this.timerContainer.classList.toggle('is-break', this.pomodoroMode && this.pomodoroPhase === 'break');
    }
  }

  notifyCompletion(title, body) {
    if (typeof playChime === 'function') {
      playChime();
    }
    window.vibrateFeedback?.([200, 100, 200]);

    if (typeof showToast === 'function') {
      showToast(body);
    } else {
      document.dispatchEvent(new CustomEvent('toast-message', { detail: body }));
    }

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body,
          icon: 'icon.svg',
          vibrate: [200, 100, 200]
        });
        notification.onclick = function () {
          window.focus();
          notification.close();
        };
      } catch (e) {}
    }
  }

  handleComplete() {
    clearInterval(this.intervalId);
    this.intervalId = null;
    this.running = false;

    if (this.pomodoroMode) {
      if (this.pomodoroPhase === 'focus') {
        const suffix = this.taskTitle ? ` (${this.taskTitle})` : '';
        this.notifyCompletion(
          `Focus #${this.pomodoroCycle} completado`,
          `Focus #${this.pomodoroCycle} completado${suffix} · Descanso de 5 min`
        );
        this.pomodoroPhase = 'break';
        this.time = 5 * 60;
        this.originalTime = this.time;
        this.updateUI();
        this.startTimer();
        return;
      }

      this.pomodoroCycle++;
      this.notifyCompletion(
        'Descanso terminado',
        `Descanso terminado · Iniciando Focus #${this.pomodoroCycle}`
      );
      this.pomodoroPhase = 'focus';
      this.time = 25 * 60;
      this.originalTime = this.time;
      this.updateUI();
      this.startTimer();
      return;
    }

    const msg = this.taskTitle
      ? `Fin del temporizador: ${this.taskTitle}`
      : 'Fin del temporizador';
    this.notifyCompletion('Fin del temporizador', msg);
    this.updateUI();
  }

  startTimer() {
    if (this.running) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.running = false;
      this.updateUI();
      return;
    }

    if (this.time <= 0) {
      this.time = this.originalTime > 0 ? this.originalTime : 15 * 60;
    }

    this.running = true;
    this.updateUI();

    this.intervalId = setInterval(() => {
      if (this.time > 0) {
        this.time--;
        this.updateUI();
      } else {
        this.handleComplete();
      }
    }, 1000);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'time') {
      const minutes = parseInt(newValue, 10);
      if (Number.isNaN(minutes) || minutes <= 0) return;
      this.startFocus({ minutes, taskTitle: '', pomodoro: false });
    }
  }

  stopTimer() {
    clearInterval(this.intervalId);
    this.intervalId = null;
    this.running = false;
    this.pomodoroMode = false;
    this.pomodoroPhase = 'focus';
    this.pomodoroCycle = 1;
    this.taskTitle = '';
    this.time = 15 * 60;
    this.originalTime = 15 * 60;
    this.updateUI();
    this.hide();
  }

  hide() {
    this.timerContainer.classList.add('hidden');
  }

  show() {
    this.timerContainer.classList.remove('hidden');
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
