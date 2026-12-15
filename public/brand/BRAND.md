# StudShelve — бренд

Знак: строчная **s** и оранжевый микрофон на белой плитке (вариант 10.1 «Основа»).
Белый — главный цвет. Чёрный — для текста. Жёлтый и оранжевый — только акценты.

## Файлы логотипа

| Файл | Где использовать |
| --- | --- |
| `studshelve-icon.svg` | Иконка в шапке, favicon, любые места на светлом фоне |
| `studshelve-icon-dark.svg` | Иконка на тёмном фоне и в тёмной теме |
| `studshelve-icon-maskable.svg` | Исходник для иконок PWA (знак в безопасной зоне 80%) |
| `studshelve-wordmark.svg` | Надпись `studshelve.` без знака |
| `studshelve-lockup.svg` | Знак + надпись в одну строку (шапка сайта, лендинг) |
| `png/icon-192.png`, `png/icon-512.png` | `manifest.webmanifest`, purpose `any` |
| `png/icon-maskable-512.png` | `manifest.webmanifest`, purpose `maskable` |
| `png/apple-touch-icon.png` (180×180) | `<link rel="apple-touch-icon">` для iPhone |

Буквы в SVG переведены в контуры (шрифт Space Grotesk Bold), поэтому логотип не зависит от установленных шрифтов.

## Цвета

| Токен | HEX | Роль |
| --- | --- | --- |
| `--color-bg` | `#FFFFFF` | Главный фон. Белый — основной цвет бренда |
| `--color-ink` | `#111111` | Основной текст, иконки, тёмные кнопки |
| `--color-yellow` | `#FFD23F` | Акцент: выделение, бейджи, «сегодня», полка |
| `--color-orange` | `#FF8A00` | Акцент: микрофон, главная кнопка записи, «просрочено» |
| `--color-surface` | `#F5F5F4` | Фон карточек и полей поверх белого |
| `--color-border` | `#E5E5E5` | Рамки, разделители |
| `--color-muted` | `#52525B` | Второстепенный текст (контраст 7.5:1 на белом) |

Тёмная тема: фон `#111111`, поверхность `#1C1C1C`, рамки `#2E2E2E`, текст `#FFFFFF`, второстепенный текст `#A1A1AA`. Жёлтый и оранжевый не меняются.

### Правила контраста

- Жёлтый и оранжевый **никогда** не используются как цвет текста на белом: контраст ниже 2:1, текст не читается.
- На жёлтом и оранжевом фоне текст всегда чёрный `#111111`.
- Главная кнопка записи: оранжевый круг, чёрная иконка микрофона.
- Вторичная кнопка: чёрная, белый текст.

### CSS-переменные (готово к вставке в `globals.css`)

```css
:root {
  --color-bg: #FFFFFF;
  --color-ink: #111111;
  --color-yellow: #FFD23F;
  --color-orange: #FF8A00;
  --color-surface: #F5F5F4;
  --color-border: #E5E5E5;
  --color-muted: #52525B;
  --radius-card: 16px;
  --radius-pill: 999px;
}
@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #111111;
    --color-ink: #FFFFFF;
    --color-surface: #1C1C1C;
    --color-border: #2E2E2E;
    --color-muted: #A1A1AA;
  }
}
```

PWA: `theme_color` = `#FFFFFF`, `background_color` = `#FFFFFF`.

## Шрифты

- Заголовки и цифры: **Space Grotesk** 600–700.
- Текст интерфейса: **Inter** 400–600.
- Подключать через `next/font/google`, без внешних `<link>`.

## Тон интерфейса (английский)

Коротко и спокойно: «All clear for today.», «3 things due this week.», «Got it — 3 tasks found.»
Без «AI-powered», «boost your productivity» и восклицательных знаков.
