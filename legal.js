// Side menu: show which topic the reader is on.
(() => {
 const links = [...document.querySelectorAll('.toc a')];
 if (!links.length) return;
 const sections = links.map(a => document.querySelector(a.getAttribute('href')));
 let current = -1;
 function mark() {
  const line = window.innerHeight * 0.35;
  let index = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) index = i; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) index = sections.length - 1;
  if (index === current) return;
  current = index;
  links.forEach((a, i) => a.classList.toggle('on', i === index));
  sections.forEach((s, i) => s.classList.toggle('on', i === index));
 }
 links.forEach((a, i) => a.addEventListener('click', () => setTimeout(() => {
  current = i;
  links.forEach((x, k) => x.classList.toggle('on', k === i));
  sections.forEach((x, k) => x.classList.toggle('on', k === i));
 }, 700)));
 addEventListener('scroll', mark, {passive: true});
 addEventListener('resize', mark);
 mark();
})();
