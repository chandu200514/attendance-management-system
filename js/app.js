// App Core logic
const App = {
  init() {
    // 1. Initialize Theme
    this.initTheme();
    
    // 2. Check Authentication
    this.checkAuth();
  },

  initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
  },

  checkAuth() {
    const path = window.location.pathname;
    const isLoginPage = path.endsWith('index.html') || path.endsWith('/');
    const currentUser = localStorage.getItem('currentUser');

    if (!currentUser && !isLoginPage) {
      window.location.href = 'index.html';
    } else if (currentUser && isLoginPage) {
      window.location.href = 'dashboard.html';
    }
  }
};

// Run app init on load
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
