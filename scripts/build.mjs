// Генератор статичного сайту. Запуск: node scripts/build.mjs
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  company as C, warranty as W, history, equipment, equipmentBrands, partners,
  services, priceNote, priceUpdated, classes, blog,
} from '../src/data.mjs';
import { icon, logo, wheelArt } from '../src/icons.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VERSION = Date.now().toString(36);

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (v) => {
  if (v === undefined || v === null || v === '') return '—';
  if (typeof v === 'number') return v.toLocaleString('uk-UA').replace(/ /g, ' ') + '&nbsp;грн';
  return esc(v).replace(/\d[\d ]*\d|\d/g, (m) => Number(m.replace(/ /g, '')).toLocaleString('uk-UA').replace(/\u00a0/g, '&nbsp;')).replace(/ /g, '&nbsp;') + '&nbsp;грн';
};
const lcFirst = (t) => (/^[A-ZА-ЯІЇЄҐ][a-zа-яіїєґ’ʼ'-]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
const fromPrice = (s) => (s.from ? `від ${s.from.toLocaleString('uk-UA').replace(/ /g, ' ')} грн` : 'ціну уточнюйте');
const telLink = (p, cls = '', extra = '') => `<a class="${cls}" href="tel:${p.tel}" data-track="phone"${extra}>${p.label}</a>`;

let CUR = 'ua/index.html'; // поточна сторінка (шлях від кореня)
const u = (target) => {
  // target: шлях від кореня, напр. 'ua/price/' або 'assets/css/main.css'
  const fromDir = posix.dirname(CUR);
  let r = posix.relative(fromDir, target.replace(/\/$/, '') || '.');
  if (!r) r = '.';
  return target.endsWith('/') ? (r === '.' ? './' : r + '/') : r;
};
const svcUrl = (s) => u(`ua/${s.slug}.html`);
const canonical = (path) => `${C.site}/${path.replace(/index\.html$/, '')}`;

const NAV = [
  { href: 'ua/price/', label: 'Ціни' },
  { href: 'ua/pro-kompaniyu/', label: 'Про нас' },
  { href: 'ua/warranty/', label: 'Гарантія' },
  { href: 'ua/blog/', label: 'Блог' },
  { href: 'ua/contact-us/', label: 'Контакти' },
];

// ---------- компоненти ----------
const serviceOptions = (selected = '') =>
  ['<option value="">Оберіть послугу</option>',
    `<option value="Не знаю, потрібна діагностика"${selected === 'diag?' ? ' selected' : ''}>Не знаю — потрібна діагностика</option>`,
    ...services.map((s) => `<option${s.title === selected ? ' selected' : ''}>${esc(s.title)}</option>`)].join('');

function leadForm({ id, title = '', sub = '', service = '', variant = '', button = 'Записатися на сервіс', car = false }) {
  return `
<form class="lead ${variant}" id="${id}" novalidate data-lead>
  ${title ? `<div class="lead__head"><p class="lead__title">${title}</p>${sub ? `<p class="lead__sub">${sub}</p>` : ''}</div>` : ''}
  <div class="lead__fields">
    <label class="field">
      <span class="field__label">Телефон <i aria-hidden="true">*</i></span>
      <input type="tel" name="phone" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required aria-required="true" aria-describedby="${id}-err">
    </label>
    <label class="field">
      <span class="field__label">Ім’я</span>
      <input type="text" name="name" autocomplete="given-name" placeholder="Як до вас звертатися">
    </label>
    ${car ? `<label class="field">
      <span class="field__label">Авто</span>
      <input type="text" name="car" placeholder="Марка, модель, рік">
    </label>` : ''}
    <label class="field field--select">
      <span class="field__label">Послуга</span>
      <select name="service">${serviceOptions(service)}</select>
      ${icon('chevron', 'i field__chev')}
    </label>
    ${car ? `<label class="field field--wide">
      <span class="field__label">Коментар</span>
      <textarea name="comment" rows="2" placeholder="Що турбує: стук, помилка на панелі, планове ТО…"></textarea>
    </label>` : ''}
  </div>
  <p class="lead__err" id="${id}-err" role="alert" hidden>Вкажіть номер телефону у форматі +38 0XX XXX XX XX</p>
  <button class="btn btn--accent btn--block" type="submit">
    <span>${button}</span>${icon('arrow')}
  </button>
  <p class="lead__note">Майстер-приймальник передзвонить і узгодить зручний час візиту.</p>
  <div class="lead__ok" hidden>
    <span class="lead__ok-ico">${icon('check')}</span>
    <p class="lead__ok-title">Заявку прийнято</p>
    <p class="lead__ok-text">Ми зателефонуємо найближчим часом у робочі години: пн–пт 9:00–19:00, сб 9:00–15:00. Терміново? Телефонуйте: ${telLink(C.phones.main)}</p>
  </div>
</form>`;
}

const openStatus = () => `<span class="status" data-status><i class="status__dot"></i><span class="status__text">Пн–Пт 9:00–19:00, Сб 9:00–15:00</span></span>`;

function header(active) {
  const mega = services.map((s, i) => `
      <li><a class="mega__item" href="${svcUrl(s)}">
        <span class="mega__ico">${icon(s.icon)}</span>
        <span class="mega__txt"><b>${esc(s.short)}</b><small>${fromPrice(s)}</small></span>
      </a></li>`).join('');
  const nav = NAV.map((n) => `<li><a class="nav__link${active === n.href ? ' is-active' : ''}" href="${u(n.href)}"${active === n.href ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  return `
<a class="skip" href="#main">Перейти до змісту</a>
<div class="topbar">
  <div class="wrap topbar__in">
    <span class="topbar__item">${icon('pin')}${C.address}, ${C.city}</span>
    ${openStatus()}
    <span class="topbar__item topbar__right">${icon('parts')}Відділ запчастин: ${telLink(C.phones.parts)}</span>
  </div>
</div>
<header class="hdr" data-hdr>
  <div class="wrap hdr__in">
    <a class="hdr__logo" href="${u('ua/')}" aria-label="Тайр Ленд — на головну">${logo()}</a>
    <nav class="nav" aria-label="Головна навігація">
      <ul class="nav__list">
        <li class="nav__mega">
          <button class="nav__link nav__btn${active === 'services' ? ' is-active' : ''}" type="button" aria-expanded="false" aria-controls="mega" data-mega-btn>Послуги ${icon('chevron')}</button>
          <div class="mega" id="mega" data-mega>
            <div class="wrap mega__in">
              <ul class="mega__grid">${mega}</ul>
              <aside class="mega__aside">
                <p class="eyebrow">Не знаєте причину?</p>
                <p class="mega__aside-title">Почніть з комплексної діагностики</p>
                <p class="mega__aside-text">Ходова, двигун, фарба та комп’ютер — за один візит.</p>
                <a class="btn btn--accent btn--sm" href="${u('ua/diagnostika-avtomobilya.html')}">Детальніше ${icon('arrow')}</a>
                <a class="mega__all" href="${u('ua/posluhy/')}">Усі послуги ${icon('arrow')}</a>
              </aside>
            </div>
          </div>
        </li>
        ${nav}
      </ul>
    </nav>
    <div class="hdr__actions">
      <a class="hdr__phone" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')}<span>${C.phones.main.label}</span></a>
      <button class="btn btn--accent btn--sm hdr__cta" type="button" data-book>Записатися</button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="drawer" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" data-drawer hidden>
  <div class="drawer__in">
    <p class="eyebrow">Послуги</p>
    <ul class="drawer__svc">${services.map((s) => `<li><a href="${svcUrl(s)}">${icon(s.icon)}<span>${esc(s.short)}</span><small>${fromPrice(s)}</small></a></li>`).join('')}</ul>
    <ul class="drawer__nav">${NAV.map((n) => `<li><a href="${u(n.href)}">${n.label}</a></li>`).join('')}</ul>
    <div class="drawer__contacts">
      ${openStatus()}
      <a class="drawer__phone" href="tel:${C.phones.main.tel}" data-track="phone">${C.phones.main.label}</a>
      <p>${C.address}, ${C.city}</p>
      <button class="btn btn--accent btn--block" type="button" data-book>Записатися на сервіс</button>
    </div>
  </div>
</div>`;
}

function ctaSection({ title = 'Запишіться на сервіс', sub = 'Залиште номер — майстер-приймальник передзвонить, відповість на питання й узгодить зручний час.', service = '' } = {}) {
  return `
<section class="cta-final" aria-labelledby="cta-title">
  <div class="wrap cta-final__in">
    <div class="cta-final__copy reveal">
      <p class="eyebrow eyebrow--light">Запис онлайн</p>
      <h2 class="h2" id="cta-title">${title}</h2>
      <p class="cta-final__sub">${sub}</p>
      <ul class="cta-final__contacts">
        <li>${icon('phone')}<div><small>Майстер-приймальник</small>${telLink(C.phones.main, 'cta-final__tel')}</div></li>
        <li>${icon('clock')}<div><small>Графік роботи</small><span>Пн–Пт 9:00–19:00 · Сб 9:00–15:00</span></div></li>
        <li>${icon('pin')}<div><small>Адреса</small><span>${C.address}, ${C.city}</span></div></li>
      </ul>
    </div>
    <div class="cta-final__form reveal">
      ${leadForm({ id: 'lead-final', title: 'Онлайн-запис', sub: 'Відповідаємо в робочі години', service })}
    </div>
  </div>
</section>`;
}

function footer() {
  return `
<footer class="ftr">
  <div class="wrap ftr__grid">
    <div class="ftr__brand">
      <a href="${u('ua/')}" aria-label="Тайр Ленд — на головну">${logo('logo--light')}</a>
      <p>СТО повного циклу в Солом’янському районі Києва. Працюємо з ${history[1].year} року.</p>
      <a class="ftr__social" href="${C.instagram}" target="_blank" rel="noopener">${icon('instagram')}<span>@sto.tireland</span></a>
    </div>
    <nav class="ftr__col" aria-label="Послуги">
      <p class="ftr__h">Послуги</p>
      <ul>${services.map((s) => `<li><a href="${svcUrl(s)}">${esc(s.short)}</a></li>`).join('')}</ul>
    </nav>
    <nav class="ftr__col" aria-label="Компанія">
      <p class="ftr__h">Компанія</p>
      <ul>
        <li><a href="${u('ua/pro-kompaniyu/')}">Про компанію</a></li>
        <li><a href="${u('ua/pro-kompaniyu/')}#equipment">Обладнання</a></li>
        <li><a href="${u('ua/price/')}">Прайс-лист</a></li>
        <li><a href="${u('ua/warranty/')}">Гарантія</a></li>
        <li><a href="${u('ua/blog/')}">Блог</a></li>
        <li><a href="${u('ua/contact-us/')}">Контакти</a></li>
      </ul>
    </nav>
    <div class="ftr__col ftr__contacts">
      <p class="ftr__h">Контакти</p>
      <p class="ftr__label">Майстер-приймальник</p>
      <ul class="ftr__phones">${C.phones.reception.map((p) => `<li>${telLink(p)}</li>`).join('')}</ul>
      <p class="ftr__label">Відділ запчастин</p>
      <p>${telLink(C.phones.parts)}</p>
      <p class="ftr__label">Адреса</p>
      <p>${C.address}, ${C.city}</p>
      <p class="ftr__label">Графік</p>
      <p>${C.hours.map((h) => `${h.days}: ${h.time}`).join('<br>')}</p>
    </div>
  </div>
  <div class="wrap ftr__bottom">
    <span>© ${new Date().getFullYear()} TireLand · СТО Тайр Ленд</span>
    <a href="mailto:${C.email}">${C.email}</a>
  </div>
</footer>
<div class="mbar" data-mbar>
  <a class="mbar__call" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')}<span>Подзвонити</span></a>
  <button class="mbar__book" type="button" data-book>Записатися онлайн</button>
</div>
<dialog class="modal" id="book" aria-labelledby="book-title">
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close>${icon('close')}</button>
    <p class="eyebrow">Онлайн-запис</p>
    <p class="modal__title" id="book-title">Запис на сервіс</p>
    <p class="modal__sub">Залиште контакти — ми передзвонимо й узгодимо час. Або телефонуйте: ${telLink(C.phones.main)}</p>
    ${leadForm({ id: 'lead-modal', car: true, button: 'Надіслати заявку' })}
  </div>
</dialog>`;
}

const jsonLd = () => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'AutoRepair',
  name: 'СТО Тайр Ленд',
  alternateName: 'Tire Land',
  url: `${C.site}/ua/`,
  telephone: C.phones.reception.map((p) => p.tel),
  email: C.email,
  foundingDate: '2012',
  address: {
    '@type': 'PostalAddress', streetAddress: C.address, addressLocality: C.city, postalCode: C.postal, addressCountry: 'UA',
  },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '15:00' },
  ],
  sameAs: [C.instagram],
});

function layout({ path, title, desc, body, active = '', crumbs = null, extraHead = '', baseScript = '' }) {
  CUR = path;
  const crumbLd = crumbs ? `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${C.site}/${c.href}` })),
  })}</script>` : '';
  const html = `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
${baseScript}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical(path)}">
<meta name="theme-color" content="#121417">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="СТО Тайр Ленд">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical(path)}">
<meta property="og:image" content="${C.site}/assets/img/og.png">
<script>document.documentElement.classList.add('js')</script>
<link rel="icon" href="${u('assets/img/favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${u('assets/fonts/onest-cyr.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u('assets/css/main.css')}?v=${VERSION}">
<script type="application/ld+json">${jsonLd()}</script>
${crumbLd}
${extraHead}
</head>
<body>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="${u('assets/js/config.js')}?v=${VERSION}"></script>
<script src="${u('assets/js/main.js')}?v=${VERSION}" defer></script>
</body>
</html>`;
  const out = join(ROOT, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html.replace(/\n\s*\n/g, '\n'));
}

const breadcrumbs = (items) => `
<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>
  ${items.map((c, i) => i < items.length - 1 ? `<li><a href="${u(c.href)}">${esc(c.label)}</a></li>` : `<li aria-current="page">${esc(c.label)}</li>`).join('')}
</ol></nav>`;

function priceTable(rows, { caption = '', compact = false } = {}) {
  const multi = rows.some((r) => r.length > 2);
  return `
<div class="ptable${compact ? ' ptable--compact' : ''}">
  <table>
    ${caption ? `<caption class="sr-only">${esc(caption)}</caption>` : ''}
    <thead><tr><th scope="col">Послуга</th>${multi ? classes.map((c) => `<th scope="col" class="num">${c}</th>`).join('') : '<th scope="col" class="num">Вартість</th>'}</tr></thead>
    <tbody>
      ${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${multi
        ? (r.length === 2
          ? `<td class="num" data-label="${classes[0]}">${fmt(r[1])}</td><td class="num num--na" colspan="2" data-label="4×4, мікроавтобуси"><span class="muted">ціну уточнюйте</span></td>`
          : [1, 2, 3].map((k) => `<td class="num" data-label="${classes[k - 1]}">${fmt(r[k])}</td>`).join(''))
        : `<td class="num" data-label="Вартість">${fmt(r[1])}</td>`}</tr>`).join('')}
    </tbody>
  </table>
</div>`;
}

const sectionHead = ({ eyebrow, title, sub = '', id = '', light = false, aside = '' }) => `
<div class="shead${aside ? ' shead--split' : ''} reveal">
  <div>
    ${eyebrow ? `<p class="eyebrow${light ? ' eyebrow--light' : ''}">${eyebrow}</p>` : ''}
    <h2 class="h2"${id ? ` id="${id}"` : ''}>${title}</h2>
    ${sub ? `<p class="shead__sub">${sub}</p>` : ''}
  </div>
  ${aside}
</div>`;

// ---------- спільні блоки ----------
const proofFacts = [
  { n: '12+', l: 'років досвіду', d: 'Компанія з 2012 року, СТО — з 2013-го' },
  { n: '1000', u: 'м²', l: 'площа СТО', d: 'Ремонтна зона, кузовний цех і фарбування' },
  { n: '6 / 12', u: 'міс.', l: 'гарантія', d: 'На роботи / на запчастини' },
  { n: 'Bosch', l: 'авторизований партнер', d: 'З ремонту інжекторних систем' },
];

function warrantyBlock() {
  return `
<div class="wblock">
  <div class="wblock__main reveal">
    <div class="wfig"><span class="wfig__n">${W.works.term.split(' ')[0]}</span><span class="wfig__u">місяців<br>або ${W.works.mileage}</span><p>${W.works.label}</p></div>
    <div class="wfig"><span class="wfig__n">${W.parts.term.split(' ')[0]}</span><span class="wfig__u">місяців<br>або ${W.parts.mileage}</span><p>${W.parts.label}</p></div>
  </div>
  <ul class="wblock__extra reveal">
    <li><b>30 днів</b> — на роботи з автоелектрики та встановлення додаткового обладнання</li>
    <li><b>3 місяці або 5 000 км</b> — для автомобілів таксі</li>
  </ul>
</div>`;
}

// ---------- ГОЛОВНА ----------
function home() {
  CUR = 'ua/index.html';
  const popular = [
    ['Розвал-сходження 3D, одна вісь', 1200, 'rozval-skhodzhennya-3d'],
    ['Комп’ютерна діагностика Bosch Esi Tronic', 900, 'diagnostika-avtomobilya'],
    ['Діагностика ходової частини', 650, 'remont-khodovoi'],
    ['Шиномонтаж R13, штамповані диски', 900, 'shinomontazh-ta-balansuvannya'],
    ['Заправка кондиціонера, 100 г фреону з маслом', 290, 'remont-ta-obslugovuvannya-avtokondycionera'],
    ['Підбір автофарби', 'від 250', 'pidbir-avtofarby'],
  ];
  const svcRows = services.map((s, i) => `
    <li class="svc reveal" style="--d:${(i % 2) * 60}ms">
      <a href="${svcUrl(s)}" class="svc__link">
        <span class="svc__num">${String(i + 1).padStart(2, '0')}</span>
        <span class="svc__ico">${icon(s.icon)}</span>
        <span class="svc__body">
          <span class="svc__title">${esc(s.title)}</span>
          <span class="svc__tags">${s.bullets.map(esc).join(' · ')}</span>
        </span>
        <span class="svc__price">${fromPrice(s)}</span>
        <span class="svc__go">${icon('arrowUpRight')}</span>
      </a>
    </li>`).join('');

  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__grid-bg" aria-hidden="true"></div>
  <div class="hero__art" aria-hidden="true">${wheelArt()}</div>
  <div class="wrap hero__in">
    <div class="hero__copy">
      <p class="eyebrow eyebrow--light hero__eyebrow"><span class="tag">СТО · Київ</span> ${C.district}, ${C.address}</p>
      <h1 class="hero__title" id="hero-title">СТО повного циклу <span>у Києві</span></h1>
      <p class="hero__lead">Діагностика, ходова, двигун, автоелектрика, кондиціонери, кузовний ремонт і фарбування — на&nbsp;1000&nbsp;м² з власною лабораторією підбору фарби.</p>
      <div class="hero__actions">
        <button class="btn btn--accent btn--lg" type="button" data-book>Записатися на сервіс ${icon('arrow')}</button>
        <a class="btn btn--ghost btn--lg" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')} ${C.phones.main.label}</a>
      </div>
      <p class="hero__status">${openStatus()}</p>
    </div>
    <div class="hero__form">
      ${leadForm({ id: 'lead-hero', title: 'Запис на сервіс', sub: 'Залиште номер — передзвонимо та підберемо зручний час', variant: 'lead--card' })}
    </div>
  </div>
  <div class="wrap">
    <dl class="facts">
      ${proofFacts.map((f) => `<div class="facts__item"><dt>${f.l}</dt><dd><b>${f.n}${f.u ? `<small>${f.u}</small>` : ''}</b><span>${f.d}</span></dd></div>`).join('')}
    </dl>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="svc-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: '10 напрямів', title: 'Що потрібно вашому авто?', id: 'svc-title', sub: 'Оберіть напрям, щоб побачити перелік робіт і ціни. Обслуговуємо легкові, 4×4, мікроавтобуси та авто бізнес-класу.' })}
    <ul class="svc-list">${svcRows}</ul>
    <div class="svc-help reveal">
      <div>
        <p class="svc-help__title">Не знаєте, що саме зламалося?</p>
        <p>Опишіть симптоми — майстер-приймальник підкаже, з чого почати. Або запишіться на комплексну діагностику: ходова, двигун, фарба й комп’ютер за один візит.</p>
      </div>
      <div class="svc-help__actions">
        <button class="btn btn--dark" type="button" data-book data-service="Не знаю, потрібна діагностика">Отримати консультацію</button>
        <a class="link-arrow" href="${u('ua/diagnostika-avtomobilya.html')}">Комплексна діагностика — ${fmt(1800)} ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="sec sec--prices" aria-labelledby="price-title">
  <div class="wrap prices">
    <div class="prices__copy">
      ${sectionHead({ eyebrow: 'Ціни', title: 'Обґрунтовані ціни — ще до візиту', id: 'price-title', sub: `${priceNote}` })}
      <div class="prices__actions reveal">
        <a class="btn btn--dark" href="${u('ua/price/')}">Повний прайс-лист ${icon('arrow')}</a>
        <span class="prices__upd">Ціни оновлено ${priceUpdated}</span>
      </div>
    </div>
    <ul class="pop reveal">
      ${popular.map(([n, p, slug]) => `<li><a href="${u(`ua/${slug}.html`)}"><span class="pop__n">${esc(n)}</span><span class="pop__dots" aria-hidden="true"></span><span class="pop__p">${fmt(p)}</span></a></li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec sec--ink why" aria-labelledby="why-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Переваги', title: 'Чому варто звернутися до&nbsp;Тайр&nbsp;Ленд', id: 'why-title', light: true })}
    <div class="why__grid">
      <article class="why__item why__item--lg reveal">
        <span class="why__k">01</span>
        <h3>Усе в одному місці</h3>
        <p>Ремонтна зона, цех кузовного ремонту та фарбування, лабораторія підбору фарби й відділ запчастин — на одній території площею 1000&nbsp;м². Не потрібно возити авто між різними сервісами.</p>
        <ul class="why__list">${['Діагностика', 'Ходова і розвал-сходження', 'Двигун', 'Автоелектрика', 'Кондиціонер', 'Кузов і фарбування'].map((x) => `<li>${icon('check')}${x}</li>`).join('')}</ul>
      </article>
      <article class="why__item reveal">
        <span class="why__k">02</span>
        <h3>Авторизації брендів</h3>
        <p>Авторизований партнер Bosch з ремонту інжекторних систем (з 2021) та авторизована торгова точка мастил Motul (з 2023).</p>
        <p class="why__brands">${partners.map((p) => `<span>${p}</span>`).join('')}</p>
      </article>
      <article class="why__item reveal">
        <span class="why__k">03</span>
        <h3>Обладнання світових брендів</h3>
        <p>3D-стенд Beissbarth, діагностика Bosch Esi Tronic, станція кондиціонерів Texa, інструмент Magneti Marelli, Oma, TopTul.</p>
        <a class="link-arrow link-arrow--light" href="${u('ua/pro-kompaniyu/')}#equipment">Обладнання ${icon('arrow')}</a>
      </article>
      <article class="why__item reveal">
        <span class="why__k">04</span>
        <h3>Гарантія на роботи й запчастини</h3>
        <p>6&nbsp;місяців або 10&nbsp;000&nbsp;км на роботи, 12&nbsp;місяців або 20&nbsp;000&nbsp;км на запчастини.</p>
        <a class="link-arrow link-arrow--light" href="${u('ua/warranty/')}">Умови гарантії ${icon('arrow')}</a>
      </article>
      <article class="why__item reveal">
        <span class="why__k">05</span>
        <h3>Власний відділ запчастин</h3>
        <p>Окремий відділ запчастин з прямою лінією: ${telLink(C.phones.parts)}</p>
      </article>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="how-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Як ми працюємо', title: 'Від заявки до гарантії — чотири кроки', id: 'how-title' })}
    <ol class="steps">
      <li class="reveal"><span class="steps__n">1</span><h3>Заявка</h3><p>Залиште номер на сайті або зателефонуйте майстру-приймальнику.</p></li>
      <li class="reveal"><span class="steps__n">2</span><h3>Узгодження</h3><p>Обговорюємо симптоми й підбираємо зручний день і час візиту.</p></li>
      <li class="reveal"><span class="steps__n">3</span><h3>Діагностика і ремонт</h3><p>Майстри визначають причину та виконують роботи на професійному обладнанні.</p></li>
      <li class="reveal"><span class="steps__n">4</span><h3>Гарантія</h3><p>До 6 місяців на роботи та до 12 місяців на запчастини.</p></li>
    </ol>
    <div class="steps__cta reveal">
      <button class="btn btn--accent btn--lg" type="button" data-book>Почати з заявки ${icon('arrow')}</button>
      <span>або ${telLink(C.phones.main, 'link-strong')}</span>
    </div>
  </div>
</section>

<section class="sec sec--sand lab" aria-labelledby="lab-title">
  <div class="wrap lab__in">
    <div class="lab__visual reveal" aria-hidden="true">
      <div class="swatches">
        ${['#1d2b3a', '#8a1c1c', '#c7c9cc', '#2f4f3a', '#e8e3d6', '#3b3f45', '#b56a1e', '#0f1a2c', '#9aa3ab'].map((c, i) => `<span style="--c:${c};--i:${i}"></span>`).join('')}
      </div>
      <p class="lab__code">VIN · КОД ФАРБИ · R-M BASF · ONETECH</p>
    </div>
    <div class="lab__copy">
      ${sectionHead({ eyebrow: 'Лабораторія з 2020 року', title: 'Власний підбір фарби — колір точно в тон', id: 'lab-title' })}
      <p class="lab__text reveal">Підбираємо фарбу за кодом або VIN — для ремонту в нашому кузовному цеху чи для вас у роздріб: аерозольні балончики та олівці для сколів. Основа — преміальна R-M BASF, а для оптимального бюджету — OneTech.</p>
      <ul class="ticks reveal">
        <li>${icon('check')}Підбір за VIN — найточніший спосіб</li>
        <li>${icon('check')}Комп’ютерний та візуальний підбір</li>
        <li>${icon('check')}Плавне розтушовування на сусідні елементи</li>
      </ul>
      <div class="lab__actions reveal">
        <a class="btn btn--dark" href="${u('ua/pidbir-avtofarby.html')}">Підбір фарби — від 250 грн ${icon('arrow')}</a>
        <a class="link-arrow" href="${u('ua/kuzovnoy-remont-avtomobilya.html')}">Кузовний ремонт ${icon('arrow')}</a>
      </div>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="eq-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Обладнання', title: 'Точність, яку можна перевірити', id: 'eq-title', sub: 'Професійне устаткування світових брендів — для діагностики без здогадок.', aside: `<a class="link-arrow reveal" href="${u('ua/pro-kompaniyu/')}#equipment">Усе обладнання ${icon('arrow')}</a>` })}
    <div class="spec reveal">
      ${equipment.map((e, i) => `<div class="spec__row"><span class="spec__i">${String(i + 1).padStart(2, '0')}</span><b class="spec__name">${e.name}</b><span class="spec__type">${e.type}</span><span class="spec__note">${e.note}</span></div>`).join('')}
    </div>
    <p class="brands reveal" aria-label="Бренди обладнання">${equipmentBrands.map((b) => `<span>${b}</span>`).join('')}</p>
  </div>
</section>

<section class="sec sec--sand" aria-labelledby="w-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Гарантія', title: 'Гарантія на роботи й запчастини', id: 'w-title', aside: `<a class="link-arrow reveal" href="${u('ua/warranty/')}">Повні умови ${icon('arrow')}</a>` })}
    ${warrantyBlock()}
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="blog-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Блог', title: 'Корисне від майстрів', id: 'blog-title', aside: `<a class="link-arrow reveal" href="${u('ua/blog/')}">Усі статті ${icon('arrow')}</a>` })}
    <ul class="posts">
      ${blog.slice(0, 3).map((b) => `<li class="reveal"><a href="${b.url}"><span class="posts__tag">${b.tag}</span><span class="posts__t">${esc(b.title)}</span>${icon('arrowUpRight')}</a></li>`).join('')}
    </ul>
  </div>
</section>

${mapSection()}
${ctaSection()}`;
  layout({
    path: 'ua/index.html',
    title: 'СТО Київ — ремонт і обслуговування авто | Тайр Ленд, Солом’янський район',
    desc: 'СТО повного циклу у Києві: діагностика, ходова, розвал-сходження 3D, двигун, автоелектрика, кондиціонери, кузовний ремонт і фарбування. Гарантія до 12 місяців. Запис онлайн.',
    body,
  });
}

function mapSection({ only = false } = {}) {
  const q = encodeURIComponent(C.geoQuery);
  if (only) return `
<section class="sec sec--paper sec--tight" aria-label="Карта">
  <div class="wrap">
    <div class="map__frame map__frame--wide reveal" data-map="https://maps.google.com/maps?q=${q}&amp;z=16&amp;output=embed">
      <button class="map__load" type="button"><span class="map__pin">${icon('pin')}</span><span>Показати карту</span><small>Завантажити Google Maps</small></button>
    </div>
  </div>
</section>`;
  return `
<section class="sec sec--paper map" aria-labelledby="map-title">
  <div class="wrap map__in">
    <div class="map__info reveal">
      <p class="eyebrow">Як нас знайти</p>
      <h2 class="h2" id="map-title">${C.address}</h2>
      <p class="map__sub">${C.city}, ${C.district} (${C.addressNote})</p>
      <dl class="map__dl">
        <div><dt>${icon('clock')}Графік</dt><dd>${C.hours.map((h) => `<span>${h.days}</span><b>${h.time}</b>`).join('')}</dd></div>
        <div><dt>${icon('phone')}Майстер-приймальник</dt><dd class="map__phones">${C.phones.reception.map((p) => telLink(p)).join('')}</dd></div>
        <div><dt>${icon('parts')}Відділ запчастин</dt><dd>${telLink(C.phones.parts)}</dd></div>
      </dl>
      <a class="btn btn--dark" href="https://www.google.com/maps/dir/?api=1&amp;destination=${q}" target="_blank" rel="noopener">${icon('route')} Прокласти маршрут</a>
    </div>
    <div class="map__frame reveal" data-map="https://maps.google.com/maps?q=${q}&amp;z=16&amp;output=embed">
      <button class="map__load" type="button">
        <span class="map__pin">${icon('pin')}</span>
        <span>Показати карту</span>
        <small>Завантажити Google Maps</small>
      </button>
    </div>
  </div>
</section>`;
}

// ---------- СТОРІНКА ПОСЛУГИ ----------
function servicePage(s, idx) {
  const path = `ua/${s.slug}.html`;
  CUR = path;
  const related = services.filter((x) => x !== s).slice(0, 10);
  const others = [...related.slice(idx), ...related.slice(0, idx)].slice(0, 3);
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/posluhy/', label: 'Послуги' }, { href: path, label: s.title }];
  const body = `
<section class="phero" aria-labelledby="ph-title">
  <div class="hero__grid-bg" aria-hidden="true"></div>
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    <div class="phero__in">
      <div class="phero__copy">
        <p class="eyebrow eyebrow--light"><span class="phero__ico">${icon(s.icon)}</span>Послуги СТО у Києві</p>
        <h1 class="phero__title" id="ph-title">${esc(s.title)}</h1>
        <p class="phero__lead">${esc(s.lead)}</p>
        <ul class="phero__tags">${s.bullets.map((b) => `<li>${icon('check')}${esc(b)}</li>`).join('')}</ul>
        <div class="hero__actions">
          <button class="btn btn--accent btn--lg" type="button" data-book data-service="${esc(s.title)}">Записатися ${icon('arrow')}</button>
          <a class="btn btn--ghost btn--lg" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')} ${C.phones.main.label}</a>
        </div>
      </div>
      <aside class="phero__card">
        <p class="phero__from"><small>Вартість</small><b>${fromPrice(s)}</b></p>
        <ul class="phero__meta">
          <li>${icon('shield')}<span>${s.slug === 'avtoelektrik' ? 'Гарантія 30 днів на роботи' : 'Гарантія до 6 міс. на роботи та до 12 міс. на запчастини'}</span></li>
          <li>${icon('clock')}<span>Пн–Пт 9:00–19:00, Сб 9:00–15:00</span></li>
          <li>${icon('pin')}<span>${C.address}</span></li>
        </ul>
        ${openStatus()}
      </aside>
    </div>
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="works-title">
  <div class="wrap split">
    <div>
      ${sectionHead({ eyebrow: 'Перелік робіт', title: 'Що ми робимо', id: 'works-title' })}
      <ol class="works reveal">${s.works.map((w) => `<li>${esc(w)}</li>`).join('')}</ol>
    </div>
    <aside class="note reveal">
      <p class="note__title">${esc(s.highlight.title)}</p>
      <p>${esc(s.highlight.text)}</p>
      ${s.highlight.link ? `<a class="link-arrow" href="${u('ua/' + s.highlight.link.href)}">${s.highlight.link.text} ${icon('arrow')}</a>` : ''}
    </aside>
  </div>
</section>

<section class="sec sec--sand" aria-labelledby="pr-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Ціни', title: `Ціни: ${esc(lcFirst(s.short))}`, id: 'pr-title', sub: priceNote, aside: `<a class="link-arrow reveal" href="${u('ua/price/')}">Повний прайс ${icon('arrow')}</a>` })}
    ${s.prices.length ? `<div class="reveal">${priceTable(s.prices, { caption: `Ціни: ${s.title}` })}</div><p class="ptable__foot">Ціни оновлено ${priceUpdated}. «Від» — мінімальна вартість; остаточна залежить від моделі та стану авто.</p>`
      : `<div class="noprice reveal"><p>Вартість робіт залежить від моделі авто та обсягу ремонту — майстер-приймальник назве її після короткої розмови або діагностики.</p><div class="noprice__actions"><a class="btn btn--dark" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')} ${C.phones.main.label}</a><button class="btn btn--line" type="button" data-book data-service="${esc(s.title)}">Дізнатися ціну</button></div></div>`}
  </div>
</section>

<section class="sec sec--paper" aria-labelledby="sw-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Гарантія', title: 'Ремонт з гарантією', id: 'sw-title', aside: `<a class="link-arrow reveal" href="${u('ua/warranty/')}">Умови ${icon('arrow')}</a>` })}
    ${warrantyBlock()}
  </div>
</section>

<section class="sec sec--paper sec--tight" aria-labelledby="rel-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Також виконуємо', title: 'Інші послуги', id: 'rel-title' })}
    <ul class="rel">${others.map((o) => `<li class="reveal"><a href="${svcUrl(o)}"><span class="rel__ico">${icon(o.icon)}</span><span class="rel__t">${esc(o.title)}</span><span class="rel__p">${fromPrice(o)}</span>${icon('arrow')}</a></li>`).join('')}</ul>
  </div>
</section>
${ctaSection({ title: 'Запишіться на сервіс', sub: `Послуга: ${esc(lcFirst(s.title))}. Залиште номер — майстер-приймальник передзвонить, відповість на питання й узгодить зручний час.`, service: s.title })}`;
  layout({ path, title: s.seoTitle, desc: s.seoDesc, body, active: 'services', crumbs: crumbs.map((c) => ({ ...c, href: c.href })) });
}

// ---------- ПОСЛУГИ (хаб) ----------
function servicesHub() {
  const path = 'ua/posluhy/index.html';
  CUR = path;
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/posluhy/', label: 'Послуги' }];
  const body = `
${pageHead({ crumbs, eyebrow: 'Послуги', title: 'Послуги СТО Тайр Ленд', lead: 'Повний цикл обслуговування й ремонту — від діагностики до кузовного ремонту та фарбування. Оберіть напрям, щоб побачити перелік робіт і ціни.' })}
<section class="sec sec--paper">
  <div class="wrap">
    <div class="hub">
      ${services.map((s, i) => `
      <article class="hub__item reveal">
        <a class="hub__head" href="${svcUrl(s)}">
          <span class="hub__ico">${icon(s.icon)}</span>
          <span class="hub__title"><small>${String(i + 1).padStart(2, '0')}</small>${esc(s.title)}</span>
          <span class="hub__price">${fromPrice(s)}</span>
        </a>
        <ul class="hub__works">${s.works.slice(0, 5).map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
        <a class="link-arrow" href="${svcUrl(s)}">Ціни та деталі ${icon('arrow')}</a>
      </article>`).join('')}
    </div>
  </div>
</section>
${ctaSection()}`;
  layout({ path, title: 'Послуги СТО у Києві — ремонт і обслуговування авто | Тайр Ленд', desc: 'Усі послуги СТО Тайр Ленд: діагностика, ходова, розвал-сходження 3D, шиномонтаж, двигун, автоелектрик, кондиціонер, кузов і фарбування, підбір фарби, ТО.', body, active: 'services', crumbs });
}

function pageHead({ crumbs, eyebrow, title, lead, side = '' }) {
  return `
<section class="phero phero--simple" aria-labelledby="ph-title">
  <div class="hero__grid-bg" aria-hidden="true"></div>
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    <div class="phero__in">
      <div class="phero__copy">
        <p class="eyebrow eyebrow--light">${eyebrow}</p>
        <h1 class="phero__title" id="ph-title">${title}</h1>
        ${lead ? `<p class="phero__lead">${lead}</p>` : ''}
      </div>
      ${side}
    </div>
  </div>
</section>`;
}

// ---------- ПРАЙС ----------
function pricePage() {
  const path = 'ua/price/index.html';
  CUR = path;
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/price/', label: 'Ціни' }];
  const withPrices = services.filter((s) => s.prices.length);
  const body = `
${pageHead({ crumbs, eyebrow: `Ціни оновлено ${priceUpdated}`, title: 'Прайс-лист на роботи', lead: priceNote, side: `<aside class="phero__card"><p class="phero__from"><small>Не знайшли послугу?</small><b>Запитайте майстра</b></p><a class="btn btn--accent btn--block" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')} ${C.phones.main.label}</a><button class="btn btn--ghost btn--block" type="button" data-book>Залишити заявку</button></aside>` })}
<section class="sec sec--paper">
  <div class="wrap pricepage">
    <aside class="pricepage__nav">
      <label class="psearch">${icon('search')}<input type="search" placeholder="Пошук послуги…" aria-label="Пошук послуги в прайсі" data-psearch></label>
      <nav aria-label="Розділи прайсу"><ul>${withPrices.map((s) => `<li><a href="#p-${s.slug}">${esc(s.short)}</a></li>`).join('')}</ul></nav>
    </aside>
    <div class="pricepage__body">
      ${withPrices.map((s) => `
      <section class="pgroup" id="p-${s.slug}" data-pgroup>
        <div class="pgroup__head"><h2 class="h3">${icon(s.icon)}${esc(s.title)}</h2><a class="link-arrow" href="${svcUrl(s)}">Про послугу ${icon('arrow')}</a></div>
        ${priceTable(s.prices, { caption: s.title })}
      </section>`).join('')}
      <p class="pricepage__empty" data-pempty hidden>Нічого не знайдено. Зателефонуйте — ${telLink(C.phones.main)} — і майстер назве ціну.</p>
      <div class="noprice">
        <p><b>Автоелектрика та техобслуговування</b> — вартість залежить від моделі авто та обсягу робіт. Уточніть у майстра-приймальника.</p>
        <div class="noprice__actions"><a class="btn btn--dark" href="tel:${C.phones.main.tel}" data-track="phone">${icon('phone')} ${C.phones.main.label}</a><button class="btn btn--line" type="button" data-book>Дізнатися ціну</button></div>
      </div>
      <p class="ptable__foot">«Від» — мінімальна вартість роботи; остаточна залежить від моделі та стану авто. Ціни на роботи для автоелектрики й техобслуговування уточнюйте в майстра-приймальника.</p>
    </div>
  </div>
</section>
${ctaSection({ title: 'Дізнайтеся точну вартість', sub: 'Назвіть модель авто та послугу — майстер-приймальник порахує вартість і запропонує час візиту.' })}`;
  layout({ path, title: 'Прайс-лист на роботи з ремонту авто в Києві | СТО Тайр Ленд', desc: `Ціни на послуги СТО Тайр Ленд: діагностика, розвал-сходження 3D, шиномонтаж, ходова, двигун, кондиціонер, кузовний ремонт. Оновлено ${priceUpdated}.`, body, active: 'ua/price/', crumbs });
}

// ---------- ПРО КОМПАНІЮ ----------
function aboutPage() {
  const path = 'ua/pro-kompaniyu/index.html';
  CUR = path;
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/pro-kompaniyu/', label: 'Про компанію' }];
  const body = `
${pageHead({ crumbs, eyebrow: 'Про компанію', title: 'Від продажу шин — до СТО повного циклу', lead: 'Тайр Ленд почав роботу у 2012 році з продажу автошин і дисків. Сьогодні це станція техобслуговування площею 1000 м² з кузовним цехом, лабораторією підбору фарби та авторизаціями Bosch і Motul.' })}
<section class="sec sec--paper">
  <div class="wrap">
    <dl class="facts facts--light">
      ${proofFacts.map((f) => `<div class="facts__item"><dt>${f.l}</dt><dd><b>${f.n}${f.u ? `<small>${f.u}</small>` : ''}</b><span>${f.d}</span></dd></div>`).join('')}
    </dl>
  </div>
</section>
<section class="sec sec--paper sec--flush" aria-labelledby="hist-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Історія', title: 'Як ми зростали', id: 'hist-title' })}
    <ol class="timeline">
      ${history.map((h) => `<li class="reveal"><span class="timeline__y">${h.year}</span><p>${esc(h.text)}</p></li>`).join('')}
    </ol>
  </div>
</section>
<section class="sec sec--ink" id="equipment" aria-labelledby="eqp-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Обладнання', title: 'Устаткування світових брендів', id: 'eqp-title', light: true, sub: `Використовуємо обладнання ${equipmentBrands.join(', ')} та інших виробників.` })}
    <div class="spec spec--dark reveal">
      ${equipment.map((e, i) => `<div class="spec__row"><span class="spec__i">${String(i + 1).padStart(2, '0')}</span><b class="spec__name">${e.name}</b><span class="spec__type">${e.type}</span><span class="spec__note">${e.note}</span></div>`).join('')}
    </div>
    <p class="brands brands--dark reveal">${equipmentBrands.map((b) => `<span>${b}</span>`).join('')}</p>
  </div>
</section>
<section class="sec sec--sand" aria-labelledby="part-title">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Партнери', title: 'Авторизації та партнерства', id: 'part-title' })}
    <div class="auth">
      <article class="auth__item reveal"><span class="auth__y">2021</span><h3>Bosch</h3><p>Авторизований партнер з ремонту інжекторних систем.</p></article>
      <article class="auth__item reveal"><span class="auth__y">2023</span><h3>Motul</h3><p>Авторизована торгова точка моторних мастил.</p></article>
    </div>
    <p class="auth__more reveal">Також серед партнерів СТО — <b>Kayaba</b> та <b>Elit Partner</b>.</p>
  </div>
</section>
${mapSection()}
${ctaSection()}`;
  layout({ path, title: 'Про компанію СТО Тайр Ленд — історія, обладнання, партнери', desc: 'СТО Тайр Ленд у Києві: з 2012 року, площа 1000 м², авторизований партнер Bosch, точка Motul, обладнання Beissbarth, Bosch, Texa. Історія та обладнання.', body, active: 'ua/pro-kompaniyu/', crumbs });
}

// ---------- ГАРАНТІЯ ----------
function warrantyPage() {
  const path = 'ua/warranty/index.html';
  CUR = path;
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/warranty/', label: 'Гарантія' }];
  const body = `
${pageHead({ crumbs, eyebrow: 'Гарантія', title: 'Гарантія на роботи та запчастини', lead: 'Ми відповідаємо за якість ремонту. Нижче — терміни гарантії та випадки, на які вона не поширюється.' })}
<section class="sec sec--paper">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Терміни', title: 'Скільки діє гарантія' })}
    ${warrantyBlock()}
  </div>
</section>
<section class="sec sec--sand">
  <div class="wrap split">
    <div>
      ${sectionHead({ eyebrow: 'Винятки', title: 'Коли гарантія не діє' })}
      <ul class="excl reveal">${W.exclusions.map((e) => `<li>${icon('close')}<span>${esc(e.replace(/[;.]$/, ''))}</span></li>`).join('')}</ul>
    </div>
    <aside class="note reveal">
      <p class="note__title">Порада</p>
      <p>Перед ремонтом ходової частини обов’язково пройдіть діагностику — так гарантія поширюватиметься на виконані роботи.</p>
      <a class="link-arrow" href="${u('ua/remont-khodovoi.html')}">Діагностика ходової — ${fmt(650)} ${icon('arrow')}</a>
    </aside>
  </div>
</section>
${ctaSection({ title: 'Ремонт з гарантією', sub: 'Залиште номер — майстер-приймальник передзвонить і запише вас на зручний час.' })}`;
  layout({ path, title: 'Гарантія на ремонт авто — 6 місяців на роботи, 12 на запчастини | СТО Тайр Ленд', desc: 'Гарантія СТО Тайр Ленд: 6 місяців або 10 000 км на роботи, 12 місяців або 20 000 км на запчастини, 30 днів на автоелектрику. Умови та винятки.', body, active: 'ua/warranty/', crumbs });
}

// ---------- КОНТАКТИ ----------
function contactPage() {
  const path = 'ua/contact-us/index.html';
  CUR = path;
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/contact-us/', label: 'Контакти' }];
  const body = `
${pageHead({ crumbs, eyebrow: 'Контакти', title: 'Контакти СТО Тайр Ленд', lead: `${C.address}, ${C.city}. ${C.district}.` })}
<section class="sec sec--paper">
  <div class="wrap contacts">
    <div class="contacts__cards">
      <article class="ccard reveal">
        <p class="ccard__k">${icon('phone')}Майстер-приймальник</p>
        <ul>${C.phones.reception.map((p) => `<li>${telLink(p, 'ccard__big')}</li>`).join('')}</ul>
        <p class="ccard__note">Запис на сервіс, консультації, вартість робіт</p>
      </article>
      <article class="ccard reveal">
        <p class="ccard__k">${icon('parts')}Відділ запчастин</p>
        <p>${telLink(C.phones.parts, 'ccard__big')}</p>
        <p class="ccard__k">${icon('mail')}Email</p>
        <p><a class="ccard__mid" href="mailto:${C.email}">${C.email}</a></p>
        <p class="ccard__note">${C.emailNote}</p>
      </article>
      <article class="ccard reveal">
        <p class="ccard__k">${icon('clock')}Графік роботи</p>
        <dl class="ccard__hours">${C.hours.map((h) => `<dt>${h.days}</dt><dd>${h.time}</dd>`).join('')}</dl>
        ${openStatus()}
      </article>
      <article class="ccard reveal">
        <p class="ccard__k">${icon('pin')}Адреса</p>
        <p class="ccard__mid">${C.address}, ${C.city}</p>
        <p class="ccard__note">${C.addressNote}</p>
        <a class="link-arrow" href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(C.geoQuery)}" target="_blank" rel="noopener">Прокласти маршрут ${icon('arrow')}</a>
      </article>
    </div>
    <div class="contacts__form reveal">
      ${leadForm({ id: 'lead-contact', title: 'Напишіть нам', sub: 'Передзвонимо в робочі години', car: true, button: 'Надіслати заявку' })}
    </div>
  </div>
</section>
${mapSection({ only: true })}`;
  layout({ path, title: 'Контакти СТО Тайр Ленд — адреса, телефони, графік роботи', desc: `СТО Тайр Ленд: ${C.address}, Київ. Телефон ${C.phones.main.label}. Пн–Пт 9:00–19:00, Сб 9:00–15:00. Відділ запчастин ${C.phones.parts.label}.`, body, active: 'ua/contact-us/', crumbs });
}

// ---------- БЛОГ ----------
function blogPage() {
  const path = 'ua/blog/index.html';
  CUR = path;
  const crumbs = [{ href: 'ua/', label: 'Головна' }, { href: 'ua/blog/', label: 'Блог' }];
  const body = `
${pageHead({ crumbs, eyebrow: 'Блог автосервісу', title: 'Корисне від майстрів', lead: 'Пояснюємо простими словами, коли і навіщо потрібні ті чи інші роботи.' })}
<section class="sec sec--paper">
  <div class="wrap">
    <ul class="posts posts--list">
      ${blog.map((b) => `<li class="reveal"><a href="${b.url}"><span class="posts__tag">${b.tag}</span><span class="posts__t">${esc(b.title)}</span>${icon('arrowUpRight')}</a></li>`).join('')}
    </ul>
  </div>
</section>
${ctaSection()}`;
  layout({ path, title: 'Блог автосервісу | СТО Тайр Ленд', desc: 'Статті майстрів СТО Тайр Ленд: розвал-сходження, ремонт двигуна, кузовний ремонт та інше.', body, active: 'ua/blog/', crumbs });
}

// ---------- редиректи та 404 ----------
function redirect(path, target, title) {
  CUR = path;
  const out = join(ROOT, path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>${title}</title><meta name="robots" content="noindex"><link rel="canonical" href="${C.site}/${target.replace(/index\.html$/, '')}"><meta http-equiv="refresh" content="0; url=${u(target)}"></head><body><p><a href="${u(target)}">${title}</a></p></body></html>`);
}

