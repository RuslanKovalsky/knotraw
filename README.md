# Knotraw: сайт со всеми приложениями

Главная в виде сот, у каждого продукта своя страница. Языки: английский (корень сайта) и русский (`/ru/`), выбираются по браузеру. Адрес: `knotraw.com`.

| Что | Где |
|---|---|
| Тексты, цвета, ссылки продуктов | `apps.json` |
| Иконки и снимки экрана | `apps/<id>/icon.png`, `apps/<id>/ru/`, `apps/<id>/en/` |
| Внешний вид, логотип | `src/` |
| Готовый сайт (руками не править) | `docs/` |

## Посмотреть у себя

```bash
cd /Users/kovalskii/Desktop/AppsSite && python3 -m http.server 4173 -d docs
```

Откройте http://localhost:4173

## Добавить продукт

1. Создайте папку `apps/<id>/`: положите `icon.png` (256×256), а в папки `ru` и `en` снимки экрана `1.jpg`, `2.jpg`… (ширина около 800). Если снимки только на одном языке, они покажутся на обоих.
2. Скопируйте одну запись в `apps.json` и поменяйте тексты. Сота, страница и ссылки с других продуктов появятся сами.
3. Соберите и проверьте ссылки (нужен Mac с Node.js):

```bash
cd /Users/kovalskii/Desktop/AppsSite && node build.mjs && node check.mjs
```

## Приложение вышло в магазин

В `apps.json` вставьте ссылку в `appStore` или `googlePlay` и уберите этот магазин из `soon`. «Скоро» сменится кнопкой скачивания. Затем снова соберите сайт.

## Подключить knotraw.com

Делать по порядку. Репозиторий отдельный: к `bali-talk` этот домен не подключать, иначе старые адреса начнут перенаправляться.

1. **Купите домен** `knotraw.com` в Cloudflare: Domain Registration → Register Domains.
2. **Создайте репозиторий** `knotraw` на GitHub (публичный: на бесплатном тарифе GitHub Pages работает только с такими) и загрузите туда эту папку.
3. **GitHub**, репозиторий `knotraw` → Settings → Pages: Source `Deploy from a branch`, ветка `main`, папка `/docs`. В поле Custom domain должно стоять `knotraw.com`.
4. **Cloudflare**, домен `knotraw.com` → DNS → Records. Добавьте записи. У каждой выключите оранжевое облако (Proxy status: **DNS only**), иначе GitHub может не выдать сертификат.

| Type | Name | Content |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `ruslankovalsky.github.io` |

5. Подождите, пока в Settings → Pages появится зелёная галочка (иногда до суток), и включите **Enforce HTTPS**.

Записи `expatlas.app` не трогайте: там работают сайт и почта Expatlas.
Адреса GitHub взяты из [его инструкции](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) 27.12.2026.
