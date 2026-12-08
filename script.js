const form = document.querySelector('#appointment-form');
const errorBox = document.querySelector('#form-error');
const confirmation = document.querySelector('#confirmation');
const dateInput = document.querySelector('#appointment-date');
const timeInput = document.querySelector('#appointment-time');
const editableFields = [...form.querySelectorAll('input, select')];

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function updateMinimumDate() {
  dateInput.min = localDateString(new Date());
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = '';
  editableFields.forEach(field => field.removeAttribute('aria-invalid'));
}

function showError(message, fields = []) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  editableFields.forEach(field => field.removeAttribute('aria-invalid'));
  fields.forEach(field => field.setAttribute('aria-invalid', 'true'));
  fields[0]?.focus();
}

function formatAppointment(dateValue, timeValue) {
  const appointment = new Date(`${dateValue}T${timeValue}`);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: 'numeric', minute: '2-digit'
  }).format(appointment);
}

updateMinimumDate();
dateInput.addEventListener('focus', updateMinimumDate);
editableFields.forEach(field => field.addEventListener('input', clearError));
editableFields.filter(field => field.tagName === 'SELECT').forEach(field => field.addEventListener('change', clearError));

form.addEventListener('submit', event => {
  event.preventDefault();
  clearError();

  const missing = editableFields.filter(field => !field.value.trim());
  if (missing.length) {
    showError('Please complete all required fields before requesting your appointment.', missing);
    return;
  }

  const appointment = new Date(`${dateInput.value}T${timeInput.value}`);
  if (Number.isNaN(appointment.getTime()) || appointment <= new Date()) {
    showError('Choose a future date and time for your appointment. Your other entries are still here.', [dateInput, timeInput]);
    return;
  }

  const values = new FormData(form);
  document.querySelector('#confirm-name').textContent = values.get('fullName').trim();
  document.querySelector('#confirm-barber').textContent = values.get('barber');
  document.querySelector('#confirm-service').textContent = values.get('service');
  document.querySelector('#confirm-datetime').textContent = formatAppointment(values.get('appointmentDate'), values.get('appointmentTime'));
  document.querySelector('#confirm-phone').textContent = values.get('phone').trim();
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.focus();
});

document.querySelector('#edit-request').addEventListener('click', () => {
  confirmation.hidden = true;
  form.hidden = false;
  document.querySelector('#booking-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
  document.querySelector('#full-name').focus({ preventScroll: true });
});
