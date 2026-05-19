function showToast(message, type = 'success') {
  const container = document.querySelector('.toast-container');
  if (!container) return;
  const toast = document.createElement('article');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<h4>${type === 'error' ? 'Erro' : 'Sucesso'}</h4><p>${message}</p>`;
  container.appendChild(toast);
  setTimeout(() => toast.classList.add('visible'), 20);
  setTimeout(() => {
    toast.remove();
  }, 4200);
}

function hideLoader() {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  loader.classList.add('hidden');
}

function initRouteProtection() {
  const activeUser = getCurrentUser && getCurrentUser();
  const currentPage = window.location.pathname.split('/').pop();
  const authPages = ['login.html', 'cadastro.html', 'recovery.html'];
  if (currentPage === 'dashboard.html' && !activeUser) {
    window.location.replace('login.html');
    return;
  }
  if (activeUser && authPages.includes(currentPage)) {
    window.location.replace('dashboard.html');
    return;
  }
  if (currentPage === 'dashboard.html' && activeUser) {
    const title = document.getElementById('dashboard-welcome');
    if (title) title.textContent = `Olá, ${activeUser.name}`;
  }
}

function initLinks() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const nav = document.getElementById('main-nav');
      if (nav) nav.classList.remove('open');
    });
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
}

function applyAutoTheme() {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (prefersDark) {
    document.documentElement.classList.add('theme-dark');
  }
}

function initDateInputs() {
  const dateInput = document.getElementById('date-input');
  if (!dateInput) return;
  const today = new Date().toISOString().slice(0, 10);
  dateInput.min = today;
}

window.addEventListener('DOMContentLoaded', () => {
  initRouteProtection();
  initLinks();
  initMobileMenu();
  initDateInputs();
  applyAutoTheme();
  setTimeout(hideLoader, 600);
});
