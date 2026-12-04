/* Talks and Press: keep the year links at hand while scrolling.
   Wide screens: the side links stay in view and the current year is highlighted.
   Small screens: a "Jump to" menu sticks to the top of the screen. */
(function () {
  var nav = document.getElementById('jump');
  var bar = document.getElementById('jump-bar');
  if (!nav) return;
  var links = nav.querySelectorAll('a');
  var select = bar && bar.querySelector('select');

  if (select) {
    for (var i = 0; i < links.length; i++) {
      var opt = document.createElement('option');
      opt.value = links[i].getAttribute('href').slice(1);
      opt.textContent = links[i].textContent;
      select.appendChild(opt);
    }
    select.addEventListener('change', function () {
      var target = this.value && document.getElementById(this.value);
      if (target) target.scrollIntoView();
    });
    bar.hidden = false;
  }

  function setActive(id) {
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === '#' + id) { links[i].setAttribute('aria-current', 'true'); }
      else { links[i].removeAttribute('aria-current'); }
    }
    if (select) select.value = id;
  }

  // Which group is "current": the last one whose heading has reached the top of the screen.
  // At the very bottom of the page the last groups can be too short to get there, so the
  // one the reader clicked wins, or else the last group.
  var pinned = null, ticking = false;
  function currentId(headings) {
    var active = null;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= 130) active = headings[i].id;
    }
    var atBottom = window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 4;
    if (atBottom && headings.length) {
      var ids = Array.prototype.map.call(headings, function (h) { return h.id; });
      active = pinned && ids.indexOf(pinned) !== -1 ? pinned : ids[ids.length - 1];
    }
    return active;
  }
  function onScroll(fn) {
    function run() { ticking = false; fn(); }
    function queue() { if (!ticking) { ticking = true; (window.requestAnimationFrame || setTimeout)(run); } }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    // a click on a link pins that group; scrolling by hand lets go of it
    ['wheel', 'touchmove', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, function () { pinned = null; }, { passive: true });
    });
  }

  var headings = document.querySelectorAll('.pub-group[aria-labelledby] > .pub-group__title, .pub-group[aria-labelledby] > h2');
  function update() { var id = currentId(headings) || (headings[0] && headings[0].id); if (id) setActive(id); }
  nav.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    pinned = a.getAttribute('href').slice(1);
    setActive(pinned);
  });
  if (select) select.addEventListener('change', function () { pinned = this.value || null; });
  onScroll(update);
  update();
})();
