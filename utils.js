// Utilidades compartidas 100% vanilla para DailyDocket

const APP_VERSION = 'version_085';

const MODAL_BASE_CSS = `
  * { box-sizing: border-box; }

  .modal {
    position: fixed;
    z-index: 9999;
    inset: 0;
    width: 100%;
    height: 100dvh;
    padding: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background-color: var(--backdrop, rgba(15, 23, 42, 0.45));
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
    font-family: var(--font-family, sans-serif);
    color: var(--text-secondary, #374151);
    animation: dd-backdrop-in 0.18s ease-out;
  }

  @keyframes dd-backdrop-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal-content {
    background-color: var(--surface-card, #ffffff);
    border: 1px solid var(--border-color, #e5e7eb);
    border-radius: var(--radius-lg, 16px);
    width: 100%;
    max-width: 440px;
    max-height: 85dvh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: var(--shadow-modal, 0 20px 45px rgba(15, 23, 42, 0.16));
    animation: dd-modal-in 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes dd-modal-in {
    from { opacity: 0; transform: translateY(10px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }

  .sheet-handle {
    display: none;
    width: 38px;
    height: 4px;
    border-radius: 999px;
    background-color: var(--border-color, #d1d5db);
    margin: 10px auto 2px auto;
    flex-shrink: 0;
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 16px 20px 14px 20px;
    border-bottom: 1px solid var(--border-subtle, #f1f5f9);
  }

  .modal-title {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-grow: 1;
    min-width: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary, #111827);
  }

  .close-btn,
  .close {
    color: var(--text-muted, #6b7280);
    cursor: pointer;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-sm, 8px);
    border: none;
    background: transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: background-color 0.15s ease, color 0.15s ease;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .close-btn:hover,
  .close:hover {
    background-color: var(--surface-subtle, #f3f4f6);
    color: var(--text-primary, #111827);
  }

  .modal-body {
    padding: 16px 20px 20px 20px;
    overflow-y: auto;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  @media (max-width: 768px) {
    .modal {
      padding: 0;
      align-items: flex-end;
    }

    .modal-content {
      max-width: 100% !important;
      width: 100%;
      max-height: 88dvh;
      border-radius: var(--radius-sheet, 20px) var(--radius-sheet, 20px) 0 0;
      border-bottom: none;
      border-left: none;
      border-right: none;
      padding-bottom: env(safe-area-inset-bottom);
      animation: dd-sheet-in 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes dd-sheet-in {
      from { opacity: 0.6; transform: translateY(36px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .sheet-handle {
      display: block;
    }

    .modal-header {
      padding: 12px 16px;
    }

    .modal-body {
      padding: 14px 16px 18px 16px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .modal, .modal-content {
      animation: none !important;
      transition: none !important;
    }
  }
`;

