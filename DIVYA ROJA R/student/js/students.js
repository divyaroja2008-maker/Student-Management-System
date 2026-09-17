/**
 * students.js - Student Management Module (CRUD, Search, Filter, Validation & 360 Profile)
 */

const StudentsModule = {
  currentFilterDept: 'ALL',
  currentFilterYear: 'ALL',
  searchQuery: '',
  editingStudentId: null,

  init() {
    this.render();
    this.populateFilterDropdowns();
  },

  populateFilterDropdowns() {
    const deptSelect = document.getElementById('student-filter-dept');
    const yearSelect = document.getElementById('student-filter-year');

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

    // Modal form selects
    const modalDeptSelect = document.getElementById('student-form-dept');
    const modalYearSelect = document.getElementById('student-form-year');

    if (modalDeptSelect && modalDeptSelect.options.length === 0) {
      DEFAULT_DEPARTMENTS.forEach(dept => {
        const opt = document.createElement('option');
        opt.value = dept;
        opt.textContent = dept;
        modalDeptSelect.appendChild(opt);
      });
    }

    if (modalYearSelect && modalYearSelect.options.length === 0) {
      DEFAULT_YEARS.forEach(yr => {
        const opt = document.createElement('option');
        opt.value = yr;
        opt.textContent = yr;
        modalYearSelect.appendChild(opt);
      });
    }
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
        s.regNo.toLowerCase().includes(q) ||
        (s.email && s.email.toLowerCase().includes(q))
      );
    }

    return students;
  },

  render() {
    const tbody = document.getElementById('students-table-body');
    const countBadge = document.getElementById('students-count-badge');
    if (!tbody) return;

    const filtered = this.getFilteredStudents();

    if (countBadge) {
      countBadge.textContent = `${filtered.length} Students`;
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <div class="empty-state-icon"><i class="fa-solid fa-user-graduate"></i></div>
              <h4>No Students Found</h4>
              <p>Try adjusting your search query or filter selection, or add a new student.</p>
              <button class="btn btn-primary" onclick="StudentsModule.openAddModal()">
                <i class="fa-solid fa-plus"></i> Add New Student
              </button>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(student => {
      const attMetrics = StorageService.getStudentAttendanceMetrics(student.id);
      const attBadgeClass = attMetrics.isShortage ? 'attendance-warning-chip' : 'badge-success';

      return `
        <tr>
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
          </td>
          <td>
            <strong>${escapeHtml(student.year)}</strong> (Sec ${escapeHtml(student.section || 'A')})
          </td>
          <td>
            <div style="font-size: 0.85rem;"><i class="fa-regular fa-envelope" style="color: var(--text-subtle);"></i> ${escapeHtml(student.email)}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted);"><i class="fa-solid fa-phone" style="color: var(--text-subtle);"></i> ${escapeHtml(student.phone)}</div>
          </td>
          <td>
            ${attMetrics.totalDays > 0 ? `
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="${attBadgeClass}">
                  ${attMetrics.percentage}%
                </span>
                <small style="color: var(--text-subtle);">(${attMetrics.presentDays}/${attMetrics.totalDays})</small>
              </div>
            ` : `<span class="badge badge-neutral">No records</span>`}
          </td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-sm btn-outline-primary btn-icon-only" title="View Full Profile" onclick="StudentsModule.viewProfile('${student.id}')">
                <i class="fa-solid fa-eye"></i>
              </button>
              <button class="btn btn-sm btn-secondary btn-icon-only" title="Edit Student" onclick="StudentsModule.openEditModal('${student.id}')">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="btn btn-sm btn-danger btn-icon-only" title="Delete Student" onclick="StudentsModule.confirmDelete('${student.id}')">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  handleSearch(query) {
    this.searchQuery = query;
    this.render();
  },

  handleFilterDept(dept) {
    this.currentFilterDept = dept;
    this.render();
  },

  handleFilterYear(year) {
    this.currentFilterYear = year;
    this.render();
  },

  clearFilters() {
    this.searchQuery = '';
    this.currentFilterDept = 'ALL';
    this.currentFilterYear = 'ALL';

    const searchInput = document.getElementById('student-search-input');
    const deptSelect = document.getElementById('student-filter-dept');
    const yearSelect = document.getElementById('student-filter-year');

    if (searchInput) searchInput.value = '';
    if (deptSelect) deptSelect.value = 'ALL';
    if (yearSelect) yearSelect.value = 'ALL';

    this.render();
  },

  openAddModal() {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students are not permitted to add records.', 'warning');
      return;
    }
    this.editingStudentId = null;
    document.getElementById('student-modal-title').textContent = 'Add New Student';
    document.getElementById('student-form').reset();
    document.getElementById('student-form-regNo').disabled = false;
    clearFormErrors('student-form');
    openModal('student-modal');
  },

  openEditModal(studentId) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students are not permitted to edit records.', 'warning');
      return;
    }
    const students = StorageService.getStudents();
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    this.editingStudentId = studentId;
    document.getElementById('student-modal-title').textContent = 'Edit Student Details';
    clearFormErrors('student-form');

    document.getElementById('student-form-name').value = student.name;
    const regInput = document.getElementById('student-form-regNo');
    regInput.value = student.regNo;
    regInput.disabled = true; // Protect primary registration number on edit
    document.getElementById('student-form-dept').value = student.department;
    document.getElementById('student-form-year').value = student.year;
    document.getElementById('student-form-section').value = student.section || 'A';
    document.getElementById('student-form-email').value = student.email;
    document.getElementById('student-form-phone').value = student.phone;

    openModal('student-modal');
  },

  saveStudent(event) {
    event.preventDefault();
    const name = document.getElementById('student-form-name').value.trim();
    const regNo = document.getElementById('student-form-regNo').value.trim();
    const department = document.getElementById('student-form-dept').value;
    const year = document.getElementById('student-form-year').value;
    const section = document.getElementById('student-form-section').value;
    const email = document.getElementById('student-form-email').value.trim();
    const phone = document.getElementById('student-form-phone').value.trim();

    let isValid = true;
    clearFormErrors('student-form');

    if (!name) {
      setFieldError('student-form-name', 'Full name is required');
      isValid = false;
    }

    if (!regNo) {
      setFieldError('student-form-regNo', 'Register number is required');
      isValid = false;
    } else if (!StorageService.isRegNoUnique(regNo, this.editingStudentId)) {
      setFieldError('student-form-regNo', 'This Register Number already exists in the system');
      isValid = false;
    }

    if (!email) {
      setFieldError('student-form-email', 'Email address is required');
      isValid = false;
    } else if (!StorageService.isValidEmail(email)) {
      setFieldError('student-form-email', 'Please enter a valid email format (e.g. name@college.edu)');
      isValid = false;
    }

    if (!phone) {
      setFieldError('student-form-phone', 'Phone number is required');
      isValid = false;
    } else if (!StorageService.isValidPhone(phone)) {
      setFieldError('student-form-phone', 'Please enter a valid 10-digit phone number');
      isValid = false;
    }

    if (!isValid) return;

    const students = StorageService.getStudents();

    if (this.editingStudentId) {
      // Update existing
      const index = students.findIndex(s => s.id === this.editingStudentId);
      if (index !== -1) {
        students[index] = {
          ...students[index],
          name,
          department,
          year,
          section,
          email,
          phone
        };
        StorageService.saveStudents(students);
        showToast('Success', `Student ${name} updated successfully.`, 'success');
      }
    } else {
      // Create new
      const avatarColors = ['#4f46e5', '#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#ec4899', '#3b82f6'];
      const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

      const newStudent = {
        id: 'std_' + Date.now(),
        regNo: regNo.toUpperCase(),
        name,
        department,
        year,
        section,
        email,
        phone,
        avatarColor: randomColor,
        admissionDate: new Date().toISOString().split('T')[0]
      };

      students.unshift(newStudent);
      StorageService.saveStudents(students);
      showToast('Success', `Student ${name} added successfully.`, 'success');
    }

    closeModal('student-modal');
    this.render();
    DashboardModule.render();
    AttendanceModule.render();
    MarksModule.populateStudentDropdown();
  },

  confirmDelete(studentId) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role !== 'admin') {
      showToast('Access Denied', 'Only Administrators can permanently delete student records.', 'error');
      return;
    }
    const student = StorageService.getStudents().find(s => s.id === studentId);
    if (!student) return;

    showConfirmModal(
      'Delete Student Record',
      `Are you sure you want to permanently delete student <strong>${escapeHtml(student.name)}</strong> (${escapeHtml(student.regNo)})? All related attendance and marks records will also be removed.`,
      () => {
        this.deleteStudent(studentId);
      }
    );
  },

  deleteStudent(studentId) {
    let students = StorageService.getStudents();
    students = students.filter(s => s.id !== studentId);
    StorageService.saveStudents(students);

    // Clean up attendance & marks
    let attendance = StorageService.getAttendance();
    attendance = attendance.filter(a => a.studentId !== studentId);
    StorageService.saveAttendance(attendance);

    let marks = StorageService.getMarks();
    marks = marks.filter(m => m.studentId !== studentId);
    StorageService.saveMarks(marks);

    showToast('Deleted', 'Student record removed from system.', 'info');
    this.render();
    DashboardModule.render();
    AttendanceModule.render();
    MarksModule.populateStudentDropdown();
  },

  /**
   * Opens 360-Degree Comprehensive Student Profile View
   */
  viewProfile(studentId) {
    const student = StorageService.getStudents().find(s => s.id === studentId);
    if (!student) return;

    const modal = document.getElementById('profile-modal');
    if (!modal) return;

    const metrics = StorageService.getStudentAttendanceMetrics(studentId);
    const marks = StorageService.getMarks().filter(m => m.studentId === studentId);
    const attendanceLogs = StorageService.getAttendance()
      .filter(a => a.studentId === studentId)
      .sort((a, b) => b.date.localeCompare(a.date));
    const allActivities = StorageService.getActivities();
    const studentActivities = allActivities.filter(act => act.participants && act.participants.includes(studentId));

    // Calculate GPA / Average score
    let avgMarks = 0;
    if (marks.length > 0) {
      const sum = marks.reduce((acc, curr) => acc + Number(curr.total || 0), 0);
      avgMarks = Math.round(sum / marks.length);
    }

    const modalBody = document.getElementById('profile-modal-body');
    modalBody.innerHTML = `
      <!-- Profile Hero Banner -->
      <div class="profile-hero">
        <div class="profile-avatar-large" style="background-color: ${student.avatarColor || '#4f46e5'};">
          ${getInitials(student.name)}
        </div>
        <div style="flex: 1;">
          <h2 style="font-size: 1.4rem; margin-bottom: 4px;">${escapeHtml(student.name)}</h2>
          <p style="color: var(--text-muted); font-size: 0.95rem; font-family: monospace; margin-bottom: 8px;">
            ${escapeHtml(student.regNo)} &bull; ${escapeHtml(student.department)}
          </p>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <span class="badge badge-neutral"><i class="fa-solid fa-graduation-cap"></i> ${escapeHtml(student.year)}</span>
            <span class="badge badge-neutral"><i class="fa-solid fa-users"></i> Section ${escapeHtml(student.section || 'A')}</span>
            ${metrics.isShortage 
              ? '<span class="attendance-warning-chip"><i class="fa-solid fa-triangle-exclamation"></i> Low Attendance Shortage</span>' 
              : '<span class="badge badge-success"><i class="fa-solid fa-circle-check"></i> Good Standing</span>'}
          </div>
        </div>
      </div>

      <!-- Quick Info Cards -->
      <div class="profile-details-grid">
        <div class="profile-detail-item">
          <div class="detail-label">Email Address</div>
          <div class="detail-val" style="font-size: 0.85rem;">${escapeHtml(student.email)}</div>
        </div>
        <div class="profile-detail-item">
          <div class="detail-label">Phone Number</div>
          <div class="detail-val">${escapeHtml(student.phone)}</div>
        </div>
        <div class="profile-detail-item">
          <div class="detail-label">Overall Attendance</div>
          <div class="detail-val" style="color: ${metrics.isShortage ? 'var(--danger)' : 'var(--success)'};">
            ${metrics.percentage}% (${metrics.presentDays}/${metrics.totalDays} Days)
          </div>
        </div>
        <div class="profile-detail-item">
          <div class="detail-label">Academic Average</div>
          <div class="detail-val" style="color: var(--primary);">
            ${marks.length > 0 ? `${avgMarks}% (${marks.length} Subjects)` : 'No Marks Yet'}
          </div>
        </div>
      </div>

      <!-- Attendance Progress Bar -->
      <div style="margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; font-size: 0.85rem; font-weight: 600; margin-bottom: 4px;">
          <span>Attendance Ratio</span>
          <span>${metrics.percentage}% (Min. 75% Required)</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar-fill ${metrics.isShortage ? 'danger' : 'success'}" style="width: ${metrics.percentage}%;"></div>
        </div>
      </div>

      <!-- Tabs for Marks, Attendance History & Activities -->
      <div style="border-bottom: 1px solid var(--border-color); margin-bottom: 18px; display: flex; gap: 8px;">
        <button class="btn btn-sm btn-outline-primary" onclick="StudentsModule.switchProfileTab('marks', this)">
          <i class="fa-solid fa-award"></i> Academic Marks (${marks.length})
        </button>
        <button class="btn btn-sm btn-outline" onclick="StudentsModule.switchProfileTab('attendance', this)">
          <i class="fa-regular fa-calendar-check"></i> Attendance History (${attendanceLogs.length})
        </button>
        <button class="btn btn-sm btn-outline" onclick="StudentsModule.switchProfileTab('activities', this)">
          <i class="fa-solid fa-trophy"></i> Activities (${studentActivities.length})
        </button>
      </div>

      <!-- Tab Content 1: Marks -->
      <div id="profile-tab-marks" class="profile-tab-content">
        ${marks.length === 0 ? `
          <div class="empty-state" style="padding: 20px;">
            <p>No marks recorded for this student yet.</p>
            <button class="btn btn-sm btn-primary" onclick="closeModal('profile-modal'); App.navigateTo('marks'); MarksModule.openAddModal('${student.id}');">
              <i class="fa-solid fa-plus"></i> Add Marks
            </button>
          </div>
        ` : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Internal (30)</th>
                  <th>Assignment (20)</th>
                  <th>Sem (50)</th>
                  <th>Total (100)</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${marks.map(m => `
                  <tr>
                    <td><strong>${escapeHtml(m.subject)}</strong></td>
                    <td>${m.internal}</td>
                    <td>${m.assignment}</td>
                    <td>${m.semester || 0}</td>
                    <td><strong>${m.total}</strong></td>
                    <td><span class="badge ${m.grade === 'F' ? 'badge-danger' : 'badge-purple'}">${m.grade}</span></td>
                    <td><span class="badge ${m.status === 'Pass' ? 'badge-success' : 'badge-danger'}">${m.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Tab Content 2: Attendance History -->
      <div id="profile-tab-attendance" class="profile-tab-content" style="display: none;">
        ${attendanceLogs.length === 0 ? `
          <div class="empty-state" style="padding: 20px;">
            <p>No attendance logs recorded yet.</p>
          </div>
        ` : `
          <div class="table-responsive" style="max-height: 250px;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${attendanceLogs.map(att => `
                  <tr>
                    <td><i class="fa-regular fa-calendar"></i> ${att.date}</td>
                    <td>
                      <span class="badge ${att.status === 'Present' ? 'badge-success' : 'badge-danger'}">
                        ${att.status === 'Present' ? '<i class="fa-solid fa-check"></i> Present' : '<i class="fa-solid fa-xmark"></i> Absent'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Tab Content 3: Activities -->
      <div id="profile-tab-activities" class="profile-tab-content" style="display: none;">
        ${studentActivities.length === 0 ? `
          <div class="empty-state" style="padding: 20px;">
            <p>No registered co-curricular activities yet.</p>
          </div>
        ` : `
          <div>
            ${studentActivities.map(act => `
              <div class="announcement-card" style="padding: 12px 14px; margin-bottom: 8px;">
                <div class="announcement-icon-wrap" style="width: 34px; height: 34px; font-size: 0.9rem;">
                  <i class="fa-solid fa-medal"></i>
                </div>
                <div class="announcement-content">
                  <div class="announcement-top-line">
                    <strong>${escapeHtml(act.name)}</strong>
                    <span class="badge badge-info">${escapeHtml(act.category)}</span>
                  </div>
                  <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">${escapeHtml(act.description)}</p>
                  <small style="color: var(--text-subtle);"><i class="fa-regular fa-calendar"></i> ${act.date}</small>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    openModal('profile-modal');
  },

  switchProfileTab(tabName, btnEl) {
    document.querySelectorAll('.profile-tab-content').forEach(c => c.style.display = 'none');
    const target = document.getElementById(`profile-tab-${tabName}`);
    if (target) target.style.display = 'block';

    const btnGroup = btnEl.parentElement.querySelectorAll('button');
    btnGroup.forEach(b => {
      b.className = 'btn btn-sm btn-outline';
    });
    btnEl.className = 'btn btn-sm btn-outline-primary';
  }
};
