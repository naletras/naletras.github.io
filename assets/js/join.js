/* Join page: the visitor picks a route (PhD, visit, postdoc, internship) and sees only
   that section; a button copies the email subject line.
   The page works without this script: every section shows and the choices are hidden. */
(function () {
  var box = document.getElementById('routes');
  var prose = document.querySelector('.body.prose');
  if (!box || !prose) return;
  var buttons = Array.prototype.slice.call(box.querySelectorAll('button[data-route]'));
  var sections = {};

  // Wrap each section (its heading and everything up to the next heading) so it can be shown alone.
  buttons.forEach(function (btn) {
    var id = btn.getAttribute('data-route');
    var h = document.getElementById(id);
    if (!h || h.parentNode !== prose) return;
    var wrap = document.createElement('section');
    wrap.className = 'route';
    wrap.setAttribute('aria-labelledby', id);
    prose.insertBefore(wrap, h);
    var node = h;
    while (node && !(node !== h && node.nodeType === 1 && node.tagName === 'H2')) {
      var next = node.nextSibling;
      wrap.appendChild(node);
      node = next;
    }
    sections[id] = wrap;
  });

  function pick(id, updateAddress) {
    if (!sections[id]) return;
    buttons.forEach(function (btn) {
      var r = btn.getAttribute('data-route');
      btn.setAttribute('aria-pressed', r === id ? 'true' : 'false');
      if (sections[r]) sections[r].classList.toggle('route--off', r !== id);
    });
    if (updateAddress && window.history && history.replaceState) history.replaceState(null, '', '#' + id);
  }
  function fromAddress() {
    var id = decodeURIComponent((location.hash || '').slice(1));
    return sections[id] ? id : null;
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () { pick(btn.getAttribute('data-route'), true); });
  });
  window.addEventListener('hashchange', function () { var id = fromAddress(); if (id) pick(id, false); });
  document.documentElement.classList.add('routes-on');
  var first = buttons.length ? buttons[0].getAttribute('data-route') : null;
  pick(fromAddress() || first, false);

  // Copy the subject line.
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else { fallback(text, done); }
  }
  function fallback(text, done) {
    var area = document.createElement('textarea');
    area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.appendChild(area); area.select();
    try { if (document.execCommand('copy')) done(); } catch (e) {}
    document.body.removeChild(area);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.subject__copy'), function (btn) {
    var label = btn.querySelector('span'), idle = label.textContent, timer;
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-subject'), function () {
        label.textContent = btn.getAttribute('data-copied');
        clearTimeout(timer);
        timer = setTimeout(function () { label.textContent = idle; }, 2500);
      });
    });
  });
})();
