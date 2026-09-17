/**
 * attendance.js - Daily Roll-Call & Attendance History Tracking Module
 */

const AttendanceModule = {
  currentDate: new Date().toISOString().split('T')[0],
  currentFilterDept: 'ALL',
  currentFilterYear: 'ALL',
  searchQuery: '',

  init() {
    this.populateDateControl();
    this.populateFilterDropdowns();
    this.render();
  },

  populateDateControl() {
    const dateInput = document.getElementById('attendance-date-input');
    if (dateInput) {
      dateInput.value = this.currentDate;
      dateInput.max = new Date().toISOString().split('T')[0]; // Can't mark future dates
    }
  },

  populateFilterDropdowns() {
    const deptSelect = document.getElementById('attendance-filter-dept');
    const yearSelect = document.getElementById('attendance-filter-year');

    if (deptSelect && deptSelect.options.length <= 1) {
      DEFAULT_DEPARTMENTS.forEach(dept => {
        const opt = document.createElement('option');
        opt.value = dept;
        opt.textContent = dept;
        deptSelect.appendChild(opt);
      });
    }

    if (yearSelect && yearSelect.options.length <= 1) {
      DEFAULT_YEARS.forEach(yr => {
        const opt = document.createElement('option');
        opt.value = yr;
        opt.textContent = yr;
        yearSelect.appendChild(opt);
      });
    }
  },

  handleDateChange(newDate) {
    if (!newDate) return;
    this.currentDate = newDate;
    this.render();
  },

  handlePrevDay() {
    const d = new Date(this.currentDate);
    d.setDate(d.getDate() - 1);
    this.currentDate = d.toISOString().split('T')[0];
    const dateInput = document.getElementById('attendance-date-input');
    if (dateInput) dateInput.value = this.currentDate;
    this.render();
  },

  handleNextDay() {
    const d = new Date(this.currentDate);
    const today = new Date().toISOString().split('T')[0];
    d.setDate(d.getDate() + 1);
    const nextDate = d.toISOString().split('T')[0];
    if (nextDate > today) {
      showToast('Notice', 'Cannot navigate to a future date.', 'warning');
      return;
    }
    this.currentDate = nextDate;
    const dateInput = document.getElementById('attendance-date-input');
    if (dateInput) dateInput.value = this.currentDate;
    this.render();
  },

  handleSearch(q) {
    this.searchQuery = q;
    this.render();
  },

  handleFilterDept(dept) {
    this.currentFilterDept = dept;
    this.render();
  },

  handleFilterYear(yr) {
    this.currentFilterYear = yr;
    this.render();
  },

  getFilteredStudents() {
    let students = StorageService.getStudents();

    if (this.currentFilterDept !== 'ALL') {
      students = students.filter(s => s.department === this.currentFilterDept);
    }
    if (this.currentFilterYear !== 'ALL') {
      students = students.filter(s => s.year === this.currentFilterYear);
    }
    if (this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase().trim();
      students = students.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.regNo.toLowerCase().includes(q)
      );
    }
    return students;
  },

  render() {
    const tbody = document.getElementById('attendance-table-body');
    if (!tbody) return;

    const students = this.getFilteredStudents();
    const allAttendance = StorageService.getAttendance();
    const dateRecords = allAttendance.filter(r => r.date === this.currentDate);

    // Summary stats for the active roll-call sheet
    let countPresent = 0;
    let countAbsent = 0;
    let countUnmarked = 0;

    students.forEach(s => {
      const rec = dateRecords.find(r => r.studentId === s.id);
      if (!rec) countUnmarked++;
      else if (rec.status === 'Present') countPresent++;
      else if (rec.status === 'Absent') countAbsent++;
    });

    const presentBadge = document.getElementById('att-summary-present');
    const absentBadge = document.getElementById('att-summary-absent');
    const unmarkedBadge = document.getElementById('att-summary-unmarked');

    if (presentBadge) presentBadge.textContent = `${countPresent} Present`;
    if (absentBadge) absentBadge.textContent = `${countAbsent} Absent`;
    if (unmarkedBadge) unmarkedBadge.textContent = `${countUnmarked} Unmarked`;

    if (students.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <h4>No Students Match Criteria</h4>
              <p>Try clearing filters or search.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = students.map((student, index) => {
      const currentRecord = dateRecords.find(r => r.studentId === student.id);
      const status = currentRecord ? currentRecord.status : null;
      const metrics = StorageService.getStudentAttendanceMetrics(student.id);

      return `
        <tr>
          <td>${index + 1}</td>
          <td>
            <div class="user-cell">
              <div class="avatar-circle" style="background-color: ${student.avatarColor || '#4f46e5'};">
                ${getInitials(student.name)}
              </div>
              <div class="user-cell-info">
                <span class="user-cell-name" onclick="StudentsModule.viewProfile('${student.id}')">${escapeHtml(student.name)}</span>
                <div class="user-cell-reg">${escapeHtml(student.regNo)}</div>
              </div>
            </div>
          </td>
          <td>
            <span class="badge badge-neutral">${escapeHtml(student.department)}</span>
            <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 2px;">${escapeHtml(student.year)}</div>
          </td>
          <td>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="${metrics.isShortage ? 'attendance-warning-chip' : 'badge-success'}">
                ${metrics.percentage}%
              </span>
              <span style="font-size: 0.8rem; color: var(--text-subtle);">(${metrics.presentDays}/${metrics.totalDays} Days)</span>
            </div>
            ${metrics.isShortage ? '<div style="font-size: 0.72rem; color: var(--danger); font-weight: 600; margin-top: 2px;"><i class="fa-solid fa-triangle-exclamation"></i> Below 75% Requirement</div>' : ''}
          </td>
          <td>
            <div class="attendance-toggle-group">
              <button 
                type="button"
                class="attendance-toggle-btn ${status === 'Present' ? 'active present' : ''}" 
                onclick="AttendanceModule.setStudentStatus('${student.id}', 'Present')">
                <i class="fa-solid fa-check"></i> Present
              </button>
              <button 
                type="button"
                class="attendance-toggle-btn ${status === 'Absent' ? 'active absent' : ''}" 
                onclick="AttendanceModule.setStudentStatus('${student.id}', 'Absent')">
                <i class="fa-solid fa-xmark"></i> Absent
              </button>
            </div>
          </td>
          <td>
            <span class="badge ${status === 'Present' ? 'badge-success' : status === 'Absent' ? 'badge-danger' : 'badge-neutral'}">
              ${status || 'Not Marked'}
            </span>
          </td>
        </tr>
      `;
    }).join('');
  },

  setStudentStatus(studentId, newStatus) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students cannot modify attendance roll-call records.', 'warning');
      return;
    }
    let records = StorageService.getAttendance();
    const existingIndex = records.findIndex(r => r.date === this.currentDate && r.studentId === studentId);

    if (existingIndex !== -1) {
      records[existingIndex].status = newStatus;
    } else {
      records.push({
        date: this.currentDate,
        studentId: studentId,
        status: newStatus
      });
    }

    StorageService.saveAttendance(records);
    this.render();
    DashboardModule.render();
  },

  markAll(status) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students cannot perform bulk attendance operations.', 'warning');
      return;
    }
    const students = this.getFilteredStudents();
    if (students.length === 0) return;

    let records = StorageService.getAttendance();

    students.forEach(student => {
      const idx = records.findIndex(r => r.date === this.currentDate && r.studentId === student.id);
      if (idx !== -1) {
        records[idx].status = status;
      } else {
        records.push({
          date: this.currentDate,
          studentId: student.id,
          status: status
        });
      }
    });

    StorageService.saveAttendance(records);
    showToast('Updated', `Marked all visible students as ${status} for ${this.currentDate}.`, 'success');
    this.render();
    DashboardModule.render();
  }
};