const ICONS = {
  close: (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`,
  calendar: (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 1C4.77614 1 5 1.22386 5 1.5V2H10V1.5C10 1.22386 10.2239 1 10.5 1C10.7761 1 11 1.22386 11 1.5V2H12.5C13.3284 2 14 2.67157 14 3.5V12.5C14 13.3284 13.3284 14 12.5 14H2.5C1.67157 14 1 13.3284 1 12.5V3.5C1 2.67157 1.67157 2 2.5 2H4V1.5C4 1.22386 4.22386 1 4.5 1ZM10 3V3.5C10 3.77614 10.2239 4 10.5 4C10.7761 4 11 3.77614 11 3.5V3H12.5C12.7761 3 13 3.22386 13 3.5V5H2V3.5C2 3.22386 2.22386 3 2.5 3H4V3.5C4 3.77614 4.22386 4 4.5 4C4.77614 4 5 3.77614 5 3.5V3H10ZM2 6V12.5C2 12.7761 2.22386 13 2.5 13H12.5C12.7761 13 13 12.7761 13 12.5V6H2ZM7 7.5C7 7.22386 7.22386 7 7.5 7C7.77614 7 8 7.22386 8 7.5C8 7.77614 7.77614 8 7.5 8C7.22386 8 7 7.77614 7 7.5ZM9.5 7C9.22386 7 9 7.22386 9 7.5C9 7.77614 9.22386 8 9.5 8C9.77614 8 10 7.77614 10 7.5C10 7.22386 9.77614 7 9.5 7ZM11 7.5C11 7.22386 11.2239 7 11.5 7C11.7761 7 12 7.22386 12 7.5C12 7.77614 11.7761 8 11.5 8C11.2239 8 11 7.77614 11 7.5ZM11.5 9C11.2239 9 11 9.22386 11 9.5C11 9.77614 11.2239 10 11.5 10C11.7761 10 12 9.77614 12 9.5C12 9.22386 11.7761 9 11.5 9ZM9 9.5C9 9.22386 9.22386 9 9.5 9C9.77614 9 10 9.22386 10 9.5C10 9.77614 9.77614 10 9.5 10C9.22386 10 9 9.77614 9 9.5ZM7.5 9C7.22386 9 7 9.22386 7 9.5C7 9.77614 7.22386 10 7.5 10C7.77614 10 8 9.77614 8 9.5C8 9.22386 7.77614 9 7.5 9ZM5 9.5C5 9.22386 5.22386 9 5.5 9C5.77614 9 6 9.22386 6 9.5C6 9.77614 5.77614 10 5.5 10C5.22386 10 5 9.77614 5 9.5ZM3.5 9C3.22386 9 3 9.22386 3 9.5C3 9.77614 3.22386 10 3.5 10C3.77614 10 4 9.77614 4 9.5C4 9.22386 3.77614 9 3.5 9ZM3 11.5C3 11.2239 3.22386 11 3.5 11C3.77614 11 4 11.2239 4 11.5C4 11.7761 3.77614 12 3.5 12C3.22386 12 3 11.7761 3 11.5ZM5.5 11C5.22386 11 5 11.2239 5 11.5C5 11.7761 5.22386 12 5.5 12C5.77614 12 6 11.7761 6 11.5C6 11.2239 5.77614 11 5.5 11ZM7 11.5C7 11.2239 7.22386 11 7.5 11C7.77614 11 8 11.2239 8 11.5C8 11.7761 7.77614 12 7.5 12C7.22386 12 7 11.7761 7 11.5ZM9.5 11C9.22386 11 9 11.2239 9 11.5C9 11.7761 9.22386 12 9.5 12C9.77614 12 10 11.7761 10 11.5C10 11.2239 9.77614 11 9.5 11Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`,
  trash: (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 1C5.22386 1 5 1.22386 5 1.5C5 1.77614 5.22386 2 5.5 2H9.5C9.77614 2 10 1.77614 10 1.5C10 1.22386 9.77614 1 9.5 1H5.5ZM3 3.5C3 3.22386 3.22386 3 3.5 3H5H10H11.5C11.7761 3 12 3.22386 12 3.5C12 3.77614 11.7761 4 11.5 4H11V12C11 12.5523 10.5523 13 10 13H5C4.44772 13 4 12.5523 4 12V4L3.5 4C3.22386 4 3 3.77614 3 3.5ZM5 4H10V12H5V4Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`,
  edit: (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.8536 1.14645C11.6583 0.951184 11.3417 0.951184 11.1465 1.14645L3.71455 8.57836C3.62459 8.66832 3.55263 8.77461 3.50251 8.89155L2.04044 12.303C1.9599 12.491 2.00189 12.709 2.14646 12.8536C2.29103 12.9981 2.50905 13.0401 2.69697 12.9596L6.10847 11.4975C6.2254 11.4474 6.3317 11.3754 6.42166 11.2855L13.8536 3.85355C14.0488 3.65829 14.0488 3.34171 13.8536 3.14645L11.8536 1.14645ZM4.42166 9.28547L11.5 2.20711L12.7929 3.5L5.71455 10.5784L4.21924 11.2192L3.78081 10.7808L4.42166 9.28547Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>`
};

function readJSON(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch (e) {
    return fallback;
  }
}

function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function showToast(message, options = null) {
  const detail = options && typeof options === 'object'
    ? { message, ...options }
    : message;
  document.dispatchEvent(new CustomEvent('toast-message', { detail }));
}

function extractTags(text) {
  if (!text || typeof text !== 'string') return [];
  const matches = text.match(/(?:^|\s)(#[a-zA-Z0-9áéíóúÁÉÍÓÚüÜñÑ_-]+)/g) || [];
  return [...new Set(matches.map(m => m.trim().toLowerCase()))];
}

function parseSubtasks(description) {
  if (!description || typeof description !== 'string') return { total: 0, done: 0, items: [] };
  const lines = description.split(/\r?\n/);
  const items = [];
  lines.forEach((line, idx) => {
    const m = line.match(/^\s*[-*]\s*\[([ xX])\]\s*(.*)$/);
    if (m) {
      items.push({ lineIndex: idx, done: m[1].toLowerCase() === 'x', text: m[2] });
    }
  });
  return {
    total: items.length,
    done: items.filter(i => i.done).length,
    items
  };
}

function toggleSubtaskLine(description, lineIndex) {
  if (!description || typeof description !== 'string') return description || '';
  const lines = description.split(/\r?\n/);
  if (lineIndex < 0 || lineIndex >= lines.length) return description;
  lines[lineIndex] = lines[lineIndex].replace(/^(\s*[-*]\s*\[)([ xX])(\])/, (_, pre, mark, post) => {
    return `${pre}${mark.toLowerCase() === 'x' ? ' ' : 'x'}${post}`;
  });
  return lines.join('\n');
}

function addRecurrenceToDate(dateStr, recurrence) {
  const base = parseESDate(dateStr) || new Date();
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  if (recurrence === 'daily') next.setDate(next.getDate() + 1);
  else if (recurrence === 'weekly') next.setDate(next.getDate() + 7);
  else if (recurrence === 'monthly') next.setMonth(next.getMonth() + 1);
  else return null;
  return formatDate(next);
}

function playChime() {
  if (window.DailyDocketPrefs && window.DailyDocketPrefs.get().sound === false) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.36);
    });
    setTimeout(() => { try { ctx.close(); } catch (e) {} }, 800);
  } catch (e) {}
}

function parseESDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('/').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[2], parts[1] - 1, parts[0]);
}

function diffDays(date1, date2) {
  const start = parseESDate(date1);
  const end = parseESDate(date2);
  if (!start || !end) return 0;
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return false;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  return `${day}/${month}/${year}`;
}

function getDateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
}

window.isCoarsePointer = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

window.vibrateFeedback = (pattern = 25) => {
  if (window.DailyDocketPrefs && window.DailyDocketPrefs.get().haptics === false) {
    return;
  }
  if (navigator.vibrate) {
    try {
      let scaled = pattern;
      if (typeof pattern === 'number') {
        if (pattern <= 10) scaled = 25;
        else if (pattern <= 16) scaled = 40;
        else scaled = Math.max(55, pattern);
      }
      navigator.vibrate(scaled);
    } catch (e) {}
  }
};

async function copyTextToClipboard(text) {
  if (text === undefined || text === null) return;
  const value = String(text);
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch (e) {}
  }
  const tempElement = document.createElement('textarea');
  tempElement.value = value;
  tempElement.setAttribute('readonly', '');
  tempElement.style.position = 'fixed';
  tempElement.style.left = '-9999px';
  document.body.appendChild(tempElement);
  tempElement.select();
  document.execCommand('copy');
  document.body.removeChild(tempElement);
}

window.DailyDocketHistory = (() => {
  const stack = [];
  let ignoringPop = 0;
  let pendingBack = 0;

  function syncScrollLock() {
    const hasModal = stack.some(item => item.key !== 'bulk-selection');
    document.documentElement.classList.toggle('modal-open', hasModal);
    document.body?.classList.toggle('modal-open', hasModal);
  }

  function flushPendingBack() {
    if (pendingBack <= 0) return;
    const delta = pendingBack;
    pendingBack = 0;
    ignoringPop++;
    try {
      history.go(-delta);
    } catch (e) {
      ignoringPop = Math.max(0, ignoringPop - 1);
    }
  }

  window.addEventListener('popstate', () => {
    if (ignoringPop > 0) {
      ignoringPop--;
      return;
    }
    if (stack.length > 0) {
      const entry = stack.pop();
      syncScrollLock();
      try {
        entry.onBack();
      } catch (e) {}
    }
  });

  return {
    push(key, onBack) {
      if (stack.length > 0 && stack[stack.length - 1].key === key) {
        stack[stack.length - 1].onBack = onBack;
        syncScrollLock();
        return;
      }
      stack.push({ key, onBack });
      syncScrollLock();
      if (pendingBack > 0) {
        pendingBack--;
        try {
          history.replaceState({ ddModal: key }, '');
        } catch (e) {}
        return;
      }
      try {
        history.pushState({ ddModal: key }, '');
      } catch (e) {}
    },
    pop(key) {
      if (stack.length === 0) return;
      if (stack[stack.length - 1].key === key) {
        stack.pop();
        syncScrollLock();
        pendingBack++;
        if (pendingBack === 1) {
          queueMicrotask(flushPendingBack);
        }
        return;
      }
      const idx = stack.findIndex(item => item.key === key);
      if (idx !== -1) {
        stack.splice(idx, 1);
        syncScrollLock();
      }
    }
  };
})();
