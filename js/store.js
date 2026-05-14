const Store = {
  // Initialize dummy data if not exists
  init() {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.length === 0) {
      users.push({ email: 'student@college.edu', password: 'password123', name: 'My Profile' });
      localStorage.setItem('users', JSON.stringify(users));
    }
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
  },

  // Generic Getters & Setters keyed by User Email
  getUserKey(baseKey) {
    const user = this.getCurrentUser();
    if (!user) return baseKey;
    return `${user.email}_${baseKey}`;
  },

  get(key) {
    return JSON.parse(localStorage.getItem(this.getUserKey(key))) || [];
  },

  set(key, data) {
    localStorage.setItem(this.getUserKey(key), JSON.stringify(data));
  },

  // Timetable
  getTimetable() {
    const timetable = this.get('timetable');
    if (timetable.length === 0) {
      // Default structure
      return [
        { day: 'Monday', subjects: [] },
        { day: 'Tuesday', subjects: [] },
        { day: 'Wednesday', subjects: [] },
        { day: 'Thursday', subjects: [] },
        { day: 'Friday', subjects: [] },
        { day: 'Saturday', subjects: [] },
        { day: 'Sunday', subjects: [] }
      ];
    }
    return timetable;
  },

  saveTimetable(timetable) {
    this.set('timetable', timetable);
  },

  // Attendance
  // Structure: [ { date: 'YYYY-MM-DD', subjectId: 'subj123', subjectName: 'Math', status: 'Present' } ]
  getAttendance() {
    return this.get('attendance');
  },

  markAttendance(date, subjectId, subjectName, status) {
    let attendance = this.getAttendance();
    const index = attendance.findIndex(a => a.date === date && a.subjectId === subjectId);
    
    if (index >= 0) {
      attendance[index].status = status;
    } else {
      attendance.push({ date, subjectId, subjectName, status });
    }
    this.set('attendance', attendance);
  },

  // Tasks
  getTasks() {
    return this.get('tasks');
  },

  saveTask(task) {
    let tasks = this.getTasks();
    const index = tasks.findIndex(t => t.id === task.id);
    if (index >= 0) {
      tasks[index] = task;
    } else {
      tasks.push(task);
    }
    this.set('tasks', tasks);
  },

  deleteTask(id) {
    let tasks = this.getTasks();
    tasks = tasks.filter(t => t.id !== id);
    this.set('tasks', tasks);
  },

  // Analytics
  calculateStats() {
    const attendance = this.getAttendance();
    if (attendance.length === 0) return { overall: 0, subjects: {}, totalClasses: 0, attended: 0 };

    let totalClasses = attendance.length;
    let attended = 0;
    const subjects = {};

    attendance.forEach(record => {
      if (record.status === 'Present') attended++;

      if (!subjects[record.subjectName]) {
        subjects[record.subjectName] = { total: 0, attended: 0 };
      }
      subjects[record.subjectName].total++;
      if (record.status === 'Present') {
        subjects[record.subjectName].attended++;
      }
    });

    const overall = Math.round((attended / totalClasses) * 100);

    // Calculate subject percentages
    Object.keys(subjects).forEach(subj => {
      subjects[subj].percentage = Math.round((subjects[subj].attended / subjects[subj].total) * 100);
    });

    return { overall, subjects, totalClasses, attended };
  }
};

Store.init();
