class MyCalendar extends HTMLElement {
  constructor() {
    super();
    this.currentMonth = new Date().getMonth();
    this.currentYear = new Date().getFullYear();
    this.selectedDate = null;
    this.monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    this.daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  setSelectedDate(isoDate) {
    this.selectedDate = isoDate || null;
    this.render();
  }

  getDueDateSet() {
    const defWs = typeof DEFAULT_WORKSPACE !== 'undefined' ? DEFAULT_WORKSPACE : 'Default';
    const ws = typeof getCurrentWorkspace === 'function' ? getCurrentWorkspace() : defWs;
    const tasks = typeof readJSON === 'function' ? readJSON('openTasks', []) : [];
    const dueDates = new Set();

    tasks
      .filter(t => (t.workspace || defWs) === ws && t.due)
      .forEach(t => {
        const parsed = typeof parseESDate === 'function' ? parseESDate(t.due) : null;
        if (parsed && !Number.isNaN(parsed.getTime())) {
          const iso = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
          dueDates.add(iso);
        }
      });

    return dueDates;
  }

  render() {
    const monthYear = `${this.monthNames[this.currentMonth]} ${this.currentYear}`;
    const days = this.getDaysOfMonth(this.currentMonth, this.currentYear);
    const dueDates = this.getDueDateSet();

    const style = `:host {
  display: block;
  width: 100%;
  font-family: var(--font-family, sans-serif);
}

.calendar {
  border-radius: var(--radius-md, 10px);
  width: 100%;
  max-width: 280px;
  margin: 0 auto;
  color: var(--text-primary, #111827);
}

.month-year {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  color: var(--text-primary, #111827);
  font-size: 15px;
  font-weight: 600;
}

.nav-arrows {
  display: flex;
  align-items: center;
  gap: 4px;
}

.prev-month, .next-month {
  cursor: pointer;
  user-select: none;
  width: 32px;
  height: 32px;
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
  text-transform: uppercase;
  margin-bottom: 6px;
}

.days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  justify-items: center;
  align-items: center;
  gap: 4px 2px;
  color: var(--text-secondary, #374151);
}

.day {
  position: relative;
  height: 32px;
  line-height: 32px;
  width: 32px;
  text-align: center;
  font-size: 13px;
  border-radius: var(--radius-sm, 8px);
  transition: background-color 0.15s ease, color 0.15s ease;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.day[data-date]:hover {
  background-color: var(--surface-hover, #e5e7eb);
  color: var(--text-primary, #111827);
  cursor: pointer;
}

.day.has-tasks::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: var(--accent, #2563eb);
  pointer-events: none;
}

.today {
  background-color: var(--accent-soft, #eff6ff);
  color: var(--accent, #2563eb);
  font-weight: 600;
}

.day.selected,
.day.selected:hover {
  background-color: var(--accent, #2563eb);
  color: #ffffff;
  font-weight: 600;
}

.day.selected.has-tasks::after {
  background-color: #ffffff;
}

hr {
  border: none;
  border-top: 1px solid var(--border-subtle, #f1f5f9);
  margin: 0 0 8px 0;
}`;


    const html = `
        <div class="calendar">
          <div class="month-year">
            <div>${monthYear}</div>
            <div class="nav-arrows">
            <div class="prev-month">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.81809 4.18179C8.99383 4.35753 8.99383 4.64245 8.81809 4.81819L6.13629 7.49999L8.81809 10.1818C8.99383 10.3575 8.99383 10.6424 8.81809 10.8182C8.64236 10.9939 8.35743 10.9939 8.1817 10.8182L5.1817 7.81819C5.09731 7.73379 5.0499 7.61933 5.0499 7.49999C5.0499 7.38064 5.09731 7.26618 5.1817 7.18179L8.1817 4.18179C8.35743 4.00605 8.64236 4.00605 8.81809 4.18179Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
            </div>
            <div class="next-month">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.18194 4.18185C6.35767 4.00611 6.6426 4.00611 6.81833 4.18185L9.81833 7.18185C9.90272 7.26624 9.95013 7.3807 9.95013 7.50005C9.95013 7.6194 9.90272 7.73386 9.81833 7.81825L6.81833 10.8182C6.6426 10.994 6.35767 10.994 6.18194 10.8182C6.0062 10.6425 6.0062 10.3576 6.18194 10.1819L8.86374 7.50005L6.18194 4.81825C6.0062 4.64251 6.0062 4.35759 6.18194 4.18185Z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"></path></svg>
            </div>
            </div>
          </div>
          <div class="days-of-week">
            ${this.daysOfWeek.map(day => `<div class="day-of-week">${day}</div>`).join('')}
          </div>
          <hr>
          <div class="days">
            ${days.map(day => {
              if (!day.date) return '<div class="day"></div>';
              const iso = `${this.currentYear}-${(this.currentMonth + 1).toString().padStart(2, '0')}-${day.date.toString().padStart(2, '0')}`;
              const classes = ['day'];
              if (day.isToday) classes.push('today');
              if (dueDates.has(iso)) classes.push('has-tasks');
              if (this.selectedDate === iso) classes.push('selected');
              return `<div data-date="${iso}" class="${classes.join(' ')}">${day.date}</div>`;
            }).join('')}
          </div>
        </div>
      `;

    this.shadowRoot.innerHTML = `
        <style>${style}</style>
        ${html}
      `;
    window.DailyDocketPrefs?.applyToRoot(this.shadowRoot);

    const prevMonthButton = this.shadowRoot.querySelector('.prev-month');
    const nextMonthButton = this.shadowRoot.querySelector('.next-month');
    const daysButton = this.shadowRoot.querySelectorAll('.day[data-date]');

    prevMonthButton.addEventListener('click', () => {
      this.currentMonth--;
      if (this.currentMonth < 0) {
        this.currentMonth = 11;
        this.currentYear--;
      }
      this.render();
    });

    nextMonthButton.addEventListener('click', () => {
      this.currentMonth++;
      if (this.currentMonth > 11) {
        this.currentMonth = 0;
        this.currentYear++;
      }
      this.render();
    });

    daysButton.forEach((day) => day.addEventListener('click', () => {
      const event = new CustomEvent('date-selected', {
        detail: day.dataset.date
      });
      document.dispatchEvent(event);
    }));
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
