/* Publications page: switch between "by year" and "by type" views.
   Works without JS (shows the by-year list); the toggle appears only when JS runs. */
(function () {
  var toolbar = document.getElementById('pub-toolbar');
  if (!toolbar) return;
  var views = {
    year: document.getElementById('pub-by-year'),
    type: document.getElementById('pub-by-type')
  };
  var buttons = toolbar.querySelectorAll('[data-sort]');

  function apply(sort, updateUrl) {
    if (!views[sort]) sort = 'year';
    Object.keys(views).forEach(function (k) { views[k].hidden = (k !== sort); });
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-sort') === sort ? 'true' : 'false');
    }
    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      if (sort === 'year') { url.searchParams.delete('sort'); } else { url.searchParams.set('sort', sort); }
      url.hash = '';
      history.replaceState(null, '', url.toString());
    }
  }

  // Initial view: ?sort=type, or a #t-... anchor, otherwise by year
  var params = new URLSearchParams(window.location.search);
  var initial = params.get('sort') || (window.location.hash.indexOf('#t-') === 0 ? 'type' : 'year');
  apply(initial, false);
  toolbar.hidden = false;

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function () {
      apply(this.getAttribute('data-sort'), true);
    });
  }
})();