function notFound() {
  const path = '404.html';
  CUR = path;
  // 404 на GitHub Pages віддається з будь-якого шляху, тому використовуємо абсолютні посилання на корінь репозиторію не можна — даємо відносні від кореня і <base>
  const body = `
<section class="phero phero--simple nf">
  <div class="hero__grid-bg" aria-hidden="true"></div>
  <div class="wrap">
    <p class="nf__code">404</p>
    <h1 class="phero__title">Сторінку не знайдено</h1>
    <p class="phero__lead">Можливо, її перенесли. Почніть з головної або оберіть послугу.</p>
    <div class="hero__actions">
      <a class="btn btn--accent btn--lg" href="${u('ua/')}">На головну ${icon('arrow')}</a>
      <a class="btn btn--ghost btn--lg" href="${u('ua/posluhy/')}">Усі послуги</a>
    </div>
  </div>
</section>`;
  layout({ path, title: 'Сторінку не знайдено | СТО Тайр Ленд', desc: 'Сторінку не знайдено.', body,
    // 404 віддається з довільного шляху — визначаємо корінь сайту (GitHub Pages project site або домен)
    baseScript: `<script>(function(){var h=location.hostname,s=location.pathname.split('/')[1];var b=/github\\.io$/.test(h)&&s?'/'+s+'/':'/';document.write('<base href="'+b+'">');})();</script>` });
}

// ---------- build ----------
home();
servicesHub();
services.forEach(servicePage);
pricePage();
aboutPage();
warrantyPage();
contactPage();
blogPage();
notFound();
redirect('index.html', 'ua/index.html', 'СТО Тайр Ленд');
redirect('ua/obladnannya/index.html', 'ua/pro-kompaniyu/index.html#equipment', 'Обладнання — СТО Тайр Ленд');

// sitemap.xml + robots
const urls = ['ua/', 'ua/posluhy/', ...services.map((s) => `ua/${s.slug}.html`), 'ua/price/', 'ua/pro-kompaniyu/', 'ua/warranty/', 'ua/contact-us/', 'ua/blog/'];
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((x) => `  <url><loc>${C.site}/${x}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${C.site}/sitemap.xml\n`);
console.log('Built', urls.length + 3, 'pages');
