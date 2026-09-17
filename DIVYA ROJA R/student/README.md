# EduPulse - Modern Student Management System (SMS)

A simple, modern, and professional web application designed for colleges and academic institutes to manage student records, daily attendance roll-calls, curriculum activities, marks & grading, weekly timetables, announcements, and compliance reports.

Built with **HTML5, CSS3, and modern Vanilla JavaScript**, utilizing the browser's **LocalStorage** for data persistence. It runs 100% client-side with zero backend or database setup required.

---

## 🚀 Key Features

### 1. 📊 Executive College Dashboard
- **Key Metrics:** Total registered students, today's present and absent counts, college-wide average attendance rate, total co-curricular activities, and students under attendance shortage warning.
- **Interactive Visualizations:**
  - Weekly attendance trendline with smooth curves using Chart.js.
  - Department distribution doughnut chart.
- **Widgets:**
  - Recent announcements feed with priority tags.
  - Critical shortage watchlist highlighting students with attendance below 75%.

### 2. 🎓 Student Management
- Complete CRUD operations: Add, Edit, and Delete student records.
- Comprehensive student fields:
  - Full Name, Register Number (unique validation), Department, Academic Year, Section, Email Address, and Phone Number.
- Real-time search across names and register numbers.
- Multi-criteria dropdown filtering by Department and Academic Year.
- Safety modal confirmation before record deletion.

### 3. 📅 Attendance Roll Call
- Interactive daily roll-call sheet.
- Single-click **Present / Absent** toggle switches per student.
- Batch operations: **"Mark All Present"** and **"Mark All Absent"**.
- Date picker with previous/next day quick navigation buttons.
- Real-time cumulative attendance percentage tracking.
- Automatic **Shortage Warning badge** (`< 75% Requirement`) highlighted in amber/red.

### 4. 🏆 Co-Curricular & Curriculum Activities
- Track hackathons, sports tournaments, technical symposiums, and cultural festivals.
- Filter by status (**Upcoming** vs. **Completed**) and category (**Technical, Sports, Cultural, Academic, Workshop, Seminar**).
- Tag participating students with interactive checkbox selection.

### 5. 📝 Marks Management & Automated Grading
- Log subject marks:
  - Internal Marks (Max 30)
  - Assignment Marks (Max 20)
  - Semester Exam Marks (Max 50)
  - **Total Score (Auto-calculated out of 100)**
- Automated grade engine based on standard university grading:
  - `90 - 100`: **O (Outstanding)**
  - `80 - 89`: **A+ (Excellent)**
  - `70 - 79`: **A (Very Good)**
  - `60 - 69`: **B+ (Good)**
  - `50 - 59`: **B (Above Average)**
  - `40 - 49`: **C (Pass)**
  - `Below 40`: **F (Fail / Reappear)**
- Live score calculation preview directly in modal form.

### 6. 🕒 Weekly Timetable Matrix
- Complete schedule from **Monday to Saturday** across 6 class periods.
- Class slot attributes: Subject name, Faculty instructor, Room/Lab number, Department, and Academic Year.
- Department & Year switcher to view different batch timetables.
- Click any empty cell in the grid to assign new periods.

### 7. 📢 Campus Announcements Noticeboard
- Broadcast official notices, examination schedules, placement drives, and holiday announcements.
- Priority tagging (**High/Urgent, Medium, Low**) and category classification.
- Real-time synchronization with the dashboard widget.

### 8. 📄 Reports & Data Export
- **Attendance Compliance Report:** Shows total days, present days, absent days, percentage, and eligibility status.
- **Academic Performance Ranking Report:** Ranks students based on their grade point average and subject marks.
- **CSV Data Export:** One-click instant CSV generation and download for:
  - Student Directory CSV
  - Attendance Summary CSV
  - Academic Marks CSV
- **Print-Ready Stylesheet:** `@media print` optimized letterhead and clean tables for physical printing or PDF generation (`Ctrl + P` / `Cmd + P`).

### 9. 👤 360-Degree Student Academic Profile
- Click on any student name to open their profile modal:
  - Header with photo avatar, register number, department, and contact info.
  - Overall attendance progress bar gauge with compliance indicators.
  - Subject-by-subject marks breakdown with calculated grades.
  - Historical attendance log with dates and statuses.
  - Registered co-curricular activity achievements.

