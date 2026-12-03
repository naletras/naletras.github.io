/* Publications page: sort by year or by type, filter by a search term, and
   keep the year/type navigation at hand while scrolling.
   Without JavaScript the page shows the full list by year. */
(function () {
  var tools = document.getElementById('pub-tools');
  if (!tools) return;
  var views = { year: document.getElementById('pub-by-year'), type: document.getElementById('pub-by-type') };
  var jumps = { year: document.getElementById('jump-year'), type: document.getElementById('jump-type') };
  var buttons = document.querySelectorAll('[data-sort]');
  var input = document.getElementById('pub-q');
  var status = document.getElementById('pub-status');
  var empty = document.getElementById('pub-empty');
  var bar = document.getElementById('pub-bar');
  var select = document.getElementById('pub-jump');
  var current = 'year';
  var observer = null;

  // Counts are worded in the page's language (English or Greek): the text comes from the page.
  var text = tools.dataset;
  function plural(n, one, many) { return n === 1 ? one : many.replace('%N%', n); }
  function papers(n) { return plural(n, text.one || '1 paper', text.many || '%N% papers'); }

  function visibleGroups() {
    return Array.prototype.filter.call(views[current].querySelectorAll('.pub-group'), function (g) { return !g.hidden; });
  }

  // Mark the group currently at the top of the screen, in the side links and the phone menu.
  function setActive(id) {
    var links = jumps[current].querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === '#' + id) { links[i].setAttribute('aria-current', 'true'); }
      else { links[i].removeAttribute('aria-current'); }
    }
    if (select) select.value = id || '';
  }

  function watch() {
    if (observer) observer.disconnect();
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.querySelector('.pub-group__title').id);
      });
    }, { rootMargin: '-80px 0px -75% 0px' });
    visibleGroups().forEach(function (g) { observer.observe(g); });
  }

  function fillSelect() {
    if (!select) return;
    select.length = 1;
    visibleGroups().forEach(function (g) {
      var h = g.querySelector('.pub-group__title');
      var opt = document.createElement('option');
      opt.value = h.id;
      opt.textContent = h.firstChild.textContent.trim();
      select.appendChild(opt);
    });
  }

  function filter() {
    var needle = input.value.trim().toLowerCase();
    var total = 0;
    var groups = views[current].querySelectorAll('.pub-group');
    for (var g = 0; g < groups.length; g++) {
      var items = groups[g].querySelectorAll('.pub');
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var ok = !needle || items[i].getAttribute('data-search').indexOf(needle) !== -1;
        items[i].hidden = !ok;
        if (ok) shown++;
      }
      groups[g].hidden = shown === 0;
      var count = groups[g].querySelector('.pub-group__count');
      if (count) count.textContent = papers(shown);
      total += shown;
    }
    empty.hidden = total > 0;
    jumps[current].hidden = !!needle;
    status.textContent = needle ? plural(total, text.matchOne || '1 paper matches', text.matchMany || '%N% papers match') : '';
    fillSelect();
    watch();
  }

  function apply(sort, updateUrl) {
    if (!views[sort]) sort = 'year';
    current = sort;
    Object.keys(views).forEach(function (k) {
      views[k].hidden = k !== sort;
      jumps[k].hidden = k !== sort;
    });
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-sort') === sort ? 'true' : 'false');
    }
    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      if (sort === 'year') { url.searchParams.delete('sort'); } else { url.searchParams.set('sort', sort); }
      url.hash = '';
      history.replaceState(null, '', url.toString());
    }
    filter();
  }

  var params = new URLSearchParams(window.location.search);
  var initial = params.get('sort') || (window.location.hash.indexOf('#t-') === 0 ? 'type' : 'year');
  tools.hidden = false;
  if (bar) bar.hidden = false;
  apply(initial, false);

  for (var b = 0; b < buttons.length; b++) {
    buttons[b].addEventListener('click', function () {
      var top = views[current].getBoundingClientRect().top < 0;
      apply(this.getAttribute('data-sort'), true);
      // After switching while scrolled down, start the new list from its top.
      if (top) views[current].scrollIntoView();
    });
  }
  input.addEventListener('input', filter);
  if (select) {
    select.addEventListener('change', function () {
      var target = this.value && document.getElementById(this.value);
      if (target) target.scrollIntoView();
    });
  }
})();
