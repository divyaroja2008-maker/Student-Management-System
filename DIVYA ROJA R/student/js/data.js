/**
 * data.js - Default Seed Data for Student Management System
 * Provides realistic college data when the application is launched for the first time.
 */

const DEFAULT_DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Artificial Intelligence & Data Science',
  'Civil Engineering'
];

const DEFAULT_YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const DEFAULT_SECTIONS = ['A', 'B', 'C'];

const INITIAL_STUDENTS = [
  {
    id: 'std_01',
    regNo: '2023CSE0101',
    name: 'Aarav Sharma',
    department: 'Computer Science & Engineering',
    year: '2nd Year',
    section: 'A',
    email: 'aarav.sharma@college.edu',
    phone: '9876543210',
    avatarColor: '#4f46e5',
    admissionDate: '2023-08-15'
  },
  {
    id: 'std_02',
    regNo: '2023CSE0102',
    name: 'Priya Patel',
    department: 'Computer Science & Engineering',
    year: '2nd Year',
    section: 'A',
    email: 'priya.patel@college.edu',
    phone: '9876543211',
    avatarColor: '#ec4899',
    admissionDate: '2023-08-15'
  },
  {
    id: 'std_03',
    regNo: '2022IT0201',
    name: 'Rohan Verma',
    department: 'Information Technology',
    year: '3rd Year',
    section: 'B',
    email: 'rohan.verma@college.edu',
    phone: '9876543212',
    avatarColor: '#10b981',
    admissionDate: '2022-08-10'
  },
  {
    id: 'std_04',
    regNo: '2022ECE0301',
    name: 'Ananya Iyer',
    department: 'Electronics & Communication',
    year: '3rd Year',
    section: 'A',
    email: 'ananya.iyer@college.edu',
    phone: '9876543213',
    avatarColor: '#8b5cf6',
    admissionDate: '2022-08-12'
  },
  {
    id: 'std_05',
    regNo: '2021MECH0401',
    name: 'Vikramaditya Singh',
    department: 'Mechanical Engineering',
    year: '4th Year',
    section: 'A',
    email: 'vikram.singh@college.edu',
    phone: '9876543214',
    avatarColor: '#f59e0b',
    admissionDate: '2021-08-05'
  },
  {
    id: 'std_06',
    regNo: '2024AIDS0501',
    name: 'Sneha Reddy',
    department: 'Artificial Intelligence & Data Science',
    year: '1st Year',
    section: 'A',
    email: 'sneha.reddy@college.edu',
    phone: '9876543215',
    avatarColor: '#06b6d4',
    admissionDate: '2024-08-20'
  },
  {
    id: 'std_07',
    regNo: '2023CSE0103',
    name: 'Karthik Raja',
    department: 'Computer Science & Engineering',
    year: '2nd Year',
    section: 'B',
    email: 'karthik.raja@college.edu',
    phone: '9876543216',
    avatarColor: '#3b82f6',
    admissionDate: '2023-08-16'
  },
  {
    id: 'std_08',
    regNo: '2022IT0202',
    name: 'Divya Nair',
    department: 'Information Technology',
    year: '3rd Year',
    section: 'A',
    email: 'divya.nair@college.edu',
    phone: '9876543217',
    avatarColor: '#14b8a6',
    admissionDate: '2022-08-11'
  },
  {
    id: 'std_09',
    regNo: '2024CIVIL0601',
    name: 'Manish Kumar',
    department: 'Civil Engineering',
    year: '1st Year',
    section: 'A',
    email: 'manish.kumar@college.edu',
    phone: '9876543218',
    avatarColor: '#6366f1',
    admissionDate: '2024-08-22'
  },
  {
    id: 'std_10',
    regNo: '2021ECE0302',
    name: 'Meera Deshmukh',
    department: 'Electronics & Communication',
    year: '4th Year',
    section: 'B',
    email: 'meera.d@college.edu',
    phone: '9876543219',
    avatarColor: '#d946ef',
    admissionDate: '2021-08-06'
  },
  {
    id: 'std_11',
    regNo: '2023CSE0104',
    name: 'Rahul Joshi',
    department: 'Computer Science & Engineering',
    year: '2nd Year',
    section: 'A',
    email: 'rahul.joshi@college.edu',
    phone: '9876543220',
    avatarColor: '#e11d48',
    admissionDate: '2023-08-17'
  },
  {
    id: 'std_12',
    regNo: '2024AIDS0502',
    name: 'Tanvi Saxena',
    department: 'Artificial Intelligence & Data Science',
    year: '1st Year',
    section: 'B',
    email: 'tanvi.saxena@college.edu',
    phone: '9876543221',
    avatarColor: '#f97316',
    admissionDate: '2024-08-21'
  }
];

