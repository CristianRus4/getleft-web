// Application form on /creators. Applications go through Left's support message service, one
// message per application, and are answered by email.
//
// The success message shows only after the service confirms it has the application. If it can't,
// the answers stay on the page and the visitor can retry or email them instead.
(function () {
  'use strict';

  var ENDPOINT = 'https://us-central1-left-app-4ebe8.cloudfunctions.net/supportChatSend';
  var INBOX = 'info@getleft.app';
  var MAX_TEXT = 2000; // the service's limit
  var TEAM_NOTE = '\n\nAnswer by email. A reply here does not reach them.';
  var TIMEOUT_MS = 60000;

  var form = document.getElementById('cr-form');
  if (!form) return;
  var submit = document.getElementById('cr-submit');
  var alertBox = document.getElementById('cr-alert');
  var done = document.getElementById('cr-done');
  var device = document.getElementById('cr-device');
  var deviceNote = document.getElementById('cr-device-note');
  var sending = false;

  function hex(bytes) {
    return Array.prototype.map.call(bytes, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function uuid() {
    var b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = hex(b);
    return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
  }
  function secret() {
    var b = crypto.getRandomValues(new Uint8Array(32));
    return btoa(String.fromCharCode.apply(null, b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  // One chat per visit. A retry with the same answers reuses the message id, which the service
  // treats as the same message, so a slow connection never creates a duplicate.
  var chat = { chatId: uuid(), secret: secret() };
  var lastText = null;
  var lastMessageId = null;

  function value(name) {
    var field = form.elements[name];
    return field ? String(field.value || '').trim() : '';
  }
  function checked(name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (input) { return input.value; });
  }

  function postUrl() {
    var raw = value('post');
    if (!raw) return null;
    try {
      var url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : 'https://' + raw);
      if (!/^https?:$/.test(url.protocol) || url.hostname.indexOf('.') < 1) return null;
      return url.href.length <= 400 ? url.href : null;
    } catch (e) { return null; }
  }

  // ───────── Validation ─────────

  var RULES = [
    ['cr-name', function () { return value('name') ? '' : 'Add your name.'; }],
    ['cr-email', function () {
      if (!value('email')) return 'Add your email address.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value('email')) ? '' : 'Check the email address, for example you@example.com.';
    }],
    ['cr-country', function () { return value('country') ? '' : 'Add your country.'; }],
    ['cr-device', function () { return value('device') ? '' : 'Choose your phone.'; }],
    ['cr-handle', function () { return value('handle') ? '' : 'Add the handle for your main channel.'; }],
    ['cr-niche', function () { return value('niche') ? '' : 'Choose a niche.'; }],
    ['cr-post', function () {
      if (!value('post')) return 'Add a link to a post.';
      return postUrl() ? '' : 'Check the link. It should look like https://…';
    }],
    ['cr-source', function () { return value('source') ? '' : 'Choose how you found us.'; }],
    ['cr-group', function () { return checked('group').length ? '' : 'Choose yes or no.'; }],
    ['cr-adult', function () { return form.elements.adult.checked ? '' : 'You need to be 18 or older to apply.'; }],
    ['cr-contact', function () { return form.elements.contact.checked ? '' : 'We need your OK to contact you about your application.'; }]
  ];

  function check(rule) {
    var field = document.getElementById(rule[0]);
    var error = document.getElementById(rule[0] + '-error');
    var message = rule[1]();
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return message ? field : null;
  }
  function recheck(event) {
    RULES.forEach(function (rule) {
      var field = document.getElementById(rule[0]);
      // Only clear or update an error that is already showing; never scold while typing.
      if (field.getAttribute('aria-invalid') === 'true' && field.contains(event.target)) check(rule);
    });
  }
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  function syncDevice() { deviceNote.hidden = device.value !== 'Android'; }
  device.addEventListener('change', syncDevice);

  // ───────── Sending ─────────

  function applicationText() {
    return [
      'CREATOR PROGRAM APPLICATION',
      '',
      'Name: ' + value('name'),
      'Email: ' + value('email'),
      'Country: ' + value('country'),
      'Phone: ' + value('device'),
      '',
      'Handle: ' + value('handle'),
      'Posts on: ' + (checked('channels').join(', ') || '-'),
      'Niche: ' + value('niche'),
      'Post: ' + postUrl(),
      '',
      'Likes about Left: ' + (value('why') || '-'),
      'Found us through: ' + value('source'),
      'WhatsApp group: ' + checked('group').join(''),
      '18 or older: yes · OK to contact: yes'
    ].join('\n');
  }

  function send(text) {
    if (text !== lastText) { lastText = text; lastMessageId = uuid(); }
    var id = lastMessageId;
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, TIMEOUT_MS);
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: {
        chatId: chat.chatId,
        secret: chat.secret,
        messageId: id,
        text: text.slice(0, MAX_TEXT - TEAM_NOTE.length) + TEAM_NOTE,
        context: { source: 'getleft.app/creators' }
      } }),
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    }).then(function (json) {
      if (!json || !json.result || !json.result.message || json.result.message.id !== id) throw new Error('not confirmed');
    }).finally(function () { clearTimeout(timer); });
  }

  function showFailure(text) {
    alertBox.textContent = '';
    alertBox.appendChild(document.createTextNode('Your application was not sent. Your answers are still here, so you can try again, or '));
    var link = document.createElement('a');
    link.href = 'mailto:' + INBOX + '?subject=' + encodeURIComponent('Left Creator Program application') + '&body=' + encodeURIComponent(text);
    link.textContent = 'send it by email';
    alertBox.appendChild(link);
    alertBox.appendChild(document.createTextNode(' to ' + INBOX + '.'));
    alertBox.hidden = false;
  }

  function showDone() {
    document.getElementById('cr-done-email').textContent = value('email');
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
    document.getElementById('apply').scrollIntoView();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) return;
    alertBox.hidden = true;
    var invalid = RULES.map(check).filter(Boolean);
    if (invalid.length) {
      var first = invalid[0];
      (first.matches('input, select') ? first : first.querySelector('input')).focus();
      return;
    }
    var text = applicationText();
    if (value('company_site')) { showFailure(text); return; } // filled only by bots

    sending = true;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    send(text).then(function () {
      showDone();
      // Repeating the same message is a no-op once it is delivered, and makes the service retry
      // the delivery if the first attempt stored it but could not notify the team.
      setTimeout(function () { send(text).catch(function () {}); }, 5000);
    }).catch(function () {
      showFailure(text);
    }).finally(function () {
      sending = false;
      submit.disabled = false;
      submit.textContent = 'Send application';
    });
  });

  syncDevice(); // a restored page can come back with Android chosen
  submit.disabled = false;
})();
