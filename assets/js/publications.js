/* Publications page: sort by year, type, venue or research theme, filter by a search term, and
   keep the year/type navigation at hand while scrolling.
   Without JavaScript the page shows the full list by year. */
(function () {
  var tools = document.getElementById('pub-tools');
  if (!tools) return;
  var views = { year: document.getElementById('pub-by-year'), type: document.getElementById('pub-by-type'), venue: document.getElementById('pub-by-venue'), theme: document.getElementById('pub-by-theme') };
  var jumps = { year: document.getElementById('jump-year'), type: document.getElementById('jump-type'), venue: document.getElementById('jump-venue'), theme: document.getElementById('jump-theme') };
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
  // Every venue has its own group; workshop papers share one group. Groups are listed by area.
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
    var groups = [];
    order.forEach(function (name) {
      if (name !== '__workshops') groups.push({ name: name, label: name, items: byName[name] });
    });
    // Venues are listed by area (venue_areas in _data/publications_settings.yml), in the order
    // written there. Anything not named goes to "Other" with the Workshops group; there, the
    // venues named in venue_other_shown show first and the rest are folded in the side list.
    var cfg = { areas: [], short: {} };
    try { cfg = JSON.parse(document.getElementById('pub-venue-areas').textContent) || cfg; } catch (e) {}
    var areas = cfg.areas || [], shortNames = cfg.short || {}, otherShown = cfg.otherShown || [];
    var otherTitle = nav.getAttribute('data-other') || 'Other';
    var sortKey = function (g) { return g.label.replace(/^[^A-Za-z0-9\u0370-\u03FF]+/, ''); };
    if (byName.__workshops) groups.push({ name: 'workshops', label: text.workshops || 'Workshops', items: byName.__workshops, workshops: true });
    groups.forEach(function (g) {
      g.area = areas.length; g.rank = 0;
      for (var a = 0; a < areas.length && !g.workshops; a++) {
        var at = (areas[a].venues || []).indexOf(g.name);
        if (at !== -1) { g.area = a; g.rank = at; break; }
      }
      g.areaTitle = g.area < areas.length ? areas[g.area].title : otherTitle;
      if (g.area === areas.length && otherShown.indexOf(g.name) !== -1) g.rank = otherShown.indexOf(g.name);
      g.folded = g.area === areas.length && !g.workshops && otherShown.indexOf(g.name) === -1;
    });
    groups.sort(function (a, b) {
      return a.area - b.area || (a.folded - b.folded) || (a.workshops ? 1 : 0) - (b.workshops ? 1 : 0) || a.rank - b.rank ||
             sortKey(a).localeCompare(sortKey(b), undefined, { sensitivity: 'base' });
    });
    var single = groups.filter(function (g) { return g.folded; });
    var rest = document.createElement('div');   // the folded links, opened by the "More venues" button
    rest.className = 'jump__rest';
    rest.id = 'jump-venue-rest';
    rest.hidden = true;
    var lastArea = -1;
    var trackNames = { main: text.trackMain || 'Main', findings: text.trackFindings || 'Findings', demo: text.trackDemo || 'Demo' };
    groups.forEach(function (g) {
      if (g.area !== lastArea) {   // a new area: its name above the venues, in the page and in the side list
        lastArea = g.area;
        var areaLabel = document.createElement('p');
        areaLabel.className = 'pub-area';
        areaLabel.textContent = g.areaTitle;
        view.appendChild(areaLabel);
        var areaNav = document.createElement('strong');
        areaNav.className = 'jump__area';
        areaNav.textContent = g.areaTitle;
        nav.appendChild(areaNav);
      }
      var id = 'v-' + g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      var section = document.createElement('section');
      section.className = 'pub-group';
      section.setAttribute('aria-labelledby', id);
      section.setAttribute('data-area', g.areaTitle);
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
      if (tracks.length > 1 && g.name !== 'workshops') {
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
      link.textContent = shortNames[g.label] || g.label;
      if (shortNames[g.label]) link.title = g.label;
      (g.folded ? rest : nav).appendChild(link);
    });
    if (single.length) {
      var more = document.createElement('button');
      more.type = 'button';
      more.className = 'jump__more';
      more.setAttribute('aria-expanded', 'false');
      more.setAttribute('aria-controls', rest.id);
      more.textContent = nav.getAttribute('data-more') || 'More venues';
      more.addEventListener('click', function () {
        rest.hidden = !rest.hidden;
        more.setAttribute('aria-expanded', rest.hidden ? 'false' : 'true');
      });
      nav.appendChild(more);
      nav.appendChild(rest);
    }
  }

  // ---- By theme -------------------------------------------------------------
  // Built from the by-year list and the themes in the page (from _data/publication_themes.yml).
  // Each theme is a group, some with a button per subtheme; a paper can sit in more than one.
  // Papers that are in no theme go under "Other".
  function makeGroup(view, nav, id, label, items, choices, subsOf) {
    var section = document.createElement('section');
    section.className = 'pub-group';
    section.setAttribute('aria-labelledby', id);
    var h = document.createElement('h2');
    h.className = 'pub-group__title';
    h.id = id;
    h.appendChild(document.createTextNode(label + ' '));
    h.appendChild(document.createElement('span')).className = 'pub-group__count';
    section.appendChild(h);
    if (choices.length > 1) {
      var box = document.createElement('div');
      box.className = 'tracks';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', (text.track || 'Show') + ': ' + label);
      [{ id: '', title: text.trackAll || 'All', n: items.length }].concat(choices).forEach(function (c) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-track-choice', c.id);
        btn.setAttribute('aria-pressed', c.id ? 'false' : 'true');
        btn.textContent = c.title + ' ' + c.n;
        btn.addEventListener('click', function () {
          section.setAttribute('data-track-filter', c.id);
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
    items.forEach(function (it) {
      var copy = it.cloneNode(true);
      if (subsOf) copy.setAttribute('data-subs', subsOf(it).join(' '));
      list.appendChild(copy);
    });
    section.appendChild(list);
    view.appendChild(section);
    var link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = label;
    nav.appendChild(link);
  }

  function buildThemes() {
    var view = views.theme, nav = jumps.theme, data = document.getElementById('pub-themes');
    if (!view || !nav || !data || view.firstChild) return;
    var themes;
    try { themes = JSON.parse(data.textContent); } catch (e) { return; }
    var items = Array.prototype.slice.call(views.year.querySelectorAll('.pub'));
    var placed = {};
    themes.forEach(function (theme) {
      var subsByTitle = {};
      (theme.papers || []).forEach(function (title) { subsByTitle[title] = []; });   // in the theme, in no subtheme
      theme.subs.forEach(function (s) {
        (s.papers || []).forEach(function (title) { (subsByTitle[title] = subsByTitle[title] || []).push(s.id); });
      });
      var mine = items.filter(function (it) { return subsByTitle[it.getAttribute('data-title')]; });
      mine.forEach(function (it) { placed[it.getAttribute('data-title')] = true; });
      var choices = theme.subs.map(function (s) {
        return { id: s.id, title: s.title, n: mine.filter(function (it) { return subsByTitle[it.getAttribute('data-title')].indexOf(s.id) !== -1; }).length };
      }).filter(function (c) { return c.n > 0; });
      if (mine.length) makeGroup(view, nav, 'th-' + theme.id, theme.title, mine, choices, function (it) { return subsByTitle[it.getAttribute('data-title')]; });
    });
    var rest = items.filter(function (it) { return !placed[it.getAttribute('data-title')]; });
    if (rest.length) makeGroup(view, nav, 'th-other', text.themeOther || 'Other', rest, [], null);
  }

  function visibleGroups() {
    return Array.prototype.filter.call(views[current].querySelectorAll('.pub-group'), function (g) { return !g.hidden; });
  }

  // Mark the group currently at the top of the screen, in the side links and the phone menu.
  function setActive(id) {
    var links = jumps[current].querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === '#' + id) {
        links[i].setAttribute('aria-current', 'true');
        // a folded venue that becomes current opens the fold
        var fold = links[i].parentNode;
        if (fold.className === 'jump__rest' && fold.hidden) { fold.hidden = false; fold.previousSibling.setAttribute('aria-expanded', 'true'); }
      }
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
    while (select.children.length > 1) select.removeChild(select.lastChild);
    var box = select, boxArea = null;
    visibleGroups().forEach(function (g) {
      var h = g.querySelector('.pub-group__title');
      var area = g.getAttribute('data-area');   // by venue: venues sit under their area
      if (area !== boxArea) {
        boxArea = area;
        box = select;
        if (area) { box = document.createElement('optgroup'); box.label = area; select.appendChild(box); }
      }
      var opt = document.createElement('option');
      opt.value = h.id;
      opt.textContent = h.firstChild.textContent.trim();
      box.appendChild(opt);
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
                 (!track || items[i].getAttribute('data-track') === track ||
                  (' ' + (items[i].getAttribute('data-subs') || '') + ' ').indexOf(' ' + track + ' ') !== -1);
        items[i].hidden = !ok;
        if (ok) shown++;
      }
      groups[g].hidden = shown === 0 && !track;
      var count = groups[g].querySelector('.pub-group__count');
      if (count) count.textContent = papers(shown);
      total += shown;
    }
    var labels = views[current].querySelectorAll('.pub-area');
    for (var l = 0; l < labels.length; l++) {
      var any = false;
      for (var n = labels[l].nextElementSibling; n && n.className !== 'pub-area'; n = n.nextElementSibling) { if (!n.hidden) { any = true; break; } }
      labels[l].hidden = !any;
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
  var initial = params.get('sort') || (hash.indexOf('#t-') === 0 ? 'type' : hash.indexOf('#v-') === 0 ? 'venue' : hash.indexOf('#th-') === 0 ? 'theme' : 'year');
  buildVenues();
  buildThemes();
  tools.hidden = false;
  if (bar) bar.hidden = false;
  apply(initial, false);

  // Links from the front page open one subtheme: /publications/?sort=theme&sub=model-compression
  var wanted = (params.get('sub') || '').replace(/[^a-z0-9-]/g, '');
  var choice = initial === 'theme' && wanted ? views.theme.querySelector('[data-track-choice="' + wanted + '"]') : null;
  if (choice) {
    choice.click();
    choice.parentNode.parentNode.scrollIntoView();
  } else if (hash.length > 1 && (current === 'venue' || current === 'theme')) {
    // these lists are built here, after the browser has already looked for the #target
    var target = document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
  }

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
