# СТО Тайр Ленд — нова версія сайту

Статичний, швидкий сайт без фреймворків і залежностей. Зміст береться з одного файлу даних,
а сторінки генеруються скриптом.

## Структура

```
src/data.mjs        ← УВЕСЬ зміст: контакти, графік, послуги, ціни, гарантія, історія, обладнання
src/icons.mjs       ← іконки, логотип (словесний знак), технічна ілюстрація колеса
scripts/build.mjs   ← шаблони сторінок і генератор
assets/css/main.css ← дизайн-система (токени кольорів на початку файлу)
assets/js/main.js   ← меню, модальне вікно запису, форми, статус «відчинено», пошук у прайсі
assets/js/config.js ← налаштування прийому заявок
ua/…                ← згенеровані сторінки (не редагувати вручну)
```

## Збирання

```bash
npm run build     # перегенерувати HTML після змін у src/ або scripts/
npm run serve     # локальний перегляд: http://localhost:8080/ua/
```

## Сторінки (URL збережено як на оригіналі, де це можливо)

| Сторінка | Шлях |
|---|---|
| Головна | `/ua/` |
| Усі послуги | `/ua/posluhy/` |
| 10 сторінок послуг | `/ua/diagnostika-avtomobilya.html`, `/ua/remont-khodovoi.html`, `/ua/rozval-skhodzhennya-3d.html`, `/ua/shinomontazh-ta-balansuvannya.html`, `/ua/remont-dviguna.html`, `/ua/avtoelektrik.html`, `/ua/remont-ta-obslugovuvannya-avtokondycionera.html`, `/ua/kuzovnoy-remont-avtomobilya.html`, `/ua/pidbir-avtofarby.html`, `/ua/tekhobsluhovuvannya.html` |
| Прайс-лист (з пошуком) | `/ua/price/` |
| Про компанію + обладнання | `/ua/pro-kompaniyu/` (`/ua/obladnannya/` перенаправляє сюди) |
| Гарантія | `/ua/warranty/` |
| Контакти | `/ua/contact-us/` |
| Блог | `/ua/blog/` |

Також генеруються `sitemap.xml`, `robots.txt`, `404.html`, мікророзмітка Schema.org `AutoRepair` і `BreadcrumbList`.

## Перед запуском у продакшн

1. **Прийом заявок.** Вкажіть `leadEndpoint` у `assets/js/config.js` (Formspree, Make/Zapier webhook,
   Google Apps Script, проксі до Telegram-бота тощо). Форма надсилає POST JSON:
   `{ phone, name, car, service, comment, page, source, ts }`.
   Поки ендпоінт порожній, після натискання відкривається поштовий клієнт із готовим листом.
2. **Логотип і бренд-кольори.** Під час розробки оригінальний сайт був недоступний для прямого
   перегляду, тому логотип зроблено як словесний знак «TIRE LAND», а акцентний колір — помаранчевий
   `#ff6b1a`. Щоб привести до фірмового стилю, замініть токени `--accent*` на початку
   `assets/css/main.css` і функцію `logo()` у `src/icons.mjs` (можна вставити оригінальний SVG).
3. **Фото.** Додайте реальні фото СТО, цехів і робіт — найкраще в hero головної, у блок лабораторії
   та на сторінки послуг.
4. **Аналітика.** Події вже пушаться у `window.dataLayer`: `phone_click`, `booking_open`,
   `lead_form_start`, `lead_submit`, `lead_error`, `map_open` — достатньо підключити GTM.
5. **Домен.** Сайт зараз опублікований на GitHub Pages: https://nevnineug.github.io/sto-tireland/ — при перенесенні на власний домен змініть `deployBase` у `src/data.mjs` на `'/'` і перезберіть.
6. **Блог.** Посилання статей ведуть на наявні URL оригінального блогу (`src/data.mjs → blog`).
