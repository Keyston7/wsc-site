// WSC site scripts: menu, reveal, benefit and FAQ search
document.documentElement.classList.remove('no-js');
(function () {
  var b = document.querySelector('.menu-btn'), n = document.getElementById('nav');
  if (b && n) b.addEventListener('click', function () { var o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }
  // Benefits search: filters benefit items and hides pillars with no match
  var bs = document.getElementById('bsearch'), bc = document.getElementById('bcount');
  if (bs) bs.addEventListener('input', function () {
    var q = bs.value.trim().toLowerCase(), total = 0;
    document.querySelectorAll('[data-pillar]').forEach(function (sec) {
      var name = sec.querySelector('h2').textContent.toLowerCase(), any = false;
      sec.querySelectorAll('.benefit-list li').forEach(function (li) {
        var hit = !q || name.indexOf(q) > -1 || li.getAttribute('data-k').indexOf(q) > -1;
        li.classList.toggle('hidden', !hit); if (hit) { any = true; total++; }
      });
      sec.classList.toggle('hidden', !any);
    });
    bc.textContent = q ? total + ' matching benefit' + (total === 1 ? '' : 's') : '';
  });
  var fs = document.getElementById('fsearch');
  if (fs) fs.addEventListener('input', function () {
    var q = fs.value.trim().toLowerCase();
    document.querySelectorAll('details[data-q]').forEach(function (d) {
      var hit = !q || d.textContent.toLowerCase().indexOf(q) > -1;
      d.classList.toggle('hidden', !hit); if (q && hit) d.open = true;
    });
  });
})();
