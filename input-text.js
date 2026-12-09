class InputText extends HTMLElement {
    constructor() {
        super();
        const shadow = this.attachShadow({ mode: 'open' });
        this.today = new Date().toLocaleDateString('es-ES');
        this.taskId = Number(localStorage.getItem('maxId')) || 0;
        this.state = 'initial';
        this.editing = false;
        this.selectedCommandIndex = -1;
        this.matchedCommands = [];

        this.hubIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="2"></rect><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"></rect><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"></rect><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"></rect></svg>`;
        this.sendArrowSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="6 11 12 5 18 11"></polyline></svg>`;
        this.checkIconSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        this.micIconSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"></rect><path d="M5 10v1a7 7 0 0 0 14 0v-1"></path><line x1="12" y1="18" x2="12" y2="22"></line></svg>`;
        this.speechSupported = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
        this.recognition = null;
        this.isListening = false;

        shadow.innerHTML = `<style>
  * { box-sizing: border-box; }
  :host { display: block; width: 100%; }
  .wrapper {
    position: relative;
    width: 100%;
    font-family: var(--font-family, sans-serif);
  }

  .composer-card {
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 14px;
    box-shadow: var(--shadow-sm, 0 2px 10px rgba(15, 23, 42, 0.08));
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
    overflow: hidden;
  }

  .wrapper.focused .composer-card {
    border-color: rgba(59, 130, 246, 0.55);
    background: linear-gradient(135deg, var(--surface-card, #ffffff) 0%, var(--accent-soft, #eff6ff) 100%);
    box-shadow: 0 0 0 3px var(--accent-soft, #eff6ff), 0 8px 24px -6px rgba(37, 99, 235, 0.22);
  }

  .edit-banner {
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 6px 12px;
    background-color: var(--accent-soft, #eff6ff);
    color: var(--accent, #2563eb);
    font-size: 12px;
    font-weight: 600;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
  }

  .edit-banner.visible {
    display: flex;
  }

  .edit-cancel-btn {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    padding: 2px 6px;
    border-radius: 6px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .edit-cancel-btn:hover {
    background-color: rgba(37, 99, 235, 0.12);
  }

  .main-row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 6px 6px 10px;
  }

  .command-badge {
    min-width: 44px;
    display: none;
    align-items: center;
    justify-content: center;
    background-color: var(--accent-soft, #eff6ff);
    border: 1px solid transparent;
    color: var(--accent, #2563eb);
    border-radius: var(--radius-sm, 8px);
    padding: 6px 10px;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-weight: 600;
    font-size: 13px;
    flex-shrink: 0;
  }

  .task-input {
    border: none;
    background-color: transparent;
    color: var(--text-primary, #111827);
    padding: 7px 6px;
    font-family: inherit;
    font-weight: 400;
    font-size: 15px;
    line-height: 24px;
    min-width: 0;
    height: 38px;
    flex: 1;
    width: 100%;
    outline: none;
    resize: none;
    white-space: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }

  .task-input::-webkit-scrollbar {
    display: none;
  }

  .task-input::placeholder {
    color: var(--text-muted, #6b7280);
  }

  .task-input::selection {
    background-color: var(--accent, #2563eb);
    color: #ffffff;
  }

  .submit-btn.listening {
    background-color: var(--danger-soft, #fee2e2);
    color: var(--danger, #dc2626);
    animation: mic-pulse 1.2s ease-in-out infinite;
  }

  @keyframes mic-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.06); }
  }

  .submit-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border: none;
    border-radius: 10px;
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-muted, #6b7280);
    font-size: 20px;
    font-weight: 500;
    line-height: 1;
    cursor: pointer;
    flex-shrink: 0;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
  }

  .submit-btn:hover {
    background-color: var(--surface-hover, #e5e7eb);
    color: var(--text-primary, #111827);
  }

  .submit-btn.has-text {
    background-color: var(--text-primary, #111827);
    color: var(--surface-card, #ffffff);
  }

  .submit-btn.has-text:hover {
    background-color: var(--text-secondary, #374151);
    color: var(--surface-card, #ffffff);
  }

  .submit-btn:active {
    transform: scale(0.94);
  }

  .menu {
    display: none;
    font-size: 13px;
    color: var(--text-secondary, #374151);
    padding: 4px;
    width: 100%;
    margin-top: 6px;
    max-height: 45vh;
    overflow: auto;
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: 10px;
    box-shadow: var(--shadow-modal, 0 20px 45px rgba(15, 23, 42, 0.16));
    z-index: 999;
  }

  .cmd-category {
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-muted, #6b7280);
    padding: 6px 8px 2px 8px;
  }

  .cmd-category:first-of-type {
    padding-top: 2px;
  }

  .cmd-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 8px;
    border-radius: var(--radius-sm, 8px);
    font-size: 13px;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition: background-color 0.15s ease;
  }

  .cmd-item.active {
    background-color: var(--surface-subtle, #f3f4f6);
  }

  .cmd-name {
    min-width: 86px;
    font-weight: 600;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    color: var(--text-primary, #111827);
    flex-shrink: 0;
  }

  .cmd-desc {
    color: var(--text-muted, #6b7280);
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 10px;
    text-align: right;
  }

  .hotkeys {
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .hotkey-key {
    font-size: 10px;
    background-color: var(--surface-subtle, #f3f4f6);
    border: 1px solid var(--border-color, #e5e7eb);
    color: var(--text-muted, #6b7280);
    padding: 2px;
    min-width: 18px;
    height: 18px;
    border-radius: 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background-color: transparent; }
  ::-webkit-scrollbar-thumb { background-color: var(--border-color, #d1d5db); border-radius: 20px; }

  @media (max-width: 768px) {
    .wrapper {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 950;
      padding: 8px 10px calc(10px + env(safe-area-inset-bottom)) 10px;
      background-color: var(--surface-page, #f8fafc);
      border-top: 1px solid var(--border-subtle, #f1f5f9);
      box-shadow: 0 -6px 24px rgba(15, 23, 42, 0.08);
    }

    .task-input {
      font-size: 16px;
    }

    .menu {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: calc(100% + 6px);
      width: auto;
      margin-top: 0;
      padding: 3px;
      max-height: 44dvh;
    }

    .menu .cmd-category {
      padding: 4px 6px 2px 6px;
      font-size: 9.5px;
    }

    .menu .cmd-item {
      min-height: 28px;
      padding: 3px 7px;
      gap: 6px;
      font-size: 12.5px;
    }

    .menu .cmd-name {
      min-width: 78px;
    }

    .menu .cmd-desc {
      font-size: 11.5px;
    }
  }

  @media (hover: none), (pointer: coarse) {
    .hotkeys { display: none !important; }
  }
</style>
<div class="wrapper">
  <div class="composer-card">
    <div class="edit-banner">
      <span>Editando tarea</span>
      <button type="button" class="edit-cancel-btn" aria-label="Cancelar edición">${ICONS.close(13)} Cancelar</button>
    </div>
    <div class="main-row">
      <div class="command-badge"></div>
      <textarea rows="1" class="task-input" name="dd-composer-note" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-autocomplete="none" data-form-type="other" data-lpignore="true" data-1p-ignore="true" data-bwignore="true" placeholder="Añadir tarea · / comandos · = calcular"></textarea>
      <button type="button" class="submit-btn" aria-label="Añadir tarea" title="Añadir tarea">${this.sendArrowSvg}</button>
    </div>
  </div>
  <div id="menu" class="menu"></div>
</div>`;

        this.wrapperEl = shadow.querySelector('.wrapper');
        this.editBanner = shadow.querySelector('.edit-banner');
        this.editCancelBtn = shadow.querySelector('.edit-cancel-btn');
        this.commandContainer = shadow.querySelector('.command-badge');
        this.input = shadow.querySelector('.task-input');
        this.submitBtn = shadow.querySelector('.submit-btn');
        this.menu = shadow.querySelector('#menu');

        const googleIcon = `<svg width="20" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 48 48"><defs><path id="a" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"/></defs><clipPath id="b"><use xlink:href="#a" overflow="visible"/></clipPath><path clip-path="url(#b)" fill="#FBBC05" d="M0 37V11l17 13z"/><path clip-path="url(#b)" fill="#EA4335" d="M0 11l17 13 7-6.1L48 14V0H0z"/><path clip-path="url(#b)" fill="#34A853" d="M0 37l30-23 7.9 1L48 0v48H0z"/><path clip-path="url(#b)" fill="#4285F4" d="M48 48L17 24l-4-3 35-10z"/></svg>`;
        const waIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>`;
        const mapsIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
        const ytIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="4"></rect><polygon points="10 9 15 12 10 15 10 9" fill="currentColor" stroke="none"></polygon></svg>`;
        const wikiIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg>`;
        const raeIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`;

        this.defaultPlaceholder = 'Añadir tarea · / comandos · = calcular';

        this.apps = [
            { command: '/global', label: 'Visión global', description: 'Todas las tareas de todos los workspaces', category: 'Herramientas', action: () => this.globalOverview(), quick: 'G' },
            { command: '/calendar', label: 'Calendario', description: 'Muestra el calendario', category: 'Herramientas', action: () => this.calendar(), quick: 'C' },
            { command: '/timer', label: 'Temporizador', description: 'Crea un temporizador', category: 'Herramientas', action: (time) => this.timer(time), quick: 'T', composable: true, placeholder: 'Minutos para el temporizador (ej. 15, 25)…', submitLabel: 'Iniciar temporizador', inputMode: 'decimal' },
            { command: '/pomodoro', label: 'Pomodoro', description: 'Ciclo enfoque 25/5 min', category: 'Herramientas', action: () => this.pomodoro() },
            { command: '/focus', label: 'Solo 1 tarea', description: 'Vista de enfoque una a una', category: 'Herramientas', action: () => this.focusMode() },
            { command: '/zen', label: 'Modo Zen', description: 'Vista sin distracciones', category: 'Herramientas', action: () => this.zen(), quick: 'Z' },
            { command: '/pad', label: 'Bloc de notas', description: 'Notas rápidas del workspace', category: 'Herramientas', action: () => this.pad(), quick: 'P' },
            { command: '/voz', label: 'Dictar por voz', description: 'Captura una tarea hablando', category: 'Herramientas', action: () => this.toggleVoiceDictation() },
            { command: '/wa', label: 'WhatsApp', description: 'Abre chat sin guardar contacto', category: 'Herramientas', action: (text) => this.whatsapp(text), composable: true, icon: waIcon, placeholder: 'Teléfono y mensaje opcional (ej. 612345678 Hola)…', submitLabel: 'Abrir en WhatsApp' },
            { command: '/filter', label: 'Filtrar', description: 'Busca y filtra tareas', category: 'Herramientas', action: () => this.toggleFilter(), quick: 'F' },
            { command: '/stats', label: 'Estadísticas', description: 'Resumen diario y racha', category: 'Herramientas', action: () => this.stats() },
            { command: '/sticky', label: 'Sticky note', description: 'Crea una sticky note', category: 'Herramientas', action: () => this.sticky(), quick: 'S' },
            { command: '/clock', label: 'Reloj', description: 'Muestra la hora', category: 'Herramientas', action: () => this.clock() },
            { command: '/workspaces', label: 'Workspaces', description: 'Gestiona workspaces', category: 'Herramientas', action: () => this.workspaces(), quick: 'B' },
            { command: '/hub', label: 'Comandos y hub', description: 'Lanza el hub de apps', category: 'Herramientas', action: () => this.hub(), quick: 'H' },
            { command: '/settings', label: 'Preferencias', description: 'Abre las preferencias', category: 'Herramientas', action: () => this.preferences() },
            { command: '/search', label: 'Google', description: 'Busca en Google', category: 'Búsquedas', action: (text) => this.search(text), composable: true, icon: googleIcon, placeholder: 'Buscar en Google…', submitLabel: 'Buscar en Google' },
            { command: '/yt', label: 'YouTube', description: 'Busca vídeos en YouTube', category: 'Búsquedas', action: (text) => this.youtube(text), composable: true, icon: ytIcon, placeholder: 'Buscar vídeos en YouTube…', submitLabel: 'Buscar en YouTube' },
            { command: '/wiki', label: 'Wikipedia', description: 'Consulta en Wikipedia', category: 'Búsquedas', action: (text) => this.wikipedia(text), composable: true, icon: wikiIcon, placeholder: 'Buscar artículo en Wikipedia…', submitLabel: 'Buscar en Wikipedia' },
            { command: '/rae', label: 'RAE', description: 'Consulta el diccionario de la RAE', category: 'Búsquedas', action: (text) => this.rae(text), composable: true, icon: raeIcon, placeholder: 'Palabra a consultar en la RAE…', submitLabel: 'Consultar en la RAE' },
            { command: '/maps', label: 'Google Maps', description: 'Busca un lugar en Maps', category: 'Búsquedas', action: (text) => this.maps(text), composable: true, icon: mapsIcon, placeholder: 'Lugar o dirección en Google Maps…', submitLabel: 'Buscar en Google Maps' },
            { command: '/upper', label: 'MAYÚSCULAS', description: 'Texto a MAYÚSCULAS', category: 'Texto', action: (text) => this.toUpper(text), composable: true, overlay: true, placeholder: 'Escribe el texto para convertir a MAYÚSCULAS…', submitLabel: 'Copiar resultado' },
            { command: '/lower', label: 'minúsculas', description: 'Texto a minúsculas', category: 'Texto', action: (text) => this.toLower(text), composable: true, overlay: true, placeholder: 'Escribe el texto para convertir a minúsculas…', submitLabel: 'Copiar resultado' },
            { command: '/title', label: 'Title Case', description: 'Texto a Title Case', category: 'Texto', action: (text) => this.toTitleCase(text), composable: true, overlay: true, placeholder: 'Escribe el texto para pasar a Title Case…', submitLabel: 'Copiar resultado' },
            { command: '/words', label: 'Contar palabras', description: 'Cuenta las palabras', category: 'Texto', action: (text) => this.countWords(text), composable: true, overlay: true, placeholder: 'Escribe o pega texto para contar palabras…', submitLabel: 'Copiar resultado' },
            { command: '/len', label: 'Longitud', description: 'Longitud del texto', category: 'Texto', action: (text) => this.len(text), composable: true, overlay: true, placeholder: 'Escribe o pega texto para medir su longitud…', submitLabel: 'Copiar resultado' },
            { command: '/export', label: 'Exportar JSON', description: 'Exporta copia JSON', category: 'Datos', action: () => this.export(), quick: 'E' },
            { command: '/import', label: 'Importar JSON', description: 'Importa copia JSON', category: 'Datos', action: () => this.import() },
            { command: '/text', label: 'Exportar TXT', description: 'Exporta / comparte TXT', category: 'Datos', action: () => this.exportText() },
            { command: '/md', label: 'Exportar MD', description: 'Exporta / comparte MD', category: 'Datos', action: () => this.exportMD() },
            { command: '/delete', label: 'Borrar tareas', description: 'Borra tareas del workspace', category: 'Datos', action: () => this.deleteAll(), danger: true }
        ];

        // Atajos Alt + tecla en un único listener global
        const quickMap = new Map(this.apps.filter(a => a.quick).map(a => [a.quick, a]));
        document.addEventListener('keyup', (event) => {
            if (!event.altKey) return;
            const app = quickMap.get(event.key.toUpperCase());
            if (app) {
                event.preventDefault();
                event.stopPropagation();
                app.action();
            }
        });

        this.menu.addEventListener('click', (e) => e.stopPropagation());
        this.wrapperEl.addEventListener('click', (e) => e.stopPropagation());

        this.editCancelBtn.addEventListener('click', () => {
            this.editing = false;
            this.setState('initial');
            showToast('Edición cancelada');
        });

        this.input.addEventListener('focus', () => {
            this.wrapperEl.classList.add('focused');
            this.syncComposerUI();
        });

        this.input.addEventListener('blur', () => {
            if (!this.editing) {
                this.wrapperEl.classList.remove('focused');
            }
        });

        this.submitBtn.addEventListener('click', (e) => {
            if (this.isListening) {
                e.stopPropagation();
                this.toggleVoiceDictation();
                return;
            }
            if (this.submitBtn.dataset.mode === 'hub') {
                e.stopPropagation();
                this.hub();
                return;
            }
            this.submitInput();
        });
        this.input.addEventListener('keydown', (e) => this.handleKeyDown(e));
        this.input.addEventListener('input', (e) => this.handleInput(e));
        window.addEventListener('click', () => {
            this.closeCommandMenu();
            if (!this.input.value.trim() && !this.editing) {
                this.wrapperEl.classList.remove('focused');
                this.syncComposerUI();
            }
        });

        this.syncComposerUI();
    }

    syncComposerUI() {
        const hasText = this.input.value.trim().length > 0;
        const activeCmd = (this.state === 'command' || this.state === 'overlay') && this.command
            ? this.apps.find(a => a.command === this.command)
            : null;
        const showHub = !hasText && !this.editing && !this.isListening && this.state === 'initial';
        this.submitBtn.dataset.mode = this.isListening ? 'listening' : (showHub ? 'hub' : 'submit');
        this.submitBtn.classList.toggle('listening', this.isListening);
        this.submitBtn.classList.toggle('has-text', !this.isListening && !showHub && (hasText || Boolean(this.editing)));

        if (this.isListening) {
            this.input.placeholder = 'Escuchando… habla para dictar tu tarea';
            this.input.inputMode = 'text';
        } else if (this.editing) {
            this.input.placeholder = 'Edita el texto de la tarea…';
            this.input.inputMode = 'text';
        } else if (activeCmd) {
            this.input.placeholder = activeCmd.placeholder || `Escribe para ${activeCmd.label || activeCmd.command}…`;
            this.input.inputMode = activeCmd.inputMode || 'text';
        } else {
            this.input.placeholder = this.defaultPlaceholder;
            this.input.inputMode = 'text';
        }

        if (this.isListening) {
            this.submitBtn.innerHTML = this.micIconSvg;
            this.submitBtn.setAttribute('aria-label', 'Detener dictado por voz');
            this.submitBtn.title = 'Detener dictado';
        } else if (showHub) {
            this.submitBtn.innerHTML = this.hubIconSvg;
            this.submitBtn.setAttribute('aria-label', 'Comandos y herramientas');
            this.submitBtn.title = 'Comandos y herramientas (/hub · Alt+H)';
        } else if (this.editing) {
            this.submitBtn.innerHTML = this.checkIconSvg;
            this.submitBtn.setAttribute('aria-label', 'Guardar cambios');
            this.submitBtn.title = 'Guardar cambios';
        } else {
            const label = activeCmd?.submitLabel || 'Añadir tarea';
            this.submitBtn.innerHTML = this.sendArrowSvg;
            this.submitBtn.setAttribute('aria-label', label);
            this.submitBtn.title = label;
        }

        this.editBanner.classList.toggle('visible', Boolean(this.editing));
    }

    toggleVoiceDictation() {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
            showToast('Dictado por voz no soportado en este navegador');
            return;
        }
        if (this.isListening && this.recognition) {
            try { this.recognition.stop(); } catch (e) {}
            return;
        }

        const rec = new SpeechRec();
        rec.lang = navigator.language || 'es-ES';
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;

        this.recognition = rec;
        this.isListening = true;
        this.input.value = '';
        this.syncComposerUI();
        window.vibrateFeedback?.(12);
        showToast('Escuchando… habla para dictar tu tarea');

        let finalTranscript = '';

        rec.onresult = (event) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const text = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalTranscript += text;
                else interim += text;
            }
            const combined = (finalTranscript + interim).trim();
            this.input.value = combined;
            this.setState(combined ? 'input-text' : 'initial');
            this.syncComposerUI();
        };

        rec.onerror = (event) => {
            if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
                showToast('Permiso de micrófono denegado');
            } else if (event.error === 'no-speech') {
                showToast('No se detectó voz');
            } else if (event.error !== 'aborted') {
                showToast('Error al dictar por voz');
            }
        };

        rec.onend = () => {
            this.isListening = false;
            this.recognition = null;
            this.syncComposerUI();
            if (this.input.value.trim()) {
                window.vibrateFeedback?.(8);
                this.input.focus();
            }
        };

        try {
            rec.start();
        } catch (e) {
            this.isListening = false;
            this.recognition = null;
            this.syncComposerUI();
            showToast('No se pudo iniciar el micrófono');
        }
    }

    parseQuickTaskSyntax(rawText) {
        let text = rawText;
        let due = null;
        let priority = null;

        text = text.replace(/(?:^|\s)@(hoy|mañana|manana|semana)(?=\s|$)/gi, (_, kw) => {
            const k = kw.toLowerCase();
            if (k === 'hoy') due = formatDate(new Date());
            else if (k === 'mañana' || k === 'manana') due = getDateAfterDays(1);
            else if (k === 'semana') due = getDateAfterDays(7);
            return ' ';
        });

        text = text.replace(/(?:^|\s)!(blocker|alta|high|media|medium|baja|low)(?=\s|$)/gi, (_, kw) => {
            const map = { blocker: 'blocker', alta: 'high', high: 'high', media: 'medium', medium: 'medium', baja: 'low', low: 'low' };
            priority = map[kw.toLowerCase()] || priority;
            return ' ';
        });

        return {
            cleanRaw: text.replace(/\s{2,}/g, ' ').trim(),
            due,
            priority
        };
    }

    connectedCallback() {
        document.addEventListener('input-edit', (event) => {
            this.editing = event.detail.id;
            this.input.value = event.detail.raw;
            this.setState('input-text');
            this.wrapperEl.classList.add('focused');
            this.syncComposerUI();
            this.input.focus();
        });
    }

    handleKeyDown(event) {
        if ((event.key === 'Backspace' || event.key === 'Delete') && this.commandContainer.innerHTML && this.input.value.length === 0) {
            this.setState('initial');
            return;
        }

        if (event.key === 'Escape') {
            if (this.editing || this.state !== 'initial' || this.menu.style.display === 'block') {
                event.preventDefault();
                if (this.editing) {
                    this.editing = false;
                    showToast('Edición cancelada');
                }
                this.setState('initial');
            }
            return;
        }

        if (this.menu.style.display === 'block' && this.matchedCommands.length > 0) {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                this.selectedCommandIndex = (this.selectedCommandIndex + 1) % this.matchedCommands.length;
                this.highlightCommandItem();
                return;
            }
            if (event.key === 'ArrowUp') {
                event.preventDefault();
                this.selectedCommandIndex = this.selectedCommandIndex <= 0
                    ? this.matchedCommands.length - 1
                    : this.selectedCommandIndex - 1;
                this.highlightCommandItem();
                return;
            }
            if (event.key === 'Tab' || event.key === 'Enter') {
                const chosen = this.matchedCommands[this.selectedCommandIndex >= 0 ? this.selectedCommandIndex : 0];
                if (chosen) {
                    event.preventDefault();
                    this.activateCommandOption(chosen);
                    return;
                }
            }
        }

        if (this.state === 'initial' && event.key === 'ArrowUp') {
            const lastCommand = localStorage.getItem('last-command');
            if (lastCommand) {
                event.preventDefault();
                this.input.value = lastCommand;
                this.input.dispatchEvent(new Event('input'));
            }
            return;
        }

        if (event.key === 'Enter') {
            event.preventDefault();
            this.submitInput();
        }
    }

    handleInput(event) {
        if (/[\r\n]/.test(event.target.value)) {
            event.target.value = event.target.value.replace(/[\r\n]+/g, ' ');
        }
        const text = event.target.value.trim();
        const firstChar = text.charAt(0);

        if (this.state !== 'command' && this.state !== 'overlay') {
            if (text.length === 0) this.setState('initial');
            else if (firstChar === '/') this.setState('input-command');
            else if (firstChar === '=') this.setState('input-calculator');
            else this.setState('input-text');
        } else {
            this.syncComposerUI();
        }

        if (this.state === 'input-calculator') {
            const expr = text.slice(1);
            const result = this.calculadora(expr);
            this.updateOverlay('Calculadora', separateNumbersAndCharacters(expr), result ?? '');
            return;
        }

        if (this.state === 'overlay') {
            const app = this.apps.find(a => a.command === this.command);
            const output = app ? app.action(text) : '';
            this.updateOverlay(app?.description || '', text, output ?? '');
            return;
        }

        if (this.state === 'input-command') {
            const exactMatch = this.apps.find(option => option.command === text);
            this.showCommandList(text);
            if (exactMatch) this.activateCommandOption(exactMatch);
        }
    }

    updateOverlay(title, inputText, outputText) {
        const container = document.querySelector('.overlay-container');
        if (!container.innerHTML) {
            const overlay = document.createElement('overlay-component');
            overlay.setAttribute('title', title);
            container.appendChild(overlay);
        }
        document.dispatchEvent(new CustomEvent('change-overlay', {
            detail: { input: inputText, output: outputText }
        }));
    }

    setState(state, command) {
        this.state = state;

        if (state === 'initial') {
            document.querySelector('.overlay-container').innerHTML = '';
            this.command = null;
            this.selectedCommandIndex = -1;
            this.matchedCommands = [];
            this.input.value = '';
            this.closeCommandMenu();
            this.commandContainer.style.display = 'none';
            if (!window.isCoarsePointer?.()) this.input.focus();
            this.syncComposerUI();
            return;
        }

        if (state === 'command') {
            this.command = command;
            document.querySelector('.overlay-container').innerHTML = '';
            this.selectedCommandIndex = -1;
            this.matchedCommands = [];
            this.input.value = '';
            this.closeCommandMenu();
            this.commandContainer.style.display = 'flex';
            this.input.focus();
            this.syncComposerUI();
            return;
        }

        if (state === 'input-command') {
            this.command = null;
            document.querySelector('.overlay-container').innerHTML = '';
            this.commandContainer.style.display = 'none';
            this.input.focus();
            this.syncComposerUI();
            return;
        }

        if (state === 'input-text' || state === 'input-calculator') {
            this.selectedCommandIndex = -1;
            this.matchedCommands = [];
            this.closeCommandMenu();
            if (state === 'input-text') {
                document.querySelector('.overlay-container').innerHTML = '';
            }
            this.syncComposerUI();
            return;
        }

        if (state === 'overlay') {
            this.syncComposerUI();
        }
    }

    submitInput() {
        const text = this.input.value.trim();

        if (this.menu.style.display === 'block' && this.matchedCommands.length > 0) {
            const chosen = this.matchedCommands[this.selectedCommandIndex >= 0 ? this.selectedCommandIndex : 0];
            if (chosen) {
                this.activateCommandOption(chosen);
                return;
            }
        }

        if (this.state === 'input-calculator') {
            const expr = text.slice(1);
            const result = this.calculadora(expr);
            if (result === null || result === undefined || result === 'Error' || result === '') {
                showToast('Expresión matemática no válida');
                return;
            }
            localStorage.setItem('last-command', text);
            this.createTask(this.taskId++, `\`${expr} = == ${result} ==\``, new Date().toLocaleDateString('es-ES'));
            this.setState('initial');
            return;
        }

        if ((this.state === 'input-text' || this.state === 'initial') && text.length > 0) {
            localStorage.setItem('last-command', text);
            this.gestionaTask(this.editing, text, new Date().toLocaleDateString('es-ES'));
            this.setState('initial');
            return;
        }

        if (this.state === 'command' || this.state === 'overlay') {
            const app = this.apps.find(a => a.command === this.command);
            if (app) {
                localStorage.setItem('last-command', `${this.command} ${text}`.trim());
                const result = app.action(text);
                if (this.state === 'overlay' && result !== undefined && result !== null) {
                    copyTextToClipboard(String(result));
                    showToast(`Resultado copiado: ${result}`);
                }
            }
            this.setState('initial');
        }
    }

    activateCommandOption(option) {
        if (option.composable) {
            this.commandContainer.textContent = option.command;
            this.setState('command', option.command);
            if (option.icon) this.commandContainer.innerHTML = option.icon;
            if (option.overlay) {
                this.setState('overlay');
                this.updateOverlay(option.description, '', '');
            }
            this.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            this.input.focus();
        } else {
            localStorage.setItem('last-command', option.command);
            option.action();
            this.setState('initial');
        }
    }

    highlightCommandItem() {
        this.menu.querySelectorAll('.cmd-item').forEach((item, index) => {
            const isActive = index === this.selectedCommandIndex;
            item.classList.toggle('active', isActive);
            if (isActive) item.scrollIntoView({ block: 'nearest' });
        });
    }

    closeCommandMenu() {
        this.menu.style.display = 'none';
    }

    showCommandList(text) {
        const matched = this.apps.filter(option => option.command.startsWith(text));
        this.matchedCommands = matched;
        this.selectedCommandIndex = matched.length > 0 ? 0 : -1;

        if (matched.length === 0) {
            this.closeCommandMenu();
            return;
        }

        const cmdSvg = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"></path></svg>`;

        this.menu.innerHTML = '';

        // Agrupar por categoría cuando se muestran todos los comandos con '/'
        const categories = [...new Set(matched.map(o => o.category || 'Otros'))];
        let flatIndex = 0;

        categories.forEach(cat => {
            const group = matched.filter(o => (o.category || 'Otros') === cat);
            if (text === '/') {
                const catHeader = document.createElement('div');
                catHeader.className = 'cmd-category';
                catHeader.textContent = cat;
                this.menu.appendChild(catHeader);
            }

            const listWrap = document.createElement('div');

            group.forEach(option => {
                const index = flatIndex++;
                const item = document.createElement('div');
                item.className = 'cmd-item';
                const hotkeyHtml = option.quick
                    ? `<div class="hotkeys"><span class="hotkey-key">${cmdSvg}</span><span class="hotkey-key">${option.quick}</span></div>`
                    : '';
                item.innerHTML = `<div class="cmd-name">${option.command}</div><div class="cmd-desc">${option.description}${hotkeyHtml}</div>`;

                item.addEventListener('click', () => {
                    this.closeCommandMenu();
                    this.activateCommandOption(option);
                    if (option.composable || !window.isCoarsePointer?.()) this.input.focus();
                });
                item.addEventListener('mouseenter', () => {
                    this.selectedCommandIndex = index;
                    this.highlightCommandItem();
                });
                listWrap.appendChild(item);
            });

            this.menu.appendChild(listWrap);
        });

        this.menu.style.display = 'block';
        this.highlightCommandItem();
    }

    createTask(taskId, taskText, taskDate) {
        localStorage.setItem('maxId', taskId);
        createOpenTask(this.transformMDtoHTML(taskText), taskText, this.removeMarkdown(taskText), taskDate, taskId);
        saveTasksToLocalStorage();
    }

    gestionaTask(id, inputText, date) {
        if (id) {
            const htmlToShow = this.transformMDtoHTML(inputText);
            const onlyText = this.removeMarkdown(inputText);
            editTask(id, htmlToShow, inputText, onlyText, date);
            this.editing = false;
        } else {
            const { cleanRaw, due, priority } = this.parseQuickTaskSyntax(inputText);
            const finalRaw = cleanRaw || inputText;
            const htmlToShow = this.transformMDtoHTML(finalRaw);
            const onlyText = this.removeMarkdown(finalRaw);
            createOpenTask(htmlToShow, finalRaw, onlyText, date, this.taskId++, { due, priority });
            localStorage.setItem('maxId', this.taskId);
            saveTasksToLocalStorage();
        }
    }

    // --- Comandos ---
    openSingleModal(tagName) {
        const container = document.querySelector('.app-hub');
        if (!container.querySelector(tagName)) {
            container.appendChild(document.createElement(tagName));
        }
        this.input.value = '';
    }

    hub() { this.openSingleModal('app-hub'); }
    globalOverview() { this.openSingleModal('global-overview-modal'); }
    calendar() { this.openSingleModal('calendar-view'); }
    preferences() { this.openSingleModal('preferences-modal'); }
    workspaces() { this.openSingleModal('workspaces-modal'); }
    sidebar() { this.workspaces(); }
    stats() { this.openSingleModal('stats-modal'); }

    toggleFilter() {
        document.dispatchEvent(new CustomEvent('toggle-filter-bar'));
        this.input.value = '';
    }

    pomodoro() {
        startFocusTimer(25, '', true);
        this.input.value = '';
    }

    focusMode() {
        this.openSingleModal('focus-modal');
    }

    zen() {
        window.toggleZenMode?.();
        this.input.value = '';
    }

    pad() {
        this.openSingleModal('scratchpad-modal');
    }

    sticky() {
        document.querySelector('.sticky-notes').appendChild(document.createElement('sticky-note'));
        this.input.value = '';
    }

    clock() {
        const container = document.querySelector('.widgets');
        if (!container.querySelector('digital-clock')) {
            container.appendChild(document.createElement('digital-clock'));
        }
        localStorage.setItem('clock-visible', 'true');
        this.input.value = '';
    }

    timer(time) {
        if (!time) {
            this.commandContainer.textContent = '/timer';
            this.setState('command', '/timer');
            return;
        }
        if (Number.isNaN(Number(time)) || Number(time) <= 0) {
            showToast(`Número de minutos no válido: ${time}`);
            return;
        }
        document.querySelectorAll('timer-component').forEach(timer => timer.setAttribute('time', time));
        this.input.value = '';
    }

    search(text) {
        if (!text) return;
        window.open(`https://www.google.com/search?q=${encodeURIComponent(text)}`, '_blank', 'noopener');
        this.setState('initial');
    }

    whatsapp(input) {
        if (!input) return;
        const trimmed = input.trim();
        const match = trimmed.match(/^(\+?[\d\s\-().]{6,})(?:\s+([\s\S]+))?$/);
        const rawPhone = match ? match[1] : trimmed;
        const message = match && match[2] ? match[2].trim() : '';
        let digits = rawPhone.replace(/\D/g, '');
        if (digits.startsWith('00')) digits = digits.slice(2);
        if (digits.length === 9) digits = `34${digits}`;
        if (digits.length < 7) {
            showToast('Introduce un número de teléfono válido');
            return;
        }
        const url = message
            ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
            : `https://wa.me/${digits}`;
        window.open(url, '_blank', 'noopener');
        this.setState('initial');
    }

    maps(query) {
        if (!query) return;
        window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query.trim())}`, '_blank', 'noopener');
        this.setState('initial');
    }

    youtube(query) {
        if (!query) return;
        window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim())}`, '_blank', 'noopener');
        this.setState('initial');
    }

    wikipedia(query) {
        if (!query) return;
        window.open(`https://es.wikipedia.org/w/index.php?search=${encodeURIComponent(query.trim())}`, '_blank', 'noopener');
        this.setState('initial');
    }

    rae(query) {
        if (!query) return;
        window.open(`https://dle.rae.es/${encodeURIComponent(query.trim())}`, '_blank', 'noopener');
        this.setState('initial');
    }

    deleteAll() {
        const workspace = getCurrentWorkspace();
        if (confirm(`Si continuas se borrarán las tareas actuales de "${workspace}"`)) {
            removeWorkspaceTasks(workspace);
            showToast(`Tareas de "${workspace}" borradas`);
        }
        this.input.value = '';
    }

    update() { forceReload(); }

    len(text) { return text ? text.length : ''; }
    toUpper(text) { return text ? text.trim().toUpperCase() : ''; }
    toLower(text) { return text ? text.trim().toLowerCase() : ''; }
    toTitleCase(text) { return text ? text.toLowerCase().replace(/(?:^|\s)\w/g, l => l.toUpperCase()) : ''; }
    countWords(text) { return text ? text.trim().split(/\s+/).length : 0; }

    import() {
        const fileInput = document.getElementById('json_file_input');
        if (!fileInput) {
            showToast('No se encontró el selector de archivos');
            return;
        }
        fileInput.value = '';
        fileInput.onchange = () => {
            const file = fileInput.files && fileInput.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                let data;
                try {
                    data = JSON.parse(reader.result);
                } catch (e) {
                    showToast('El archivo no contiene un JSON válido');
                    return;
                }
                if (!data || typeof data !== 'object' || !Array.isArray(data.openTasks) || !Array.isArray(data.closedTasks)) {
                    showToast('Estructura de archivo no válida');
                    return;
                }
                const stickyNotes = Array.isArray(data.stickyNotes) ? data.stickyNotes : [];
                const workspaces = Array.isArray(data.workspaces) ? data.workspaces : null;
                const extra = {
                    workspaceMeta: data.workspaceMeta && typeof data.workspaceMeta === 'object' ? data.workspaceMeta : null,
                    scratchpads: data.scratchpads && typeof data.scratchpads === 'object' ? data.scratchpads : null
                };

                showImportConfirmModal({
                    filename: file.name,
                    openCount: data.openTasks.length,
                    closedCount: data.closedTasks.length,
                    stickyCount: stickyNotes.length,
                    workspaceCount: workspaces ? workspaces.length : 1,
                    onMerge: () => {
                        const added = mergeTasksToLocalStorage(data.openTasks, data.closedTasks, stickyNotes, workspaces, extra);
                        showToast(added > 0
                            ? `Importadas ${added} tareas nuevas (combinadas)`
                            : 'Sin tareas nuevas (ya estaban presentes)');
                    },
                    onReplace: () => {
                        rewriteTasksToLocalStorage(data.openTasks, data.closedTasks, stickyNotes, workspaces, extra);
                        showToast(`Importadas ${data.openTasks.length + data.closedTasks.length} tareas (reemplazadas)`);
                    }
                });
            };
            reader.onerror = () => showToast('Error al leer el archivo');
            reader.readAsText(file);
        };
        fileInput.click();
        this.input.value = '';
    }

    getWorkspaceExportTasks() {
        const workspace = getCurrentWorkspace();
        const inWs = t => (t.workspace || DEFAULT_WORKSPACE) === workspace;
        return {
            workspace,
            open: readJSON('openTasks', []).filter(inWs),
            closed: readJSON('closedTasks', []).filter(inWs)
        };
    }

    async exportText() {
        const { workspace, open, closed } = this.getWorkspaceExportTasks();
        const openText = open.map(t => `    - ${t.text}${t.status ? ' · Status: ' + t.status : ''}${t.due ? ' · Fecha planificada: ' + t.due : ''}${t.description ? '\r\n\t' + t.description.replace(/\n/g, '\n\t') : ''}`).join('\r\n');
        const closedText = closed.map(t => `    - ${t.text} [${t.date} - ${t.closed}]${t.description ? '\r\n\t' + t.description.replace(/\n/g, '\n\t') : ''}`).join('\r\n');
        const output = `[${workspace}]\r\nTareas abiertas (${open.length}) \r\n${openText} \r\n\r\nTareas cerradas (${closed.length}) \r\n${closedText}`;
        this.input.value = '';
        await shareOrDownload(`DailyDocket - ${workspace}`, output, `DailyDocket-tareas-${formatExportTimestamp()}.txt`, 'text/plain;charset=utf-8');
    }

    async exportMD() {
        const { workspace, open, closed } = this.getWorkspaceExportTasks();
        const openText = open.map(t => `- [ ] ${t.text}${t.status ? '`' + t.status + '`' : ''}${t.due ? ' `' + t.due + '`' : ''}${t.description ? '\r\n\t\t' + t.description.replace(/\n/g, '\n\t\t') : ''}`).join('\n');
        const closedText = closed.map(t => `- [x] ${t.text} \`${t.date} - ${t.closed}\``).join('\n');
        const output = `# ${workspace}\n\n## Tareas abiertas (${open.length})\n\n${openText}\n\n## Tareas cerradas (${closed.length})\n\n${closedText}`;
        this.input.value = '';
        await shareOrDownload(`DailyDocket - ${workspace}`, output, `DailyDocket-tareas-${formatExportTimestamp()}.md`, 'text/markdown;charset=utf-8');
    }

    async export() {
        const open = readJSON('openTasks', []);
        const closed = readJSON('closedTasks', []);
        const payload = {
            version: typeof APP_VERSION !== 'undefined' ? APP_VERSION : 'unknown',
            exportedAt: new Date().toISOString(),
            openTasks: open,
            closedTasks: closed,
            stickyNotes: readJSON('stickyNotes', []),
            workspaces: getWorkspaces(),
            workspaceMeta: typeof getWorkspaceMeta === 'function' ? getWorkspaceMeta() : {},
            scratchpads: readJSON('dd-scratchpad', {})
        };
        const filename = `DailyDocket-backup-${formatExportTimestamp()}.json`;
        const data = JSON.stringify(payload, null, 2);
        this.input.value = '';

        if (window.isCoarsePointer?.() && navigator.share && typeof File === 'function') {
            try {
                const file = new File([data], filename, { type: 'application/json' });
                if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                    await navigator.share({
                        title: 'DailyDocket Backup',
                        text: `Copia de seguridad (${open.length + closed.length} tareas)`,
                        files: [file]
                    });
                    showToast(`Copia JSON compartida (${open.length + closed.length} tareas)`);
                    return;
                }
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }

        const ok = downloadFile(data, filename, 'application/json;charset=utf-8');
        if (ok) {
            showToast(`Copia JSON exportada (${open.length + closed.length} tareas)`);
        }
    }

    transformMDtoHTML(input) {
        this.input.value = '';
        return input
            .replace(/(^|\s)(#[a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ_-]+)/g, '$1<span class="task-tag" data-tag="$2">$2</span>')
            .replace(/\*\*_(.+?)_\*\*/g, '<strong><i>$1</i></strong>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/\*([^*]+)\*/g, '<i>$1</i>')
            .replace(/->/g, '<svg style="vertical-align: middle" width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.14645 3.14645C8.34171 2.95118 8.65829 2.95118 8.85355 3.14645L12.8536 7.14645C13.0488 7.34171 13.0488 7.65829 12.8536 7.85355L8.85355 11.8536C8.65829 12.0488 8.34171 12.0488 8.14645 11.8536C7.95118 11.6583 7.95118 11.3417 8.14645 11.1464L11.2929 8H2.5C2.22386 8 2 7.77614 2 7.5C2 7.22386 2.22386 7 2.5 7H11.2929L8.14645 3.85355C7.95118 3.65829 7.95118 3.34171 8.14645 3.14645Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>')
            .replace(/<-/g, '<svg style="vertical-align: middle" width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.85355 3.14645C7.04882 3.34171 7.04882 3.65829 6.85355 3.85355L3.70711 7H12.5C12.7761 7 13 7.22386 13 7.5C13 7.77614 12.7761 8 12.5 8H3.70711L6.85355 11.1464C7.04882 11.3417 7.04882 11.6583 6.85355 11.8536C6.65829 12.0488 6.34171 12.0488 6.14645 11.8536L2.14645 7.85355C1.95118 7.65829 1.95118 7.34171 2.14645 7.14645L6.14645 3.14645C6.34171 2.95118 6.65829 2.95118 6.85355 3.14645Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>')
            .replace(/==([^*]+)==/g, '<span style="color: #2142b0; background-color: #dbeafe; border-radius: 5px; padding: 5px; padding-top: 2px;">$1</span>')
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s]+)\s+\"([^"]+)\"\)/g, '<a target="_blank" style="text-decoration: none; color: #2563eb;" href="$2" title="$3">$1</a>')
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s]+)\)/g, '<a target="_blank" style="text-decoration: none; color: #2563eb;" href="$2">$1</a>')
            .replace(/```(.+?)\n([\s\S]+?)\n```/g, '<pre><code>$2</code></pre>')
            .replace(/`([^`]+)`/g, '<code>$1</code>');
    }

    removeMarkdown(input) {
        this.input.value = '';
        return input
            .replace(/\*\*_(.+?)_\*\*/g, '$1')
            .replace(/\*\*([^*]+)\*\*/g, '$1')
            .replace(/\*([^*]+)\*/g, '$1')
            .replace(/==([^*]+)==/g, '$1')
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s]+)\s+\"([^"]+)\"\)/g, '$1')
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s]+)\)/g, '$1')
            .replace(/```(.+?)\n([\s\S]+?)\n```/g, '$2')
            .replace(/`([^`]+)`/g, '$1');
    }

    calculadora(str) {
        if (typeof str !== 'string') return null;
        const trimmed = str.trim();
        if (!trimmed) return '';

        if (!/^[0-9+\-*/().\s]*$/.test(trimmed)) {
            showToast('La entrada contiene caracteres no permitidos');
            return null;
        }

        let parens = 0;
        for (let i = 0; i < trimmed.length; i++) {
            if (trimmed[i] === '(') parens++;
            else if (trimmed[i] === ')') parens--;
            if (parens < 0) return null;
        }
        if (parens !== 0) return null;

        try {
            const result = evaluateMathExpression(trimmed);
            return typeof result === 'number' && Number.isFinite(result)
                ? Number.parseFloat(result.toPrecision(12))
                : null;
        } catch (e) {
            return null;
        }
    }
}

