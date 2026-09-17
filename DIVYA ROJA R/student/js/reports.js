/**
 * reports.js - Analytics Reports, CSV Data Export & Print Engine
 */

const ReportsModule = {
  currentReportType: 'attendance', // 'attendance' or 'academic'
  filterDept: 'ALL',

  init() {
    this.populateDeptFilter();
    this.render();
  },

  populateDeptFilter() {
    const select = document.getElementById('report-filter-dept');
    if (select && select.options.length <= 1) {
      DEFAULT_DEPARTMENTS.forEach(d => {
        const opt = document.createElement('option');
        opt.value = d;
        opt.textContent = d;
        select.appendChild(opt);
      });
    }
  },

  switchReportType(type, btnEl) {
    this.currentReportType = type;
    const parent = btnEl.parentElement;
    parent.querySelectorAll('button').forEach(b => b.className = 'btn btn-sm btn-outline');
    btnEl.className = 'btn btn-sm btn-outline-primary';
    this.render();
  },

  handleDeptFilter(dept) {
    this.filterDept = dept;
    this.render();
  },

  render() {
    const titleEl = document.getElementById('report-title-display');
    const container = document.getElementById('report-table-container');
    if (!container) return;

    if (this.currentReportType === 'attendance') {
      if (titleEl) titleEl.textContent = 'Student Attendance Compliance & Shortage Report';
      this.renderAttendanceReport(container);
    } else {
      if (titleEl) titleEl.textContent = 'Academic Performance & Merit Ranking Report';
      this.renderAcademicReport(container);
    }
  },

  renderAttendanceReport(container) {
    let students = StorageService.getStudents();
    if (this.filterDept !== 'ALL') {
      students = students.filter(s => s.department === this.filterDept);
    }

    if (students.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>No student records found for the selected department.</p>
        </div>
      `;
      return;
    }

    const rows = students.map((s, idx) => {
      const m = StorageService.getStudentAttendanceMetrics(s.id);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(s.name)}</strong></td>
          <td><code>${escapeHtml(s.regNo)}</code></td>
          <td>${escapeHtml(s.department)}</td>
          <td>${escapeHtml(s.year)}</td>
          <td>${m.totalDays}</td>
          <td><span style="color: var(--success); font-weight: 700;">${m.presentDays}</span></td>
          <td><span style="color: var(--danger); font-weight: 700;">${m.absentDays}</span></td>
          <td>
            <span class="${m.isShortage ? 'attendance-warning-chip' : 'badge-success'}">
              ${m.percentage}%
            </span>
          </td>
          <td>
            <span class="badge ${m.isShortage ? 'badge-danger' : 'badge-success'}">
              ${m.isShortage ? 'Critical Shortage' : 'Eligible'}
            </span>
          </td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Student Name</th>
              <th>Register No</th>
              <th>Department</th>
              <th>Year</th>
              <th>Total Days</th>
              <th>Present</th>
              <th>Absent</th>
              <th>Percentage</th>
              <th>Eligibility</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
  },

  renderAcademicReport(container) {
    let students = StorageService.getStudents();
    const allMarks = StorageService.getMarks();

    if (this.filterDept !== 'ALL') {
      students = students.filter(s => s.department === this.filterDept);
    }

    // Rank students by their average marks
    const studentAverages = students.map(s => {
      const sMarks = allMarks.filter(m => m.studentId === s.id);
      let avg = 0;
      let passCount = 0;
      let failCount = 0;

      if (sMarks.length > 0) {
        const sum = sMarks.reduce((acc, curr) => acc + Number(curr.total || 0), 0);
        avg = Math.round((sum / sMarks.length) * 10) / 10;
        passCount = sMarks.filter(m => m.status === 'Pass').length;
        failCount = sMarks.filter(m => m.status === 'Fail').length;
      }

      return {
        student: s,
        subjectCount: sMarks.length,
        avgMarks: avg,
        passCount,
        failCount,
        overallGrade: StorageService.calculateGrade(avg).grade
      };
    }).sort((a, b) => b.avgMarks - a.avgMarks);

    const rows = studentAverages.map((item, idx) => {
      const s = item.student;
      return `
        <tr>
          <td>
            ${idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1}
          </td>
          <td><strong>${escapeHtml(s.name)}</strong></td>
          <td><code>${escapeHtml(s.regNo)}</code></td>
          <td>${escapeHtml(s.department)}</td>
          <td>${item.subjectCount}</td>
          <td><strong style="font-size: 1rem; color: var(--primary);">${item.avgMarks}%</strong></td>
          <td><span class="badge badge-purple">${item.overallGrade}</span></td>
          <td>
            <span class="badge badge-success">${item.passCount} Pass</span>
            ${item.failCount > 0 ? `<span class="badge badge-danger">${item.failCount} Arrears</span>` : ''}
          </td>
        </tr>
      `;
    }).join('');

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student Name</th>
              <th>Register No</th>
              <th>Department</th>
              <th>Subjects</th>
              <th>Avg Score</th>
              <th>GPA Grade</th>
              <th>Academic Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;
  },

  /**
   * Universal CSV Exporter
   */
  exportToCsv(datasetType) {
    let filename = '';
    let csvContent = '';

    if (datasetType === 'students') {
      filename = `students_master_${getRecentDateStr(0)}.csv`;
      const students = StorageService.getStudents();
      const headers = ['Register Number', 'Name', 'Department', 'Year', 'Section', 'Email', 'Phone'];
      const rows = students.map(s => [
        `"${s.regNo}"`,
        `"${s.name}"`,
        `"${s.department}"`,
        `"${s.year}"`,
        `"${s.section || 'A'}"`,
        `"${s.email}"`,
        `"${s.phone}"`
      ]);
      csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    } else if (datasetType === 'attendance') {
      filename = `attendance_summary_${getRecentDateStr(0)}.csv`;
      const students = StorageService.getStudents();
      const headers = ['Register Number', 'Name', 'Department', 'Year', 'Total Recorded Days', 'Days Present', 'Days Absent', 'Attendance %', 'Shortage Status'];
      const rows = students.map(s => {
        const m = StorageService.getStudentAttendanceMetrics(s.id);
        return [
          `"${s.regNo}"`,
          `"${s.name}"`,
          `"${s.department}"`,
          `"${s.year}"`,
          m.totalDays,
          m.presentDays,
          m.absentDays,
          `"${m.percentage}%"`,
          `"${m.isShortage ? 'Shortage (<75%)' : 'Eligible'}"`
        ];
      });
      csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    } else if (datasetType === 'marks') {
      filename = `marks_records_${getRecentDateStr(0)}.csv`;
      const marks = StorageService.getMarks();
      const students = StorageService.getStudents();
      const headers = ['Register Number', 'Student Name', 'Department', 'Subject', 'Internal (30)', 'Assignment (20)', 'Semester (50)', 'Total (100)', 'Grade', 'Status'];
      const rows = marks.map(m => {
        const s = students.find(stud => stud.id === m.studentId) || { regNo: 'N/A', name: 'N/A', department: 'N/A' };
        return [
          `"${s.regNo}"`,
          `"${s.name}"`,
          `"${s.department}"`,
          `"${m.subject}"`,
          m.internal,
          m.assignment,
          m.semester || 0,
          m.total,
          `"${m.grade}"`,
          `"${m.status}"`
        ];
      });
      csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    // Trigger file download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Export Complete', `File ${filename} downloaded successfully.`, 'success');
  },

  printReport() {
    window.print();
  }
};
