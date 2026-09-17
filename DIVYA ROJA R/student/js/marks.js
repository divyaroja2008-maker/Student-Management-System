/**
 * marks.js - Academic Marks Management, Automated Grading & Student Performance
 */

const MarksModule = {
  currentFilterStudent: 'ALL',
  currentFilterSubject: 'ALL',
  searchQuery: '',
  editingMarkId: null,

  init() {
    this.populateStudentDropdown();
    this.populateSubjectFilter();
    this.setupScoreAutoCalculation();
    this.render();
  },

  populateStudentDropdown() {
    const studentSelect = document.getElementById('marks-form-student');
    const filterSelect = document.getElementById('marks-filter-student');
    const students = StorageService.getStudents();

    if (studentSelect) {
      studentSelect.innerHTML = '<option value="">-- Select Student --</option>';
      students.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.regNo}) - ${s.department}`;
        studentSelect.appendChild(opt);
      });
    }

    if (filterSelect) {
      filterSelect.innerHTML = '<option value="ALL">All Students</option>';
      students.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.regNo})`;
        filterSelect.appendChild(opt);
      });
    }
  },

  populateSubjectFilter() {
    const marks = StorageService.getMarks();
    const subjects = [...new Set(marks.map(m => m.subject))].filter(Boolean);
    const filterSelect = document.getElementById('marks-filter-subject');

    if (filterSelect) {
      filterSelect.innerHTML = '<option value="ALL">All Subjects</option>';
      subjects.forEach(sub => {
        const opt = document.createElement('option');
        opt.value = sub;
        opt.textContent = sub;
        filterSelect.appendChild(opt);
      });
    }
  },

  setupScoreAutoCalculation() {
    const internalInput = document.getElementById('marks-form-internal');
    const assignmentInput = document.getElementById('marks-form-assignment');
    const semInput = document.getElementById('marks-form-semester');
    const totalDisplay = document.getElementById('marks-form-total-display');
    const gradeDisplay = document.getElementById('marks-form-grade-display');

    const updateTotals = () => {
      const internal = Math.min(30, Math.max(0, Number(internalInput ? internalInput.value : 0)));
      const assignment = Math.min(20, Math.max(0, Number(assignmentInput ? assignmentInput.value : 0)));
      const sem = Math.min(50, Math.max(0, Number(semInput ? semInput.value : 0)));

      const total = internal + assignment + sem;
      const { grade, status } = StorageService.calculateGrade(total);

      if (totalDisplay) totalDisplay.textContent = total;
      if (gradeDisplay) {
        gradeDisplay.textContent = `${grade} (${status})`;
        gradeDisplay.className = status === 'Pass' ? 'badge badge-success' : 'badge badge-danger';
      }
    };

    if (internalInput) internalInput.addEventListener('input', updateTotals);
    if (assignmentInput) assignmentInput.addEventListener('input', updateTotals);
    if (semInput) semInput.addEventListener('input', updateTotals);
  },

  getFilteredMarks() {
    let marks = StorageService.getMarks();
    const students = StorageService.getStudents();

    if (this.currentFilterStudent !== 'ALL') {
      marks = marks.filter(m => m.studentId === this.currentFilterStudent);
    }

    if (this.currentFilterSubject !== 'ALL') {
      marks = marks.filter(m => m.subject === this.currentFilterSubject);
    }

    if (this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase().trim();
      marks = marks.filter(m => {
        const student = students.find(s => s.id === m.studentId);
        const name = student ? student.name.toLowerCase() : '';
        const reg = student ? student.regNo.toLowerCase() : '';
        const subj = (m.subject || '').toLowerCase();
        return name.includes(q) || reg.includes(q) || subj.includes(q);
      });
    }

    return marks;
  },

  render() {
    const tbody = document.getElementById('marks-table-body');
    if (!tbody) return;

    const marks = this.getFilteredMarks();
    const students = StorageService.getStudents();

    if (marks.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <div class="empty-state-icon"><i class="fa-solid fa-graduation-cap"></i></div>
              <h4>No Marks Found</h4>
              <p>Add marks for students or adjust the search/filter parameters.</p>
              <button class="btn btn-primary" onclick="MarksModule.openAddModal()">
                <i class="fa-solid fa-plus"></i> Add Subject Marks
              </button>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = marks.map((mark, index) => {
      const student = students.find(s => s.id === mark.studentId) || {
        name: 'Unknown Student',
        regNo: 'N/A',
        department: 'N/A'
      };

      const gradeClass = mark.grade === 'F' ? 'badge-danger' : 'badge-purple';
      const statusClass = mark.status === 'Pass' ? 'badge-success' : 'badge-danger';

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
          <td><strong>${escapeHtml(mark.subject)}</strong></td>
          <td>${mark.internal} / 30</td>
          <td>${mark.assignment} / 20</td>
          <td>${mark.semester || 0} / 50</td>
          <td>
            <strong style="font-size: 1rem;">${mark.total}</strong> / 100
            <span class="badge ${gradeClass}" style="margin-left: 6px;">${mark.grade}</span>
          </td>
          <td>
            <span class="badge ${statusClass}">${mark.status}</span>
          </td>
          <td>
            <div class="actions-cell">
              <button class="btn btn-sm btn-secondary btn-icon-only" title="Edit Marks" onclick="MarksModule.openEditModal('${mark.id}')">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="btn btn-sm btn-danger btn-icon-only" title="Delete Marks" onclick="MarksModule.confirmDelete('${mark.id}')">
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

  handleFilterStudent(id) {
    this.currentFilterStudent = id;
    this.render();
  },

  handleFilterSubject(sub) {
    this.currentFilterSubject = sub;
    this.render();
  },

  openAddModal(preselectedStudentId = null) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students cannot enter academic marks.', 'warning');
      return;
    }
    this.editingMarkId = null;
    document.getElementById('marks-modal-title').textContent = 'Add Subject Marks';
    document.getElementById('marks-form').reset();
    clearFormErrors('marks-form');

    if (preselectedStudentId) {
      document.getElementById('marks-form-student').value = preselectedStudentId;
    }

    document.getElementById('marks-form-total-display').textContent = '0';
    const gradeBadge = document.getElementById('marks-form-grade-display');
    gradeBadge.textContent = 'F (Fail)';
    gradeBadge.className = 'badge badge-danger';

    openModal('marks-modal');
  },

  openEditModal(markId) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students cannot modify marks.', 'warning');
      return;
    }
    const marks = StorageService.getMarks();
    const mark = marks.find(m => m.id === markId);
    if (!mark) return;

    this.editingMarkId = markId;
    document.getElementById('marks-modal-title').textContent = 'Edit Subject Marks';
    clearFormErrors('marks-form');

    document.getElementById('marks-form-student').value = mark.studentId;
    document.getElementById('marks-form-subject').value = mark.subject;
    document.getElementById('marks-form-internal').value = mark.internal;
    document.getElementById('marks-form-assignment').value = mark.assignment;
    document.getElementById('marks-form-semester').value = mark.semester || 0;

    document.getElementById('marks-form-total-display').textContent = mark.total;
    const gradeBadge = document.getElementById('marks-form-grade-display');
    gradeBadge.textContent = `${mark.grade} (${mark.status})`;
    gradeBadge.className = mark.status === 'Pass' ? 'badge badge-success' : 'badge badge-danger';

    openModal('marks-modal');
  },

  saveMarks(event) {
    event.preventDefault();

    const studentId = document.getElementById('marks-form-student').value;
    const subject = document.getElementById('marks-form-subject').value.trim();
    const internal = Number(document.getElementById('marks-form-internal').value);
    const assignment = Number(document.getElementById('marks-form-assignment').value);
    const semester = Number(document.getElementById('marks-form-semester').value);

    let isValid = true;
    clearFormErrors('marks-form');

    if (!studentId) {
      setFieldError('marks-form-student', 'Please select a student');
      isValid = false;
    }

    if (!subject) {
      setFieldError('marks-form-subject', 'Subject name is required');
      isValid = false;
    }

    if (isNaN(internal) || internal < 0 || internal > 30) {
      setFieldError('marks-form-internal', 'Internal marks must be between 0 and 30');
      isValid = false;
    }

    if (isNaN(assignment) || assignment < 0 || assignment > 20) {
      setFieldError('marks-form-assignment', 'Assignment marks must be between 0 and 20');
      isValid = false;
    }

    if (isNaN(semester) || semester < 0 || semester > 50) {
      setFieldError('marks-form-semester', 'Semester exam marks must be between 0 and 50');
      isValid = false;
    }

    if (!isValid) return;

    const total = internal + assignment + semester;
    const { grade, status } = StorageService.calculateGrade(total);

    let marks = StorageService.getMarks();

    if (this.editingMarkId) {
      const idx = marks.findIndex(m => m.id === this.editingMarkId);
      if (idx !== -1) {
        marks[idx] = {
          ...marks[idx],
          studentId,
          subject,
          internal,
          assignment,
          semester,
          total,
          grade,
          status
        };
        showToast('Updated', `Marks for ${subject} updated successfully.`, 'success');
      }
    } else {
      const newMark = {
        id: 'mrk_' + Date.now(),
        studentId,
        subject,
        internal,
        assignment,
        semester,
        total,
        grade,
        status
      };
      marks.unshift(newMark);
      showToast('Saved', `Marks for ${subject} added successfully.`, 'success');
    }

    StorageService.saveMarks(marks);
    closeModal('marks-modal');
    this.populateSubjectFilter();
    this.render();
  },

  confirmDelete(markId) {
    if (typeof AuthModule !== 'undefined' && AuthModule.currentUser && AuthModule.currentUser.role === 'student') {
      showToast('Access Denied', 'Students cannot delete marks.', 'warning');
      return;
    }
    const marks = StorageService.getMarks();
    const mark = marks.find(m => m.id === markId);
    if (!mark) return;

    showConfirmModal(
      'Delete Marks Record',
      `Are you sure you want to delete marks for subject <strong>${escapeHtml(mark.subject)}</strong>?`,
      () => {
        let updated = StorageService.getMarks().filter(m => m.id !== markId);
        StorageService.saveMarks(updated);
        showToast('Deleted', 'Marks record removed.', 'info');
        this.populateSubjectFilter();
        this.render();
      }
    );
  }
};
