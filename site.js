// Scroll reveal, card tilt and the banner slider. The site works without this file.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !still) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 90 + 'ms';
      el.addEventListener('transitionend', function () { el.style.transitionDelay = '0ms'; });
      seen.observe(el);
    });
    document.documentElement.classList.add('js');
  }

  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--x', x * 100 + '%');
      card.style.setProperty('--y', y * 100 + '%');
      if (still) return;
      card.style.setProperty('--ry', (x - 0.5) * 8 + 'deg');
      card.style.setProperty('--rx', (0.5 - y) * 8 + 'deg');
    });
  });

  var track = document.querySelector('.track');
  if (!track) return;
  var slides = track.children, dots = document.querySelector('.dots'), now = 0, busy = false;
  function go(i) {
    now = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[now].offsetLeft - slides[0].offsetLeft, behavior: still ? 'auto' : 'smooth' });
    mark();
  }
  function mark() {
    Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === now); });
  }
  Array.prototype.forEach.call(slides, function (_, i) {
    var b = document.createElement('button');
    b.setAttribute('aria-label', 'Banner ' + (i + 1));
    b.onclick = function () { go(i); };
    dots.appendChild(b);
  });
  mark();
  track.addEventListener('scroll', function () {   // keep the dots right after a swipe
    var step = slides[1].offsetLeft - slides[0].offsetLeft;
    now = Math.min(slides.length - 1, Math.round(track.scrollLeft / step));
    mark();
  }, { passive: true });
  ['pointerenter', 'focusin', 'touchstart'].forEach(function (n) { track.addEventListener(n, function () { busy = true; }, { passive: true }); });
  ['pointerleave', 'focusout', 'touchend'].forEach(function (n) { track.addEventListener(n, function () { busy = false; }, { passive: true }); });
  if (!still) setInterval(function () { if (!busy && !document.hidden) go(now + 1); }, 4000);
})();