### 10. 🌓 UI/UX & Theming
- Curated color palette (College Indigo, Emerald, Amber, Rose, and Slate).
- Smooth transitions, micro-interactions, and glassmorphism.
- Responsive design tailored for mobile phones, tablets, laptops, and wide monitors.
- **Dark Mode and Light Mode** toggle with persistence in LocalStorage.
- Real-time college clock and toast notifications system.
- Pre-seeded with 12+ realistic student records across branches and years.
- One-click **Reset Demo Data** button in sidebar footer.

---

## 📁 Project Structure

```
student/
├── index.html              # Main Single Page Application structure & modals
├── css/
│   ├── style.css           # Design tokens, light/dark themes, resets & layout
│   ├── components.css      # Cards, tables, modals, badges, buttons, toasts
│   └── responsive.css      # Mobile drawer, media queries, print formatting
├── js/
│   ├── data.js             # Realistic seed demo data
│   ├── storage.js          # LocalStorage CRUD, calculations, validation rules
│   ├── dashboard.js        # Dashboard statistics, Chart.js graphs & widgets
│   ├── students.js         # Student CRUD, search, filter & 360 profile view
│   ├── attendance.js       # Roll-call sheet, date navigation, toggle buttons
│   ├── marks.js            # Marks entry, automated grade calculation & table
│   ├── activities.js       # Activity cards, category filters & participant tags
│   ├── timetable.js        # Monday-Saturday weekly matrix & period slots
│   ├── announcements.js    # Campus notices, priority badges & modal
│   ├── reports.js          # Reports views, CSV export engine & print layout
│   └── app.js              # Routing, theme toggle, real-time clock, toast system
└── README.md               # Documentation & deployment instructions
```

---

## 💻 How to Run Locally

Because the project uses standard web technologies, there are no dependencies to install (`npm install` is not required).

### Option 1: Direct File Open
1. Navigate to the `student` folder in your file explorer.
2. Double-click `index.html` to open it directly in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Using VS Code Live Server
1. Open the `student` folder in Visual Studio Code.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` and choose **"Open with Live Server"**.
4. The application will launch at `http://127.0.0.1:5500/index.html`.

### Option 3: Using Python Simple HTTP Server
If you have Python installed, open terminal or command prompt in the `student` directory and run:

```bash
# Python 3.x
python -m http.server 8000
```

Then navigate to `http://localhost:8000` in your web browser.

### Option 4: Using Node.js `npx serve`
```bash
npx serve .
```

---

## 🌐 How to Deploy to GitHub Pages

You can host this application completely free using **GitHub Pages**:

1. **Create a GitHub Repository**:
   - Go to [github.com](https://github.com) and create a new repository (e.g. `student-management-system`).

2. **Push the Code**:
   Initialize git and push the files to your repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Student Management System"
   git branch -M main
   git remote add origin https://github.com/<your-username>/student-management-system.git
   git push -u origin main
   ```

3. **Enable GitHub Pages**:
   - In your GitHub repository, click on **Settings** (gear icon).
   - In the left sidebar, click on **Pages**.
   - Under **Build and deployment**:
     - **Source**: Select `Deploy from a branch`.
     - **Branch**: Select `main` branch and `/ (root)` folder.
   - Click **Save**.

4. **Access Your Live Site**:
   - Within 1-2 minutes, GitHub will generate your live URL:
     `https://<your-username>.github.io/student-management-system/`
   - Your Student Management System is now publicly accessible to anyone worldwide!

---

## 🛠️ Data Handling & Validation Rules

- **Local Storage:** All edits, added students, attendance logs, marks, and timetable updates are automatically persisted in the browser's `localStorage`. Refreshing or closing the tab will not lose any data.
- **Unique Register Numbers:** Adding or editing students enforces unique register number checks.
- **Email & Phone Validation:** Validates proper email format and 10-digit phone numbers.
- **Attendance Calculation:** Minimum attendance is benchmarked at **75%**. Students with less than 75% attendance are automatically flagged on the dashboard, attendance sheet, and reports.
- **Grade Thresholds:** Standard university evaluation ranges with automated Pass/Fail calculation.
- **Reset to Demo Data:** You can click the refresh button in the sidebar footer anytime to reset the database back to the clean sample state.

---

## 📄 License
This project is open-source and free to use for academic, college, and personal educational projects.
