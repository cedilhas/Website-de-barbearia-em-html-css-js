const BARBERS = [
  'Ronaldo',
];

const SERVICES = [
  { label: 'Corte Masculino', price: 40, duration: 40 },
  { label: 'Barba', price: 20, duration: 70 },
  { label: 'Corte + Barba', price: 55, duration: 90 },
  { label: 'Pigmentação', price: 60, duration: 30 }
];

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '14:00', '14:30', '15:00', '15:30', '16:00',
  '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'
];

function formatDateLabel(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', weekday: 'short' });
}

function getBookings() {
  const user = getCurrentUser();
  return user ? user.appointments || [] : [];
}

function saveBooking(booking) {
  const user = getCurrentUser();
  if (!user) return;
  user.appointments = [...getBookings(), booking];
  persistUser(user);
}

function removeBooking(id) {
  const user = getCurrentUser();
  if (!user) return;
  user.appointments = getBookings().filter(item => item.id !== id);
  persistUser(user);
}

function getUpcomingBookings() {
  const now = Date.now();
  return getBookings().filter(item => new Date(`${item.date}T${item.time}`).getTime() >= now)
    .sort((a, b) => new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`));
}

function getHistoryBookings() {
  const now = Date.now();
  return getBookings().filter(item => new Date(`${item.date}T${item.time}`).getTime() < now)
    .sort((a, b) => new Date(b.date + 'T' + b.time) - new Date(a.date + 'T' + a.time));
}

function renderBookingList(listElement, items, isHistory = false) {
  if (!listElement) return;
  listElement.innerHTML = items.length ? items.map(item => {
    return `
      <article class="timeline-item">
        <strong>${item.service}</strong>
        <span class="tag">${item.barber}</span>
        <p>${formatDateLabel(item.date)} · ${item.time} · R$ ${item.price.toFixed(2)}</p>
        ${isHistory ? '' : `<button class="btn btn-secondary btn-mini" data-action="cancel" data-id="${item.id}">Cancelar</button>`}
      </article>
    `;
  }).join('') : `<p class="empty-state">Nenhum ${isHistory ? 'registro' : 'agendamento'} encontrado.</p>`;
}

function updateDashboard() {
  const welcome = document.getElementById('dashboard-welcome');
  const upcomingCount = document.getElementById('upcoming-count');
  const historyCount = document.getElementById('history-count');
  const upcomingList = document.getElementById('upcoming-list');
  const historyList = document.getElementById('history-list');
  const user = getCurrentUser();
  if (!user) return;
  if (welcome) welcome.textContent = `Olá, ${user.name}`;
  const upcoming = getUpcomingBookings();
  const history = getHistoryBookings();
  if (upcomingCount) upcomingCount.textContent = String(upcoming.length);
  if (historyCount) historyCount.textContent = String(history.length);
  renderBookingList(upcomingList, upcoming);
  renderBookingList(historyList, history, true);
  document.querySelectorAll('[data-action="cancel"]').forEach(button => {
    button.addEventListener('click', () => {
      showConfirmation('Cancelar este agendamento?', confirmed => {
        if (!confirmed) return;
        removeBooking(button.dataset.id);
        showToast('Agendamento cancelado.', 'success');
        updateDashboard();
      });
    });
  });
}

function populateDropdowns() {
  const serviceSelect = document.getElementById('service-select');
  const barberSelect = document.getElementById('barber-select');
  if (serviceSelect) {
    serviceSelect.innerHTML = SERVICES.map(service => `<option value="${service.label}" data-price="${service.price}">${service.label}</option>`).join('');
  }
  if (barberSelect) {
    barberSelect.innerHTML = BARBERS.map(barber => `<option value="${barber}">${barber}</option>`).join('');
  }
  updatePriceLabel();
}

function updatePriceLabel() {
  const serviceSelect = document.getElementById('service-select');
  const priceLabel = document.getElementById('price-label');
  if (!serviceSelect || !priceLabel) return;
  const selected = SERVICES.find(service => service.label === serviceSelect.value);
  priceLabel.textContent = `Preço estimado: R$ ${selected ? selected.price.toFixed(2) : '0,00'}`;
}

function getReservedTimes(date) {
  return getBookings().filter(item => item.date === date).map(item => item.time);
}

function renderAvailableTimes() {
  const dateInput = document.getElementById('date-input');
  const timeSelect = document.getElementById('time-select');
  if (!dateInput || !timeSelect) return;
  const reserved = getReservedTimes(dateInput.value);
  timeSelect.innerHTML = TIME_SLOTS.map(time => {
    const disabled = reserved.includes(time);
    return `<option value="${time}" ${disabled ? 'disabled' : ''}>${time}${disabled ? ' — ocupado' : ''}</option>`;
  }).join('');
}

function scheduleReservation() {
  const serviceSelect = document.getElementById('service-select');
  const barberSelect = document.getElementById('barber-select');
  const dateInput = document.getElementById('date-input');
  const timeSelect = document.getElementById('time-select');
  if (!serviceSelect || !barberSelect || !dateInput || !timeSelect) return;
  const service = serviceSelect.value;
  const barber = barberSelect.value;
  const date = dateInput.value;
  const time = timeSelect.value;
  if (!date || !time) {
    showToast('Selecione data e horário.', 'error');
    return;
  }
  const reserved = getReservedTimes(date);
  if (reserved.includes(time)) {
    showToast('Horário já reservado. Escolha outro.', 'error');
    renderAvailableTimes();
    return;
  }
  const selected = SERVICES.find(item => item.label === service);
  const booking = {
    id: `bk_${Date.now()}`,
    service,
    barber,
    date,
    time,
    price: selected ? selected.price : 0,
    createdAt: new Date().toISOString()
  };
  saveBooking(booking);
  showToast('Agendamento realizado com sucesso.', 'success');
  updateDashboard();
  renderAvailableTimes();
}

function showConfirmation(message, callback) {
  const modal = document.getElementById('confirm-modal');
  const messageElement = document.getElementById('confirm-message');
  if (!modal || !messageElement) return;
  messageElement.textContent = message;
  modal.classList.remove('hidden');
  modal.querySelectorAll('[data-confirm]').forEach(button => {
    const handler = () => {
      const confirmed = button.dataset.confirm === 'true';
      modal.classList.add('hidden');
      callback(confirmed);
      button.removeEventListener('click', handler);
    };
    button.addEventListener('click', handler);
  });
}

function initScheduleForm() {
  const form = document.getElementById('schedule-form');
  const serviceSelect = document.getElementById('service-select');
  const dateInput = document.getElementById('date-input');
  if (!form || !serviceSelect || !dateInput) return;
  populateDropdowns();
  renderAvailableTimes();
  serviceSelect.addEventListener('change', updatePriceLabel);
  dateInput.addEventListener('change', renderAvailableTimes);
  form.addEventListener('submit', event => {
    event.preventDefault();
    scheduleReservation();
  });
}

window.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('dashboard-welcome')) return;
  populateDropdowns();
  updateDashboard();
  initScheduleForm();
});
