/**
 * Marriage biodata · page logic
 *
 *  - Renders every profile value from js/profile-data.js (Tamil + English)
 *  - Language switch, section navigation, scroll progress
 *  - Photo gallery with a fullscreen viewer (keyboard, buttons, swipe)
 *  - Contact actions: call, WhatsApp enquiry, copy number
 *  - One-page A4 PDF (html2canvas + jsPDF, loaded on demand) with a
 *    browser-print fallback
 *  - GSAP scroll animations, skipped entirely for reduced-motion users
 */
(function () {
  'use strict';

  const P = window.PROFILE;
  if (!P) return;

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed = () => !reduceMotionQuery.matches && !!window.gsap;

  let lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'ta';

  /* ------------------------------------------------------------------
     Template vocabulary (not profile-specific)
     ------------------------------------------------------------------ */
  const UI = {
    sheetTitle: { ta: 'திருமண சுயவிவரம்', en: 'Marriage Biodata' },
    hPersonal: { ta: 'தனிப்பட்ட விவரங்கள்', en: 'Personal Details' },
    hCareer: { ta: 'கல்வி மற்றும் தொழில்', en: 'Education & Career' },
    hFamily: { ta: 'குடும்ப விவரங்கள்', en: 'Family Details' },
    hHoroscope: { ta: 'ஜாதக விவரங்கள்', en: 'Horoscope Details' },
    hExpect: { ta: 'எதிர்பார்ப்பு', en: 'Partner Expectations' },
    hContact: { ta: 'தொடர்புக்கு', en: 'Contact' },
    call: { ta: 'அழைக்க', en: 'Call' },
    whatsapp: { ta: 'WhatsApp-ல் விசாரிக்க', en: 'Enquire on WhatsApp' },
    copy: { ta: 'எண்ணை நகலெடு', en: 'Copy number' },
    copyDone: { ta: 'நகலெடுக்கப்பட்டது', en: 'Copied' },
    copied: { ta: 'தொடர்பு எண் நகலெடுக்கப்பட்டது', en: 'Phone number copied' },
    copyFailed: { ta: 'நகலெடுக்க இயலவில்லை. எண்: ', en: 'Couldn’t copy automatically. The number is ' },
    viewFull: { ta: 'முழுத்திரையில் காண்க', en: 'view full screen' },
    preparing: { ta: 'PDF தயாராகிறது…', en: 'Preparing your PDF…' },
    downloaded: { ta: 'PDF பதிவிறக்கப்பட்டது', en: 'PDF downloaded' },
    pdfFailed: {
      ta: 'இங்கே PDF உருவாக்க இயலவில்லை. அச்சு சாளரத்தில் “Save as PDF” தேர்வு செய்யவும்.',
      en: 'Couldn’t create the PDF here. Choose “Save as PDF” in the print window instead.'
    }
  };

  /** Abbreviations exactly as written in Tamil jathagam charts. */
  const PLANETS = {
    sun: { abbr: { ta: 'சூரி', en: 'Sun' }, name: { ta: 'சூரியன்', en: 'Sun' } },
    moon: { abbr: { ta: 'சந்', en: 'Moon' }, name: { ta: 'சந்திரன்', en: 'Moon' } },
    mars: { abbr: { ta: 'செவ்', en: 'Mars' }, name: { ta: 'செவ்வாய்', en: 'Mars' } },
    mercury: { abbr: { ta: 'புத', en: 'Merc' }, name: { ta: 'புதன்', en: 'Mercury' } },
    jupiter: { abbr: { ta: 'குரு', en: 'Jup' }, name: { ta: 'குரு', en: 'Jupiter' } },
    venus: { abbr: { ta: 'சுக்', en: 'Ven' }, name: { ta: 'சுக்கிரன்', en: 'Venus' } },
    saturn: { abbr: { ta: 'சனி', en: 'Sat' }, name: { ta: 'சனி', en: 'Saturn' } },
    rahu: { abbr: { ta: 'ராகு', en: 'Rahu' }, name: { ta: 'ராகு', en: 'Rahu' } },
    ketu: { abbr: { ta: 'கேது', en: 'Ketu' }, name: { ta: 'கேது', en: 'Ketu' } },
    lagna: { abbr: { ta: 'ல', en: 'Lagna' }, name: { ta: 'லக்னம்', en: 'Lagna (ascendant)' } }
  };

  /**
   * South Indian chart: signs sit in fixed boxes around a 4×4 grid.
   * `order` is zodiac order from Mesham, used for the reveal sequence.
   */
  const SIGNS = [
    { key: 'meenam', ta: 'மீனம்', en: 'Meenam (Pisces)', row: 1, col: 1, order: 11 },
    { key: 'mesham', ta: 'மேஷம்', en: 'Mesham (Aries)', row: 1, col: 2, order: 0 },
    { key: 'rishabam', ta: 'ரிசபம்', en: 'Rishabam (Taurus)', row: 1, col: 3, order: 1 },
    { key: 'mithunam', ta: 'மிதுனம்', en: 'Mithunam (Gemini)', row: 1, col: 4, order: 2 },
    { key: 'kadagam', ta: 'கடகம்', en: 'Kadagam (Cancer)', row: 2, col: 4, order: 3 },
    { key: 'simmam', ta: 'சிம்மம்', en: 'Simmam (Leo)', row: 3, col: 4, order: 4 },
    { key: 'kanni', ta: 'கன்னி', en: 'Kanni (Virgo)', row: 4, col: 4, order: 5 },
    { key: 'thulam', ta: 'துலாம்', en: 'Thulam (Libra)', row: 4, col: 3, order: 6 },
    { key: 'viruchigam', ta: 'விருச்சிகம்', en: 'Viruchigam (Scorpio)', row: 4, col: 2, order: 7 },
    { key: 'dhanusu', ta: 'தனுசு', en: 'Dhanusu (Sagittarius)', row: 4, col: 1, order: 8 },
    { key: 'magaram', ta: 'மகரம்', en: 'Magaram (Capricorn)', row: 3, col: 1, order: 9 },
    { key: 'kumbam', ta: 'கும்பம்', en: 'Kumbam (Aquarius)', row: 2, col: 1, order: 10 }
  ];

  /* ------------------------------------------------------------------
     Text helpers
     ------------------------------------------------------------------ */
  const TAMIL = /[஀-௿]/;
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const langOf = (s) => (TAMIL.test(s) ? 'ta' : 'en');
  const isPair = (v) => v !== null && typeof v === 'object';

  /** Plain text of a value in the active language. */
  const cur = (v, l = lang) => (isPair(v) ? (v[l] != null ? v[l] : (v.ta != null ? v.ta : v.en)) : (v == null ? '' : String(v)));

  /**
   * Bilingual markup for a value. Both languages are rendered once; CSS shows
   * the active one. With `orig`, English mode also shows the original Tamil.
   */
  function bi(v, opts) {
    if (v == null || v === '') return '';
    if (!isPair(v)) return `<span lang="${langOf(String(v))}">${esc(v)}</span>`;
    const ta = v.ta != null ? v.ta : v.en;
    const en = v.en != null ? v.en : v.ta;
    if (ta === en) return `<span lang="${langOf(ta)}">${esc(ta)}</span>`;
    let html = `<span data-l="ta" lang="${langOf(ta)}">${esc(ta)}</span><span data-l="en" lang="${langOf(en)}">${esc(en)}</span>`;
    if (opts && opts.orig && TAMIL.test(ta) && !TAMIL.test(en)) {
      html += `<span class="orig" data-l="en" lang="ta">${esc(ta)}</span>`;
    }
    return html;
  }

  const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${esc(id)}"/></svg>`;

  const contactPrefs = () => {
    const pv = P.privacy || {};
    const c = P.contact || {};
    return {
      phone: pv.showContact !== false && !!(c.phone && c.phone.display),
      address: pv.showAddress !== false && !!(c.address && c.address.value)
    };
  };

  /* ------------------------------------------------------------------
     Rendering
     ------------------------------------------------------------------ */
  function renderInto(name, html) {
    const el = $(`[data-render="${name}"]`);
    if (el) el.innerHTML = html;
    return el;
  }

  function ledgerRows(fields) {
    return fields.map((f) => `
      <div class="ledger-row reveal-item">
        <dt>${bi(f.label)}</dt>
        <dd>${bi(f.value, { orig: true })}${f.note ? `<span class="orig">${bi(f.note)}</span>` : ''}</dd>
      </div>`).join('');
  }

  function renderBindings() {
    const binds = {
      'brand': esc(cur(P.name, 'en')),
      'blessing-symbol': esc(P.blessing.symbol),
      'blessing-text': esc(P.blessing.text),
      'name-en': esc(cur(P.name, 'en')),
      'name-ta': esc(cur(P.name, 'ta')),
      'qualification': esc(P.qualification),
      'name-current': bi(P.name)
    };
    $$('[data-bind]').forEach((el) => {
      const v = binds[el.getAttribute('data-bind')];
      if (v != null) el.innerHTML = v;
    });
  }

  function renderHeroPhoto() {
    const img = $('#hero-photo');
    const ph = P.photos[P.heroPhoto || 0];
    if (!img || !ph) return;
    img.setAttribute('data-alt-ta', cur(ph.alt, 'ta'));
    img.setAttribute('data-alt-en', cur(ph.alt, 'en'));
    img.alt = cur(ph.alt);
    img.width = ph.width;
    img.height = ph.height;
    img.sizes = '(min-width: 900px) 370px, 68vw';
    img.srcset = `${ph.small} 600w, ${ph.src} ${ph.width}w`;
    img.src = ph.src;
  }

  function renderCareer() {
    renderInto('career', P.career.map((c) => `
      <div class="career-item reveal-item">
        <dt><span class="career-icon" aria-hidden="true">${icon(c.icon)}</span>${bi(c.label)}</dt>
        <dd>${bi(c.value, { orig: true })}</dd>
      </div>`).join(''));
  }

  function renderFamily() {
    const parent = (p) => `
      <article class="parent reveal-item">
        <dl>${p.fields.map((f, i) => `
          <div>
            <dt>${bi(f.label)}</dt>
            <dd${i === 0 ? ' class="parent-name"' : ''}>${bi(f.value, { orig: true })}</dd>
          </div>`).join('')}
        </dl>
      </article>`;
    const knot = '<div class="parents-knot" aria-hidden="true"><svg><use href="#lotus"/></svg></div>';
    const parents = P.family.parents.map(parent);
    renderInto('parents', parents.length === 2 ? parents[0] + knot + parents[1] : parents.join(''));
    renderInto('family-details', ledgerRows(P.family.details));
  }

  const CHART_DOTS = (() => {
    let dots = '';
    for (let y = 0; y <= 4; y += 1) {
      for (let x = 0; x <= 4; x += 1) {
        if (!(x === 2 && y === 2)) dots += `<circle cx="${x}" cy="${y}" r=".028"/>`;
      }
    }
    return `<svg class="chart-dots" viewBox="0 0 4 4" aria-hidden="true" focusable="false">${dots}</svg>`;
  })();

  function chartLabel(chart, l) {
    const houses = SIGNS
      .filter((s) => (chart.houses[s.key] || []).length)
      .map((s) => `${s[l]}: ${chart.houses[s.key].map((k) => PLANETS[k].name[l]).join(', ')}`);
    return `${cur(chart.title, l)}. ${houses.join('; ')}`;
  }

  /** variant: 'site' (maroon band) or 'sheet' (A4 PDF / print). */
  function chartHTML(chart, variant) {
    const site = variant === 'site';
    const cells = SIGNS.map((s) => {
      const planets = (chart.houses[s.key] || []).filter((k) => PLANETS[k]);
      return `<div class="chart-cell" style="grid-row:${s.row};grid-column:${s.col}">${planets
        .map((k) => `<span class="planet" data-order="${s.order}">${bi(PLANETS[k].abbr)}</span>`).join('')}</div>`;
    }).join('');
    const ornament = site
      ? '<svg aria-hidden="true" focusable="false"><use href="#lotus"/></svg>'
      : '<img src="assets/decorations/lotus@4x.png" alt="" width="34" height="20">';
    const a11y = site
      ? ` role="img" aria-label="${esc(chartLabel(chart, lang))}" data-aria-ta="${esc(chartLabel(chart, 'ta'))}" data-aria-en="${esc(chartLabel(chart, 'en'))}"`
      : '';
    return `
      <figure class="chart ${site ? 'chart--site' : 's-chart'}" data-chart="${esc(chart.id)}">
        <div class="chart-frame">
          <div class="chart-grid"${a11y}>
            ${cells}
            <div class="chart-center" aria-hidden="true">${ornament}<span>${bi(chart.title)}</span></div>
            ${site ? CHART_DOTS : ''}
          </div>
        </div>
      </figure>`;
  }

  function renderHoroscope() {
    renderInto('horoscope-facts', P.horoscope.details.map((d) => `
      <div class="horo-fact reveal-item">
        <dt>${bi(d.label)}</dt>
        <dd>${bi(d.value, { orig: true })}${d.note ? `<span class="note">${bi(d.note)}</span>` : ''}</dd>
      </div>`).join(''));
    renderInto('charts', P.horoscope.charts.map((c) => chartHTML(c, 'site')).join(''));
  }

  function renderGallery() {
    renderInto('gallery', P.photos.map((ph, i) => {
      const labelTa = `${cur(ph.alt, 'ta')} (${i + 1}/${P.photos.length}), ${UI.viewFull.ta}`;
      const labelEn = `${cur(ph.alt, 'en')} (${i + 1}/${P.photos.length}), ${UI.viewFull.en}`;
      return `
        <li class="gallery-item reveal-item">
          <button type="button" class="gallery-btn" data-photo="${i}"
                  aria-label="${esc(lang === 'en' ? labelEn : labelTa)}" data-aria-ta="${esc(labelTa)}" data-aria-en="${esc(labelEn)}">
            <img src="${esc(ph.small)}" srcset="${esc(ph.small)} 600w, ${esc(ph.src)} ${ph.width}w"
                 sizes="(min-width: 1240px) 360px, (min-width: 640px) 31vw, 80vw"
                 width="${ph.width}" height="${ph.height}" alt="" loading="lazy" decoding="async">
            <span class="gallery-expand" aria-hidden="true">${icon('maximize-2')}</span>
          </button>
        </li>`;
    }).join(''));
  }

  function renderExpectations() {
    renderInto('expectations', P.expectations.map((e) => `
      <div class="expect-item reveal-item">
        <dt>${bi(e.label)}</dt>
        <dd>${bi(e.value, { orig: true })}</dd>
      </div>`).join(''));
  }

  const whatsappHref = () => {
    const w = P.contact.whatsapp;
    return `https://wa.me/${encodeURIComponent(w.number)}?text=${encodeURIComponent(cur(w.message))}`;
  };

  function renderContact() {
    const show = contactPrefs();
    if (!show.phone && !show.address) {
      $$('[data-contact-only]').forEach((el) => el.remove());
      return;
    }
    const c = P.contact;
    let html = '';
    if (show.phone) {
      html += `
        <div class="reveal-item">
          <p class="contact-label">${bi(c.phone.label)}</p>
          <a class="contact-phone" href="tel:${esc(c.phone.tel)}">${esc(c.phone.display)}</a>
        </div>`;
    }
    if (show.address) {
      html += `
        <p class="contact-address reveal-item">${icon('map-pin')}
          <span><span class="visually-hidden">${bi(c.address.label)}: </span>${bi(c.address.value, { orig: true })}</span>
        </p>`;
    }
    if (show.phone) {
      html += `
        <div class="contact-actions reveal-item">
          <a class="btn btn-primary" href="tel:${esc(c.phone.tel)}">${icon('phone')}${bi(UI.call)}</a>
          ${c.whatsapp ? `<a class="btn btn-outline" data-whatsapp href="${esc(whatsappHref())}" target="_blank" rel="noopener noreferrer">${icon('message-circle')}${bi(UI.whatsapp)}</a>` : ''}
          <button type="button" class="btn btn-ghost" data-action="copy-phone">${icon('copy')}<span data-copy-label>${bi(UI.copy)}</span></button>
        </div>`;
    }
    renderInto('contact', html);
  }

  function renderSheet() {
    const sheet = $('#sheet');
    if (!sheet) return;
    const ph = P.photos[P.pdfPhoto != null ? P.pdfPhoto : (P.heroPhoto || 0)];
    const show = contactPrefs();
    const c = P.contact;

    const rows = (fields) => fields.map((f) => `
      <div class="s-row">
        <dt>${bi(f.label)}</dt>
        <dd>${bi(f.value)}${f.note ? `<span class="s-note">${bi(f.note)}</span>` : ''}</dd>
      </div>`).join('');

    const family = P.family.parents.reduce((all, p) => all.concat(p.fields), []).concat(P.family.details);
    const personal = P.personal.filter((f) => f.key !== 'name');
    const corners = ['tl', 'tr', 'bl', 'br']
      .map((k) => `<img class="s-corner s-corner-${k}" src="assets/decorations/corner@4x.png" alt="" width="40" height="40">`).join('');

    let contactBlock = '';
    if (show.phone || show.address) {
      contactBlock = `
        <div>
          <h2 class="s-h">${bi(UI.hContact)}</h2>
          <dl class="s-list">
            ${show.address ? rows([c.address]) : ''}
            ${show.phone ? `<div class="s-row"><dt>${bi(c.phone.label)}</dt><dd class="s-phone">${esc(c.phone.display)}</dd></div>` : ''}
          </dl>
        </div>`;
    }

    sheet.innerHTML = `
      <div class="s-frame">
        <div class="s-inner">
          ${corners}
          <header class="s-head">
            <p class="s-sym" lang="ta">${esc(P.blessing.symbol)}</p>
            <p class="s-bless" lang="ta">${esc(P.blessing.text)}</p>
            <p class="s-title">${bi(UI.sheetTitle)}</p>
            <div class="s-orn"><span></span><img src="assets/decorations/lotus@4x.png" alt="" width="42" height="25"><span></span></div>
          </header>

          <section class="s-top">
            <div class="s-photo"><img src="${esc(ph.src)}" alt="" width="174" height="232"></div>
            <div class="s-id">
              <p class="s-id-name" data-l="ta" lang="ta">${esc(cur(P.name, 'ta'))}</p>
              <p class="s-id-alt is-latin" data-l="ta" lang="en">${esc(cur(P.name, 'en'))}</p>
              <p class="s-id-name is-latin" data-l="en" lang="en">${esc(cur(P.name, 'en'))}</p>
              <p class="s-id-alt" data-l="en" lang="ta">${esc(cur(P.name, 'ta'))}</p>
              <p class="s-id-qual" lang="en">${esc(P.qualification)}</p>
              <h2 class="s-h">${bi(UI.hPersonal)}</h2>
              <dl class="s-list">${rows(personal)}</dl>
            </div>
          </section>

          <section class="s-cols">
            <div><h2 class="s-h">${bi(UI.hCareer)}</h2><dl class="s-list">${rows(P.career)}</dl></div>
            <div><h2 class="s-h">${bi(UI.hFamily)}</h2><dl class="s-list">${rows(family)}</dl></div>
          </section>

          <section>
            <h2 class="s-h">${bi(UI.hHoroscope)}</h2>
            <div class="s-horo-grid">
              ${P.horoscope.charts.map((ch) => chartHTML(ch, 'sheet')).join('')}
              <dl class="s-facts">${P.horoscope.details.map((d) => `
                <div class="s-fact">
                  <dt>${bi(d.label)}</dt>
                  <dd>${bi(d.value)}${d.note ? `<span class="s-note">${bi(d.note)}</span>` : ''}</dd>
                </div>`).join('')}
              </dl>
            </div>
          </section>

          <section class="s-cols s-bottom">
            <div><h2 class="s-h">${bi(UI.hExpect)}</h2><dl class="s-list">${rows(P.expectations)}</dl></div>
            ${contactBlock}
          </section>
        </div>
      </div>`;
  }

  function validateData() {
    const signKeys = new Set(SIGNS.map((s) => s.key));
    P.horoscope.charts.forEach((ch) => {
      Object.keys(ch.houses).forEach((sign) => {
        if (!signKeys.has(sign)) console.warn(`[biodata] Unknown sign "${sign}" in chart "${ch.id}"`);
        ch.houses[sign].forEach((p) => {
          if (!PLANETS[p]) console.warn(`[biodata] Unknown planet "${p}" in chart "${ch.id}"`);
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     Language
     ------------------------------------------------------------------ */
  function setLang(next, persist) {
    if (next !== 'ta' && next !== 'en') return;
    lang = next;
    root.setAttribute('data-lang', next);
    root.lang = next;
    $$('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === next)));
    $$('[data-aria-ta]').forEach((el) => el.setAttribute('aria-label', el.getAttribute(`data-aria-${next}`)));
    $$('[data-alt-ta]').forEach((el) => { el.alt = el.getAttribute(`data-alt-${next}`); });
    const wa = $('[data-whatsapp]');
    if (wa) wa.href = whatsappHref();
    if (P.meta && P.meta.title) document.title = cur(P.meta.title);
    if (persist) {
      try { localStorage.setItem('biodata-lang', next); } catch (e) { /* storage unavailable */ }
    }
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  /* ------------------------------------------------------------------
     Header: menu, active section, progress
     ------------------------------------------------------------------ */
  function initNav() {
    const toggle = $('.nav-toggle');
    const nav = $('#primary-nav');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setOpen(false);
    });

    const links = new Map($$('a', nav).map((a) => [a.getAttribute('href').slice(1), a]));
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        const active = links.get(entry.target.id);
        if (active) { active.classList.add('is-active'); active.setAttribute('aria-current', 'location'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => io.observe(s));
  }

  function initScrollUI() {
    const header = $('#site-header');
    const bar = $('.scroll-progress span');
    let queued = false;
    const update = () => {
      queued = false;
      const y = window.scrollY || window.pageYOffset;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('is-scrolled', y > 8);
      if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  }

  /* ------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------ */
  let toastTimer = 0;
  function toast(message, ms) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), ms || 2800);
  }

  /* ------------------------------------------------------------------
     Lightbox
     ------------------------------------------------------------------ */
  const lightbox = (() => {
    const dlg = $('#lightbox');
    if (!dlg || typeof dlg.showModal !== 'function') {
      return { open: (i) => window.open(P.photos[i].src, '_blank', 'noopener') };
    }
    const img = $('.lb-img', dlg);
    const stage = $('[data-lb-stage]', dlg);
    const indexEl = $('[data-lb-index]', dlg);
    $('[data-lb-total]', dlg).textContent = String(P.photos.length);
    let index = 0;
    let opener = null;
    let swiped = false;

    const preload = (i) => { const im = new Image(); im.src = P.photos[(i + P.photos.length) % P.photos.length].src; };

    function setImage(i) {
      const ph = P.photos[i];
      img.width = ph.width;
      img.height = ph.height;
      img.src = ph.src;
      img.alt = cur(ph.alt);
      indexEl.textContent = String(i + 1);
      preload(i + 1);
      preload(i - 1);
    }

    function go(step) {
      const next = (index + step + P.photos.length) % P.photos.length;
      if (next === index) return;
      index = next;
      if (!motionAllowed()) { setImage(index); return; }
      const g = window.gsap;
      g.killTweensOf(img);
      g.to(img, {
        autoAlpha: 0, x: -step * 36, duration: 0.16, ease: 'power1.in',
        onComplete: () => {
          setImage(index);
          const show = () => g.fromTo(img, { autoAlpha: 0, x: step * 36 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out' });
          (img.decode ? img.decode() : Promise.resolve()).then(show, show);
        }
      });
    }

    function open(i, trigger) {
      opener = trigger || null;
      index = i;
      setImage(i);
      if (window.gsap) window.gsap.set(img, { clearProps: 'all' });
      dlg.showModal();
      root.classList.add('lb-open');
      if (motionAllowed()) window.gsap.fromTo(img, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
    }

    dlg.addEventListener('close', () => {
      root.classList.remove('lb-open');
      if (opener) opener.focus();
    });
    dlg.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lb]');
      if (btn) {
        const action = btn.getAttribute('data-lb');
        if (action === 'close') dlg.close();
        else go(action === 'prev' ? -1 : 1);
        return;
      }
      if ((e.target === dlg || e.target === stage) && !swiped) dlg.close();
    });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    // Swipe anywhere in the viewer (including over the arrow buttons).
    let startX = 0;
    let startY = 0;
    let tracking = false;
    dlg.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      tracking = true;
      swiped = false;
      startX = e.clientX;
      startY = e.clientY;
    });
    dlg.addEventListener('pointerup', (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swiped = true;
        go(dx < 0 ? 1 : -1);
      }
    });
    dlg.addEventListener('pointercancel', () => { tracking = false; });

    return { open };
  })();

  /* ------------------------------------------------------------------
     Contact: copy number
     ------------------------------------------------------------------ */
  async function copyPhone(btn) {
    const number = P.contact.phone.display;
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(number);
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = number;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
    }
    if (!ok) { toast(cur(UI.copyFailed) + number, 6000); return; }

    toast(cur(UI.copied));
    const use = $('use', btn);
    const label = $('[data-copy-label]', btn);
    if (use) use.setAttribute('href', '#i-check');
    if (label) label.innerHTML = bi(UI.copyDone);
    clearTimeout(btn._reset);
    btn._reset = setTimeout(() => {
      if (use) use.setAttribute('href', '#i-copy');
      if (label) label.innerHTML = bi(UI.copy);
    }, 2200);
  }

  /* ------------------------------------------------------------------
     PDF download (A4 portrait, single page)
     The sheet uses static font weights and PNG ornaments because some
     canvas implementations (Safari) ignore variable-font weights and
     draw stroke-only SVG images incompletely.
     ------------------------------------------------------------------ */
  const scriptCache = {};
  function loadScript(src) {
    if (!scriptCache[src]) {
      scriptCache[src] = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = resolve;
        s.onerror = () => { delete scriptCache[src]; reject(new Error(`Could not load ${src}`)); };
        document.head.appendChild(s);
      });
    }
    return scriptCache[src];
  }

  function imagesReady(container) {
    return Promise.all($$('img', container).map((img) => {
      if (img.complete && img.naturalWidth) return img.decode ? img.decode().catch(() => {}) : null;
      return new Promise((resolve) => { img.addEventListener('load', resolve, { once: true }); img.addEventListener('error', resolve, { once: true }); });
    }));
  }

  let pdfBusy = false;
  async function downloadPdf() {
    if (pdfBusy) return;
    pdfBusy = true;
    const buttons = $$('[data-action="download"]');
    buttons.forEach((b) => { b.setAttribute('aria-busy', 'true'); b.disabled = true; });
    toast(cur(UI.preparing), 20000);

    try {
      await Promise.all([loadScript('js/vendor/html2canvas.min.js'), loadScript('js/vendor/jspdf.umd.min.js')]);
      if (!window.html2canvas || !window.jspdf) throw new Error('PDF libraries unavailable');
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const sheet = $('#sheet');
      await imagesReady(sheet);

      const lowMemory = (navigator.deviceMemory && navigator.deviceMemory < 4) || window.innerWidth < 640;
      const canvas = await window.html2canvas(sheet, {
        scale: lowMemory ? 2.5 : 3,
        backgroundColor: '#FFF9EF',
        useCORS: true,
        logging: false,
        windowWidth: 1280,
        windowHeight: 1123,
        scrollX: 0,
        scrollY: 0,
        onclone: (doc) => {
          const stage = doc.querySelector('.sheet-stage');
          if (stage) { stage.style.left = '0px'; stage.style.top = '0px'; }
        }
      });

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      pdf.setProperties({ title: cur(P.meta.title, 'en'), subject: 'Marriage biodata' });
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
      pdf.save(`${P.pdf.fileName}${lang === 'en' ? '-English' : ''}.pdf`);
      toast(cur(UI.downloaded));
    } catch (err) {
      toast(cur(UI.pdfFailed), 6000);
      setTimeout(() => window.print(), 900);
    } finally {
      pdfBusy = false;
      buttons.forEach((b) => { b.removeAttribute('aria-busy'); b.disabled = false; });
    }
  }

  /* ------------------------------------------------------------------
     Clicks (delegated)
     ------------------------------------------------------------------ */
  function initActions() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-set-lang], [data-photo], [data-action]');
      if (!target) return;
      if (target.hasAttribute('data-set-lang')) { setLang(target.getAttribute('data-set-lang'), true); return; }
      if (target.hasAttribute('data-photo')) { lightbox.open(Number(target.getAttribute('data-photo')), target); return; }
      const action = target.getAttribute('data-action');
      if (action === 'download') downloadPdf();
      else if (action === 'print') window.print();
      else if (action === 'copy-phone') copyPhone(target);
    });
  }

  /* ------------------------------------------------------------------
     Motion (GSAP + ScrollTrigger)
     ------------------------------------------------------------------ */
  function initMotion() {
    const gsap = window.gsap;
    const ST = window.ScrollTrigger;
    if (!gsap || !ST) { root.classList.remove('motion-ok'); return; }
    gsap.registerPlugin(ST);

    if (reduceMotionQuery.addEventListener) {
      reduceMotionQuery.addEventListener('change', () => root.classList.toggle('motion-ok', !reduceMotionQuery.matches));
    }

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      /* 1 · Opening: the invitation card assembles once */
      const intro = gsap.timeline({ defaults: { ease: 'power2.out' } });
      intro
        .fromTo('.hero-portrait .arch', { autoAlpha: 0, scale: 1.035 }, { autoAlpha: 1, scale: 1, duration: 1.2 }, 0)
        .fromTo('.arch-line', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut', stagger: 0.2 }, 0.15)
        .fromTo('[data-hero]', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.09 }, 0.2)
        .fromTo('.invite-card > .corner', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, stagger: 0.06 }, 0.6);

      /* 2 · Subtle parallax on decoration only */
      gsap.to('.hero-lotus', {
        yPercent: 28, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.hero-backdrop', {
        y: 60, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });

      /* 3 · Section headings and staggered content */
      $$('.section-head').forEach((head) => {
        gsap.from(head.children, {
          autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.12, ease: 'power2.out',
          scrollTrigger: { trigger: head, start: 'top 88%', once: true }
        });
      });

      const items = $$('.reveal-item');
      gsap.set(items, { autoAlpha: 0, y: 20 });
      ST.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out', overwrite: true })
      });

      /* 4 · The horoscope band opens like a silk border, planets are placed in zodiac order */
      gsap.fromTo('.section--band',
        { clipPath: 'inset(-20px 3.5% -20px 3.5%)' },
        { clipPath: 'inset(-20px 0% -20px 0%)', ease: 'none',
          scrollTrigger: { trigger: '.section--band', start: 'top bottom', end: 'top 35%', scrub: true } });

      $$('.chart--site').forEach((chart) => {
        const planets = $$('.planet', chart).sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
        const tl = gsap.timeline({ scrollTrigger: { trigger: chart, start: 'top 78%', once: true } });
        tl.from($$('.chart-dots circle', chart), { attr: { r: 0 }, duration: 0.5, stagger: 0.015, ease: 'power1.out' }, 0)
          .from($('.chart-center', chart).children, { autoAlpha: 0, y: 8, duration: 0.6, stagger: 0.1 }, 0.1)
          .from(planets, { autoAlpha: 0, scale: 0.6, duration: 0.45, stagger: 0.09, ease: 'back.out(2)' }, 0.3);
      });
    });

    window.addEventListener('load', () => ST.refresh());
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  function boot() {
    validateData();
    renderBindings();
    renderHeroPhoto();
    renderInto('personal', ledgerRows(P.personal));
    renderCareer();
    renderFamily();
    renderHoroscope();
    renderGallery();
    renderExpectations();
    renderContact();
    renderSheet();
    setLang(lang, false);

    initNav();
    initScrollUI();
    initActions();
    try {
      initMotion();
    } catch (err) {
      root.classList.remove('motion-ok');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
