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
