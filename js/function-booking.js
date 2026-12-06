(function () {
  var form = document.getElementById('function-form');
  if (!form) return;

  var dateField = document.getElementById('f-date');
  var result = document.getElementById('function-result');
  var phoneField = document.getElementById('f-phone');
  var whatsappNumber = '918983792701';

  function localDateValue(date) {
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
  }

  dateField.min = localDateValue(new Date());

  function formattedDate(value) {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(value + 'T12:00:00'));
  }

  phoneField.addEventListener('input', function () {
    phoneField.setCustomValidity('');
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    result.hidden = true;

    var phone = phoneField.value.trim();
    var phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length === 12 && phoneDigits.indexOf('91') === 0) {
      phoneDigits = phoneDigits.slice(2);
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      phoneField.setCustomValidity('Enter a valid 10-digit Indian mobile number.');
    } else {
      phoneField.setCustomValidity('');
    }

    if (!form.reportValidity()) return;

    var message = [
      'Hello Blackstone, I would like to enquire about booking the restaurant for a function.',
      'Name: ' + document.getElementById('f-name').value.trim(),
      'Phone: ' + phone,
      'Preferred date: ' + formattedDate(dateField.value),
      'Expected guests: ' + document.getElementById('f-guests').value,
      'Occasion: ' + document.getElementById('f-occasion').value,
      'Preferred space: ' + document.getElementById('f-space').value,
      document.getElementById('f-notes').value.trim()
        ? 'Menu ideas/details: ' + document.getElementById('f-notes').value.trim()
        : ''
    ].filter(Boolean).join('\n');

    var url = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message);
    result.textContent = 'Opening WhatsApp with your function enquiry. Review the message and tap Send. If it does not open, ';
    var link = document.createElement('a');
    link.href = url;
    link.rel = 'noopener noreferrer';
    link.textContent = 'open WhatsApp';
    result.appendChild(link);
    result.hidden = false;
    window.location.assign(url);
  });
})();
