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

  // In page order: the first one that fails gets the focus.
  var RULES = [
    ['cr-post', function () {
      if (!value('post')) return 'Paste a link to one of your posts.';
      return postUrl() ? '' : 'That link does not look right. It should start with https://';
    }],
    ['cr-niche', function () { return value('niche') ? '' : 'Pick the closest topic.'; }],
    ['cr-handle', function () { return value('handle') ? '' : 'Tell us your username.'; }],
    ['cr-source', function () { return value('source') ? '' : 'Pick where you heard about Left.'; }],
    ['cr-device', function () { return value('device') ? '' : 'Pick iPhone or Android.'; }],
    ['cr-name', function () { return value('name') ? '' : 'Tell us your name.'; }],
    ['cr-email', function () {
      if (!value('email')) return 'We need an email address to reply to.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value('email')) ? '' : 'That address does not look complete.';
    }],
    ['cr-country', function () { return value('country') ? '' : 'Tell us your country.'; }],
    ['cr-group', function () { return checked('group').length ? '' : 'Pick one of the two.'; }],
    ['cr-contact', function () { return form.elements.contact.checked ? '' : 'Without this we can’t reply to you.'; }],
    ['cr-adult', function () { return form.elements.adult.checked ? '' : 'The program is for people aged 18 and over.'; }]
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
      'CREATOR APPLICATION',
      '',
      'Post: ' + postUrl(),
      'Topic: ' + value('niche'),
      'Platforms: ' + (checked('channels').join(', ') || '-'),
      'Username: ' + value('handle'),
      '',
      'Heard about Left: ' + value('source'),
      'Phone: ' + value('device'),
      'Why Left: ' + (value('why') || '-'),
      '',
      'Name: ' + value('name'),
      'Email: ' + value('email'),
      'Country: ' + value('country'),
      'WhatsApp group: ' + checked('group').join(''),
      'OK to contact: yes · 18 or older: yes'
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
    alertBox.appendChild(document.createTextNode('That didn’t go through. Nothing you wrote is lost: try once more, or '));
    var link = document.createElement('a');
    link.href = 'mailto:' + INBOX + '?subject=' + encodeURIComponent('Left creator application') + '&body=' + encodeURIComponent(text);
    link.textContent = 'email it';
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
      submit.textContent = 'Send it to us';
    });
  });

  syncDevice(); // a restored page can come back with Android chosen
  submit.disabled = false;
})();
