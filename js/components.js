const Components = {
  renderSidebar(activePage) {
    const sidebarHtml = `
      <aside class="sidebar glass" id="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <i class="fas fa-user-graduate"></i>
            <span>MyTracker</span>
          </div>
          <button class="toggle-btn" id="sidebar-toggle">
            <i class="fas fa-bars"></i>
          </button>
        </div>
        
        <nav class="sidebar-nav">
          <ul>
            <li class="${activePage === 'dashboard' ? 'active' : ''}">
              <a href="dashboard.html">
                <i class="fas fa-chart-line"></i>
                <span class="nav-text">Dashboard</span>
              </a>
            </li>
            <li class="${activePage === 'schedule' ? 'active' : ''}">
              <a href="schedule.html">
                <i class="fas fa-calendar-alt"></i>
                <span class="nav-text">My Schedule</span>
              </a>
            </li>
            <li class="${activePage === 'track' ? 'active' : ''}">
              <a href="track.html">
                <i class="fas fa-clipboard-check"></i>
                <span class="nav-text">Track Attendance</span>
              </a>
            </li>
            <li class="${activePage === 'tasks' ? 'active' : ''}">
              <a href="tasks.html">
                <i class="fas fa-tasks"></i>
                <span class="nav-text">My Tasks</span>
              </a>
            </li>
          </ul>
        </nav>
        
        <div class="sidebar-footer">
          <a href="#" id="logout-btn">
            <i class="fas fa-sign-out-alt"></i>
            <span class="nav-text">Logout</span>
          </a>
        </div>
      </aside>
    `;
    
    const container = document.getElementById('sidebar-container');
    if (container) {
      container.innerHTML = sidebarHtml;
      this.initSidebarEvents();
    }
  },

  renderTopnav(title) {
    const user = JSON.parse(localStorage.getItem('currentUser')) || { name: 'Student' };
    
    const topnavHtml = `
      <header class="topnav glass">
        <div class="page-title">
          <h2>${title}</h2>
        </div>
        
        <div class="topnav-right">
          <div class="theme-switch" id="theme-toggle">
            <i class="fas fa-moon dark-icon"></i>
            <i class="fas fa-sun light-icon"></i>
          </div>
          
          <div class="user-profile">
            <div class="avatar">
              <i class="fas fa-user"></i>
            </div>
            <div class="user-info">
              <span class="user-name">${user.name}</span>
              <span class="user-role">Student</span>
            </div>
          </div>
        </div>
      </header>
    `;
    
    const container = document.getElementById('topnav-container');
    if (container) {
      container.innerHTML = topnavHtml;
      this.initTopnavEvents();
    }
  },

  initSidebarEvents() {
    const toggleBtn = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        document.body.classList.toggle('sidebar-collapsed');
      });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
      });
    }
  },

  initTopnavEvents() {
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
      });
    }
  }
};
