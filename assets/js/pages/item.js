// Detail page for a practical work or an academic project:  item.html?type=practical-works&slug=...
import { boot, t, localized, esc, icon, reveal, workArtwork, contactBanner } from '../core.js';
import { getDirection } from '../i18n.js';
import { fetchItemBySlug } from '../data.js';

const params = new URLSearchParams(location.search);
const type = params.get('type') === 'academic-projects' ? 'academic-projects' : 'practical-works';
const slug = params.get('slug') ?? '';
const table = type === 'academic-projects' ? 'academic_projects' : 'practical_works';

boot({
  page: '',

  async load() {
    return { item: slug ? await fetchItemBySlug(table, slug) : null };
  },

  meta({ item }) {
    return { title: localized(item?.title) || t(type === 'academic-projects' ? 'projectDetail' : 'practicalDetail'), description: localized(item?.summary ?? item?.description) };
  },

  render({ item }) {
    const direction = getDirection();
    if (!item) {
      return `
        <div class="case-unavailable content-width">
          ${icon('spark', 30)}
          <h1>${esc(t('unavailable'))}</h1>
          <a class="button button-dark" href="portfolio.html#${type}">${esc(t('backToPortfolio'))}${icon('arrow', 17)}</a>
        </div>
        ${contactBanner()}`;
    }
    const images = item.content_images ?? [];
    const lead = localized(item.summary) || localized(item.description);
    const body = localized(item.summary) ? localized(item.description) : '';

    return `
      <section class="case-hero" dir="${direction}">
        <div class="content-width">
          <a class="back-link" href="portfolio.html#${type}">${icon('arrow', 17)}${esc(t('backToPortfolio'))}</a>
          <div class="case-heading">
            <span class="eyebrow"><span class="eyebrow-dot"></span>${esc(t(type === 'academic-projects' ? 'projectDetail' : 'practicalDetail'))}</span>
            <h1>${esc(localized(item.title))}</h1>
            <p>${esc(lead)}</p>
            ${item.student_role ? `<span class="case-role-tag">${icon('tooth', 16)}${esc(localized(item.student_role))}</span>` : ''}
          </div>
        </div>
      </section>
      <section class="case-content content-width" dir="${direction}">
        <div class="case-main">
          ${
            images.length
              ? `<div class="case-gallery">${images
                  .map((image, index) =>
                    reveal(
                      `<figure><img src="${esc(image.url)}" alt="${esc(localized(image.alt_text))}" loading="lazy" />
                         <figcaption>${esc(localized(image.caption) || localized(image.alt_text))}</figcaption></figure>`,
                      '',
                      index * 0.06,
                    ),
                  )
                  .join('')}</div>`
              : `<div class="case-visual-empty">${workArtwork(undefined, '', 1)}<p>${esc(t('placeholderCopy'))}</p></div>`
          }
          ${body ? reveal(`<span class="eyebrow"><span class="eyebrow-dot"></span>${esc(t(type === 'academic-projects' ? 'projectDetail' : 'practicalDetail'))}</span><p>${esc(body)}</p>`, 'case-description') : ''}
          ${item.student_role && localized(item.student_role) ? reveal(`<span class="eyebrow"><span class="eyebrow-dot"></span>${esc(t('studentRole'))}</span><p>${esc(localized(item.student_role))}</p>`, 'case-description') : ''}
        </div>
        <aside class="case-aside">
          <span class="eyebrow">${esc(t('publishedOnly'))}</span>
          <p>${esc(t('educationalDisclaimer'))}</p>
          <a class="button button-outline" href="contact.html">${esc(t('navContact'))}${icon('arrow', 17)}</a>
        </aside>
      </section>
      ${contactBanner()}`;
  },
});
