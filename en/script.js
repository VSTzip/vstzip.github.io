// VSTzip English site — gear filters: tier (Entry / Value · Pro Studio) → category
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var tierBtns = Array.prototype.slice.call(document.querySelectorAll('.tier-btn'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.gear-card'));
  var grid = document.getElementById('gear-grid');
  var countEl = document.getElementById('gear-count');
  var emptyEl = document.getElementById('gear-empty');
  var resetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-reset]'));

  if (!grid || !cards.length) return;

  // First screen opens on Speakers. The full list stays on the All tab.
  var DEFAULT_CATEGORY = 'speaker';

  var state = { category: DEFAULT_CATEGORY, tier: 'all' };

  function priceOf(card) {
    return parseInt(card.getAttribute('data-price'), 10) || 0;
  }

  function setPressed(list, activeEl) {
    list.forEach(function (el) {
      var on = el === activeEl;
      el.classList.toggle('is-active', on);
      if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function render() {
    var visible = [];

    cards.forEach(function (card) {
      var okCat = state.category === 'all' || card.getAttribute('data-category') === state.category;
      var okTier = state.tier === 'all' || card.getAttribute('data-tier') === state.tier;
      var show = okCat && okTier;
      card.classList.toggle('is-hidden', !show);
      if (show) visible.push(card);
    });

    // only reorder what is visible: cheapest first, ties keep their original order
    visible.sort(function (a, b) {
      var d = priceOf(a) - priceOf(b);
      return d !== 0 ? d : cards.indexOf(a) - cards.indexOf(b);
    });
    visible.forEach(function (card) { grid.appendChild(card); });

    if (countEl) countEl.textContent = visible.length + (visible.length === 1 ? ' item' : ' items');
    if (emptyEl) emptyEl.hidden = visible.length !== 0;
    grid.classList.toggle('is-empty', visible.length === 0);

    var dirty = state.category !== DEFAULT_CATEGORY || state.tier !== 'all';
    resetBtns.forEach(function (btn) { btn.hidden = !dirty; });
  }

  function activateTab(filter) {
    var target = tabs.filter(function (t) { return t.getAttribute('data-filter') === filter; })[0];
    if (!target) return;
    tabs.forEach(function (t) {
      var on = t === target;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    // On narrow screens the tab strip scrolls sideways: keep the active tab in view
    // (scrolls only the strip, never the page).
    var wrap = target.parentNode;
    if (wrap && wrap.scrollWidth > wrap.clientWidth + 1) {
      var tRect = target.getBoundingClientRect();
      var wRect = wrap.getBoundingClientRect();
      if (tRect.left < wRect.left) wrap.scrollLeft -= (wRect.left - tRect.left) + 12;
      else if (tRect.right > wRect.right) wrap.scrollLeft += (tRect.right - wRect.right) + 12;
    }
  }

  tierBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.tier = btn.getAttribute('data-tier');
      setPressed(tierBtns, btn);
      render();
    });
  });

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      state.category = tab.getAttribute('data-filter');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      render();
    });
  });

  resetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      // 'Reset filters' goes back to the first-screen state (Speakers);
      // the empty-state 'Show all gear' button clears everything.
      var targetCategory = btn.classList.contains('gear-empty-reset') ? 'all' : DEFAULT_CATEGORY;
      state = { category: targetCategory, tier: 'all' };
      activateTab(targetCategory);
      var allTier = tierBtns.filter(function (b) { return b.getAttribute('data-tier') === 'all'; })[0];
      if (allTier) setPressed(tierBtns, allTier);
      render();
    });
  });

  // hide category tabs that have no cards
  var counts = {};
  cards.forEach(function (c) {
    var k = c.getAttribute('data-category');
    counts[k] = (counts[k] || 0) + 1;
  });
  tabs.forEach(function (t) {
    var f = t.getAttribute('data-filter');
    if (f !== 'all' && !counts[f]) t.classList.add('is-hidden');
  });

  // If the default tab has no cards at all, fall back to the full list instead of an empty grid.
  if (!counts[state.category]) state.category = 'all';

  activateTab(state.category);
  render();
})();
