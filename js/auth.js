const STORAGE_USERS = 'bp_users';
const STORAGE_SESSION = 'bp_session';

function loadUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_USERS) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem(STORAGE_SESSION) || 'null');
}

function setCurrentUser(user) {
  localStorage.setItem(STORAGE_SESSION, JSON.stringify(user));
}

function findUser(email) {
  const users = loadUsers();
  return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
}

function persistUser(user) {
  const users = loadUsers();
  const index = users.findIndex(item => item.email.toLowerCase() === user.email.toLowerCase());
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  saveUsers(users);
  setCurrentUser(user);
}

function clearSession() {
  localStorage.removeItem(STORAGE_SESSION);
}

function logoutUser() {
  clearSession();
  showToast('Logout realizado com sucesso.', 'success');
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 700);
}

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function setFieldError(input, message) {
  const error = input.parentElement.querySelector('.field-error');
  if (error) {
    error.textContent = message;
  }
  input.classList.toggle('invalid', Boolean(message));
}

function clearFormErrors(form) {
  form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  form.querySelectorAll('input').forEach(input => input.classList.remove('invalid'));
}

function handleLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearFormErrors(form);
    const email = document.getElementById('login-email');
    const password = document.getElementById('login-password');
    let valid = true;
    if (!validateEmail(email.value)) {
      setFieldError(email, 'Digite um e-mail válido.');
      valid = false;
    }
    if (password.value.length < 6) {
      setFieldError(password, 'Senha precisa ter ao menos 6 caracteres.');
      valid = false;
    }
    if (!valid) return;
    const user = findUser(email.value);
    if (!user || user.password !== password.value) {
      showToast('E-mail ou senha incorretos.', 'error');
      return;
    }
    setCurrentUser(user);
    showToast('Acessando seu painel...', 'success');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 900);
  });
}

function handleSignupForm() {
  const form = document.getElementById('signup-form');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearFormErrors(form);
    const nameInput = document.getElementById('signup-name');
    const emailInput = document.getElementById('signup-email');
    const phoneInput = document.getElementById('signup-phone');
    const passwordInput = document.getElementById('signup-password');
    const confirmInput = document.getElementById('signup-confirm');
    let valid = true;
    if (nameInput.value.trim().length < 3) {
      setFieldError(nameInput, 'Digite seu nome completo.');
      valid = false;
    }
    if (!validateEmail(emailInput.value)) {
      setFieldError(emailInput, 'Digite um e-mail válido.');
      valid = false;
    }
    if (phoneInput.value.trim().length < 10) {
      setFieldError(phoneInput, 'Digite um telefone válido.');
      valid = false;
    }
    if (passwordInput.value.length < 6) {
      setFieldError(passwordInput, 'Senha precisa ter ao menos 6 caracteres.');
      valid = false;
    }
    if (passwordInput.value !== confirmInput.value) {
      setFieldError(confirmInput, 'As senhas precisam coincidir.');
      valid = false;
    }
    if (!valid) return;
    if (findUser(emailInput.value)) {
      setFieldError(emailInput, 'Este e-mail já está em uso.');
      return;
    }
    const newUser = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim().toLowerCase(),
      phone: phoneInput.value.trim(),
      password: passwordInput.value,
      appointments: [],
      createdAt: new Date().toISOString()
    };
    persistUser(newUser);
    showToast('Conta criada! Entrando automaticamente...', 'success');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1000);
  });
}

function handleRecoveryForm() {
  const form = document.getElementById('recovery-form');
  if (!form) return;
  form.addEventListener('submit', event => {
    event.preventDefault();
    clearFormErrors(form);
    const emailInput = document.getElementById('recovery-email');
    if (!validateEmail(emailInput.value)) {
      setFieldError(emailInput, 'Digite um e-mail válido.');
      return;
    }
    const user = findUser(emailInput.value);
    if (!user) {
      showToast('E-mail não encontrado. Crie uma conta.', 'error');
      return;
    }
    showToast('Instruções de recuperação enviadas para seu e-mail.', 'success');
  });
}

function handleProfileForm() {
  const form = document.getElementById('profile-form');
  if (!form) return;
  const user = getCurrentUser();
  if (!user) return;
  const nameInput = document.getElementById('profile-name');
  const emailInput = document.getElementById('profile-email');
  const phoneInput = document.getElementById('profile-phone');
  nameInput.value = user.name || '';
  emailInput.value = user.email || '';
  phoneInput.value = user.phone || '';
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (nameInput.value.trim().length < 3) {
      showToast('Nome inválido.', 'error');
      return;
    }
    if (!validateEmail(emailInput.value)) {
      showToast('E-mail inválido.', 'error');
      return;
    }
    user.name = nameInput.value.trim();
    user.email = emailInput.value.trim().toLowerCase();
    user.phone = phoneInput.value.trim();
    persistUser(user);
    showToast('Perfil atualizado com sucesso.', 'success');
    document.getElementById('dashboard-welcome').textContent = `Olá, ${user.name}`;
  });
}

function initPasswordToggle() {
  document.querySelectorAll('.toggle-password').forEach(button => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.target);
      if (!target) return;
      const isHidden = target.type === 'password';
      target.type = isHidden ? 'text' : 'password';
      button.textContent = isHidden ? 'Ocultar' : 'Mostrar';
    });
  });
}

function initLogoutButton() {
  const button = document.getElementById('logout-btn');
  if (!button) return;
  button.addEventListener('click', () => {
    logoutUser();
  });
}

function initAuthPage() {
  handleLoginForm();
  handleSignupForm();
  handleRecoveryForm();
  handleProfileForm();
  initPasswordToggle();
  initLogoutButton();
}

window.addEventListener('DOMContentLoaded', () => {
  initAuthPage();
});
