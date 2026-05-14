document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const loginSection = document.getElementById('login-section');
  const registerSection = document.getElementById('register-section');
  const showRegisterBtn = document.getElementById('show-register');
  const showLoginBtn = document.getElementById('show-login');
  const authTitle = document.getElementById('auth-title');
  const authSubtitle = document.getElementById('auth-subtitle');

  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const loginErrorMsg = document.getElementById('login-error');

  const registerForm = document.getElementById('register-form');
  const regNameInput = document.getElementById('reg-name');
  const regEmailInput = document.getElementById('reg-email');
  const regPasswordInput = document.getElementById('reg-password');
  const regErrorMsg = document.getElementById('register-error');

  // Toggle Forms
  if (showRegisterBtn && showLoginBtn) {
    showRegisterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      loginSection.style.display = 'none';
      registerSection.style.display = 'block';
      authTitle.innerText = 'Create Account';
      authSubtitle.innerText = 'Sign up to get started with SmartERP';
    });

    showLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      registerSection.style.display = 'none';
      loginSection.style.display = 'block';
      authTitle.innerText = 'Welcome Back';
      authSubtitle.innerText = 'Enter your credentials to access the portal';
    });
  }

  // Toggle Password Visibility Logic
  function setupPasswordToggle(toggleBtnId, inputFieldId) {
    const toggleBtn = document.getElementById(toggleBtnId);
    const inputField = document.getElementById(inputFieldId);
    
    if (toggleBtn && inputField) {
      toggleBtn.addEventListener('click', () => {
        const type = inputField.getAttribute('type') === 'password' ? 'text' : 'password';
        inputField.setAttribute('type', type);
        
        const icon = toggleBtn.querySelector('i');
        if (type === 'text') {
          icon.classList.remove('fa-eye');
          icon.classList.add('fa-eye-slash');
        } else {
          icon.classList.remove('fa-eye-slash');
          icon.classList.add('fa-eye');
        }
      });
    }
  }

  setupPasswordToggle('toggle-password', 'password');
  setupPasswordToggle('toggle-reg-password', 'reg-password');

  // Handle Login Submit
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = emailInput.value.trim();
      const password = passwordInput.value;
      
      const users = Store.get('users');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (user) {
        loginErrorMsg.classList.remove('active');
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } else {
        loginErrorMsg.classList.add('active');
        loginForm.classList.add('shake');
        setTimeout(() => loginForm.classList.remove('shake'), 500);
      }
    });
  }

  // Handle Register Submit
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = regNameInput.value.trim();
      const email = regEmailInput.value.trim();
      const password = regPasswordInput.value;
      
      let users = Store.get('users');
      const existingUser = users.find(u => u.email === email);
      
      if (existingUser) {
        regErrorMsg.innerText = 'Email already exists. Please login.';
        regErrorMsg.classList.add('active');
        registerForm.classList.add('shake');
        setTimeout(() => registerForm.classList.remove('shake'), 500);
      } else {
        regErrorMsg.classList.remove('active');
        
        const newUser = { email, password, name, role: 'admin' };
        users.push(newUser);
        Store.set('users', users);
        
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      }
    });
  }
});
