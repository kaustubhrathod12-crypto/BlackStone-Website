(function () {
  var restaurantWhatsAppNumber = '918983792701';
  var form = document.getElementById('book-form');
  if (!form) return;

  var fields = {
    name: document.getElementById('b-name'),
    phone: document.getElementById('b-phone'),
    date: document.getElementById('b-date'),
    time: document.getElementById('b-time'),
    guests: document.getElementById('b-guests'),
    seating: document.getElementById('b-seating'),
    notes: document.getElementById('b-notes')
  };
  var errors = {
    name: document.getElementById('e-name'),
    phone: document.getElementById('e-phone'),
    date: document.getElementById('e-date'),
    time: document.getElementById('e-time'),
    guests: document.getElementById('e-guests')
  };
  var guestHint = document.getElementById('guest-hint');
  var result = document.getElementById('book-result');

  if (Object.keys(fields).some(function (key) { return !fields[key]; }) ||
      Object.keys(errors).some(function (key) { return !errors[key]; }) ||
      !guestHint || !result) return;

  function localDateValue(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  fields.date.min = localDateValue(new Date());

  function showError(fieldName, message) {
    var field = fields[fieldName];
    var error = errors[fieldName];
    error.textContent = message;
    error.hidden = false;
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
  }

  function clearError(fieldName) {
    var field = fields[fieldName];
    var error = errors[fieldName];
    error.textContent = '';
    error.hidden = true;
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }

  function validate() {
    var valid = true;
    var firstInvalid = null;
    var name = fields.name.value.trim();
    var phoneDigits = fields.phone.value.replace(/\D/g, '');
    var date = fields.date.value;
    var time = fields.time.value;
    var guests = fields.guests.value;

    Object.keys(errors).forEach(clearError);

    function fail(fieldName, message) {
      showError(fieldName, message);
      if (!firstInvalid) firstInvalid = fields[fieldName];
      valid = false;
    }

    if (!name) fail('name', 'Please enter your name.');
    else if (name.length > 80) fail('name', 'Please keep your name under 80 characters.');

    if (phoneDigits.length === 12 && phoneDigits.indexOf('91') === 0) {
      phoneDigits = phoneDigits.slice(2);
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      fail('phone', 'Enter a valid 10-digit Indian mobile number.');
    }

    if (!date) fail('date', 'Please choose a date.');
    else if (date < localDateValue(new Date())) fail('date', 'Choose today or a future date.');

    if (!time) fail('time', 'Please choose a preferred time.');
    else if (time >= '23:00') fail('time', 'Choose a time before 11 PM.');

    if (!guests) fail('guests', 'Please choose the number of guests.');

    if (firstInvalid) firstInvalid.focus();
    return valid;
  }

  function updateGuestHint() {
    if (fields.guests.value === '13+') {
      guestHint.textContent = 'For groups of 13 or more, please call ahead so we can plan the space.';
      guestHint.hidden = false;
    } else {
      guestHint.textContent = '';
      guestHint.hidden = true;
    }
  }

  function formattedDate(value) {
    var date = new Date(value + 'T12:00:00');
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  }

  function addWhatsAppRequest() {
    var message = [
      'Hello Blackstone, I would like to request a table.',
      'Name: ' + fields.name.value.trim(),
      'Phone: ' + fields.phone.value.trim(),
      'Date: ' + formattedDate(fields.date.value),
      'Preferred time: ' + fields.time.value,
      'Guests: ' + fields.guests.value,
      'Seating: ' + fields.seating.value,
      fields.notes.value.trim() ? 'Notes: ' + fields.notes.value.trim() : ''
    ].filter(Boolean).join('\n');
    var url = 'https://wa.me/' + restaurantWhatsAppNumber + '?text=' + encodeURIComponent(message);
    var link = document.createElement('a');

    result.textContent = 'Opening WhatsApp with your booking details. Review the message and tap Send. If it does not open, ';
    link.href = url;
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open WhatsApp';
    result.appendChild(link);
    result.hidden = false;
    window.location.assign(url);
  }

  Object.keys(errors).forEach(function (fieldName) {
    fields[fieldName].addEventListener('input', function () { clearError(fieldName); });
    fields[fieldName].addEventListener('change', function () { clearError(fieldName); });
  });

  fields.guests.addEventListener('change', updateGuestHint);

  form.addEventListener('input', function () {
    result.hidden = true;
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    result.hidden = true;
    if (!validate()) return;
    addWhatsAppRequest();
  });
})();