/**
 * timetable.js - Weekly Academic Schedule Matrix & Class Period Allocations
 */

const TimetableModule = {
  selectedDept: 'Computer Science & Engineering',
  selectedYear: '2nd Year',
  editingSlotId: null,

  DAYS: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  PERIODS: [
    { num: 1, time: '09:00 - 10:00 AM' },
    { num: 2, time: '10:00 - 11:00 AM' },
    { num: 3, time: '11:15 - 12:15 PM' },
    { num: 4, time: '01:00 - 02:00 PM' },
    { num: 5, time: '02:00 - 03:00 PM' },
    { num: 6, time: '03:00 - 04:00 PM' }
  ],

  init() {
    this.populateFilterDropdowns();
    this.render();
  },

  populateFilterDropdowns() {
    const deptSelect = document.getElementById('tt-filter-dept');
    const yearSelect = document.getElementById('tt-filter-year');

    if (deptSelect && deptSelect.options.length === 0) {
      DEFAULT_DEPARTMENTS.forEach(dept => {
        const opt = document.createElement('option');
        opt.value = dept;
        opt.textContent = dept;
        if (dept === this.selectedDept) opt.selected = true;
        deptSelect.appendChild(opt);
      });
    }

    if (yearSelect && yearSelect.options.length === 0) {
      DEFAULT_YEARS.forEach(yr => {
        const opt = document.createElement('option');
        opt.value = yr;
        opt.textContent = yr;
        if (yr === this.selectedYear) opt.selected = true;
        yearSelect.appendChild(opt);
      });
    }
  },

  handleFilterChange() {
    const deptSelect = document.getElementById('tt-filter-dept');
    const yearSelect = document.getElementById('tt-filter-year');

    if (deptSelect) this.selectedDept = deptSelect.value;
    if (yearSelect) this.selectedYear = yearSelect.value;

    this.render();
  },

  render() {
    const container = document.getElementById('timetable-table-container');
    if (!container) return;

    const allSlots = StorageService.getTimetable();
    const activeSlots = allSlots.filter(s =>
      (!s.department || s.department === this.selectedDept) &&
      (!s.year || s.year === this.selectedYear)
    );

    let html = `
      <table class="timetable-table">
        <thead>
          <tr>
            <th class="timetable-day-header">Day</th>
            ${this.PERIODS.map(p => `
              <th>
                <div>Period ${p.num}</div>
                <small style="font-weight: 500; color: var(--text-muted);">${p.time}</small>
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody>
    `;

    this.DAYS.forEach(day => {
      html += `
        <tr>
          <td class="timetable-day-header">${day}</td>
      `;

      this.PERIODS.forEach(period => {
        const slot = activeSlots.find(s => s.day === day && Number(s.period) === period.num);

        if (slot) {
          html += `
            <td class="timetable-slot-cell">
              <div class="timetable-card">
                <div class="slot-subject">${escapeHtml(slot.subject)}</div>
                <div class="slot-faculty"><i class="fa-solid fa-chalkboard-user"></i> ${escapeHtml(slot.faculty)}</div>
                <div class="slot-room"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(slot.room || 'Room 101')}</div>
                <div class="timetable-card-actions">
                  <button class="btn btn-sm btn-secondary btn-icon-only" style="width: 24px; height: 24px; font-size: 0.7rem;" title="Edit Slot" onclick="TimetableModule.openEditModal('${slot.id}')">
                    <i class="fa-solid fa-pen"></i>
                  </button>
                  <button class="btn btn-sm btn-danger btn-icon-only" style="width: 24px; height: 24px; font-size: 0.7rem;" title="Delete Slot" onclick="TimetableModule.confirmDelete('${slot.id}')">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            </td>
          `;
        } else {
          html += `
            <td class="timetable-slot-cell" style="text-align: center; cursor: pointer;" onclick="TimetableModule.openAddModal('${day}', ${period.num})">
              <span style="font-size: 0.78rem; color: var(--text-subtle); display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border-radius: 4px; border: 1px dashed var(--border-color);">
                <i class="fa-solid fa-plus"></i> Add
              </span>
            </td>
          `;
        }
      });

      html += `</tr>`;
    });

    html += `
        </tbody>
      </table>
    `;

    container.innerHTML = html;
  },

  openAddModal(presetDay = 'Monday', presetPeriod = 1) {
    this.editingSlotId = null;
    document.getElementById('tt-modal-title').textContent = 'Add Timetable Period Slot';
    document.getElementById('tt-form').reset();
    clearFormErrors('tt-form');

    document.getElementById('tt-form-day').value = presetDay;
    document.getElementById('tt-form-period').value = presetPeriod;
    document.getElementById('tt-form-dept').value = this.selectedDept;
    document.getElementById('tt-form-year').value = this.selectedYear;

    openModal('tt-modal');
  },

  openEditModal(slotId) {
    const slots = StorageService.getTimetable();
    const slot = slots.find(s => s.id === slotId);
    if (!slot) return;

    this.editingSlotId = slotId;
    document.getElementById('tt-modal-title').textContent = 'Edit Timetable Slot';
    clearFormErrors('tt-form');

    document.getElementById('tt-form-day').value = slot.day;
    document.getElementById('tt-form-period').value = slot.period;
    document.getElementById('tt-form-dept').value = slot.department || this.selectedDept;
    document.getElementById('tt-form-year').value = slot.year || this.selectedYear;
    document.getElementById('tt-form-subject').value = slot.subject;
    document.getElementById('tt-form-faculty').value = slot.faculty;
    document.getElementById('tt-form-room').value = slot.room;

    openModal('tt-modal');
  },

  saveSlot(event) {
    event.preventDefault();

    const day = document.getElementById('tt-form-day').value;
    const period = Number(document.getElementById('tt-form-period').value);
    const department = document.getElementById('tt-form-dept').value;
    const year = document.getElementById('tt-form-year').value;
    const subject = document.getElementById('tt-form-subject').value.trim();
    const faculty = document.getElementById('tt-form-faculty').value.trim();
    const room = document.getElementById('tt-form-room').value.trim();

    let isValid = true;
    clearFormErrors('tt-form');

    if (!subject) {
      setFieldError('tt-form-subject', 'Subject name is required');
      isValid = false;
    }

    if (!faculty) {
      setFieldError('tt-form-faculty', 'Faculty instructor name is required');
      isValid = false;
    }

    if (!room) {
      setFieldError('tt-form-room', 'Room or Lab number is required');
      isValid = false;
    }

    if (!isValid) return;

    const periodObj = this.PERIODS.find(p => p.num === period);
    const timeStr = periodObj ? periodObj.time : '09:00 - 10:00 AM';

    let slots = StorageService.getTimetable();

    if (this.editingSlotId) {
      const idx = slots.findIndex(s => s.id === this.editingSlotId);
      if (idx !== -1) {
        slots[idx] = {
          ...slots[idx],
          day,
          period,
          time: timeStr,
          department,
          year,
          subject,
          faculty,
          room
        };
        showToast('Updated', `Timetable slot updated.`, 'success');
      }
    } else {
      // Remove any duplicate for the same day, period, dept & year
      slots = slots.filter(s =>
        !(s.day === day && Number(s.period) === period && s.department === department && s.year === year)
      );

      const newSlot = {
        id: 'tt_' + Date.now(),
        day,
        period,
        time: timeStr,
        department,
        year,
        subject,
        faculty,
        room
      };
      slots.push(newSlot);
      showToast('Created', `Timetable slot added for ${day} Period ${period}.`, 'success');
    }

    StorageService.saveTimetable(slots);
    closeModal('tt-modal');
    this.render();
  },

  confirmDelete(slotId) {
    showConfirmModal(
      'Delete Timetable Slot',
      'Are you sure you want to remove this class period from the weekly schedule?',
      () => {
        let updated = StorageService.getTimetable().filter(s => s.id !== slotId);
        StorageService.saveTimetable(updated);
        showToast('Deleted', 'Period removed.', 'info');
        this.render();
      }
    );
  }
};
