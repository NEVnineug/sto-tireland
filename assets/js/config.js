/*
 * Налаштування прийому заявок.
 *
 * leadEndpoint — URL, на який форма надсилає заявку методом POST (JSON).
 *   Підійде будь-який приймач: Formspree, Make/Zapier webhook, Google Apps Script,
 *   власний бекенд або проксі до Telegram-бота. Тіло запиту:
 *   { phone, name, car, service, comment, page, source, ts }
 *
 * Поки leadEndpoint порожній, сайт відкриває поштовий клієнт із готовим листом
 * на fallbackEmail (заявка не губиться мовчки). Для продакшену обов'язково
 * вкажіть leadEndpoint.
 */
window.TL_CONFIG = {
  leadEndpoint: '',
  fallbackEmail: 'info@tireland.com.ua',
  timezone: 'Europe/Kyiv',
  schedule: { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 15] },
};
