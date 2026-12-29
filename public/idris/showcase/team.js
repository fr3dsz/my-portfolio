// Agents and skills: search, and the section in view marked in the menu. The page reads fully without this script.
(function () {
  'use strict';
  const filter = document.getElementById('filter'), count = document.getElementById('filter-count'), none = document.getElementById('no-match');
  const rows = Array.from(document.querySelectorAll('.entry')), groups = Array.from(document.querySelectorAll('.group'));
  const links = Array.from(document.querySelectorAll('.team-links a'));

  function apply() {
    const words = filter.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    rows.forEach(row => {
      // The room or purpose counts as part of a card
      const text = (row.textContent + ' ' + row.closest('.group').querySelector('h3').textContent).toLowerCase();
      row.hidden = !words.every(w => text.includes(w));
      shown += row.hidden ? 0 : 1;
    });
    groups.forEach(g => { g.hidden = !g.querySelector('.entry:not([hidden])'); });
    ['agents', 'skills'].forEach(k => { document.getElementById(k).hidden = !groups.some(g => g.dataset.group === k && !g.hidden); });
    none.hidden = shown > 0;
    count.textContent = words.length ? shown + ' of ' + rows.length + ' match' : rows.length + ' in total';
  }

  // A link to an entry must never land on a hidden one
  document.addEventListener('click', event => {
    if (event.target.closest('a[href^="#"]') && filter.value) { filter.value = ''; apply(); }
  });
  filter.addEventListener('input', apply);
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { links.forEach(a => { if (a.hash === '#' + e.target.id) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); } }); }
  }), { rootMargin: '-20% 0px -70% 0px' });
  groups.forEach(g => seen.observe(g));
  apply();
})();
