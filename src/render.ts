import { profile, skills, experience, education, featured, playground, links, type Project } from './data';
import { T, attr, ui } from './i18n';

const icons: Record<string, string> = {
  mail: '<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  github: '<path d="M9 19c-4 1.5-4-2-6-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  codepen: '<path d="m12 2 10 6.5v7L12 22 2 15.5v-7z"/><path d="M12 22v-6.5M22 8.5l-10 7-10-7M2 15.5l10-7 10 7M12 2v6.5"/>',
  stack: '<path d="M4 15v5h16v-5M8 16h8M8.5 12.5l7.5 1.5M9.5 8.8l7 3.2M11.5 5.2l6 4.6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  chat: '<path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12z"/>',
  camera: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  soundOff: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="m17 9 5 6M22 9l-5 6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
};
const icon = (n: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;

const ext = 'target="_blank" rel="noopener noreferrer"';

const art = (p: Project, i: number) =>
  `<div class="art" style="--h:${p.hue}" aria-hidden="true">
     <span class="art__win"><i></i><i></i><i></i></span>
     <span class="art__glyph">${String(i + 1).padStart(2, '0')}</span>
   </div>`;

const featuredRow = (p: Project, i: number) => `
  <li class="work__row reveal">
    <a href="${p.demo}" ${ext} class="work__link">
      <span class="work__idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="work__main">
        <span class="work__title">${p.title}</span>
        <span class="work__blurb">${T(p.blurb)}</span>
      </span>
      <span class="work__tags">${p.tags.map((t) => `<em>${t}</em>`).join('')}</span>
      <span class="work__go">${icon('arrow')}</span>
      ${art(p, i)}
    </a>
    ${p.code ? `<a class="work__code" href="${p.code}" ${ext}>${T(ui.source)}</a>` : ''}
  </li>`;

const card = (p: Project, i: number) => `
  <li class="card reveal" style="--d:${i * 60}ms">
    ${art(p, i + featured.length)}
    <h4>${p.title}</h4>
    <p>${T(p.blurb)}</p>
    <div class="card__foot">
      <span class="card__tags">${p.tags.map((t) => `#${t}`).join(' ')}</span>
      <span class="card__links">
        <a href="${p.demo}" ${ext}>${T(ui.demo)}</a>${p.code ? `<a href="${p.code}" ${ext}>${T(ui.code)}</a>` : ''}
      </span>
    </div>
  </li>`;

export function render(root: HTMLElement) {
  const year = new Date().getFullYear();
  root.innerHTML = `
  <header class="nav">
    <div class="nav__start">
      <a href="#top" class="nav__logo" aria-label="Back to top">MS</a>
      <button type="button" class="nav__icon nav__theme" ${attr('aria-label', ui.themeAria)} aria-pressed="false">
        <span class="i-moon">${icon('moon')}</span><span class="i-sun">${icon('sun')}</span>
      </button>
      <button type="button" class="nav__icon nav__sound" ${attr('aria-label', ui.soundAria)} aria-pressed="true">
        <span class="i-on">${icon('sound')}</span><span class="i-off">${icon('soundOff')}</span>
      </button>
    </div>
    <nav class="nav__pill" aria-label="Sections">
      <a href="#about">${T(ui.nav.about)}</a><a href="#work">${T(ui.nav.work)}</a><a href="#experience">${T(ui.nav.experience)}</a><a href="#contact">${T(ui.nav.contact)}</a>
    </nav>
    <div class="nav__end">
      <button type="button" class="nav__icon nav__lang" ${attr('aria-label', ui.langAria)}>${T(ui.langBtn)}</button>
      <a class="btn btn--accent" href="mailto:${profile.email}">${T(ui.getInTouch)}</a>
    </div>
  </header>

  <main>
    <section class="hero" id="top" data-theme="light">
      <div class="hero__card">
        <canvas class="hero__canvas" ${attr('aria-label', ui.heroAria)}></canvas>
        <div class="hero__text">
          <h1 class="hero__name">${T(profile.firstName)}${T(profile.lastName)}</h1>
          <span class="tag">${T(profile.role)}</span>
        </div>
        <a href="#about" class="hero__scroll" aria-label="Scroll to about"><span></span></a>
      </div>
    </section>

    <section class="about" id="about" data-theme="dark">
      <div class="about__sticky">
        <canvas class="about__canvas" aria-hidden="true"></canvas>
        <div class="about__cards">
          <div class="holo holo--a" data-at="0.08">
            <strong>${T(profile.firstName)} ${T(profile.lastName)}</strong>
            <small>${icon('pin')} ${T(profile.location)}</small>
          </div>
          <div class="holo holo--b" data-at="0.28"><p>${T(profile.objective)}</p></div>
          <div class="holo holo--c" data-at="0.48">
            <small>${T(ui.currently)}</small><strong>${T(profile.now)}</strong>
          </div>
          <div class="holo holo--d" data-at="0.66">
            <small>${T(ui.toolbox)}</small>
            <ul class="chips">${skills.map((s) => `<li>${s}</li>`).join('')}</ul>
          </div>
        </div>
        <div class="about__counter" aria-hidden="true"><span>000</span></div>
      </div>
    </section>

    <section class="work" id="work" data-theme="light">
      <div class="section__head reveal">
        <p class="eyebrow">${T(ui.selectedWork)}</p>
        <h2>${T(ui.projects)}</h2>
        <div class="stage stage--work" aria-hidden="true"></div>
      </div>
      <ol class="work__list">${featured.map(featuredRow).join('')}</ol>

      <div class="section__head section__head--sm reveal">
        <p class="eyebrow">${T(ui.playground)}</p>
        <h3>${T(ui.experiments)}</h3>
      </div>
      <ul class="cards">${playground.map(card).join('')}</ul>
    </section>

    <section class="exp" id="experience" data-theme="light">
      <div class="section__head reveal">
        <p class="eyebrow">${T(ui.path)}</p>
        <h2>${T(ui.experience)}</h2>
        <div class="stage stage--exp" aria-hidden="true"></div>
      </div>
      <ol class="timeline">
        ${experience
          .map(
            (j) => `
          <li class="timeline__item reveal">
            <span class="timeline__period">${T(j.period)}</span>
            <div>
              <h3>${T(j.role)}</h3>
              <a class="timeline__org" href="${j.url}" ${ext}>${T(j.org)}</a>
              <ul>${j.points.map((p) => `<li>${T(p)}</li>`).join('')}</ul>
            </div>
          </li>`,
          )
          .join('')}
      </ol>
      <div class="edu">
        ${education
          .map(
            (e) => `
          <div class="edu__item reveal">
            <span class="timeline__period">${e.period}</span>
            <h3>${T(e.title)}</h3>
            ${e.url ? `<a href="${e.url}" ${ext}>${T(e.org)} ↗</a>` : `<span>${T(e.org)}</span>`}
          </div>`,
          )
          .join('')}
      </div>
    </section>

    <section class="contact" id="contact" data-theme="dark">
      <div class="stage stage--contact" aria-hidden="true"></div>
      <div class="contact__body">
      <p class="eyebrow reveal">${T(ui.newProject)}</p>
      <h2 class="contact__big reveal">${T(ui.workTogether1)}${T(ui.workTogether2)}</h2>
      <a class="btn btn--accent btn--lg reveal" href="mailto:${profile.email}">${profile.email}</a>
      <ul class="contact__links">
        ${links
          .map(
            (l, i) => `
          <li class="reveal" style="--d:${i * 40}ms">
            <a href="${l.href}" ${l.href.startsWith('mailto') ? '' : ext}>${icon(l.icon)}<span>${T(l.label)}</span></a>
          </li>`,
          )
          .join('')}
      </ul>
      </div>
    </section>
  </main>
  <canvas class="avatar" aria-hidden="true"></canvas>

  <footer class="foot">
    <span>© ${year} ${T(profile.firstName)} ${T(profile.lastName)}</span>
    <span>${T(profile.headline)}</span>
  </footer>`;
}
