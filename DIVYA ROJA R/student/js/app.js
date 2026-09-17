/**
 * app.js - Main Application Orchestrator, Navigation Router, Modal & Theme Controllers
 */

// Global Utility Functions
function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getInitials(name) {
  if (!name) return 'ST';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function clearFormErrors(formId) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.querySelectorAll('.form-group').forEach(grp => {
    grp.classList.remove('has-error');
  });
  form.querySelectorAll('.field-error-msg').forEach(msg => {
    msg.textContent = '';
    msg.style.display = 'none';
  });
}

function setFieldError(inputId, message) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const grp = input.closest('.form-group');
  if (grp) {
    grp.classList.add('has-error');
    let msgEl = grp.querySelector('.field-error-msg');
    if (!msgEl) {
      msgEl = document.createElement('span');
      msgEl.className = 'field-error-msg';
      grp.appendChild(msgEl);
    }
    msgEl.textContent = message;
    msgEl.style.display = 'block';
  }
}

// Modal Management
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

let confirmModalAction = null;
function showConfirmModal(title, message, onConfirm) {
  confirmModalAction = onConfirm;
  document.getElementById('confirm-modal-title').textContent = title;
  document.getElementById('confirm-modal-message').innerHTML = message;
  openModal('confirm-modal');
}

function executeConfirmAction() {
  if (typeof confirmModalAction === 'function') {
    confirmModalAction();
    confirmModalAction = null;
  }
  closeModal('confirm-modal');
}

// Global Toast System
function showToast(title, message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconClass = type === 'success' ? 'fa-solid fa-circle-check'
    : type === 'error' ? 'fa-solid fa-circle-xmark'
    : type === 'warning' ? 'fa-solid fa-triangle-exclamation'
    : 'fa-solid fa-circle-info';

  toast.innerHTML = `
    <div class="toast-icon"><i class="${iconClass}"></i></div>
    <div class="toast-content">
      <div class="toast-title">${escapeHtml(title)}</div>
      <div class="toast-message">${escapeHtml(message)}</div>
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()"><i class="fa-solid fa-xmark"></i></button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 250);
  }, duration);
}

// Main App Controller
const App = {
  activeView: 'dashboard',

  init() {
    this.setupTheme();
    this.setupClock();
    this.setupNavigation();
    this.setupModalDismissers();
    this.setupSidebarMobile();

    // Initialize all domain modules
    DashboardModule.init();
    StudentsModule.init();
    AttendanceModule.init();
    MarksModule.init();
    ActivitiesModule.init();
    TimetableModule.init();
    AnnouncementsModule.init();
    ReportsModule.init();

    // Initialize Auth Session & Login System
    AuthModule.init();

    // Set initial view from URL hash if available
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById(`view-${hash}`)) {
      this.navigateTo(hash);
    } else {
      this.navigateTo('dashboard');
    }
  },

  setupTheme() {
    const savedTheme = StorageService.getTheme();
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon(savedTheme);

    const toggleBtn = document.getElementById('theme-toggle-btn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        StorageService.setTheme(next);
        this.updateThemeIcon(next);
        // Refresh charts for theme colors
        if (DashboardModule && DashboardModule.renderCharts) {
          DashboardModule.renderCharts();
        }
      });
    }
  },

  updateThemeIcon(theme) {
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  },

  setupClock() {
    const clockEl = document.getElementById('college-clock-display');
    const updateTime = () => {
      if (!clockEl) return;
      const now = new Date();
      const options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };
      clockEl.innerHTML = `<i class="fa-regular fa-clock" style="color: var(--primary);"></i> ${now.toLocaleString('en-US', options)}`;
    };
    updateTime();
    setInterval(updateTime, 30000);
  },

  setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item[data-view]');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const viewId = item.getAttribute('data-view');
        this.navigateTo(viewId);
      });
    });
  },

  navigateTo(viewId) {
    this.activeView = viewId;

    // Update URL hash
    window.location.hash = viewId;

    // Toggle active classes on sections
    document.querySelectorAll('.view-section').forEach(sec => {
      sec.classList.remove('active');
    });
    const targetSection = document.getElementById(`view-${viewId}`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Toggle active classes on sidebar links
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
      if (item.getAttribute('data-view') === viewId) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update Topbar Breadcrumb
    const crumb = document.getElementById('topbar-page-name');
    if (crumb) {
      const viewNames = {
        'dashboard': 'Dashboard Overview',
        'students': 'Student Directory',
        'attendance': 'Attendance Management',
        'activities': 'Curriculum Activities',
        'marks': 'Marks & Grading',
        'timetable': 'Weekly Timetable',
        'announcements': 'Announcements Noticeboard',
        'reports': 'Reports & Analytics'
      };
      crumb.textContent = viewNames[viewId] || 'Dashboard';
    }

    // Close mobile drawer if open
    this.closeMobileDrawer();

    // Trigger module refreshes when switching to that view
    if (viewId === 'dashboard') DashboardModule.render();
    if (viewId === 'students') StudentsModule.render();
    if (viewId === 'attendance') AttendanceModule.render();
    if (viewId === 'marks') MarksModule.render();
    if (viewId === 'activities') ActivitiesModule.render();
    if (viewId === 'timetable') TimetableModule.render();
    if (viewId === 'announcements') AnnouncementsModule.render();
    if (viewId === 'reports') ReportsModule.render();

    // Re-enforce role permission restrictions on freshly rendered DOM
    if (AuthModule && AuthModule.currentUser) {
      AuthModule.adjustRoleUI(AuthModule.currentUser);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  setupSidebarMobile() {
    const toggleBtn = document.getElementById('mobile-nav-toggle');
    const backdrop = document.getElementById('sidebar-backdrop');
    const sidebar = document.getElementById('app-sidebar');

    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        if (backdrop) backdrop.classList.toggle('active');
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => {
        this.closeMobileDrawer();
      });
    }
  },

  closeMobileDrawer() {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
  },

  setupModalDismissers() {
    // Dismiss on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          overlay.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    });

    // Dismiss on Escape key
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => {
          m.classList.remove('active');
        });
        document.body.style.overflow = '';
      }
    });
  },

  resetAllDemoData() {
    showConfirmModal(
      'Reset All System Data',
      'Are you sure you want to reset all students, attendance, marks, activities, timetable, and announcements back to the original sample demo data? Any custom modifications will be overwritten.',
      () => {
        StorageService.resetToSampleData();
        showToast('Reset Completed', 'All data has been restored to default college sample values.', 'success');
        DashboardModule.render();
        StudentsModule.render();
        AttendanceModule.render();
        MarksModule.init();
        ActivitiesModule.render();
        TimetableModule.render();
        AnnouncementsModule.render();
        ReportsModule.render();
      }
    );
  }
};

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
