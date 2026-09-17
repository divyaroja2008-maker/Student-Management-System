/**
 * auth.js - Authentication, Session Persistence & Role-Based Access Control (RBAC)
 * Handles login, demo accounts, permissions for Admin, Faculty, and Student roles, and logout.
 */

const AuthModule = {
  currentUser: null,

  init() {
    this.setupEventListeners();
    this.checkSession();
  },

  setupEventListeners() {
    // Show / Hide password toggle
    const togglePassBtn = document.getElementById('login-toggle-password');
    const passInput = document.getElementById('login-password');
    if (togglePassBtn && passInput) {
      togglePassBtn.addEventListener('click', () => {
        const isPassword = passInput.type === 'password';
        passInput.type = isPassword ? 'text' : 'password';
        const icon = togglePassBtn.querySelector('i');
        if (icon) {
          icon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        }
      });
    }

    // Login form submission
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const identifier = document.getElementById('login-identifier').value.trim();
        const password = document.getElementById('login-password').value.trim();
        const rememberMe = document.getElementById('login-remember')?.checked;
        this.login(identifier, password, rememberMe);
      });
    }

    // Quick demo login buttons
    document.querySelectorAll('.demo-login-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-role');
        this.quickDemoLogin(role);
      });
    });
  },

  checkSession() {
    const user = StorageService.getCurrentUser();
    if (user) {
      this.currentUser = user;
      this.showApp();
      this.applyRolePermissions(user);
    } else {
      this.showLogin();
    }
  },

  showLogin() {
    const loginScreen = document.getElementById('login-screen');
    const appWrapper = document.querySelector('.app-wrapper');
    if (loginScreen) loginScreen.style.display = 'flex';
    if (appWrapper) appWrapper.style.display = 'none';

    // Clear any previous error
    this.showLoginError('');
  },

  showApp() {
    const loginScreen = document.getElementById('login-screen');
    const appWrapper = document.querySelector('.app-wrapper');
    if (loginScreen) loginScreen.style.display = 'none';
    if (appWrapper) appWrapper.style.display = 'flex';
  },

  showLoginError(msg) {
    const errorEl = document.getElementById('login-error-msg');
    if (errorEl) {
      if (msg) {
        errorEl.textContent = msg;
        errorEl.style.display = 'block';
      } else {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
      }
    }
  },

  login(identifier, password, rememberMe = true) {
    this.showLoginError('');

    if (!identifier) {
      this.showLoginError('Please enter your username, email, or register number.');
      return;
    }
    if (!password) {
      this.showLoginError('Please enter your account password.');
      return;
    }

    const authenticatedUser = StorageService.authenticate(identifier, password);

    if (!authenticatedUser) {
      this.showLoginError('Invalid login credentials. Please try demo accounts or check your password.');
      return;
    }

    this.currentUser = authenticatedUser;
    StorageService.setCurrentUser(authenticatedUser);

    this.showApp();
    this.applyRolePermissions(authenticatedUser);

    showToast(
      'Login Successful',
      `Welcome back, ${authenticatedUser.name}! Logged in as ${authenticatedUser.role.toUpperCase()}.`,
      'success'
    );

    // Initial navigation based on role
    if (authenticatedUser.role === 'student') {
      App.navigateTo('dashboard');
    } else {
      App.navigateTo('dashboard');
    }
  },

  quickDemoLogin(role) {
    const users = StorageService.getUsers();
    const demo = users.find(u => u.role === role);
    if (!demo) return;

    const idInput = document.getElementById('login-identifier');
    const passInput = document.getElementById('login-password');
    if (idInput) idInput.value = demo.username;
    if (passInput) passInput.value = demo.password;

    this.login(demo.username, demo.password, true);
  },

  logout() {
    showConfirmModal(
      'Sign Out of EduPulse',
      'Are you sure you want to end your current session and return to the login screen?',
      () => {
        this.currentUser = null;
        StorageService.clearCurrentUser();
        document.body.className = '';

        // Reset form
        const loginForm = document.getElementById('login-form');
        if (loginForm) loginForm.reset();

        this.showLogin();
        showToast('Signed Out', 'You have been safely signed out.', 'info');
      }
    );
  },

  applyRolePermissions(user) {
    if (!user) return;

    // Apply role class to body for CSS scoping
    document.body.className = `role-${user.role}`;

    // Update Topbar User Profile Pill
    const adminAvatar = document.querySelector('.admin-avatar');
    const adminName = document.querySelector('.admin-name');
    const adminRole = document.querySelector('.admin-role');

    if (adminAvatar) {
      adminAvatar.textContent = user.avatar || getInitials(user.name);
      adminAvatar.style.backgroundColor = user.avatarColor || '#4f46e5';
    }
    if (adminName) {
      adminName.textContent = user.name;
    }
    if (adminRole) {
      adminRole.innerHTML = `
        <span class="badge ${user.role === 'admin' ? 'badge-danger' : user.role === 'faculty' ? 'badge-success' : 'badge-info'}" style="font-size: 0.68rem; padding: 1px 6px;">
          ${user.role.toUpperCase()}
        </span>
        <span style="margin-left: 4px;">${user.title || user.department}</span>
      `;
    }

    // Update Sidebar Role Badge
    const roleBadgeEl = document.getElementById('sidebar-role-indicator');
    if (roleBadgeEl) {
      roleBadgeEl.textContent = `${user.role.toUpperCase()} PORTAL`;
      roleBadgeEl.className = `badge ${user.role === 'admin' ? 'badge-purple' : user.role === 'faculty' ? 'badge-success' : 'badge-info'}`;
    }

    // Adjust UI elements according to permissions
    this.adjustRoleUI(user);
  },

  adjustRoleUI(user) {
    const isStudent = user.role === 'student';
    const isFaculty = user.role === 'faculty';
    const isAdmin = user.role === 'admin';

    // Elements that only Admin and Faculty should see
    document.querySelectorAll('.role-admin-only').forEach(el => {
      el.style.display = isAdmin ? '' : 'none';
    });

    document.querySelectorAll('.role-faculty-admin-only').forEach(el => {
      el.style.display = (isAdmin || isFaculty) ? '' : 'none';
    });

    // Student specific custom view modifications
    const studentQuickAddBtn = document.getElementById('topbar-quick-add-btn');
    if (studentQuickAddBtn) {
      studentQuickAddBtn.style.display = isStudent ? 'none' : '';
    }

    // Customize Student Nav Item or Profile Shortcut
    const studentNavProfile = document.getElementById('nav-item-my-profile');
    if (studentNavProfile) {
      studentNavProfile.style.display = isStudent ? 'flex' : 'none';
    }

    // For students, filter their personal views
    if (isStudent && user.studentId) {
      // Set student filter in marks module
      if (MarksModule) {
        MarksModule.currentFilterStudent = user.studentId;
        const marksSelect = document.getElementById('marks-filter-student');
        if (marksSelect) marksSelect.value = user.studentId;
      }

      // If user is student, filter timetable to student's department & year
      if (TimetableModule && user.department && user.year) {
        TimetableModule.selectedDept = user.department;
        TimetableModule.selectedYear = user.year;
        const ttDeptSelect = document.getElementById('tt-filter-dept');
        const ttYearSelect = document.getElementById('tt-filter-year');
        if (ttDeptSelect) ttDeptSelect.value = user.department;
        if (ttYearSelect) ttYearSelect.value = user.year;
      }
    }
  },

  /**
   * Quick helper for student to open their own profile
   */
  openMyProfile() {
    if (this.currentUser && this.currentUser.studentId) {
      StudentsModule.viewProfile(this.currentUser.studentId);
    } else {
      showToast('Notice', 'You are logged in as administrator/faculty.', 'info');
    }
  }
};