function formatExportTimestamp(date = new Date()) {
    const pad = n => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
}

function showImportConfirmModal({ filename, openCount, closedCount, stickyCount, workspaceCount, onMerge, onReplace }) {
    document.querySelector('.dd-import-dialog')?.remove();

    const host = document.createElement('div');
    host.className = 'dd-import-dialog';
    const shadow = host.attachShadow({ mode: 'open' });

    const summaryParts = [
        `${openCount} abierta${openCount === 1 ? '' : 's'}`,
        `${closedCount} cerrada${closedCount === 1 ? '' : 's'}`
    ];
    if (stickyCount > 0) summaryParts.push(`${stickyCount} nota${stickyCount === 1 ? '' : 's'}`);
    if (workspaceCount > 1) summaryParts.push(`${workspaceCount} workspaces`);

    shadow.innerHTML = `<style>
      ${MODAL_BASE_CSS}
      .modal-content { max-width: 400px; }
      .summary-box {
        padding: 12px 14px;
        border-radius: var(--radius-md, 10px);
        background-color: var(--surface-subtle, #f9fafb);
        border: 1px solid var(--border-color, #e5e7eb);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .file-name {
        font-size: 13px;
        font-weight: 600;
        color: var(--text-primary, #111827);
        word-break: break-all;
      }
      .file-stats {
        font-size: 12px;
        color: var(--text-muted, #6b7280);
      }
      .help-text {
        font-size: 13px;
        line-height: 1.45;
        color: var(--text-secondary, #374151);
        margin: 0;
      }
      .actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .btn {
        width: 100%;
        padding: 10px 14px;
        border-radius: var(--radius-md, 10px);
        border: 1px solid var(--border-color, #e5e7eb);
        background-color: var(--surface-card, #ffffff);
        color: var(--text-primary, #111827);
        font-family: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }
      .btn:hover { background-color: var(--surface-subtle, #f3f4f6); }
      .btn-primary {
        background-color: var(--text-primary, #111827);
        color: var(--surface-card, #ffffff);
        border-color: transparent;
      }
      .btn-primary:hover {
        background-color: var(--text-secondary, #374151);
      }
      .btn-danger {
        color: var(--danger, #dc2626);
        border-color: rgba(220, 38, 38, 0.25);
        background-color: transparent;
      }
      .btn-danger:hover {
        background-color: rgba(220, 38, 38, 0.08);
      }
    </style>
    <div class="modal">
      <div class="modal-content">
        <div class="sheet-handle"></div>
        <div class="modal-header">
          <div class="modal-title">Importar copia de seguridad</div>
          <button class="close-btn" type="button" aria-label="Cerrar">${ICONS.close(16)}</button>
        </div>
        <div class="modal-body">
          <div class="summary-box">
            <div class="file-name"></div>
            <div class="file-stats">${summaryParts.join(' · ')}</div>
          </div>
          <p class="help-text">Elige si quieres añadir las tareas nuevas sin borrar nada o reemplazar todos tus datos actuales.</p>
          <div class="actions">
            <button type="button" class="btn btn-primary" data-mode="merge">Combinar con mis datos actuales</button>
            <button type="button" class="btn btn-danger" data-mode="replace">Reemplazar todos los datos</button>
            <button type="button" class="btn" data-mode="cancel">Cancelar</button>
          </div>
        </div>
      </div>
    </div>`;

    const close = () => {
        document.removeEventListener('keydown', onKeyDown);
        host.remove();
    };
    const onKeyDown = (e) => {
        if (e.key === 'Escape') close();
    };

    shadow.querySelector('.file-name').textContent = filename || 'backup.json';
    shadow.querySelector('.close-btn').addEventListener('click', close);
    shadow.querySelector('[data-mode="cancel"]').addEventListener('click', close);
    shadow.querySelector('[data-mode="merge"]').addEventListener('click', () => {
        close();
        onMerge?.();
    });
    shadow.querySelector('[data-mode="replace"]').addEventListener('click', () => {
        close();
        onReplace?.();
    });
    shadow.addEventListener('click', (e) => {
        if (!e.target.closest('.modal-content')) close();
    });

    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(host);
}

