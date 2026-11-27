(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sizeBtn = $('[data-size]');

  /* ---------- two doors: "for a parent" / "for me" ---------- */
  var autoBig = false;
  function setDoor(who, fromUser) {
    document.body.dataset.audience = who;
    $$('[data-door]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.door === who)); });
    $$('[data-for]').forEach(function (el) { el.hidden = el.dataset.for !== who; });
    var big = document.documentElement.classList.contains('bigger');
    if (fromUser && sizeBtn) {
      if (who === 'me' && !big) { sizeBtn.click(); autoBig = true; }
      else if (who === 'family' && big && autoBig) { sizeBtn.click(); autoBig = false; }
    }
    if (fromUser && history.replaceState) {
      var u = new URL(location.href);
      if (who === 'me') u.searchParams.set('for', 'me'); else u.searchParams.delete('for');
      history.replaceState(null, '', u);
    }
  }
  $$('[data-door]').forEach(function (b) { b.addEventListener('click', function () { setDoor(b.dataset.door, true); }); });
  if (sizeBtn) sizeBtn.addEventListener('click', function (e) { if (e.isTrusted) autoBig = false; });
  setDoor(new URLSearchParams(location.search).get('for') === 'me' ? 'me' : 'family', false);

  /* ---------- the clickable demo ---------- */
  var screen = $('#demo-screen');
  var TOTAL = 6214, timer = null;
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  function row(kind, mark, title, sub) {
    return '<div class="d-row"><span class="d-light ' + kind + '" aria-hidden="true">' + mark + '</span><div><b>' + title + '</b><span class="sub">' + sub + '</span></div></div>';
  }
  var screens = {
    glance: function () {
      return '<h3>Here\'s how your computer is doing</h3>' +
        row('warn', '!', fmt(TOTAL) + ' photos aren\'t backed up yet', 'Plug in your backup drive and I\'ll copy them.') +
        row('ok', '✓', 'Your computer has plenty of room', 'It\'s 62% full.') +
        row('off', '–', 'Your backup drive isn\'t plugged in', 'It\'s called “Home Backup”.') +
        '<div class="d-actions"><button class="d-btn primary" data-go="arrived">Plug in the backup drive</button></div>' +
        '<span class="d-hint">Try it: this pretends to plug the drive in</span>';
    },
    arrived: function () {
      return '<p class="d-eyebrow">Your backup drive is plugged in</p><h3>Hello! “Home Backup” is plugged in. What would you like to do?</h3>' +
        '<button class="d-choice" data-go="ask"><b>Back up my photos</b><span>' + fmt(TOTAL) + ' aren\'t on the drive yet.</span></button>' +
        '<button class="d-choice" data-go="room"><b>Make room on this computer</b><span>Move old files you don\'t use to the drive.</span></button>' +
        '<button class="d-choice" data-go="glance"><b>Not today</b><span>Nothing will be copied.</span></button>';
    },
    room: function () {
      return '<p class="d-eyebrow">Make room</p><h3>This computer has plenty of room already.</h3><p>In the real app, this would ask which old files to move, one question at a time, with Undo at the end.</p>' +
        '<div class="d-actions"><button class="d-btn primary" data-go="ask">Back up the photos instead</button><button class="d-btn" data-go="glance">Start again</button></div>';
    },
    ask: function () {
      return '<p class="d-eyebrow">Question 1 of 1</p><h3>Copy ' + fmt(TOTAL) + ' photos to “Home Backup”?</h3><p>They stay on this computer too. Every copy is checked. Takes about 20 minutes.</p>' +
        '<div class="d-actions"><button class="d-btn primary" data-go="working">Yes, copy them</button><button class="d-btn" data-go="glance">Not today</button></div>';
    },
    working: function () {
      return '<p class="d-eyebrow">Backing up your photos</p><h3>Copying and checking…</h3><div class="d-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + TOTAL + '" aria-valuenow="0" aria-label="Photos copied"><i></i></div>' +
        '<p class="d-count">0 of ' + fmt(TOTAL) + ' copied and checked</p><p>You can keep using the computer. (Sped up for this demo.)</p>' +
        '<div class="d-actions"><button class="d-btn" data-go="stopped">Stop safely</button></div>';
    },
    stopped: function () {
      return '<p class="d-eyebrow">Stopped safely</p><h3>Stopped. Nothing was lost.</h3><p>The photos copied so far are kept and checked. Next time, it carries on where it left off.</p>' +
        '<div class="d-actions"><button class="d-btn primary" data-go="glance">Start again</button></div>';
    },
    done: function () {
      return '<div class="d-tick" aria-hidden="true">✓</div><h3>Done! All ' + fmt(TOTAL) + ' photos are backed up.</h3><p>Every copy was read back and checked. You can unplug the drive when its light stops blinking.</p>' +
        '<div class="d-actions"><button class="d-btn primary" data-go="safe">Finish</button><button class="d-btn" data-go="update">See what Sarah gets</button></div>';
    },
    safe: function () {
      return '<h3>Here\'s how your computer is doing</h3>' +
        row('ok', '✓', 'All ' + fmt(TOTAL) + ' photos are backed up', 'Last backup: just now.') +
        row('ok', '✓', 'Your computer has plenty of room', 'It\'s 62% full.') +
        row('ok', '✓', 'Your backup drive “Home Backup” is plugged in', 'It has plenty of room.') +
        '<p style="margin-top:14px"><b>Need a hand? Call Sarah: 07700 900123</b></p>' +
        '<div class="d-actions"><button class="d-btn" data-go="update">Send Sarah an update</button><button class="d-btn" data-go="glance">Try again from the start</button></div>';
    },
    update: function () {
      return '<p class="d-eyebrow">Send Sarah an update</p><h3>Here\'s what Sarah will see:</h3><div class="d-mail">Hi Sarah, here\'s how my computer is doing:<ul><li>Photos: all ' + fmt(TOTAL) + ' are backed up (last backup today).</li><li>The computer is 62% full.</li><li>Backup drive “Home Backup”: plugged in, 31% full.</li></ul>(Sent from Keepwell. It only contains these numbers, no photos or file names.)</div>' +
        '<div class="d-actions"><button class="d-btn primary" data-fake>Email it to Sarah</button><button class="d-btn" data-go="glance">Start again</button></div><p class="d-msg"></p>';
    }
  };
  function show(name) {
    clearInterval(timer);
    screen.innerHTML = screens[name]();
    var h = $('h3', screen);
    if (h && show.started) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    show.started = true;
    if (name === 'working') run();
  }
  function run() {
    var done = 0, bar = $('.d-bar', screen), fill = $('.d-bar i', screen), count = $('.d-count', screen);
    timer = setInterval(function () {
      done = Math.min(TOTAL, done + 157 + Math.floor(Math.random() * 60));
      fill.style.width = (done / TOTAL * 100) + '%';
      bar.setAttribute('aria-valuenow', String(done));
      count.textContent = fmt(done) + ' of ' + fmt(TOTAL) + ' copied and checked';
      if (done >= TOTAL) { clearInterval(timer); setTimeout(function () { show('done'); }, 450); }
    }, 90);
  }
  if (screen) {
    screen.addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]');
      if (go) { show(go.dataset.go); return; }
      if (e.target.closest('[data-fake]')) {
        $('.d-msg', screen).innerHTML = '<span class="d-note">In the real app, this opens their email with the message ready. They press Send.</span>';
      }
    });
    show('glance');
  }

  /* ---------- read this page aloud ---------- */
  var readBtn = $('[data-read]');
  var synth = window.speechSynthesis;
  if (readBtn && !synth) readBtn.hidden = true;
  var reading = false, current = null;
  function visible(el) { return el.offsetParent !== null && !el.closest('[hidden],dialog,.demo,.compare,.signup form'); }
  function stopReading() {
    reading = false; synth.cancel();
    if (current) current.classList.remove('reading');
    readBtn.setAttribute('aria-pressed', 'false');
    readBtn.lastChild.textContent = ' Read to me';
  }
  function readFrom(list, i) {
    if (!reading || i >= list.length) { stopReading(); return; }
    var el = list[i];
    if (current) current.classList.remove('reading');
    current = el; el.classList.add('reading');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    var u = new SpeechSynthesisUtterance(el.innerText.replace(/\s+/g, ' ').trim());
    u.rate = 0.92; u.lang = 'en-GB';
    u.onend = function () { readFrom(list, i + 1); };
    u.onerror = function () { stopReading(); };
    synth.speak(u);
  }
  if (readBtn && synth) readBtn.addEventListener('click', function () {
    if (reading) { stopReading(); return; }
    var list = $$('main h1, main h2, main h3, main .intro, main p, main li, main summary').filter(function (el) {
      return visible(el) && !el.querySelector('h1,h2,h3,p,li') && el.innerText.trim().length > 1;
    });
    reading = true;
    readBtn.setAttribute('aria-pressed', 'true');
    readBtn.lastChild.textContent = ' Stop reading';
    readFrom(list, 0);
  });

  /* ---------- sign-up form ---------- */
  var form = $('[data-signup]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('.form-msg', form), email = form.email.value.trim();
    msg.className = 'form-msg';
    if (form.company.value) return;                       // filled in by a robot
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.classList.add('err'); msg.textContent = 'Please check the email address. It should look like name@example.com.'; form.email.focus(); return; }
    var endpoint = window.KEEPWELL_FORM_ENDPOINT;
    if (!endpoint) { msg.textContent = 'Sign-ups aren\'t open yet: this page is a preview. Nothing was saved. Please check back soon.'; return; }
    var btn = $('button[type=submit]', form); btn.disabled = true; msg.textContent = 'Sending…';
    fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ email: email, beta: form.beta.checked ? 'yes' : 'no', gift: form.gift.checked ? 'yes' : 'no', audience: document.body.dataset.audience })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      msg.classList.add('ok'); msg.textContent = 'Thank you! We\'ll email you once, when Keepwell is ready.'; form.reset();
    }).catch(function () {
      msg.classList.add('err'); msg.textContent = 'Sorry, that didn\'t go through. Please try again in a minute.';
    }).then(function () { btn.disabled = false; });
  });
})();
