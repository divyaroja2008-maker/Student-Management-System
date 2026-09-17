-- ============================================================================
-- EduPulse - Student Management System Database Schema & Seed Data
-- Database: edupulse_db
-- Engine: MySQL 8.0+ / MariaDB 10.4+
-- ============================================================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS edupulse_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE edupulse_db;

-- ----------------------------------------------------------------------------
-- 1. Table: users (Authentication & Role-Based Access Control)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'faculty', 'student') NOT NULL DEFAULT 'student',
  name VARCHAR(100) NOT NULL,
  title VARCHAR(100) DEFAULT NULL,
  department VARCHAR(100) DEFAULT NULL,
  avatar VARCHAR(10) DEFAULT 'AO',
  avatar_color VARCHAR(20) DEFAULT '#4f46e5',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Table: students (Primary Student Registry)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  register_number VARCHAR(50) NOT NULL UNIQUE,
  department VARCHAR(100) NOT NULL,
  year VARCHAR(20) NOT NULL,
  section VARCHAR(10) DEFAULT 'A',
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  avatar_color VARCHAR(20) DEFAULT '#4f46e5',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Table: attendance (Daily Student Roll Call)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  date DATE NOT NULL,
  status ENUM('Present', 'Absent') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY unique_student_date (student_id, date)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Table: marks (Academic Subject Marks & University Grading)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  subject VARCHAR(100) NOT NULL,
  internal_marks DECIMAL(5,2) DEFAULT 0.00,
  assignment_marks DECIMAL(5,2) DEFAULT 0.00,
  semester_marks DECIMAL(5,2) DEFAULT 0.00,
  total_marks DECIMAL(5,2) NOT NULL,
  grade VARCHAR(5) NOT NULL,
  status ENUM('Pass', 'Fail') DEFAULT 'Pass',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Table: activities (Co-Curricular & Curriculum Activities)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  activity_name VARCHAR(150) NOT NULL,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5b. Table: activity_participants (Normalized Many-to-Many Linking)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS activity_participants (
  activity_id INT NOT NULL,
  student_id INT NOT NULL,
  PRIMARY KEY (activity_id, student_id),
  FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Table: announcements (Campus Noticeboard Broadcasts)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  date DATE NOT NULL,
  category VARCHAR(50) DEFAULT 'General',
  priority ENUM('Low', 'Medium', 'High') DEFAULT 'Medium',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. Table: timetable (Weekly Academic Class Schedule)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS timetable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  day ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday') NOT NULL,
  period INT NOT NULL,
  time_slot VARCHAR(50) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  faculty VARCHAR(100) NOT NULL,
  room VARCHAR(50) NOT NULL,
  department VARCHAR(100) NOT NULL,
  year VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_timetable_slot (day, period, department, year)
) ENGINE=InnoDB;

-- ============================================================================
-- INITIAL SEED DATA
-- ============================================================================

