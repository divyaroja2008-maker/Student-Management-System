/**
 * storage.js - LocalStorage Management & Core Data Services
 * Handles data persistence, validation rules, statistics calculations, and backup/reset.
 */

const STORAGE_KEYS = {
  STUDENTS: 'sms_students_data',
  ATTENDANCE: 'sms_attendance_data',
  MARKS: 'sms_marks_data',
  ACTIVITIES: 'sms_activities_data',
  TIMETABLE: 'sms_timetable_data',
  ANNOUNCEMENTS: 'sms_announcements_data',
  USERS: 'sms_users_data',
  SESSION: 'sms_auth_session',
  THEME: 'sms_app_theme'
};

const StorageService = {
  /**
   * Initializes local storage with seed data if keys don't already exist.
   */
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.STUDENTS)) {
      this.save(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) {
      this.save(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
    }
    if (!localStorage.getItem(STORAGE_KEYS.MARKS)) {
      this.save(STORAGE_KEYS.MARKS, INITIAL_MARKS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ACTIVITIES)) {
      this.save(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES);
    }
    if (!localStorage.getItem(STORAGE_KEYS.TIMETABLE)) {
      this.save(STORAGE_KEYS.TIMETABLE, INITIAL_TIMETABLE);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) {
      this.save(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      this.save(STORAGE_KEYS.USERS, DEMO_ACCOUNTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.THEME)) {
      localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    }
  },

  // Generic Storage Read/Write
  get(key, fallback = []) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.error(`Error reading ${key} from LocalStorage:`, e);
      return fallback;
    }
  },

  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error(`Error saving ${key} to LocalStorage:`, e);
      return false;
    }
  },

  // Entity-specific accessors
  getStudents() {
    return this.get(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
  },

  saveStudents(students) {
    return this.save(STORAGE_KEYS.STUDENTS, students);
  },

  getAttendance() {
    return this.get(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
  },

  saveAttendance(attendance) {
    return this.save(STORAGE_KEYS.ATTENDANCE, attendance);
  },

  getMarks() {
    return this.get(STORAGE_KEYS.MARKS, INITIAL_MARKS);
  },

  saveMarks(marks) {
    return this.save(STORAGE_KEYS.MARKS, marks);
  },

  getActivities() {
    return this.get(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES);
  },

  saveActivities(activities) {
    return this.save(STORAGE_KEYS.ACTIVITIES, activities);
  },

  getTimetable() {
    return this.get(STORAGE_KEYS.TIMETABLE, INITIAL_TIMETABLE);
  },

  saveTimetable(timetable) {
    return this.save(STORAGE_KEYS.TIMETABLE, timetable);
  },

  getAnnouncements() {
    return this.get(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
  },

  saveAnnouncements(announcements) {
    return this.save(STORAGE_KEYS.ANNOUNCEMENTS, announcements);
  },

  getTheme() {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  },

  setTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  },

  // User Accounts & Authentication Session
  getUsers() {
    return this.get(STORAGE_KEYS.USERS, typeof DEMO_ACCOUNTS !== 'undefined' ? DEMO_ACCOUNTS : []);
  },

  saveUsers(users) {
    return this.save(STORAGE_KEYS.USERS, users);
  },

  getCurrentUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error reading session:', e);
      return null;
    }
  },

  setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    } else {
      // Exclude password from stored session
      const { password, ...safeUser } = user;
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
    }
  },

  clearCurrentUser() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  },

  /**
   * Authenticates by username, email, or student register number
   */
  authenticate(identifier, password) {
    if (!identifier || !password) return null;
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = password.trim();
    const users = this.getUsers();

    const matchedUser = users.find(u => {
      const matchUsername = (u.username || '').toLowerCase() === cleanId;
      const matchEmail = (u.email || '').toLowerCase() === cleanId;
      const matchReg = (u.regNo || '').toLowerCase() === cleanId;
      return (matchUsername || matchEmail || matchReg) && u.password === cleanPass;
    });

    if (matchedUser) {
      const { password, ...safeUser } = matchedUser;
      return safeUser;
    }
    return null;
  },

  /**
   * Resets all stored datasets back to original demo values
   */
  resetToSampleData() {
    this.save(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS);
    this.save(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE);
    this.save(STORAGE_KEYS.MARKS, INITIAL_MARKS);
    this.save(STORAGE_KEYS.ACTIVITIES, INITIAL_ACTIVITIES);
    this.save(STORAGE_KEYS.TIMETABLE, INITIAL_TIMETABLE);
    this.save(STORAGE_KEYS.ANNOUNCEMENTS, INITIAL_ANNOUNCEMENTS);
    this.save(STORAGE_KEYS.USERS, DEMO_ACCOUNTS);
  },

  // Validation Helpers
  isRegNoUnique(regNo, excludeStudentId = null) {
    const students = this.getStudents();
    const cleanReg = regNo.trim().toUpperCase();
    return !students.some(s => s.regNo.toUpperCase() === cleanReg && s.id !== excludeStudentId);
  },

  isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email.trim());
  },

  isValidPhone(phone) {
    // Allows 10-15 digits, optional + prefix
    const regex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    return regex.test(phone.trim());
  },

  /**
   * Grade Calculator based on total score (out of 100)
   */
  calculateGrade(totalScore) {
    const score = Number(totalScore);
    if (score >= 90) return { grade: 'O', status: 'Pass', label: 'Outstanding' };
    if (score >= 80) return { grade: 'A+', status: 'Pass', label: 'Excellent' };
    if (score >= 70) return { grade: 'A', status: 'Pass', label: 'Very Good' };
    if (score >= 60) return { grade: 'B+', status: 'Pass', label: 'Good' };
    if (score >= 50) return { grade: 'B', status: 'Pass', label: 'Above Average' };
    if (score >= 40) return { grade: 'C', status: 'Pass', label: 'Average' };
    return { grade: 'F', status: 'Fail', label: 'Reappear' };
  },

  /**
   * Calculates individual student attendance metrics across all dates
   */
  getStudentAttendanceMetrics(studentId) {
    const attendanceRecords = this.getAttendance();
    const studentRecords = attendanceRecords.filter(r => r.studentId === studentId);
    const totalDays = studentRecords.length;

    if (totalDays === 0) {
      return {
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        percentage: 0,
        isShortage: false
      };
    }

    const presentDays = studentRecords.filter(r => r.status === 'Present').length;
    const absentDays = totalDays - presentDays;
    const percentage = Math.round((presentDays / totalDays) * 100);

    return {
      totalDays,
      presentDays,
      absentDays,
      percentage,
      isShortage: percentage < 75
    };
  },

  /**
   * Calculates comprehensive college dashboard statistics
   */
  getDashboardStats() {
    const students = this.getStudents();
    const attendance = this.getAttendance();
    const activities = this.getActivities();
    const today = new Date().toISOString().split('T')[0];

    // Today's attendance
    const todayRecords = attendance.filter(r => r.date === today);
    let todayPresent = 0;
    let todayAbsent = 0;

    todayRecords.forEach(r => {
      if (r.status === 'Present') todayPresent++;
      else if (r.status === 'Absent') todayAbsent++;
    });

    // If today hasn't been marked yet, fallback to most recent date in attendance
    if (todayRecords.length === 0 && attendance.length > 0) {
      const dates = [...new Set(attendance.map(a => a.date))].sort().reverse();
      const latestDate = dates[0];
      const latestRecords = attendance.filter(r => r.date === latestDate);
      todayPresent = latestRecords.filter(r => r.status === 'Present').length;
      todayAbsent = latestRecords.filter(r => r.status === 'Absent').length;
    }

    // Overall college attendance percentage
    let totalStudentDays = 0;
    let totalStudentPresents = 0;
    let shortageStudentsCount = 0;

    students.forEach(s => {
      const metrics = this.getStudentAttendanceMetrics(s.id);
      if (metrics.totalDays > 0) {
        totalStudentDays += metrics.totalDays;
        totalStudentPresents += metrics.presentDays;
        if (metrics.isShortage) {
          shortageStudentsCount++;
        }
      }
    });

    const averageAttendance = totalStudentDays > 0 
      ? Math.round((totalStudentPresents / totalStudentDays) * 100) 
      : 0;

    return {
      totalStudents: students.length,
      todayPresent,
      todayAbsent,
      averageAttendance,
      totalActivities: activities.length,
      shortageStudentsCount
    };
  }
};

// Initialize storage automatically upon script load
StorageService.init();
