(() => {
  'use strict';
  const CFG = window.TL_CONFIG || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const track = (event, data = {}) => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...data });
  };

  /* ---------- header ---------- */
  const hdr = $('[data-hdr]');
  const onScroll = () => hdr && hdr.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- мегаменю ---------- */
  const megaBtn = $('[data-mega-btn]');
  const mega = $('[data-mega]');
  if (megaBtn && mega) {
    let t;
    const set = (open) => {
      megaBtn.setAttribute('aria-expanded', String(open));
      mega.classList.toggle('is-open', open);
    };
    megaBtn.addEventListener('click', () => set(megaBtn.getAttribute('aria-expanded') !== 'true'));
    const li = megaBtn.parentElement;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      li.addEventListener('mouseenter', () => { clearTimeout(t); set(true); });
      li.addEventListener('mouseleave', () => { t = setTimeout(() => set(false), 160); });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mega.classList.contains('is-open')) { set(false); megaBtn.focus(); }
    });
    document.addEventListener('click', (e) => { if (!li.contains(e.target)) set(false); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) set(false); });
  }

  /* ---------- мобільне меню ---------- */
  const burger = $('[data-burger]');
  const drawer = $('[data-drawer]');
  const setDrawer = (open) => {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
    } else {
      drawer.classList.remove('is-open');
      setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 250);
    }
  };
  burger && burger.addEventListener('click', () => setDrawer(burger.getAttribute('aria-expanded') !== 'true'));
  drawer && drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setDrawer(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger && burger.getAttribute('aria-expanded') === 'true') setDrawer(false); });
  matchMedia('(min-width:1025px)').addEventListener('change', (e) => e.matches && setDrawer(false));

  /* ---------- модальне вікно запису ---------- */
  const modal = $('#book');
  const openModal = (service) => {
    if (!modal) return;
    setDrawer(false);
    const form = $('form', modal);
    resetForm(form);
    const sel = $('select[name=service]', form);
    if (sel) {
      sel.value = '';
      if (service) {
        const opt = Array.from(sel.options).find((o) => o.value === service || o.text === service);
        if (opt) sel.value = opt.value;
      }
    }
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const ph = $('input[name=phone]', form); ph && ph.focus(); }, 60);
    track('booking_open', { service: service || '' });
  };
  const closeModal = () => {
    if (!modal) return;
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  };
  modal && modal.addEventListener('close', () => { document.body.style.overflow = ''; });
  modal && modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (b) { e.preventDefault(); openModal(b.dataset.service); }
  });

  /* ---------- трекінг дзвінків ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="tel:"]');
    if (a) track('phone_click', { phone: a.getAttribute('href').slice(4), place: a.className || 'link' });
  });

  /* ---------- форми ---------- */
  const digits = (v) => v.replace(/\D/g, '');
  const normalize = (v) => {
    let d = digits(v);
    if (d.startsWith('380')) d = d.slice(2);
    else if (d.startsWith('80')) d = d.slice(1);
    else if (d.startsWith('38')) d = d.slice(2);
    if (d.startsWith('00')) d = d.slice(1);
    if (d && d[0] !== '0') d = '0' + d;
    return d.slice(0, 10); // 0XXXXXXXXX
  };
  const maskPhone = (v) => {
    const d = normalize(v);
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  };
  const isValid = (v) => /^0\d{9}$/.test(normalize(v));

  function resetForm(form) {
    if (!form) return;
    const ok = $('.lead__ok', form);
    if (ok) ok.hidden = true;
    const err = $('.lead__err', form);
    if (err) err.hidden = true;
    $$('.field', form).forEach((f) => f.classList.remove('is-invalid'));
    $$('[aria-invalid]', form).forEach((f) => f.removeAttribute('aria-invalid'));
  }

  $$('form[data-lead]').forEach((form) => {
    const phone = $('input[name=phone]', form);
    const err = $('.lead__err', form);
    const btn = $('button[type=submit]', form);
    let started = false;

    phone.addEventListener('input', () => {
      const pos = phone.value.length;
      const masked = maskPhone(phone.value);
      if (masked !== phone.value) phone.value = masked;
      if (pos) phone.setSelectionRange(phone.value.length, phone.value.length);
      if (isValid(phone.value)) { phone.closest('.field').classList.remove('is-invalid'); phone.removeAttribute('aria-invalid'); err.hidden = true; }
    });
    phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+38 (0'; });
    phone.addEventListener('blur', () => { if (digits(phone.value).length <= 3) phone.value = ''; });
    form.addEventListener('input', () => { if (!started) { started = true; track('lead_form_start', { form: form.id }); } }, { once: true });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isValid(phone.value)) {
        phone.closest('.field').classList.add('is-invalid');
        phone.setAttribute('aria-invalid', 'true');
        err.hidden = false;
        phone.focus();
        return;
      }
      const fd = new FormData(form);
      const data = {
        phone: '+38' + normalize(phone.value),
        name: (fd.get('name') || '').toString().trim(),
        car: (fd.get('car') || '').toString().trim(),
        service: (fd.get('service') || '').toString(),
        comment: (fd.get('comment') || '').toString().trim(),
        page: location.pathname,
        source: form.id,
        ts: new Date().toISOString(),
      };
      btn.classList.add('is-loading');
      btn.disabled = true;
      let sent = false;
      if (CFG.leadEndpoint) {
        try {
          const r = await fetch(CFG.leadEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(data),
          });
          sent = r.ok;
        } catch (_) { sent = false; }
      }
      btn.classList.remove('is-loading');
      btn.disabled = false;

      if (!sent) {
        // резервний канал: готовий лист у поштовому клієнті
        const body = [
          'Заявка з сайту СТО Тайр Ленд',
          'Телефон: ' + data.phone,
          data.name && 'Ім’я: ' + data.name,
          data.car && 'Авто: ' + data.car,
          data.service && 'Послуга: ' + data.service,
          data.comment && 'Коментар: ' + data.comment,
          'Сторінка: ' + location.href,
        ].filter(Boolean).join('\n');
        const href = 'mailto:' + (CFG.fallbackEmail || '') + '?subject=' + encodeURIComponent('Заявка на сервіс: ' + (data.service || 'запис')) + '&body=' + encodeURIComponent(body);
        if (CFG.leadEndpoint) {
          // ендпоінт налаштований, але не відповів
          err.textContent = 'Не вдалося надіслати заявку. Будь ласка, зателефонуйте нам або спробуйте ще раз.';
          err.hidden = false;
          track('lead_error', { form: form.id });
          return;
        }
        window.location.href = href;
      }
      const ok = $('.lead__ok', form);
      if (ok) ok.hidden = false;
      form.reset();
      track('lead_submit', { form: form.id, service: data.service, transport: sent ? 'endpoint' : 'mailto' });
    });
  });

  /* ---------- статус «відчинено» ---------- */
  const statusEls = $$('[data-status]');
  if (statusEls.length) {
    const sch = CFG.schedule || {};
    const names = ['неділю', 'понеділок', 'вівторок', 'середу', 'четвер', 'п’ятницю', 'суботу'];
    const now = () => {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: CFG.timezone || 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const g = (t) => (p.find((x) => x.type === t) || {}).value;
      const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
      return { wd, h: +g('hour') + (+g('minute')) / 60 };
    };
    const render = () => {
      const { wd, h } = now();
      const today = sch[wd];
      let open = false; let text;
      if (today && h >= today[0] && h < today[1]) {
        open = true;
        const left = today[1] - h;
        text = left <= 1 ? `Відчинено · зачиняємось о ${today[1]}:00` : `Відчинено зараз · до ${today[1]}:00`;
      } else if (today && h < today[0]) {
        text = `Зачинено · відкриємось сьогодні о ${today[0]}:00`;
      } else {
        let d = (wd + 1) % 7, n = 1;
        while (!sch[d] && n < 7) { d = (d + 1) % 7; n++; }
        text = `Зачинено · відкриємось ${n === 1 ? 'завтра' : 'в ' + names[d]} о ${sch[d][0]}:00`;
      }
      statusEls.forEach((el) => {
        el.classList.toggle('is-open', open);
        el.classList.toggle('is-closed', !open);
        const t = $('.status__text', el);
        if (t) t.textContent = text;
      });
    };
    render();
    setInterval(render, 60000);
  }

  /* ---------- поява блоків ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- карта (завантаження за запитом) ---------- */
  $$('[data-map]').forEach((box) => {
    const load = () => {
      if (box.querySelector('iframe')) return;
      const f = document.createElement('iframe');
      f.src = box.dataset.map;
      f.title = 'СТО Тайр Ленд на карті';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      box.appendChild(f);
      const b = box.querySelector('.map__load');
      if (b) b.remove();
      track('map_open');
    };
    const b = box.querySelector('.map__load');
    b && b.addEventListener('click', load);
  });

  /* ---------- пошук і навігація у прайсі ---------- */
  const ps = $('[data-psearch]');
  if (ps) {
    const groups = $$('[data-pgroup]');
    const empty = $('[data-pempty]');
    ps.addEventListener('input', () => {
      const q = ps.value.trim().toLowerCase();
      let any = false;
      groups.forEach((g) => {
        const title = $('h2', g).textContent.toLowerCase();
        let n = 0;
        $$('tbody tr', g).forEach((tr) => {
          const hit = !q || title.includes(q) || tr.textContent.toLowerCase().includes(q);
          tr.hidden = !hit;
          if (hit) n++;
        });
        g.hidden = n === 0;
        if (n) any = true;
      });
      empty.hidden = any;
    });
    const links = $$('.pricepage__nav a');
    if ('IntersectionObserver' in window) {
      const io2 = new IntersectionObserver((ens) => {
        ens.forEach((en) => {
          if (en.isIntersecting) links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id));
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      groups.forEach((g) => io2.observe(g));
    }
  }

  /* ---------- мобільна панель: ховаємо над формою та футером ---------- */
  const mbar = $('[data-mbar]');
  if (mbar && 'IntersectionObserver' in window) {
    const visible = new Set();
    const io3 = new IntersectionObserver((ens) => {
      ens.forEach((en) => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
      mbar.classList.toggle('is-hidden', visible.size > 0);
    });
    $$('.cta-final__form, .ftr, .contacts__form').forEach((el) => io3.observe(el));
  }
})();
