// A family of polar curves around the portrait.
const curves = document.getElementById('curves');
for (let i = 0; i <= 26; i++) {
  const t = i / 13 - 1;
  const points = [];
  for (let step = 0; step < 360; step++) {
    const a = step * Math.PI / 180;
    const r = 175 + 21 * t + 28 * Math.cos(4 * a + 1.8 * t + 1);
    points.push((r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1));
  }
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M' + points.join(' ') + 'Z');
  curves.append(path);
}

const themeToggle = document.getElementById('theme-toggle');
function setTheme(dark) {
  const theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#1d1b1e' : '#fdfbf8';
}
setTheme(document.documentElement.dataset.theme === 'dark');
themeToggle.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', document.documentElement.dataset.theme); } catch {}
});

const navToggle = document.getElementById('nav-toggle');
const nav = document.getElementById('site-nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector('.masthead');

function setMenu(open) {
  nav.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navToggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
navToggle.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  if (open && event.detail === 0) links[0].focus();
});
document.addEventListener('click', event => {
  if (nav.classList.contains('open') && !navToggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    navToggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (nav.classList.contains('open') && !header.contains(event.target)) setMenu(false);
});
matchMedia('(max-width: 940px)').addEventListener('change', () => setMenu(false));

let currentLink;
function updateActiveLink() {
  const marker = header.offsetHeight + 24;
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    // Several of the shorter sections can share the last screen.
    const target = links.findIndex(link => link.hash === location.hash);
    active = target >= active ? target : links.length - 1;
  }
  if (currentLink === links[active]) return;
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  currentLink = links[active];
  currentLink?.setAttribute('aria-current', 'location');
}

updateActiveLink();
window.addEventListener('scroll', updateActiveLink, { passive: true });
window.addEventListener('resize', updateActiveLink);
window.addEventListener('hashchange', updateActiveLink);
document.querySelector('#news details').addEventListener('toggle', updateActiveLink);

const stats = document.getElementById('github-stats');
for (const img of stats.querySelectorAll('img')) {
  const showFallback = () => {
    stats.hidden = true;
    document.getElementById('github-stats-empty').hidden = false;
    updateActiveLink();
  };
  if (img.complete && !img.naturalWidth) showFallback();
  else img.addEventListener('error', showFallback);
}

const visitorCounter = document.getElementById('visitor-counter');
const visitorCount = document.getElementById('visitor-count');
if (location.protocol === 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  fetch('https://counterapi.com/api/shenhao.github.io/view/homepage', {
    cache: 'no-store',
    credentials: 'omit',
    referrerPolicy: 'no-referrer'
  }).then(response => {
    if (!response.ok) throw new Error('Visitor counter unavailable');
    return response.json();
  }).then(data => {
    const count = Number(data.count ?? data.value);
    if (!Number.isFinite(count)) throw new Error('Invalid visitor count');
    visitorCount.textContent = new Intl.NumberFormat('en-US').format(count);
    visitorCounter.hidden = false;
  }).catch(() => {
    visitorCounter.hidden = true;
  });
}
