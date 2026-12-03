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

  if (!('IntersectionObserver' in window)) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) setActive(e.target.getAttribute('aria-labelledby'));
    });
  }, { rootMargin: '-80px 0px -75% 0px' });
  var groups = document.querySelectorAll('.pub-group[aria-labelledby]');
  for (var g = 0; g < groups.length; g++) observer.observe(groups[g]);
})();