-- 1. Seed Users (Admin, Faculty, Student)
INSERT INTO users (username, email, password, role, name, title, department, avatar, avatar_color) VALUES
('admin', 'admin@college.edu', 'admin123', 'admin', 'Dr. Sarah Jenkins', 'Academic Dean & Principal', 'Administration', 'SJ', '#4f46e5'),
('faculty', 'faculty@college.edu', 'faculty123', 'faculty', 'Dr. Ramesh Kumar', 'Associate Professor', 'Computer Science & Engineering', 'RK', '#059669'),
('student', 'aarav.sharma@college.edu', 'student123', 'student', 'Aarav Sharma', 'Undergraduate Scholar', 'Computer Science & Engineering', 'AS', '#4f46e5')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 2. Seed Students
INSERT INTO students (id, name, register_number, department, year, section, email, phone, avatar_color) VALUES
(1, 'Aarav Sharma', '2023CSE0101', 'Computer Science & Engineering', '2nd Year', 'A', 'aarav.sharma@college.edu', '9876543210', '#4f46e5'),
(2, 'Priya Patel', '2023CSE0102', 'Computer Science & Engineering', '2nd Year', 'A', 'priya.patel@college.edu', '9876543211', '#ec4899'),
(3, 'Rohan Verma', '2022IT0201', 'Information Technology', '3rd Year', 'B', 'rohan.verma@college.edu', '9876543212', '#10b981'),
(4, 'Ananya Iyer', '2022ECE0301', 'Electronics & Communication', '3rd Year', 'A', 'ananya.iyer@college.edu', '9876543213', '#8b5cf6'),
(5, 'Vikramaditya Singh', '2021MECH0401', 'Mechanical Engineering', '4th Year', 'A', 'vikram.singh@college.edu', '9876543214', '#f59e0b'),
(6, 'Sneha Reddy', '2024AIDS0501', 'Artificial Intelligence & Data Science', '1st Year', 'A', 'sneha.reddy@college.edu', '9876543215', '#06b6d4'),
(7, 'Karthik Raja', '2023CSE0103', 'Computer Science & Engineering', '2nd Year', 'B', 'karthik.raja@college.edu', '9876543216', '#3b82f6'),
(8, 'Divya Nair', '2022IT0202', 'Information Technology', '3rd Year', 'A', 'divya.nair@college.edu', '9876543217', '#14b8a6'),
(9, 'Manish Kumar', '2024CIVIL0601', 'Civil Engineering', '1st Year', 'A', 'manish.kumar@college.edu', '9876543218', '#6366f1'),
(10, 'Meera Deshmukh', '2021ECE0302', 'Electronics & Communication', '4th Year', 'B', 'meera.d@college.edu', '9876543219', '#d946ef'),
(11, 'Rahul Joshi', '2023CSE0104', 'Computer Science & Engineering', '2nd Year', 'A', 'rahul.joshi@college.edu', '9876543220', '#e11d48'),
(12, 'Tanvi Saxena', '2024AIDS0502', 'Artificial Intelligence & Data Science', '1st Year', 'B', 'tanvi.saxena@college.edu', '9876543221', '#f97316')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- 3. Seed Attendance Records (Past 5 Days)
INSERT INTO attendance (student_id, date, status) VALUES
-- Today
(1, CURDATE(), 'Present'),
(2, CURDATE(), 'Present'),
(3, CURDATE(), 'Present'),
(4, CURDATE(), 'Absent'),
(5, CURDATE(), 'Present'),
(6, CURDATE(), 'Present'),
(7, CURDATE(), 'Absent'),
(8, CURDATE(), 'Present'),
(9, CURDATE(), 'Present'),
(10, CURDATE(), 'Present'),
(11, CURDATE(), 'Absent'),
(12, CURDATE(), 'Present'),
-- 1 day ago
(1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(2, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(4, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(5, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(6, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(7, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(8, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Absent'),
(9, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(10, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
(11, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Absent'),
(12, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Present'),
-- 2 days ago
(1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(2, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(3, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(4, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Absent'),
(5, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Absent'),
(6, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(7, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(8, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(9, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(10, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
(11, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Absent'),
(12, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 'Present'),
-- 3 days ago
(1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(2, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(3, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Absent'),
(4, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(5, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(6, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(7, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Absent'),
(8, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(9, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(10, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
(11, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Absent'),
(12, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Present'),
-- 4 days ago
(1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(2, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(3, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(4, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(5, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(6, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(7, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(8, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(9, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(10, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present'),
(11, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Absent'),
(12, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Present')
ON DUPLICATE KEY UPDATE status=VALUES(status);

-- 4. Seed Marks
INSERT INTO marks (student_id, subject, internal_marks, assignment_marks, semester_marks, total_marks, grade, status) VALUES
(1, 'Data Structures & Algorithms', 38.00, 19.00, 40.00, 97.00, 'O', 'Pass'),
(1, 'Database Management Systems', 35.00, 18.00, 38.00, 91.00, 'O', 'Pass'),
(2, 'Data Structures & Algorithms', 32.00, 17.00, 35.00, 84.00, 'A+', 'Pass'),
(2, 'Operating Systems', 34.00, 18.00, 36.00, 88.00, 'A+', 'Pass'),
(3, 'Web Technologies', 28.00, 15.00, 33.00, 76.00, 'A', 'Pass'),
(4, 'Digital Signal Processing', 30.00, 16.00, 32.00, 78.00, 'A', 'Pass'),
(5, 'Thermodynamics & Heat Transfer', 24.00, 14.00, 28.00, 66.00, 'B+', 'Pass'),
(6, 'Python for AI & ML', 39.00, 20.00, 40.00, 99.00, 'O', 'Pass'),
(7, 'Data Structures & Algorithms', 22.00, 12.00, 24.00, 58.00, 'B', 'Pass'),
(11, 'Discrete Mathematics', 14.00, 9.00, 12.00, 35.00, 'F', 'Fail');

-- 5. Seed Activities
INSERT INTO activities (id, activity_name, date, description, category) VALUES
(1, 'National Level Hackathon 2026', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '36-hour non-stop coding hackathon focused on Generative AI and Climate Tech solutions.', 'Technical'),
(2, 'Inter-College Football Championship', DATE_ADD(CURDATE(), INTERVAL 10 DAY), 'Annual inter-collegiate football tournament qualifying rounds held at campus main ground.', 'Sports'),
(3, 'IEEE Tech Symposium on Robotics', DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'Keynote sessions and paper presentations on autonomous robotics and drone technologies.', 'Academic'),
(4, 'Annual Cultural Fest: Rhythms', DATE_SUB(CURDATE(), INTERVAL 12 DAY), 'Celebration of music, dance, theater, and arts with participation from over 25 institutes.', 'Cultural'),
(5, 'Cloud Computing & DevOps Workshop', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'Hands-on practical training on Docker, Kubernetes, and AWS architecture deployment.', 'Workshop')
ON DUPLICATE KEY UPDATE activity_name=VALUES(activity_name);

-- Seed Activity Participants
INSERT INTO activity_participants (activity_id, student_id) VALUES
(1, 1), (1, 2), (1, 6), (1, 8),
(2, 3), (2, 5), (2, 9),
(3, 1), (3, 4), (3, 7),
(4, 2), (4, 4), (4, 10), (4, 12),
(5, 1), (5, 3), (5, 8)
ON DUPLICATE KEY UPDATE student_id=VALUES(student_id);

-- 6. Seed Announcements
INSERT INTO announcements (id, title, description, date, category, priority) VALUES
(1, 'Mid-Term Examination Schedule Released', 'The timetable for Mid-Term Examinations (Semesters II, IV, VI, VIII) is now published. Students must carry valid college ID cards.', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Exam', 'High'),
(2, 'Campus Placement Drive: Top Tier Tech Companies', 'Pre-placement talks by leading multinational IT firms will commence this Friday at 10:00 AM in the main auditorium.', DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Placement', 'High'),
(3, 'National Level Hackathon 2026 Registration Open', 'Teams can now register for the 36-hour non-stop hackathon with prize pool over $10,000. Last date to register is end of this week.', DATE_SUB(CURDATE(), INTERVAL 5 DAY), 'Event', 'Medium'),
(4, 'Library Extended Hours for Exam Preparation', 'The Central Library and Digital Resource Center will remain open until 10:00 PM on all weekdays starting next Monday.', DATE_SUB(CURDATE(), INTERVAL 7 DAY), 'General', 'Low')
ON DUPLICATE KEY UPDATE title=VALUES(title);

-- 7. Seed Timetable
INSERT INTO timetable (day, period, time_slot, subject, faculty, room, department, year) VALUES
-- Monday
('Monday', 1, '09:00 - 10:00 AM', 'Data Structures', 'Dr. Ramesh Kumar', 'Lab 301', 'Computer Science & Engineering', '2nd Year'),
('Monday', 2, '10:00 - 11:00 AM', 'Computer Architecture', 'Prof. Sunita Rao', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Monday', 3, '11:15 - 12:15 PM', 'Discrete Math', 'Dr. K. Swaminathan', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Monday', 4, '01:00 - 02:00 PM', 'Database Systems', 'Prof. Anita Sharma', 'Lab 302', 'Computer Science & Engineering', '2nd Year'),
('Monday', 5, '02:00 - 03:00 PM', 'Software Engineering', 'Dr. Arjun Roy', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Monday', 6, '03:00 - 04:00 PM', 'Library / Mentorship', 'Faculty Advisors', 'Central Lib', 'Computer Science & Engineering', '2nd Year'),
-- Tuesday
('Tuesday', 1, '09:00 - 10:00 AM', 'Database Systems', 'Prof. Anita Sharma', 'Lab 302', 'Computer Science & Engineering', '2nd Year'),
('Tuesday', 2, '10:00 - 11:00 AM', 'Operating Systems', 'Dr. Vikas Patel', 'Room 205', 'Computer Science & Engineering', '2nd Year'),
('Tuesday', 3, '11:15 - 12:15 PM', 'Data Structures Lab', 'Dr. Ramesh Kumar', 'Lab 301', 'Computer Science & Engineering', '2nd Year'),
('Tuesday', 4, '01:00 - 02:00 PM', 'Data Structures Lab', 'Dr. Ramesh Kumar', 'Lab 301', 'Computer Science & Engineering', '2nd Year'),
('Tuesday', 5, '02:00 - 03:00 PM', 'Discrete Math', 'Dr. K. Swaminathan', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
-- Wednesday
('Wednesday', 1, '09:00 - 10:00 AM', 'Operating Systems', 'Dr. Vikas Patel', 'Room 205', 'Computer Science & Engineering', '2nd Year'),
('Wednesday', 2, '10:00 - 11:00 AM', 'Software Engineering', 'Dr. Arjun Roy', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Wednesday', 3, '11:15 - 12:15 PM', 'Web Technologies', 'Prof. Shalini V.', 'Lab 305', 'Computer Science & Engineering', '2nd Year'),
('Wednesday', 4, '01:00 - 02:00 PM', 'Environmental Studies', 'Dr. Geeta Sen', 'Audi 2', 'Computer Science & Engineering', '2nd Year'),
-- Thursday
('Thursday', 1, '09:00 - 10:00 AM', 'Computer Architecture', 'Prof. Sunita Rao', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Thursday', 2, '10:00 - 11:00 AM', 'Data Structures', 'Dr. Ramesh Kumar', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Thursday', 3, '11:15 - 12:15 PM', 'DBMS Laboratory', 'Prof. Anita Sharma', 'Lab 302', 'Computer Science & Engineering', '2nd Year'),
('Thursday', 4, '01:00 - 02:00 PM', 'DBMS Laboratory', 'Prof. Anita Sharma', 'Lab 302', 'Computer Science & Engineering', '2nd Year'),
-- Friday
('Friday', 1, '09:00 - 10:00 AM', 'Discrete Math', 'Dr. K. Swaminathan', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Friday', 2, '10:00 - 11:00 AM', 'Software Engineering', 'Dr. Arjun Roy', 'Room 204', 'Computer Science & Engineering', '2nd Year'),
('Friday', 3, '11:15 - 12:15 PM', 'Aptitude & Soft Skills', 'Placement Cell', 'Seminar Hall', 'Computer Science & Engineering', '2nd Year'),
('Friday', 4, '01:00 - 02:00 PM', 'Mini Project Review', 'Department Mentors', 'Lab 301', 'Computer Science & Engineering', '2nd Year'),
-- Saturday
('Saturday', 1, '09:00 - 10:00 AM', 'Coding Club / Hackathon Prep', 'Dr. Ramesh Kumar', 'Lab 301', 'Computer Science & Engineering', '2nd Year'),
('Saturday', 2, '10:00 - 11:00 AM', 'Guest Lecture / Tech Talk', 'Industry Speaker', 'Auditorium', 'Computer Science & Engineering', '2nd Year')
ON DUPLICATE KEY UPDATE subject=VALUES(subject);
