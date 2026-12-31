(function () {
  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduceMotion = !!(mq && mq.matches);

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function apply(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) { try { localStorage.setItem('ay-theme', theme); } catch (e) {} }
    if (toggle) toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }

  if (!root.getAttribute('data-theme')) {
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    apply(prefersDark ? 'dark' : 'light', false);
  }
  if (toggle) {
    toggle.setAttribute('aria-pressed', currentTheme() === 'dark' ? 'true' : 'false');
    toggle.addEventListener('click', function () {
      apply(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  var header = document.querySelector('.site-header');
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  onScrollHeader();
  window.addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- images: reserved space, shimmer while loading, fade in, text if they fail ---------- */

  Array.prototype.forEach.call(document.querySelectorAll('main img, .site-header img'), function (img) {
    var box = img.parentNode;
    if (!box || !box.classList) return;

    function done() {
      img.classList.add('is-loaded');
      box.classList.remove('is-loading');
    }
    function fail() {
      box.classList.remove('is-loading');
      box.classList.add('is-failed');
      var text = img.getAttribute('data-fallback') || img.getAttribute('alt') || '';
      img.style.display = 'none';
      if (!text || box.querySelector('.img-fallback')) return;
      var span = document.createElement('span');
      span.className = 'img-fallback';
      span.textContent = text;
      box.appendChild(span);
    }

    if (img.complete) {
      if (img.naturalWidth) { done(); } else { fail(); }
      return;
    }
    box.classList.add('is-loading');
    img.addEventListener('load', done);
    img.addEventListener('error', fail);
  });

  /* ---------- opening a tab: progress bar, then the page ---------- */

  function isInternalLink(a) {
    var href = a.getAttribute('href') || '';
    return /^[A-Za-z0-9._-]+\.html(#.*)?$/.test(href);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    if (!isInternalLink(a)) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    document.body.classList.add('is-leaving');
    /* if the navigation never happens, the page must not stay faded */
    window.setTimeout(function () { document.body.classList.remove('is-leaving'); }, 1400);
    window.setTimeout(function () { window.location.href = href; }, reduceMotion ? 90 : 240);
  });

  window.addEventListener('pageshow', function () {
    document.body.classList.remove('is-leaving');
  });

  /* ---------- reveal on scroll, one after another ---------- */

  var targets = Array.prototype.slice.call(document.querySelectorAll(
    'main .hero > .wrap > *, main .page-head .wrap > *, .sec-head > *, ' +
    '.col-label > *, .col-body > *, .work-item, .entry, .cert-card, .cert-list a, ' +
    '.cv-page, .about-photo, .about-side-note'
  ));
  if (!targets.length) return;

  root.classList.add(reduceMotion ? 'js-fade' : 'js-anim');
  Array.prototype.forEach.call(targets, function (el) { el.classList.add('reveal'); });

  var queue = [];
  var seen = [];
  var timer = null;

  function pump() {
    if (timer || !queue.length) return;
    var el = queue.shift();
    el.classList.add('is-in');
    if (reduceMotion) { pump(); return; }
    var step = queue.length > 8 ? 40 : 80;
    timer = window.setTimeout(function () { timer = null; pump(); }, step);
  }

  function scan() {
    var vh = window.innerHeight;
    var found = [];
    for (var i = 0; i < targets.length; i++) {
      if (seen[i]) continue;
      var b = targets[i].getBoundingClientRect();
      if (b.top < vh * 0.96 && b.bottom > 0) { seen[i] = true; found.push(i); }
    }
    if (!found.length) return;
    found.sort(function (a, b) { return a - b; });
    found.forEach(function (i) { queue.push(targets[i]); });
    pump();
  }

  /* whatever is on screen at the end of all this is shown, full stop */
  function settle() {
    for (var i = 0; i < targets.length; i++) {
      if (targets[i].classList.contains('is-in')) continue;
      var b = targets[i].getBoundingClientRect();
      if (b.top < window.innerHeight) targets[i].classList.add('is-in');
    }
  }

  window.addEventListener('scroll', scan, { passive: true });
  window.addEventListener('resize', scan);
  window.addEventListener('load', scan);
  window.addEventListener('pageshow', function () { scan(); settle(); });
  document.addEventListener('visibilitychange', function () { scan(); settle(); });

  /* let the hidden state paint once, then bring the first blocks in */
  requestAnimationFrame(function () {
    requestAnimationFrame(scan);
  });
  window.setTimeout(scan, 400);
  window.setTimeout(settle, 1800);
  window.setTimeout(settle, 3000);
})();

/* ---------- extra animations (fx) ---------- */
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* stagger order */
  all('.chips, .points, .stat-row').forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (el, i) { el.style.setProperty('--i', i); });
  });

  /* headline appears word by word */
  var h1 = document.querySelector('main h1');
  if (h1 && !calm) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute('aria-label', words.join(' '));
    h1.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'fx-word'; s.textContent = w;
      s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i);
      h1.appendChild(s); h1.appendChild(document.createTextNode(' '));
    });
  }

  /* reading progress and back-to-top */
  var bar = document.createElement('div'); bar.className = 'fx-bar';
  var top = document.createElement('button'); top.className = 'fx-top'; top.type = 'button';
  top.textContent = '↑'; top.setAttribute('aria-label', 'Back to top');
  document.body.appendChild(bar); document.body.appendChild(top);
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
  function update() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ')';
    top.classList.toggle('on', window.scrollY > 500);
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();

  /* soft light that follows the pointer on cards */
  all('.work-item, .cert-card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
    card.addEventListener('pointerleave', function () { card.style.setProperty('--mx', '-999px'); });
  });
})();
