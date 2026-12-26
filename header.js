// Menu logic: highlight the part of the page the visitor is reading.
(() => {
 const links = [...document.querySelectorAll('header.mast nav > a')];
 const parts = links.map(a => {
  const href = a.getAttribute('href');
  return href.startsWith('#') ? document.querySelector(href) : null;
 });
 if (!parts.some(Boolean)) return;            // other pages keep their fixed highlight
 const home = links.findIndex((a, i) => parts[i] && a.getAttribute('href') === '#top');
 let current = -2;
 function mark() {
  const line = window.innerHeight * 0.4;
  let index = home;
  parts.forEach((part, i) => { if (part && i !== home && part.getBoundingClientRect().top <= line) index = i; });
  // Home page: leave "Our apps" once the inquiry form is reached.
  const form = document.querySelector('#submit');
  if (home < 0 && form && form.getBoundingClientRect().top <= line) index = -1;
  if (index === current) return;
  current = index;
  links.forEach((a, i) => {
   if (!parts[i]) return;
   if (i === index) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
 }
 addEventListener('scroll', mark, {passive: true});
 addEventListener('resize', mark);
 mark();
})();

// Phone and tablet: one line with the logo and a three-line menu button.
(() => {
 const head = document.querySelector('header.mast');
 const wrap = head && head.querySelector('.wrap');
 const nav = head && head.querySelector('nav');
 if (!wrap || !nav) return;
 const button = document.createElement('button');
 button.type = 'button';
 button.className = 'burger';
 button.innerHTML = '<i></i><i></i><i></i>';
 nav.id = nav.id || 'siteMenu';
 button.setAttribute('aria-controls', nav.id);
 wrap.appendChild(button);
 head.classList.add('has-burger');
 const set = open => {
  head.classList.toggle('open', open);
  button.setAttribute('aria-expanded', open);
  button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (!open) { const more = head.querySelector('details.policy'); if (more) more.open = false; }
 };
 set(false);
 button.addEventListener('click', () => set(!head.classList.contains('open')));
 head.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
 document.addEventListener('click', e => { if (!head.contains(e.target)) set(false); });
 document.addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { set(false); button.focus(); } });
 matchMedia('(min-width:981px)').addEventListener('change', e => { if (e.matches) set(false); });
})();

// Visitor counting: the cookie question lives in consent.js, next to this file.
(() => {
 const script = document.createElement('script');
 script.src = new URL('consent.js?v=1', document.currentScript.src).href;
 document.body.appendChild(script);
})();
