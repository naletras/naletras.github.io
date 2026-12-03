/* Publications page: sort by year or by type, and filter by a search term.
   Without JavaScript the page shows the full list by year. */
(function () {
  var tools = document.getElementById('pub-tools');
  if (!tools) return;
  var views = { year: document.getElementById('pub-by-year'), type: document.getElementById('pub-by-type') };
  var jumps = { year: document.getElementById('jump-year'), type: document.getElementById('jump-type') };
  var buttons = tools.querySelectorAll('[data-sort]');
  var input = document.getElementById('pub-q');
  var status = document.getElementById('pub-status');
  var empty = document.getElementById('pub-empty');
  var current = 'year';

  function papers(n) { return n === 1 ? '1 paper' : n + ' papers'; }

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
    status.textContent = needle ? (total === 1 ? '1 paper matches' : total + ' papers match') : '';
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
  apply(initial, false);

  for (var b = 0; b < buttons.length; b++) {
    buttons[b].addEventListener('click', function () { apply(this.getAttribute('data-sort'), true); });
  }
  input.addEventListener('input', filter);
})();
