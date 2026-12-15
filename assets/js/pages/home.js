import { boot, t, localized, esc, icon, shared, reveal, sectionHeading, textLink, workCard, queryBlock, contactBanner, cssUrl } from '../core.js';
import { getDirection } from '../i18n.js';
import { fetchCases, fetchProjects, safe } from '../data.js';

boot({
  page: 'home',
  async load() {
    const [cases, projects] = await Promise.all([safe(fetchCases()), safe(fetchProjects())]);
    return { cases, projects };
  },

  meta() {
    const profile = shared.profiles[0];
    return { title: t('portfolioLabel'), description: localized(profile?.headline) || t('heroDescription') };
  },

  render({ cases, projects }) {
    const direction = getDirection();
    const profile = shared.profiles[0];
    const caseList = cases.data ?? [];
    const projectList = projects.data ?? [];
    const photo = profile?.photo_url;
    const cover = shared.settings?.hero_image_url;

    return `
      <section class="hero-section${cover ? ' hero-has-cover' : ''}">
        ${cover ? `<div class="hero-cover" style="background-image:${esc(cssUrl(cover))}" aria-hidden="true"></div>` : ''}
        <div class="hero-backdrop" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="hero-inner content-width" dir="${direction}">
          <div class="hero-copy">
            <span class="hero-overline"><span class="overline-line"></span>${esc(t('portfolioLabel'))}</span>
            <h1>
              <span class="hero-title-top">${esc(localized(profile?.name) || t('heroBrand'))}</span>
              <span class="hero-title-main">${esc(localized(profile?.headline) || t('heroTitle'))}</span>
            </h1>
            <p class="hero-student">${esc(localized(profile?.headline) || t('studentLabel'))}</p>
            <p class="hero-description">${esc(localized(profile?.bio) || t('heroDescription'))}</p>
            <div class="hero-actions">
              <a class="button button-dark" href="portfolio.html">${esc(t('explorePortfolio'))}${icon('arrow', 17)}</a>
              <a class="hero-secondary-link" href="about.html">${esc(t('meetBaraa'))}${icon('arrow', 16)}</a>
            </div>
            <a class="hero-scroll" href="#academic-journey"><span class="scroll-line"></span>${esc(t('scrollExplore'))}</a>
          </div>
          <div class="hero-art-wrap" aria-label="${esc(t('placeholderCopy'))}">
            <div class="hero-portrait-frame">
              ${
                photo
                  ? `<img class="hero-photo" src="${esc(photo)}" alt="${esc(localized(profile?.name))}" />`
                  : `<div class="hero-portrait-background">
                <span class="hero-orbit hero-orbit-one"></span>
                <span class="hero-orbit hero-orbit-two"></span>
                <span class="hero-portrait-arch"></span>
              </div>
              <div class="hero-artwork-person" aria-hidden="true">
                <span class="art-person-hair"></span><span class="art-person-face"></span><span class="art-person-neck"></span>
                <span class="art-person-coat"></span><span class="art-person-collar"></span><span class="art-person-earring"></span>
              </div>
              <span class="hero-art-number">01 <i></i> 04</span>
              <span class="hero-art-caption">${esc(t('placeholderBadge'))}</span>`
              }
            </div>
            ${photo ? '' : `<div class="hero-art-note">${icon('spark', 20)}<span>${esc(t('placeholderCopy'))}</span></div>`}
            <span class="hero-deco-seal">${icon('tooth', 29)}</span>
          </div>
        </div>
        <div class="hero-bottom-line content-width">
          <span>${esc(t('studentLabel'))}</span><span>${esc(t('scrollLabel'))} ↓</span><span>01 — 04</span>
        </div>
      </section>

      <section class="intro-section content-width" id="academic-journey" dir="${direction}">
        ${reveal(
          `<span class="eyebrow"><span class="eyebrow-dot"></span>${esc(t('academicJourney'))}</span>
           <span class="intro-vertical-label">Baraa · ${esc(t('chapter'))} 01</span>`,
          'intro-aside',
        )}
        ${reveal(
          `<span class="intro-quote-mark">“</span>
           <h2>${esc(localized(profile?.bio) || t('journeyTitle'))}</h2>
           <p>${esc(localized(profile?.education) || t('journeyCopy'))}</p>
           ${textLink('about.html', t('viewProfile'))}`,
          'intro-main',
          0.1,
        )}
        ${reveal(
          `<div class="intro-art">
             <span class="intro-art-ring"></span><span class="intro-art-stem"></span><span class="intro-art-disc"></span>${icon('tooth', 42)}
           </div>
           <span class="intro-art-caption">${esc(t('placeholderBadge'))}</span>`,
          'intro-decoration',
          0.2,
        )}
      </section>

      <section class="section section-featured section-blush" dir="${direction}">
        <div class="content-width">
          <div class="section-topline">
            ${sectionHeading({ eyebrow: t('featuredCases'), title: t('cases'), description: t('portfolioIntro') })}
            ${textLink('portfolio.html', t('viewAll'))}
          </div>
          ${queryBlock(cases, caseList.length === 0)}
          ${caseList.length ? `<div class="work-grid work-grid-featured">${caseList.slice(0, 3).map((item, i) => workCard(item, 'clinical-cases', i)).join('')}</div>` : ''}
        </div>
      </section>

      <section class="section section-projects" dir="${direction}">
        <div class="content-width">
          <div class="section-topline">
            ${sectionHeading({ eyebrow: t('featuredProjects'), title: t('projects') })}
            ${textLink('portfolio.html#academic-projects', t('viewAll'))}
          </div>
          ${queryBlock(projects, projectList.length === 0)}
          ${projectList.length ? `<div class="work-grid work-grid-projects">${projectList.slice(0, 2).map((item, i) => workCard(item, 'academic-projects', i)).join('')}</div>` : ''}
        </div>
      </section>

      ${contactBanner()}`;
  },
});
