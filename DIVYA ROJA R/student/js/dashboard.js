/**
 * dashboard.js - College Executive Dashboard Logic & Chart Visualizations
 */

let attendanceTrendChart = null;
let deptDistributionChart = null;

const DashboardModule = {
  init() {
    this.render();
  },

  render() {
    this.renderStats();
    this.renderCharts();
    this.renderRecentAnnouncements();
    this.renderShortageWatchlist();
  },

  renderStats() {
    const stats = StorageService.getDashboardStats();

    const totalStudentsEl = document.getElementById('dash-total-students');
    const todayPresentEl = document.getElementById('dash-today-present');
    const todayAbsentEl = document.getElementById('dash-today-absent');
    const avgAttendanceEl = document.getElementById('dash-avg-attendance');
    const totalActivitiesEl = document.getElementById('dash-total-activities');
    const shortageCountEl = document.getElementById('dash-shortage-count');

    if (totalStudentsEl) totalStudentsEl.textContent = stats.totalStudents;
    if (todayPresentEl) todayPresentEl.textContent = stats.todayPresent;
    if (todayAbsentEl) todayAbsentEl.textContent = stats.todayAbsent;
    if (avgAttendanceEl) avgAttendanceEl.textContent = `${stats.averageAttendance}%`;
    if (totalActivitiesEl) totalActivitiesEl.textContent = stats.totalActivities;
    if (shortageCountEl) shortageCountEl.textContent = stats.shortageStudentsCount;
  },

  renderCharts() {
    this.renderAttendanceTrendChart();
    this.renderDeptDistributionChart();
  },

  renderAttendanceTrendChart() {
    const canvas = document.getElementById('attendanceTrendChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const attendanceRecords = StorageService.getAttendance();
    // Unique dates sorted chronologically
    const dates = [...new Set(attendanceRecords.map(r => r.date))].sort();
    const lastDates = dates.slice(-7); // Last 7 recording days

    const labels = lastDates.map(d => {
      const parts = d.split('-');
      return `${parts[2]}/${parts[1]}`;
    });

    const presentData = lastDates.map(date => {
      const records = attendanceRecords.filter(r => r.date === date);
      const present = records.filter(r => r.status === 'Present').length;
      return present;
    });

    const absentData = lastDates.map(date => {
      const records = attendanceRecords.filter(r => r.date === date);
      const absent = records.filter(r => r.status === 'Absent').length;
      return absent;
    });

    if (attendanceTrendChart) {
      attendanceTrendChart.destroy();
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
    const textColor = isDark ? '#9ca3af' : '#64748b';

    attendanceTrendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: labels.length ? labels : ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'],
        datasets: [
          {
            label: 'Present',
            data: presentData.length ? presentData : [10, 11, 9, 11, 10],
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointBackgroundColor: '#10b981',
            pointRadius: 4
          },
          {
            label: 'Absent',
            data: absentData.length ? absentData : [2, 1, 3, 1, 2],
            borderColor: '#ef4444',
            backgroundColor: 'rgba(239, 68, 68, 0.08)',
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointBackgroundColor: '#ef4444',
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: textColor, font: { family: 'Inter', size: 12, weight: '500' } }
          },
          tooltip: {
            backgroundColor: isDark ? '#1e293b' : '#0f172a',
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter', size: 11 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { color: textColor, font: { family: 'Inter', size: 11 }, precision: 0 }
          }
        }
      }
    });
  },

  renderDeptDistributionChart() {
    const canvas = document.getElementById('deptDistributionChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const students = StorageService.getStudents();
    const deptCounts = {};

    students.forEach(s => {
      const dept = s.department || 'Other';
      deptCounts[dept] = (deptCounts[dept] || 0) + 1;
    });

    const labels = Object.keys(deptCounts);
    const data = Object.values(deptCounts);

    if (deptDistributionChart) {
      deptDistributionChart.destroy();
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#9ca3af' : '#64748b';

    deptDistributionChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: labels.map(l => l.replace(' Engineering', '').replace('Artificial Intelligence & Data Science', 'AI & DS')),
        datasets: [
          {
            data: data,
            backgroundColor: [
              '#4f46e5',
              '#06b6d4',
              '#8b5cf6',
              '#f59e0b',
              '#10b981',
              '#ec4899'
            ],
            borderWidth: 2,
            borderColor: isDark ? '#111827' : '#ffffff'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: textColor, font: { family: 'Inter', size: 11 } }
          }
        }
      }
    });
  },

  renderRecentAnnouncements() {
    const container = document.getElementById('dash-recent-announcements');
    if (!container) return;

    const announcements = StorageService.getAnnouncements().slice(0, 3);

    if (announcements.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 24px;">
          <p>No announcements published yet.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = announcements.map(ann => `
      <div class="announcement-card" style="padding: 14px 16px; margin-bottom: 10px;">
        <div class="announcement-icon-wrap" style="width: 36px; height: 36px; font-size: 1rem;">
          <i class="fa-solid fa-bullhorn"></i>
        </div>
        <div class="announcement-content">
          <div class="announcement-top-line">
            <h4 style="font-size: 0.95rem;">${escapeHtml(ann.title)}</h4>
            <span class="badge ${ann.priority === 'High' ? 'badge-danger' : 'badge-info'}">${ann.priority || 'Normal'}</span>
          </div>
          <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 6px;">${escapeHtml(ann.description)}</p>
          <div class="announcement-meta" style="font-size: 0.74rem;">
            <span><i class="fa-regular fa-calendar"></i> ${ann.date}</span>
            <span><i class="fa-solid fa-tag"></i> ${ann.category}</span>
          </div>
        </div>
      </div>
    `).join('');
  },

  renderShortageWatchlist() {
    const container = document.getElementById('dash-shortage-watchlist');
    if (!container) return;

    const students = StorageService.getStudents();
    const shortageStudents = [];

    students.forEach(student => {
      const metrics = StorageService.getStudentAttendanceMetrics(student.id);
      if (metrics.totalDays > 0 && metrics.isShortage) {
        shortageStudents.push({ ...student, metrics });
      }
    });

    if (shortageStudents.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 24px;">
          <i class="fa-solid fa-circle-check" style="font-size: 2rem; color: var(--success); margin-bottom: 8px;"></i>
          <p style="color: var(--success); font-weight: 600;">Excellent! No students currently under the 75% attendance threshold.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Department / Year</th>
              <th>Attendance</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${shortageStudents.map(item => `
              <tr>
                <td>
                  <div class="user-cell">
                    <div class="avatar-circle" style="background-color: ${item.avatarColor || '#ef4444'};">
                      ${getInitials(item.name)}
                    </div>
                    <div class="user-cell-info">
                      <span class="user-cell-name" onclick="StudentsModule.viewProfile('${item.id}')">${escapeHtml(item.name)}</span>
                      <div class="user-cell-reg">${escapeHtml(item.regNo)}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>${escapeHtml(item.department)}</div>
                  <small style="color: var(--text-muted);">${escapeHtml(item.year)}</small>
                </td>
                <td>
                  <span class="attendance-warning-chip">
                    <i class="fa-solid fa-triangle-exclamation"></i> ${item.metrics.percentage}% (${item.metrics.presentDays}/${item.metrics.totalDays} Days)
                  </span>
                </td>
                <td>
                  <button class="btn btn-sm btn-outline-primary" onclick="StudentsModule.viewProfile('${item.id}')">
                    <i class="fa-solid fa-eye"></i> View Profile
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
};
