// Cookie choice for Google Analytics. Nothing from Google Analytics loads until the visitor presses Accept.
(() => {
 const ID = 'G-21Y2RMNW2F';
 const KEY = 'analytics-consent';
 const LIVE = /^(www\.)?chandrikund\.com$/.test(location.hostname);   // local tests are not counted
 const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
 const save = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };

 function start() {
  if (!LIVE || window.gtag) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID, {allow_google_signals: false, allow_ad_personalization_signals: false});
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
 }

 function forget() {
  const domain = location.hostname.replace(/^www\./, '');
  document.cookie.split(';').forEach(c => {
   const name = c.split('=')[0].trim();
   if (!name.startsWith('_ga')) return;
   ['', ';domain=.' + domain, ';domain=' + domain].forEach(d => { document.cookie = name + '=;max-age=0;path=/' + d; });
  });
 }

 const style = document.createElement('style');
 style.textContent = `
.cookie{position:fixed;left:16px;bottom:16px;z-index:999;width:min(380px,calc(100% - 32px));max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;padding:20px;background:#fff;color:#14244d;border:1px solid #d5e0f7;border-radius:18px;box-shadow:0 18px 50px rgba(20,36,77,.18);font:400 14px/1.55 Manrope,system-ui,sans-serif;text-align:left}
.cookie h2{margin:0 0 6px;font:800 16px/1.3 Manrope,system-ui,sans-serif;letter-spacing:0;color:#14244d}
.cookie p{margin:0 0 10px;font-size:14px;color:#43527a}
.cookie details{margin:0 0 14px;padding:0;border:0;background:none;box-shadow:none;min-height:0}
.cookie summary{cursor:pointer;margin:0;padding:4px 0;min-height:0;color:#2350dd;font:600 14px Manrope,system-ui,sans-serif}
.cookie summary::after{content:none}
.cookie details p{margin:8px 0 0}
.cookie a{color:#2350dd}
.cookie .row{display:flex;gap:10px;margin:0;padding:0}
.cookie .row button{flex:1;min-height:44px;border-radius:999px;border:1.5px solid #2350dd;font:600 14px Manrope,system-ui,sans-serif;cursor:pointer;background:#fff;color:#2350dd}
.cookie .row button.yes{background:#2350dd;color:#fff}
.cookie-link{display:inline;align-self:center;margin:0;padding:0;min-height:0;background:none;border:0;color:inherit;opacity:.8;font:inherit;text-decoration:underline;cursor:pointer}`;
 document.head.appendChild(style);

 let box;
 function ask() {
  if (box) return;
  box = document.createElement('div');
  box.className = 'cookie';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Cookie choice');
  box.innerHTML = `<h2>May we count your visit?</h2>
<p>We use Google Analytics cookies to see how many people visit and which pages help. Nothing is counted unless you accept.</p>
<details><summary>What is collected</summary><p>Pages you open and what you do on them (such as scrolling and clicking links), when you visit, your approximate city and country, your device and browser, and how you reached us. We do not send Google your name, email or message. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses this data</a>.</p></details>
<div class="row"><button type="button" class="no">Decline</button><button type="button" class="yes">Accept</button></div>`;
  box.addEventListener('click', e => {
   const b = e.target.closest('.row button');
   if (!b) return;
   const yes = b.classList.contains('yes');
   const before = read();
   save(yes ? 'yes' : 'no');
   box.remove(); box = null;
   if (yes) start();
   else if (before === 'yes') { forget(); location.reload(); }
  });
  document.body.appendChild(box);
 }

 const line = document.querySelector('footer .baseline');
 const footer = line || document.querySelector('footer');
 if (footer) {
  const link = document.createElement('button');
  link.type = 'button';
  link.className = 'cookie-link';
  link.textContent = 'Cookie settings';
  link.addEventListener('click', ask);
  if (line) line.insertBefore(link, line.lastElementChild); else footer.appendChild(link);
 }

 if (read() === 'yes') start();
 else if (read() !== 'no') ask();
})();
