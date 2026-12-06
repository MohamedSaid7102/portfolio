import './styles.css';
import { render } from './render';
import { initHero, initHologram } from './scene';
import { initAvatar } from './avatar';
import { initLang, setLang, getLang, onLang } from './i18n';
import { sfx } from './sfx';

render(document.getElementById('app')!);
initLang();

const $ = <T extends Element>(s: string) => document.querySelector(s) as T;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

const hero = initHero($<HTMLCanvasElement>('.hero__canvas'));
hero.setRtl(getLang() === 'ar');
const holo = initHologram($<HTMLCanvasElement>('.about__canvas'));

const heroCard = $<HTMLElement>('.hero__card');
initAvatar({
  canvas: $<HTMLCanvasElement>('.avatar'),
  hero,
  heroCard,
  about: $<HTMLElement>('.about'),
  aboutSticky: $<HTMLElement>('.about__sticky'),
  stages: [
    { el: $<HTMLElement>('.stage--work'), pose: 'ledge', settle: 0.55 },
    { el: $<HTMLElement>('.stage--exp'), pose: 'point', settle: 0.6 },
    { el: $<HTMLElement>('.stage--contact'), pose: 'crossed', settle: 0.95 },
  ],
});
const about = $<HTMLElement>('.about');
const counter = $<HTMLElement>('.about__counter span');
const holoCards = [...document.querySelectorAll<HTMLElement>('.holo')];
const nav = $<HTMLElement>('.nav');
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('.nav__pill a')];
const themed = [...document.querySelectorAll<HTMLElement>('[data-theme]')];
const sections = navLinks.map((a) => $<HTMLElement>(a.getAttribute('href')!));

/* ---- scroll-driven motion (one rAF-throttled handler) ---- */
let ticking = false;
let dripStep = -1;
function onScroll() {
  ticking = false;
  const vh = window.innerHeight;
  const y = window.scrollY;

  // hero: card tilts & shrinks as the dark about section rises over it
  const hp = clamp(y / vh);
  hero.setProgress(hp);
  heroCard.style.transform = `translateY(${hp * -8}vh) rotate(${hp * -2.5}deg) scale(${1 - hp * 0.06})`;
  heroCard.style.borderRadius = `0 0 ${Math.min(56, hp * 160)}px ${Math.min(56, hp * 160)}px`;

  // about: progress across its sticky range
  const r = about.getBoundingClientRect();
  const ap = clamp(-r.top / (r.height - vh));
  holo.setProgress(ap);
  counter.textContent = String(Math.round(ap * 100)).padStart(3, '0');
  // water drips while the About counter "loads": one every 4%, a fuller one at 100
  const step = Math.floor(ap * 25);
  if (step !== dripStep) {
    if (ap >= 1) sfx.drip(1, true);
    else if (ap > 0) sfx.drip(ap);
    dripStep = step;
  }
  holoCards.forEach((c) => c.classList.toggle('is-on', ap >= Number(c.dataset.at)));

  // nav theme = the topmost section under the nav (later sections stack above earlier ones)
  let theme = 'light';
  themed.forEach((s) => {
    if (s.getBoundingClientRect().top <= 40) theme = s.dataset.theme!;
  });
  // in dark mode every section is dark
  if (document.documentElement.dataset.mode === 'dark') theme = 'dark';
  nav.classList.toggle('nav--dark', theme === 'dark');
  let active = -1;
  sections.forEach((s, i) => {
    if (s.getBoundingClientRect().top <= vh * 0.4) active = i;
  });
  navLinks.forEach((a, i) => a.classList.toggle('is-active', i === active));
}
window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true },
);
window.addEventListener('resize', onScroll);
onScroll();

/* ---- light / dark theme ---- */
const themeBtn = $<HTMLButtonElement>('.nav__theme');
const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;
function applyTheme(dark: boolean) {
  document.documentElement.dataset.mode = dark ? 'dark' : 'light';
  themeBtn.setAttribute('aria-pressed', String(dark));
  metaTheme.content = dark ? '#0F1D27' : '#F4EFE6';
  hero.setDark(dark);
  onScroll();
}
applyTheme(document.documentElement.dataset.mode === 'dark');
themeBtn.addEventListener('click', () => {
  const dark = document.documentElement.dataset.mode !== 'dark';
  localStorage.setItem('theme', dark ? 'dark' : 'light');
  applyTheme(dark);
  sfx.toggle(dark);
});

/* ---- sound effects ---- */
const soundBtn = $<HTMLButtonElement>('.nav__sound');
soundBtn.setAttribute('aria-pressed', String(!sfx.isMuted()));
soundBtn.addEventListener('click', () => {
  sfx.setMuted(!sfx.isMuted());
  soundBtn.setAttribute('aria-pressed', String(!sfx.isMuted()));
  sfx.click(); // audible confirmation only when turning sound on
});
const clickable = 'a, button, .card';
const special = '.nav__theme, .nav__lang, .nav__sound';
document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest(clickable);
  if (el && !el.matches(special)) sfx.click();
});
// hover twinkles: mouse/trackpad only, once per element entered
let hovered: Element | null = null;
document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = (e.target as Element).closest(clickable);
  if (el && el !== hovered) sfx.hover();
  hovered = el;
});

/* ---- language switch ---- */
$<HTMLButtonElement>('.nav__lang').addEventListener('click', () => {
  setLang(getLang() === 'ar' ? 'en' : 'ar');
  sfx.flip();
});
onLang((l) => {
  hero.setRtl(l === 'ar');
  onScroll();
});

/* ---- reveal-on-enter ---- */
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.15, rootMargin: '0px 0px -5% 0px' },
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---- project art follows the cursor on featured rows ---- */
document.querySelectorAll<HTMLElement>('.work__link').forEach((row) => {
  row.addEventListener('pointermove', (e) => {
    const b = row.getBoundingClientRect();
    row.style.setProperty('--mx', `${e.clientX - b.left}px`);
    row.style.setProperty('--my', `${e.clientY - b.top}px`);
  });
});
