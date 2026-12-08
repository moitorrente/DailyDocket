class MyCalendar extends HTMLElement {
  constructor() {
    super();
    const now = new Date();
    this.currentMonth = now.getMonth();
    this.currentYear = now.getFullYear();
    this.selectedDate = null;
    this.monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    this.daysOfWeek = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  setSelectedDate(isoDate) {
    this.selectedDate = isoDate || null;
    this.render();
  }

  goToToday() {
    const now = new Date();
    this.currentMonth = now.getMonth();
    this.currentYear = now.getFullYear();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    this.selectedDate = iso;
    this.render();
    document.dispatchEvent(new CustomEvent('date-selected', { detail: iso }));
  }

  shiftMonth(delta) {
    this.currentMonth += delta;
    if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    }
    window.vibrateFeedback?.(6);
    this.render();
  }

  getDueDateMap() {
    const defWs = typeof DEFAULT_WORKSPACE !== 'undefined' ? DEFAULT_WORKSPACE : 'Default';
    const ws = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : defWs;
    const tasks = typeof readJSON === 'function' ? readJSON('openTasks', []) : [];
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const map = new Map();

    tasks
      .filter(t => (t.workspace || defWs) === ws && t.due)
      .forEach(t => {
        const parsed = typeof parseESDate === 'function' ? parseESDate(t.due) : null;
        if (parsed && !Number.isNaN(parsed.getTime())) {
          const iso = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
          const prev = map.get(iso) || { count: 0, overdue: false };
          prev.count++;
          if (parsed.getTime() < todayStart) prev.overdue = true;
          map.set(iso, prev);
        }
      });

    return map;
  }

  render() {
    const now = new Date();
    const isCurrentMonth = this.currentMonth === now.getMonth() && this.currentYear === now.getFullYear();
    const monthYear = `${this.monthNames[this.currentMonth]} ${this.currentYear}`;
    const days = this.getDaysOfMonth(this.currentMonth, this.currentYear);
    const dueMap = this.getDueDateMap();

    const style = `:host {
  display: block;
  width: 100%;
  font-family: var(--font-family, sans-serif);
}

.calendar {
  width: 100%;
  color: var(--text-primary, #111827);
  user-select: none;
}

.month-year {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  color: var(--text-primary, #111827);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.nav-arrows {
  display: flex;
  align-items: center;
  gap: 4px;
}

.today-btn {
  appearance: none;
  border: 1px solid var(--border-color, #e5e7eb);
  background-color: var(--surface-subtle, #f3f4f6);
  color: var(--text-secondary, #374151);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  height: 32px;
  padding: 0 10px;
  border-radius: var(--radius-sm, 8px);
  cursor: pointer;
  margin-right: 2px;
  transition: background-color 0.15s ease, color 0.15s ease;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.today-btn:hover {
  background-color: var(--surface-hover, #e5e7eb);
  color: var(--text-primary, #111827);
}

.prev-month, .next-month {
  appearance: none;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;
  user-select: none;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm, 8px);
  color: var(--text-muted, #6b7280);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.15s ease, color 0.15s ease;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.prev-month:hover, .next-month:hover {
  background-color: var(--surface-subtle, #f3f4f6);
  color: var(--text-primary, #111827);
}

.days-of-week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  color: var(--text-muted, #6b7280);
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 6px;
}

.day-of-week.weekend {
  opacity: 0.65;
}

.days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  justify-items: center;
  align-items: center;
  gap: 4px 2px;
  color: var(--text-secondary, #374151);
  touch-action: pan-y;
}

.day {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 42px;
  height: 38px;
  font-size: 13.5px;
  font-weight: 500;
  border-radius: 10px;
  border: 1px solid transparent;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.day[data-date] {
  cursor: pointer;
}

.day[data-date]:hover {
  background-color: var(--surface-subtle, #f3f4f6);
  color: var(--text-primary, #111827);
}

.day[data-date]:active {
  transform: scale(0.93);
}

.day.has-tasks::after {
  content: '';
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translateX(-50%);
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background-color: var(--accent, #2563eb);
  pointer-events: none;
}

.day.has-overdue::after {
  background-color: var(--danger, #ef4444);
}

.today {
  background-color: var(--surface-subtle, #f3f4f6);
  border-color: var(--border-color, #d1d5db);
  color: var(--text-primary, #111827);
  font-weight: 700;
}

.day.selected,
.day.selected:hover {
  background-color: var(--text-primary, #111827);
  border-color: transparent;
  color: var(--surface-card, #ffffff);
  font-weight: 600;
}

.day.selected.has-tasks::after {
  background-color: var(--surface-card, #ffffff);
}

.day.selected.has-overdue::after {
  background-color: #fca5a5;
}

hr {
  border: none;
  border-top: 1px solid var(--border-subtle, #f1f5f9);
  margin: 0 0 8px 0;
}

@media (max-width: 768px) {
  .month-year {
    font-size: 16px;
  }

  .prev-month, .next-month {
    width: 38px;
    height: 38px;
  }

  .today-btn {
    height: 34px;
    padding: 0 12px;
  }

  .day {
    max-width: 46px;
    height: 42px;
    font-size: 14.5px;
    border-radius: 12px;
  }
}`;

    const html = `
        <div class="calendar">
          <div class="month-year">
            <div>${monthYear}</div>
            <div class="nav-arrows">
              ${!isCurrentMonth ? '<button type="button" class="today-btn" title="Ir a hoy">Hoy</button>' : ''}
              <button type="button" class="prev-month" aria-label="Mes anterior" title="Mes anterior">
                <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.81809 4.18179C8.99383 4.35753 8.99383 4.64245 8.81809 4.81819L6.13629 7.49999L8.81809 10.1818C8.99383 10.3575 8.99383 10.6424 8.81809 10.8182C8.64236 10.9939 8.35743 10.9939 8.1817 10.8182L5.1817 7.81819C5.09731 7.73379 5.0499 7.61933 5.0499 7.49999C5.0499 7.38064 5.09731 7.26618 5.1817 7.18179L8.1817 4.18179C8.35743 4.00605 8.64236 4.00605 8.81809 4.18179Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
              </button>
              <button type="button" class="next-month" aria-label="Mes siguiente" title="Mes siguiente">
                <svg width="16" height="16" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.18194 4.18185C6.35767 4.00611 6.6426 4.00611 6.81833 4.18185L9.81833 7.18185C9.90272 7.26624 9.95013 7.3807 9.95013 7.50005C9.95013 7.6194 9.90272 7.73386 9.81833 7.81825L6.81833 10.8182C6.6426 10.994 6.35767 10.994 6.18194 10.8182C6.0062 10.6425 6.0062 10.3576 6.18194 10.1819L8.86374 7.50005L6.18194 4.81825C6.0062 4.64251 6.0062 4.35759 6.18194 4.18185Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
              </button>
            </div>
          </div>
          <div class="days-of-week">
            ${this.daysOfWeek.map((day, idx) => `<div class="day-of-week${idx >= 5 ? ' weekend' : ''}">${day}</div>`).join('')}
          </div>
          <hr>
          <div class="days">
            ${days.map(day => {
              if (!day.date) return '<div class="day"></div>';
              const iso = `${this.currentYear}-${(this.currentMonth + 1).toString().padStart(2, '0')}-${day.date.toString().padStart(2, '0')}`;
              const info = dueMap.get(iso);
              const classes = ['day'];
              if (day.isToday) classes.push('today');
              if (info) {
                classes.push('has-tasks');
                if (info.overdue) classes.push('has-overdue');
              }
              if (this.selectedDate === iso) classes.push('selected');
              return `<div data-date="${iso}" class="${classes.join(' ')}">${day.date}</div>`;
            }).join('')}
          </div>
        </div>
      `;

    this.shadowRoot.innerHTML = `<style>${style}</style>${html}`;
    window.DailyDocketPrefs?.applyToRoot(this.shadowRoot);

    this.shadowRoot.querySelector('.prev-month').addEventListener('click', () => this.shiftMonth(-1));
    this.shadowRoot.querySelector('.next-month').addEventListener('click', () => this.shiftMonth(1));
    this.shadowRoot.querySelector('.today-btn')?.addEventListener('click', () => this.goToToday());

    // Deslizar horizontalmente para cambiar de mes en móvil
    const daysGrid = this.shadowRoot.querySelector('.days');
    let touchStartX = 0;
    let touchStartY = 0;
    daysGrid.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    daysGrid.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        this.shiftMonth(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    this.shadowRoot.querySelectorAll('.day[data-date]').forEach((day) => {
      day.addEventListener('click', () => {
        window.vibrateFeedback?.(6);
        document.dispatchEvent(new CustomEvent('date-selected', { detail: day.dataset.date }));
      });
    });
  }

  getDaysOfMonth(month, year) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const days = [];

    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      days.push({ date: i, isToday: this.isToday(date) });
    }

    const offset = (firstDayOfWeek + 6) % 7;
    for (let i = 0; i < offset; i++) {
      days.unshift({});
    }

    return days;
  }

  isToday(date) {
    const today = new Date();
    return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  }
}

customElements.define('custom-calendar', MyCalendar);
