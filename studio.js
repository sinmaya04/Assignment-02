// Studio page opening status, booking form, and FAQ interactions.
(() => {
  'use strict';

  const BOOKING_KEY = 'citra-bookings-v1';
  const openingDays = new Set([0, 4, 5, 6]);
  const prices = { visit: 0, pottery: 90, styling: 35 };
  const titles = { visit: 'Studio visit', pottery: 'Pottery for two', styling: 'Styling session' };
  const form = document.querySelector('[data-booking-form]');
  const dateInput = document.querySelector('#booking-date');
  const timeSelect = document.querySelector('#booking-time');
  const experienceSelect = document.querySelector('#experience-select');
  const guestSelect = document.querySelector('#guest-count');
  let bookings = [];

  try {
    const stored = JSON.parse(localStorage.getItem(BOOKING_KEY) || '[]');
    if (Array.isArray(stored)) bookings = stored.filter(item => item && typeof item.id === 'string' && typeof item.date === 'string');
  } catch { bookings = []; }

  function localDateString(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function formatTime(value) {
    const [hourText, minute] = value.split(':');
    const hour = Number(hourText);
    const period = hour >= 12 ? 'pm' : 'am';
    const displayHour = hour % 12 || 12;
    return `${displayHour}${minute === '00' ? '' : `:${minute}`} ${period}`;
  }
  function setOpeningStatus() {
    const today = new Date();
    const weekday = today.getDay();
    const nowMinutes = today.getHours() * 60 + today.getMinutes();
    document.querySelectorAll('[data-weekday]').forEach(row => row.classList.toggle('is-today', Number(row.dataset.weekday) === weekday));
    const status = document.querySelector('[data-open-status]');
    const label = document.querySelector('[data-open-label]');
    const open = openingDays.has(weekday) && nowMinutes >= 600 && nowMinutes < 1080;
    const nextOpening = document.querySelector('[data-next-opening]');
    if (open) {
      status.classList.add('is-open'); status.classList.remove('is-closed');
      label.textContent = 'Open';
      if (nextOpening) nextOpening.textContent = 'Open today until 6pm';
    } else {
      status.classList.remove('is-open'); status.classList.add('is-closed');
      label.textContent = 'Closed';
      let next = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      next.setHours(0, 0, 0, 0);
      for (let offset = 0; offset <= 7; offset += 1) {
        const candidate = new Date(next);
        candidate.setDate(next.getDate() + offset);
        if (openingDays.has(candidate.getDay()) && (offset > 0 || nowMinutes < 600)) {
          if (nextOpening) nextOpening.textContent = `Opens ${candidate.toLocaleDateString('en-US', { weekday: 'long' })} at 10am`;
          break;
        }
      }
    }
  }

  function updateTimeAvailability() {
    if (!dateInput.value) return;
    const selected = new Date(`${dateInput.value}T00:00:00`);
    const current = new Date();
    const sameDay = localDateString(selected) === localDateString(current);
    for (const option of timeSelect.options) {
      if (!option.value) continue;
      const [hour, minute] = option.value.split(':').map(Number);
      const inPast = sameDay && (hour * 60 + minute) <= current.getHours() * 60 + current.getMinutes();
      option.disabled = inPast;
      if (inPast && option.selected) timeSelect.value = '';
    }
  }

  function updateTotal() {
    const experience = experienceSelect.value;
    const guests = Number(guestSelect.value || 1);
    const total = !experience ? 0 : experience === 'pottery' ? prices.pottery : prices[experience] * guests;
    document.querySelector('[data-booking-total]').textContent = `$${total}`;
  }

  function persistBookings() {
    try { localStorage.setItem(BOOKING_KEY, JSON.stringify(bookings)); }
    catch { window.Citra?.showToast('Your browser could not save this booking.', true); }
    renderBookings();
  }

  function renderBookings() {
    const container = document.querySelector('[data-booking-list]');
    container.replaceChildren();
    const sorted = [...bookings].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
    document.querySelector('[data-booking-count]').textContent = String(sorted.length);
    if (!sorted.length) {
      const empty = document.createElement('p'); empty.className = 'muted no-bookings'; empty.textContent = 'Your saved studio visits will appear here.'; container.append(empty); return;
    }
    sorted.forEach(booking => {
      const card = document.createElement('article'); card.className = 'booking-card';
      const top = document.createElement('div'); top.className = 'booking-card-top';
      const heading = document.createElement('h4'); heading.textContent = titles[booking.experience] || 'Studio visit';
      const price = document.createElement('strong'); price.textContent = `$${booking.total}`; top.append(heading, price);
      const date = new Date(`${booking.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      const dateLine = document.createElement('p'); dateLine.className = 'booking-card-date'; dateLine.textContent = date;
      const detail = document.createElement('p'); detail.textContent = `${formatTime(booking.time)} · ${booking.guests} ${booking.guests === 1 ? 'guest' : 'guests'} · ${booking.name}`;
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.dataset.cancelBooking = booking.id; cancel.textContent = 'Cancel booking';
      card.append(top, dateLine, detail, cancel); container.append(card);
    });
  }

  function showError(field, message) {
    const wrap = document.querySelector(`[data-field="${field}"]`);
    wrap?.classList.toggle('has-error', Boolean(message));
    const output = wrap?.querySelector('.field-error');
    if (output) output.textContent = message;
  }
  function clearErrors() {
    document.querySelectorAll('.booking-form [data-field]').forEach(field => {
      field.classList.remove('has-error');
      const error = field.querySelector('.field-error'); if (error) error.textContent = '';
    });
  }

  function validate(values) {
    const errors = {};
    if (!/^\p{L}[\p{L}\s.'-]{1,}$/u.test(values.name.trim())) errors.name = 'Name looks too short.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) errors.email = 'That email address doesn’t look right.';
    if (values.phone && (!/^[+()\d\s.-]+$/.test(values.phone) || values.phone.replace(/\D/g, '').length < 9 || values.phone.replace(/\D/g, '').length > 15)) errors.phone = 'Enter 9–15 digits, or leave this blank.';
    if (!values.experience || prices[values.experience] === undefined) errors.experience = 'Choose an experience.';
    if (!Number.isInteger(values.guests) || values.guests < 1 || values.guests > 6) errors.guests = 'Choose between 1 and 6 guests.';
    if (values.experience === 'pottery' && values.guests !== 2) errors.guests = 'Pottery sessions are for exactly 2 people.';
    if (!values.date) errors.date = 'Choose a date.';
    else {
      const chosen = new Date(`${values.date}T00:00:00`);
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (Number.isNaN(chosen.getTime()) || chosen < today) errors.date = 'Choose today or a future date.';
      else if (!openingDays.has(chosen.getDay())) {
        const day = chosen.toLocaleDateString('en-US', { weekday: 'long' });
        errors.date = `We’re closed on ${day}s — choose Thu to Sun.`;
      }
      else if (bookings.some(booking => booking.date === values.date)) errors.date = 'You already have a booking on this date.';
    }
    if (!values.time) errors.time = 'Please pick a time.';
    else if (values.date) {
      const sameDay = values.date === localDateString(new Date());
      const [hour, minute] = values.time.split(':').map(Number);
      const now = new Date();
      if (sameDay && hour * 60 + minute <= now.getHours() * 60 + now.getMinutes()) errors.time = 'Choose a time that has not passed.';
    }
    return errors;
  }

  document.querySelectorAll('[data-experience]').forEach(button => button.addEventListener('click', () => {
    experienceSelect.value = button.dataset.experience;
    if (button.dataset.experience === 'pottery') guestSelect.value = '2';
    updateTotal();
    document.querySelector('#booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
    experienceSelect.focus({ preventScroll: true });
  }));
  experienceSelect.addEventListener('change', () => {
    if (experienceSelect.value === 'pottery') guestSelect.value = '2';
    updateTotal();
  });
  guestSelect.addEventListener('input', updateTotal);
  guestSelect.addEventListener('change', updateTotal);
  dateInput.min = localDateString(new Date());
  dateInput.addEventListener('change', updateTimeAvailability);
  dateInput.addEventListener('input', updateTimeAvailability);
  document.querySelector('#booking-message').addEventListener('input', event => { document.querySelector('[data-message-count]').textContent = String(event.target.value.length); });

  form.addEventListener('submit', event => {
    event.preventDefault();
    clearErrors();
    document.querySelector('[data-booking-success]').textContent = '';
    const values = {
      name: form.elements.name.value,
      email: form.elements.email.value,
      phone: form.elements.phone.value.trim(),
      experience: form.elements.experience.value,
      guests: Number(form.elements.guests.value),
      date: form.elements.date.value,
      time: form.elements.time.value,
      message: form.elements.message.value.trim()
    };
    updateTimeAvailability();
    const errors = validate(values);
    Object.entries(errors).forEach(([field, message]) => showError(field, message));
    if (Object.keys(errors).length) {
      const invalid = form.querySelector('.has-error input, .has-error select, .has-error textarea');
      invalid?.focus();
      return;
    }
    const total = values.experience === 'pottery' ? prices.pottery : prices[values.experience] * values.guests;
    const booking = { ...values, total, id: `visit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
    bookings.push(booking);
    persistBookings();
    document.querySelector('[data-booking-success]').textContent = 'Your visit is saved. We look forward to welcoming you.';
    window.Citra?.showToast('Studio visit saved.');
    form.reset();
    document.querySelector('[data-message-count]').textContent = '0';
    dateInput.min = localDateString(new Date());
    timeSelect.querySelectorAll('option').forEach(option => { option.disabled = false; });
    updateTotal();
  });

  document.addEventListener('click', event => {
    const cancel = event.target.closest('[data-cancel-booking]');
    if (!cancel) return;
    const booking = bookings.find(item => item.id === cancel.dataset.cancelBooking);
    bookings = bookings.filter(item => item.id !== cancel.dataset.cancelBooking);
    persistBookings();
    window.Citra?.showToast(`${titles[booking?.experience] || 'Booking'} cancelled.`);
  });

  const faqItems = [...document.querySelectorAll('.faq-item')];
  function setFaq(item, isOpen) {
    const button = item.querySelector('h3 button');
    const answer = item.querySelector('.faq-answer');
    button.setAttribute('aria-expanded', String(isOpen));
    answer.hidden = !isOpen;
    item.querySelector('.faq-icon').textContent = isOpen ? '×' : '+';
  }
  document.querySelectorAll('.faq-item h3 button').forEach(button => button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const next = button.getAttribute('aria-expanded') !== 'true';
    faqItems.forEach(entry => setFaq(entry, entry === item && next));
    document.querySelector('[data-faq-all]').setAttribute('aria-expanded', 'false');
    document.querySelector('[data-faq-all]').textContent = 'Open all';
  }));
  document.querySelector('[data-faq-all]').addEventListener('click', event => {
    const opening = event.currentTarget.getAttribute('aria-expanded') !== 'true';
    faqItems.forEach(item => setFaq(item, opening));
    event.currentTarget.setAttribute('aria-expanded', String(opening));
    event.currentTarget.textContent = opening ? 'Close all' : 'Open all';
  });

  setOpeningStatus();
  updateTimeAvailability();
  updateTotal();
  renderBookings();
  window.setInterval(setOpeningStatus, 60_000);
})();
