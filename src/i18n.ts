// Tiny i18n: every translatable string is an { en, ar } pair.
// T() renders a span the switcher can update in place, so the 3D canvases
// and scroll state survive a language change (no re-render).

export type Lang = 'en' | 'ar';
export type L = { en: string; ar: string };
export type Text = L | string;

const KEY = 'lang';
let lang: Lang = localStorage.getItem(KEY) === 'ar' ? 'ar' : 'en';
const registry: L[] = [];
const listeners: ((l: Lang) => void)[] = [];

export const getLang = () => lang;
export const tx = (t: Text) => (typeof t === 'string' ? t : t[lang]);

/** Inline translatable text. */
export function T(t: Text) {
  if (typeof t === 'string') return t;
  const i = registry.push(t) - 1;
  return `<span data-t="${i}">${t[lang]}</span>`;
}
/** Translatable attribute, e.g. attr('aria-label', {...}). */
export function attr(name: string, t: L) {
  const i = registry.push(t) - 1;
  return `${name}="${t[lang]}" data-ta="${i}:${name}"`;
}

export const ui = {
  title: { en: 'Mohamed Shelf — Front-end Developer', ar: 'محمد شلف — مطوّر فرونت إند' },
  nav: {
    about: { en: 'About', ar: 'عنّي' },
    work: { en: 'Work', ar: 'شغلي' },
    experience: { en: 'Experience', ar: 'خبرتي' },
    contact: { en: 'Contact', ar: 'كلّمني' },
  },
  getInTouch: { en: 'Get in touch', ar: 'يلا نتكلّم' },
  langBtn: { en: 'عربي', ar: 'EN' },
  langAria: { en: 'Switch to Egyptian Arabic', ar: 'Switch to English' },
  soundAria: { en: 'Turn sound effects on or off', ar: 'شغّل أو اقفل المؤثرات الصوتية' },
  themeAria: { en: 'Switch between dark and light theme', ar: 'بدّل بين الدارك واللايت' },
  heroAria: { en: '3D illustration of a developer desk', ar: 'رسمة 3D لمكتب مطوّر' },
  currently: { en: 'Currently', ar: 'دلوقتي' },
  toolbox: { en: 'Toolbox', ar: 'عدّة الشغل' },
  selectedWork: { en: 'Selected work', ar: 'حاجات عملتها' },
  projects: { en: 'Projects', ar: 'مشاريعي' },
  playground: { en: 'Playground', ar: 'ملعبي الصغير' },
  experiments: { en: 'Small experiments', ar: 'تجارب صغيرة' },
  path: { en: 'Path so far', ar: 'المشوار لحد دلوقتي' },
  experience: { en: 'Experience', ar: 'خبرتي' },
  source: { en: 'Source', ar: 'الكود' },
  demo: { en: 'Demo', ar: 'جرّب' },
  code: { en: 'Code', ar: 'الكود' },
  newProject: { en: 'Start a new project', ar: 'عندك فكرة مشروع؟' },
  workTogether1: { en: "Let's work", ar: 'يلا نشتغل' },
  workTogether2: { en: 'together!', ar: 'مع بعض!' },
} satisfies Record<string, L | Record<string, L>>;

let arabicFontsLoaded = false;
function loadArabicFonts() {
  if (arabicFontsLoaded) return;
  arabicFontsLoaded = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&family=Cairo:wght@400;600;700&display=swap';
  document.head.appendChild(link);
}

function apply() {
  const html = document.documentElement;
  html.lang = lang === 'ar' ? 'ar-EG' : 'en';
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  if (lang === 'ar') loadArabicFonts();
  document.title = ui.title[lang];
  document.querySelectorAll<HTMLElement>('[data-t]').forEach((el) => {
    el.textContent = registry[Number(el.dataset.t)][lang];
  });
  document.querySelectorAll<HTMLElement>('[data-ta]').forEach((el) => {
    const [i, name] = el.dataset.ta!.split(':');
    el.setAttribute(name, registry[Number(i)][lang]);
  });
}

export function initLang() {
  apply();
}
export function setLang(next: Lang) {
  lang = next;
  localStorage.setItem(KEY, next);
  apply();
  listeners.forEach((f) => f(next));
}
export const onLang = (f: (l: Lang) => void) => listeners.push(f);
