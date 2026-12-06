import { profile, skills, experience, education, featured, playground, links, type Project } from './data';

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
        <span class="work__blurb">${p.blurb}</span>
      </span>
      <span class="work__tags">${p.tags.map((t) => `<em>${t}</em>`).join('')}</span>
      <span class="work__go">${icon('arrow')}</span>
      ${art(p, i)}
    </a>
    ${p.code ? `<a class="work__code" href="${p.code}" ${ext}>Source</a>` : ''}
  </li>`;

const card = (p: Project, i: number) => `
  <li class="card reveal" style="--d:${i * 60}ms">
    ${art(p, i + featured.length)}
    <h4>${p.title}</h4>
    <p>${p.blurb}</p>
    <div class="card__foot">
      <span class="card__tags">${p.tags.map((t) => `#${t}`).join(' ')}</span>
      <span class="card__links">
        <a href="${p.demo}" ${ext}>Demo</a>${p.code ? `<a href="${p.code}" ${ext}>Code</a>` : ''}
      </span>
    </div>
  </li>`;

export function render(root: HTMLElement) {
  const year = new Date().getFullYear();
  root.innerHTML = `
  <header class="nav">
    <a href="#top" class="nav__logo" aria-label="Back to top">MS</a>
    <nav class="nav__pill" aria-label="Sections">
      <a href="#about">About</a><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a>
    </nav>
    <a class="btn btn--accent" href="mailto:${profile.email}">Get in touch</a>
  </header>

  <main>
    <section class="hero" id="top" data-theme="light">
      <div class="hero__card">
        <canvas class="hero__canvas" aria-label="3D illustration of a developer desk"></canvas>
        <div class="hero__text">
          <h1 class="hero__name"><span>${profile.firstName}</span><span>${profile.lastName}</span></h1>
          <span class="tag">${profile.role}</span>
        </div>
        <a href="#about" class="hero__scroll" aria-label="Scroll to about"><span></span></a>
      </div>
    </section>

    <section class="about" id="about" data-theme="dark">
      <div class="about__sticky">
        <canvas class="about__canvas" aria-hidden="true"></canvas>
        <div class="about__cards">
          <div class="holo holo--a" data-at="0.08">
            <strong>${profile.firstName} ${profile.lastName}</strong>
            <small>${icon('pin')} ${profile.location}</small>
          </div>
          <div class="holo holo--b" data-at="0.28"><p>${profile.objective}</p></div>
          <div class="holo holo--c" data-at="0.48">
            <small>Currently</small><strong>${profile.now}</strong>
          </div>
          <div class="holo holo--d" data-at="0.66">
            <small>Toolbox</small>
            <ul class="chips">${skills.map((s) => `<li>${s}</li>`).join('')}</ul>
          </div>
        </div>
        <div class="about__counter" aria-hidden="true"><span>000</span></div>
      </div>
    </section>

    <section class="work" id="work" data-theme="light">
      <div class="section__head reveal">
        <p class="eyebrow">Selected work</p>
        <h2>Projects</h2>
        <div class="stage stage--work" aria-hidden="true"></div>
      </div>
      <ol class="work__list">${featured.map(featuredRow).join('')}</ol>

      <div class="section__head section__head--sm reveal">
        <p class="eyebrow">Playground</p>
        <h3>Small experiments</h3>
      </div>
      <ul class="cards">${playground.map(card).join('')}</ul>
    </section>

    <section class="exp" id="experience" data-theme="light">
      <div class="section__head reveal">
        <p class="eyebrow">Path so far</p>
        <h2>Experience</h2>
        <div class="stage stage--exp" aria-hidden="true"></div>
      </div>
      <ol class="timeline">
        ${experience
          .map(
            (j) => `
          <li class="timeline__item reveal">
            <span class="timeline__period">${j.period}</span>
            <div>
              <h3>${j.role}</h3>
              <a class="timeline__org" href="${j.url}" ${ext}>${j.org}</a>
              <ul>${j.points.map((p) => `<li>${p}</li>`).join('')}</ul>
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
            <h3>${e.title}</h3>
            ${e.url ? `<a href="${e.url}" ${ext}>${e.org} ↗</a>` : `<span>${e.org}</span>`}
          </div>`,
          )
          .join('')}
      </div>
    </section>

    <section class="contact" id="contact" data-theme="dark">
      <div class="stage stage--contact" aria-hidden="true"></div>
      <div class="contact__body">
      <p class="eyebrow reveal">Start a new project</p>
      <h2 class="contact__big reveal"><span>Let's work</span><span>together!</span></h2>
      <a class="btn btn--accent btn--lg reveal" href="mailto:${profile.email}">${profile.email}</a>
      <ul class="contact__links">
        ${links
          .map(
            (l, i) => `
          <li class="reveal" style="--d:${i * 40}ms">
            <a href="${l.href}" ${l.href.startsWith('mailto') ? '' : ext}>${icon(l.icon)}<span>${l.label}</span></a>
          </li>`,
          )
          .join('')}
      </ul>
      </div>
    </section>
  </main>
  <canvas class="avatar" aria-hidden="true"></canvas>

  <footer class="foot">
    <span>© ${year} ${profile.firstName} ${profile.lastName}</span>
    <span>${profile.headline}</span>
  </footer>`;
}
