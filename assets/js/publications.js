/* Publications page: sort by year, type or venue, filter by a search term, and
   keep the year/type navigation at hand while scrolling.
   Without JavaScript the page shows the full list by year. */
(function () {
  var tools = document.getElementById('pub-tools');
  if (!tools) return;
  var views = { year: document.getElementById('pub-by-year'), type: document.getElementById('pub-by-type'), venue: document.getElementById('pub-by-venue') };
  var jumps = { year: document.getElementById('jump-year'), type: document.getElementById('jump-type'), venue: document.getElementById('jump-venue') };
  var buttons = document.querySelectorAll('[data-sort]');
  var input = document.getElementById('pub-q');
  var status = document.getElementById('pub-status');
  var empty = document.getElementById('pub-empty');
  var bar = document.getElementById('pub-bar');
  var select = document.getElementById('pub-jump');
  var current = 'year';

  // Counts are worded in the page's language (English or Greek): the text comes from the page.
  var text = tools.dataset;
  function plural(n, one, many) { return n === 1 ? one : many.replace('%N%', n); }
  function papers(n) { return plural(n, text.one || '1 paper', text.many || '%N% papers'); }

  // ---- By venue -------------------------------------------------------------
  // Built here from the by-year list. Each paper carries its venue family (ACL Findings
  // and ACL (demo) both belong to ACL) and its track (main, findings or demo).
  // Venues with one paper share an "Other venues" group; workshop papers share one too.
  function buildVenues() {
    var view = views.venue, nav = jumps.venue;
    if (!view || !nav || view.firstChild) return;
    var items = views.year.querySelectorAll('.pub');
    var byName = {}, order = [];
    for (var i = 0; i < items.length; i++) {
      var name = items[i].getAttribute('data-venue');
      if (!byName[name]) { byName[name] = []; order.push(name); }
      byName[name].push(items[i]);
    }
    var groups = [], other = [];
    order.forEach(function (name) {
      if (name === '__workshops') return;
      if (byName[name].length > 1) { groups.push({ name: name, label: name, items: byName[name] }); }
      else { other.push(byName[name][0]); }
    });
    groups.sort(function (a, b) { return b.items.length - a.items.length || a.label.localeCompare(b.label); });
    if (byName.__workshops) groups.push({ name: 'workshops', label: text.workshops || 'Workshops', items: byName.__workshops });
    if (other.length) {
      // keep the papers in the page's order (newest first)
      var all = Array.prototype.slice.call(items);
      other.sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); });
      groups.push({ name: 'other', label: text.other || 'Other venues', items: other });
    }
    var trackNames = { main: text.trackMain || 'Main', findings: text.trackFindings || 'Findings', demo: text.trackDemo || 'Demo' };
    groups.forEach(function (g) {
      var id = 'v-' + g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      var section = document.createElement('section');
      section.className = 'pub-group';
      section.setAttribute('aria-labelledby', id);
      var h = document.createElement('h2');
      h.className = 'pub-group__title';
      h.id = id;
      h.appendChild(document.createTextNode(g.label + ' '));
      var count = document.createElement('span');
      count.className = 'pub-group__count';
      h.appendChild(count);
      section.appendChild(h);

      // Main / Findings / Demo buttons, for venues that have more than one of them
      var tracks = [];
      g.items.forEach(function (it) { var t = it.getAttribute('data-track'); if (tracks.indexOf(t) === -1) tracks.push(t); });
      if (tracks.length > 1 && g.name !== 'other' && g.name !== 'workshops') {
        var box = document.createElement('div');
        box.className = 'tracks';
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', (text.track || 'Show') + ': ' + g.label);
        [''].concat(['main', 'findings', 'demo'].filter(function (t) { return tracks.indexOf(t) !== -1; })).forEach(function (t) {
          var n = t ? g.items.filter(function (it) { return it.getAttribute('data-track') === t; }).length : g.items.length;
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('data-track-choice', t);
          btn.setAttribute('aria-pressed', t ? 'false' : 'true');
          btn.textContent = (t ? trackNames[t] : (text.trackAll || 'All')) + ' ' + n;
          btn.addEventListener('click', function () {
            section.setAttribute('data-track-filter', t);
            var all = box.querySelectorAll('button');
            for (var k = 0; k < all.length; k++) all[k].setAttribute('aria-pressed', all[k] === btn ? 'true' : 'false');
            filter();
          });
          box.appendChild(btn);
        });
        section.appendChild(box);
      }

      var list = document.createElement('ul');
      list.className = 'pub-list';
      g.items.forEach(function (it) { list.appendChild(it.cloneNode(true)); });
      section.appendChild(list);
      view.appendChild(section);

      var link = document.createElement('a');
      link.href = '#' + id;
      link.textContent = g.label;
      nav.appendChild(link);
    });
  }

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

  function watch() {
    var headings = visibleGroups().map(function (g) { return g.querySelector('.pub-group__title'); });
    var id = currentId(headings);
    setActive(id || (headings[0] && headings[0].id) || '');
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
      var track = groups[g].getAttribute('data-track-filter');   // set by the Main/Findings/Demo buttons
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var ok = (!needle || items[i].getAttribute('data-search').indexOf(needle) !== -1) &&
                 (!track || items[i].getAttribute('data-track') === track);
        items[i].hidden = !ok;
        if (ok) shown++;
      }
      groups[g].hidden = shown === 0 && !track;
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
  var hash = window.location.hash;
  var initial = params.get('sort') || (hash.indexOf('#t-') === 0 ? 'type' : hash.indexOf('#v-') === 0 ? 'venue' : 'year');
  buildVenues();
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
  Object.keys(jumps).forEach(function (k) {
    jumps[k].addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link) return;
      pinned = link.getAttribute('href').slice(1);
      setActive(pinned);
    });
  });
  onScroll(watch);
  input.addEventListener('input', filter);
  if (select) {
    select.addEventListener('change', function () {
      var target = this.value && document.getElementById(this.value);
      pinned = this.value || null;
      if (target) target.scrollIntoView();
    });
  }
})();