async function shareOrDownload(title, text, filename, mimeType = 'text/plain;charset=utf-8') {
    if (navigator.share && window.isCoarsePointer?.()) {
        try {
            await navigator.share({ title, text });
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') return;
        }
    }
    downloadFile(text, filename, mimeType);
}

function downloadFile(texto, nombreArchivo, mimeType = 'text/plain;charset=utf-8') {
    try {
        const archivo = new Blob([texto], { type: mimeType });
        const url = window.URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = nombreArchivo;
        enlace.style.display = 'none';
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => window.URL.revokeObjectURL(url), 1500);
        return true;
    } catch (err) {
        showToast('Error al exportar el archivo');
        return false;
    }
}

async function forceReload() {
    (await caches.keys()).forEach(c => caches.delete(c));
    navigator.serviceWorker
        .getRegistrations()
        .then(registrations => Promise.all(registrations.map(r => r.unregister())))
        .then(() => window.location.reload(true));
}

function evaluateMathExpression(expression) {
    const tokens = [];
    let i = 0;

    while (i < expression.length) {
        const ch = expression[i];
        if (/\s/.test(ch)) { i++; continue; }
        if (/[0-9.]/.test(ch)) {
            let numStr = '';
            let dotCount = 0;
            while (i < expression.length && /[0-9.]/.test(expression[i])) {
                if (expression[i] === '.' && ++dotCount > 1) throw new Error('Número inválido');
                numStr += expression[i++];
            }
            if (numStr === '.') throw new Error('Número inválido');
            tokens.push({ type: 'number', value: Number(numStr) });
            continue;
        }
        if ('+-*/()'.includes(ch)) {
            tokens.push({ type: 'op', value: ch });
            i++;
            continue;
        }
        throw new Error('Carácter no permitido');
    }

    if (tokens.length === 0) return null;
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpression() {
        let value = parseTerm();
        while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
            const op = consume().value;
            const right = parseTerm();
            value = op === '+' ? value + right : value - right;
        }
        return value;
    }

    function parseTerm() {
        let value = parseFactor();
        while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/')) {
            const op = consume().value;
            const right = parseFactor();
            if (op === '/' && right === 0) throw new Error('División por cero');
            value = op === '*' ? value * right : value / right;
        }
        return value;
    }

    function parseFactor() {
        const token = peek();
        if (!token) throw new Error('Expresión incompleta');
        if (token.type === 'op' && (token.value === '+' || token.value === '-')) {
            consume();
            const val = parseFactor();
            return token.value === '-' ? -val : val;
        }
        return parsePrimary();
    }

    function parsePrimary() {
        const token = peek();
        if (!token) throw new Error('Expresión incompleta');
        if (token.type === 'number') return consume().value;
        if (token.type === 'op' && token.value === '(') {
            consume();
            const val = parseExpression();
            if (peek()?.type !== 'op' || peek().value !== ')') throw new Error('Paréntesis sin cerrar');
            consume();
            return val;
        }
        throw new Error('Token inesperado');
    }

    const result = parseExpression();
    if (pos !== tokens.length) throw new Error('Expresión inválida');
    return result;
}

const separateNumbersAndCharacters = str => {
    if (typeof str !== 'string' || str.trim().length === 0) return '';
    return str.replace(/([+*\/·\-])/g, ' $1 ').replace(/\*+/g, '·').replace(/\s+/g, ' ').trim();
};

customElements.define('input-text', InputText);