// Helper to get formatted YYYY-MM-DD
function getRecentDateStr(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

const INITIAL_ATTENDANCE = [
  // Today's attendance
  { date: getRecentDateStr(0), studentId: 'std_01', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_02', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_03', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_04', status: 'Absent' },
  { date: getRecentDateStr(0), studentId: 'std_05', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_06', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_07', status: 'Absent' },
  { date: getRecentDateStr(0), studentId: 'std_08', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_09', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_10', status: 'Present' },
  { date: getRecentDateStr(0), studentId: 'std_11', status: 'Absent' },
  { date: getRecentDateStr(0), studentId: 'std_12', status: 'Present' },

  // Yesterday's attendance
  { date: getRecentDateStr(1), studentId: 'std_01', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_02', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_03', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_04', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_05', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_06', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_07', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_08', status: 'Absent' },
  { date: getRecentDateStr(1), studentId: 'std_09', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_10', status: 'Present' },
  { date: getRecentDateStr(1), studentId: 'std_11', status: 'Absent' },
  { date: getRecentDateStr(1), studentId: 'std_12', status: 'Present' },

  // 2 days ago
  { date: getRecentDateStr(2), studentId: 'std_01', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_02', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_03', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_04', status: 'Absent' },
  { date: getRecentDateStr(2), studentId: 'std_05', status: 'Absent' },
  { date: getRecentDateStr(2), studentId: 'std_06', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_07', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_08', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_09', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_10', status: 'Present' },
  { date: getRecentDateStr(2), studentId: 'std_11', status: 'Absent' },
  { date: getRecentDateStr(2), studentId: 'std_12', status: 'Present' },

  // 3 days ago
  { date: getRecentDateStr(3), studentId: 'std_01', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_02', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_03', status: 'Absent' },
  { date: getRecentDateStr(3), studentId: 'std_04', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_05', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_06', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_07', status: 'Absent' },
  { date: getRecentDateStr(3), studentId: 'std_08', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_09', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_10', status: 'Present' },
  { date: getRecentDateStr(3), studentId: 'std_11', status: 'Absent' }, // std_11 has low attendance
  { date: getRecentDateStr(3), studentId: 'std_12', status: 'Present' },

  // 4 days ago
  { date: getRecentDateStr(4), studentId: 'std_01', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_02', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_03', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_04', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_05', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_06', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_07', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_08', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_09', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_10', status: 'Present' },
  { date: getRecentDateStr(4), studentId: 'std_11', status: 'Absent' },
  { date: getRecentDateStr(4), studentId: 'std_12', status: 'Present' }
];

const INITIAL_MARKS = [
  {
    id: 'mrk_01',
    studentId: 'std_01',
    subject: 'Data Structures & Algorithms',
    internal: 38,
    assignment: 19,
    semester: 40,
    total: 97,
    grade: 'O',
    status: 'Pass'
  },
  {
    id: 'mrk_02',
    studentId: 'std_01',
    subject: 'Database Management Systems',
    internal: 35,
    assignment: 18,
    semester: 38,
    total: 91,
    grade: 'O',
    status: 'Pass'
  },
  {
    id: 'mrk_03',
    studentId: 'std_02',
    subject: 'Data Structures & Algorithms',
    internal: 32,
    assignment: 17,
    semester: 35,
    total: 84,
    grade: 'A+',
    status: 'Pass'
  },
  {
    id: 'mrk_04',
    studentId: 'std_02',
    subject: 'Operating Systems',
    internal: 34,
    assignment: 18,
    semester: 36,
    total: 88,
    grade: 'A+',
    status: 'Pass'
  },
  {
    id: 'mrk_05',
    studentId: 'std_03',
    subject: 'Web Technologies',
    internal: 28,
    assignment: 15,
    semester: 33,
    total: 76,
    grade: 'A',
    status: 'Pass'
  },
  {
    id: 'mrk_06',
    studentId: 'std_04',
    subject: 'Digital Signal Processing',
    internal: 30,
    assignment: 16,
    semester: 32,
    total: 78,
    grade: 'A',
    status: 'Pass'
  },
  {
    id: 'mrk_07',
    studentId: 'std_05',
    subject: 'Thermodynamics & Heat Transfer',
    internal: 24,
    assignment: 14,
    semester: 28,
    total: 66,
    grade: 'B+',
    status: 'Pass'
  },
  {
    id: 'mrk_08',
    studentId: 'std_06',
    subject: 'Python for AI & ML',
    internal: 39,
    assignment: 20,
    semester: 40,
    total: 99,
    grade: 'O',
    status: 'Pass'
  },
  {
    id: 'mrk_09',
    studentId: 'std_07',
    subject: 'Data Structures & Algorithms',
    internal: 22,
    assignment: 12,
    semester: 24,
    total: 58,
    grade: 'B',
    status: 'Pass'
  },
  {
    id: 'mrk_10',
    studentId: 'std_11',
    subject: 'Discrete Mathematics',
    internal: 14,
    assignment: 9,
    semester: 12,
    total: 35,
    grade: 'F',
    status: 'Fail'
  }
];

const INITIAL_ACTIVITIES = [
  {
    id: 'act_01',
    name: 'National Level Hackathon 2026',
    category: 'Technical',
    date: getRecentDateStr(-5), // Upcoming (5 days later)
    description: '36-hour non-stop coding hackathon focused on Generative AI and Climate Tech solutions.',
    participants: ['std_01', 'std_02', 'std_06', 'std_08'],
    status: 'Upcoming'
  },
  {
    id: 'act_02',
    name: 'Inter-College Football Championship',
    category: 'Sports',
    date: getRecentDateStr(-10), // Upcoming
    description: 'Annual inter-collegiate football tournament qualifying rounds held at campus main ground.',
    participants: ['std_03', 'std_05', 'std_09'],
    status: 'Upcoming'
  },
  {
    id: 'act_03',
    name: 'IEEE Tech Symposium on Robotics',
    category: 'Academic',
    date: getRecentDateStr(4), // Completed
    description: 'Keynote sessions and paper presentations on autonomous robotics and drone technologies.',
    participants: ['std_01', 'std_04', 'std_07'],
    status: 'Completed'
  },
  {
    id: 'act_04',
    name: 'Annual Cultural Fest: Rhythms',
    category: 'Cultural',
    date: getRecentDateStr(12), // Completed
    description: 'Celebration of music, dance, theater, and arts with participation from over 25 institutes.',
    participants: ['std_02', 'std_04', 'std_10', 'std_12'],
    status: 'Completed'
  },
  {
    id: 'act_05',
    name: 'Cloud Computing & DevOps Workshop',
    category: 'Workshop',
    date: getRecentDateStr(-2), // Upcoming
    description: 'Hands-on practical training on Docker, Kubernetes, and AWS architecture deployment.',
    participants: ['std_01', 'std_03', 'std_08'],
    status: 'Upcoming'
  }
];

const INITIAL_TIMETABLE = [
  // Monday
  { id: 'tt_01', day: 'Monday', period: 1, time: '09:00 - 10:00 AM', subject: 'Data Structures', faculty: 'Dr. Ramesh Kumar', room: 'Lab 301', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_02', day: 'Monday', period: 2, time: '10:00 - 11:00 AM', subject: 'Computer Architecture', faculty: 'Prof. Sunita Rao', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_03', day: 'Monday', period: 3, time: '11:15 - 12:15 PM', subject: 'Discrete Math', faculty: 'Dr. K. Swaminathan', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_04', day: 'Monday', period: 4, time: '01:00 - 02:00 PM', subject: 'Database Systems', faculty: 'Prof. Anita Sharma', room: 'Lab 302', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_05', day: 'Monday', period: 5, time: '02:00 - 03:00 PM', subject: 'Software Engineering', faculty: 'Dr. Arjun Roy', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_06', day: 'Monday', period: 6, time: '03:00 - 04:00 PM', subject: 'Library / Mentorship', faculty: 'Faculty Advisors', room: 'Central Lib', department: 'Computer Science & Engineering', year: '2nd Year' },

  // Tuesday
  { id: 'tt_07', day: 'Tuesday', period: 1, time: '09:00 - 10:00 AM', subject: 'Database Systems', faculty: 'Prof. Anita Sharma', room: 'Lab 302', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_08', day: 'Tuesday', period: 2, time: '10:00 - 11:00 AM', subject: 'Operating Systems', faculty: 'Dr. Vikas Patel', room: 'Room 205', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_09', day: 'Tuesday', period: 3, time: '11:15 - 12:15 PM', subject: 'Data Structures Lab', faculty: 'Dr. Ramesh Kumar', room: 'Lab 301', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_10', day: 'Tuesday', period: 4, time: '01:00 - 02:00 PM', subject: 'Data Structures Lab', faculty: 'Dr. Ramesh Kumar', room: 'Lab 301', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_11', day: 'Tuesday', period: 5, time: '02:00 - 03:00 PM', subject: 'Discrete Math', faculty: 'Dr. K. Swaminathan', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },

  // Wednesday
  { id: 'tt_12', day: 'Wednesday', period: 1, time: '09:00 - 10:00 AM', subject: 'Operating Systems', faculty: 'Dr. Vikas Patel', room: 'Room 205', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_13', day: 'Wednesday', period: 2, time: '10:00 - 11:00 AM', subject: 'Software Engineering', faculty: 'Dr. Arjun Roy', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_14', day: 'Wednesday', period: 3, time: '11:15 - 12:15 PM', subject: 'Web Technologies', faculty: 'Prof. Shalini V.', room: 'Lab 305', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_15', day: 'Wednesday', period: 4, time: '01:00 - 02:00 PM', subject: 'Environmental Studies', faculty: 'Dr. Geeta Sen', room: 'Audi 2', department: 'Computer Science & Engineering', year: '2nd Year' },

  // Thursday
  { id: 'tt_16', day: 'Thursday', period: 1, time: '09:00 - 10:00 AM', subject: 'Computer Architecture', faculty: 'Prof. Sunita Rao', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_17', day: 'Thursday', period: 2, time: '10:00 - 11:00 AM', subject: 'Data Structures', faculty: 'Dr. Ramesh Kumar', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_18', day: 'Thursday', period: 3, time: '11:15 - 12:15 PM', subject: 'DBMS Laboratory', faculty: 'Prof. Anita Sharma', room: 'Lab 302', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_19', day: 'Thursday', period: 4, time: '01:00 - 02:00 PM', subject: 'DBMS Laboratory', faculty: 'Prof. Anita Sharma', room: 'Lab 302', department: 'Computer Science & Engineering', year: '2nd Year' },

  // Friday
  { id: 'tt_20', day: 'Friday', period: 1, time: '09:00 - 10:00 AM', subject: 'Discrete Math', faculty: 'Dr. K. Swaminathan', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_21', day: 'Friday', period: 2, time: '10:00 - 11:00 AM', subject: 'Software Engineering', faculty: 'Dr. Arjun Roy', room: 'Room 204', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_22', day: 'Friday', period: 3, time: '11:15 - 12:15 PM', subject: 'Aptitude & Soft Skills', faculty: 'Placement Cell', room: 'Seminar Hall', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_23', day: 'Friday', period: 4, time: '01:00 - 02:00 PM', subject: 'Mini Project Review', faculty: 'Department Mentors', room: 'Lab 301', department: 'Computer Science & Engineering', year: '2nd Year' },

  // Saturday
  { id: 'tt_24', day: 'Saturday', period: 1, time: '09:00 - 10:00 AM', subject: 'Coding Club / Hackathon Prep', faculty: 'Dr. Ramesh Kumar', room: 'Lab 301', department: 'Computer Science & Engineering', year: '2nd Year' },
  { id: 'tt_25', day: 'Saturday', period: 2, time: '10:00 - 11:00 AM', subject: 'Guest Lecture / Tech Talk', faculty: 'Industry Speaker', room: 'Auditorium', department: 'Computer Science & Engineering', year: '2nd Year' }
];

const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann_01',
    title: 'Mid-Term Examination Schedule Released',
    description: 'The timetable for Mid-Term Examinations (Semesters II, IV, VI, VIII) is now published. Students must carry valid college ID cards.',
    category: 'Exam',
    date: getRecentDateStr(1),
    priority: 'High'
  },
  {
    id: 'ann_02',
    title: 'Campus Placement Drive: Top Tier Tech Companies',
    description: 'Pre-placement talks by leading multinational IT firms will commence this Friday at 10:00 AM in the main auditorium.',
    category: 'Placement',
    date: getRecentDateStr(3),
    priority: 'High'
  },
  {
    id: 'ann_03',
    title: 'National Level Hackathon 2026 Registration Open',
    description: 'Teams can now register for the 36-hour non-stop hackathon with prize pool over $10,000. Last date to register is end of this week.',
    category: 'Event',
    date: getRecentDateStr(5),
    priority: 'Medium'
  },
  {
    id: 'ann_04',
    title: 'Library Extended Hours for Exam Preparation',
    description: 'The Central Library and Digital Resource Center will remain open until 10:00 PM on all weekdays starting next Monday.',
    category: 'General',
    date: getRecentDateStr(7),
    priority: 'Low'
  }
];

const DEMO_ACCOUNTS = [
  {
    id: 'usr_admin_01',
    username: 'admin',
    email: 'admin@college.edu',
    password: 'admin123',
    role: 'admin',
    name: 'Dr. Sarah Jenkins',
    title: 'Academic Dean & Principal',
    department: 'Administration',
    avatar: 'SJ',
    avatarColor: '#4f46e5'
  },
  {
    id: 'usr_faculty_01',
    username: 'faculty',
    email: 'faculty@college.edu',
    password: 'faculty123',
    role: 'faculty',
    name: 'Dr. Ramesh Kumar',
    title: 'Associate Professor',
    department: 'Computer Science & Engineering',
    avatar: 'RK',
    avatarColor: '#059669'
  },
  {
    id: 'usr_student_01',
    username: 'student',
    email: 'aarav.sharma@college.edu',
    regNo: '2023CSE0101',
    password: 'student123',
    role: 'student',
    studentId: 'std_01',
    name: 'Aarav Sharma',
    title: 'Undergraduate Scholar',
    department: 'Computer Science & Engineering',
    year: '2nd Year',
    section: 'A',
    avatar: 'AS',
    avatarColor: '#4f46e5'
  }
];

