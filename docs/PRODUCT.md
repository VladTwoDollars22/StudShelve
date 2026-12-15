# StudShelve — спецификация MVP

## Что это

StudShelve — веб-приложение (PWA) для студентов. Студент говорит одну фразу про дедлайны, приложение раскладывает её на задачи с предметом, типом и датой и каждый день показывает, что сдать сегодня.

- Интерфейс, тексты, код, коммиты — **на английском**.
- Голосом можно говорить на английском, украинском, русском и литовском.
- Без оплаты, без регистрации. Анонимный вход.
- Делается для университетского хакатона: MVP, который тестируют на 10–15 студентах.

## Стек

| Часть | Выбор |
| --- | --- |
| Фреймворк | Next.js 16 (последний стабильный 16.x, App Router, TypeScript) |
| Стили | Tailwind CSS + CSS-переменные из `brand/BRAND.md` |
| База и вход | Supabase: Postgres, Anonymous Sign-Ins, RLS |
| ИИ | Google Gemini, быстрая модель семейства Flash, официальный SDK `@google/genai` |
| Хостинг | Vercel, деплой из GitHub |
| Задачи проекта | ClickUp |
| PWA | `app/manifest.ts`, service worker, иконки из `brand/png/` |

## Экраны

Нижняя навигация из трёх вкладок и большая оранжевая кнопка микрофона по центру, видна на всех экранах.

1. **Today** (открывается по умолчанию). Просроченные сверху (оранжевая метка Overdue), затем на сегодня, ниже блок Tomorrow. Пустое состояние: «All clear for today. Tell me what's due.» и пример фразы.
2. **This week.** Задачи на 7 дней, сгруппированы по дням («Fri, Dec 18»), затем Later. Чекбокс или свайп — Done.
3. **Subjects.** Карточка на предмет: «4 of 6 done», полоса прогресса, ближайший дедлайн. Предметы создаются сами из фраз.
4. **Review sheet** (выезжает снизу после записи). Карточки распознанных задач: subject, title, kind, дата крупно с днём недели. Задачи с `date_confidence: low` подсвечены жёлтым и подписаны «Check the date». Тап по полю — правка. Кнопки Save all и Cancel.
5. **Settings** (иконка в шапке): Install app, Delete all my data, короткая политика «Audio is never stored».

**Текстовый ввод — полноценный способ наравне с голосом** (голосом не всегда удобно: шумная аудитория, пара, нет доступа к микрофону). Строка ввода в стиле чата внизу экрана рядом с микрофоном, видна на всех экранах: поле «Type what's due…», кнопка отправки, Enter отправляет. Текст разбирается так же, как голос, и открывает тот же Review sheet.

## Сценарий за 15 секунд

1. Открыл приложение → Today.
2. Нажал микрофон (или напечатал в строке ввода), сказал: «у п'ятницю здати есе з філософії, у вівторок колоквіум з математики, через два тижні курсова».
3. Через 2–4 секунды — Review sheet с тремя карточками.
4. Поправил дату, если надо → Save all.
5. Задачи на экранах Today, This week, Subjects.

## Модель данных

```sql
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  subject text not null,
  title text not null,
  kind text not null default 'other'
    check (kind in ('essay','lab','colloquium','credit','exam','coursework','test','presentation','other')),
  due_date date,
  done boolean not null default false,
  done_at timestamptz,
  source_text text,
  created_at timestamptz not null default now()
);
alter table public.tasks enable row level security;
create policy "own tasks" on public.tasks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table public.events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check (type in ('parse','save','edit_date','done','install','plus_click')),
  meta jsonb,
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
create policy "insert own events" on public.events for insert with check (auth.uid() = user_id);
create policy "read own events" on public.events for select using (auth.uid() = user_id);
```

## API: `POST /api/parse`

- Вход: `multipart/form-data` с `audio` (webm или mp4, до 30 секунд, до 2 МБ) **или** JSON `{ text }`; плюс `today` (YYYY-MM-DD) и `tz` (IANA) от клиента.
- Ключ Gemini только на сервере (`GEMINI_API_KEY`), в браузер не попадает.
- Ответ модели ограничен JSON-схемой: `{ tasks: [{ subject, title, kind, due_date, date_confidence }] }`.
- Аудио не сохраняется нигде. В `tasks.source_text` пишется только распознанный текст.
- Ошибки: понятное сообщение «Couldn't hear that — try again or type it».

### Системный промпт

```text
You are a student's assistant. Split the user's phrase into study tasks.
Today: {YYYY-MM-DD}, {weekday}. Time zone: {tz}.
For each task return: subject (short course name, capitalized),
title (what to hand in, 2–6 words), kind (essay | lab | colloquium | credit |
exam | coursework | test | presentation | other), due_date (YYYY-MM-DD or null),
date_confidence (high | low).
Rules: "on Friday" = the nearest future Friday; "next week" with no day =
Monday of next week, date_confidence = low; "by the end of the month" = the last
day of the month. Understand English, Ukrainian, Russian and Lithuanian and student
slang (курсач, лаба, колок, автомат). Never invent: no date → null.
Write subject and title in English.
```

## Что не входит в MVP

Пуш-уведомления, Moodle и Google Classroom, расписание пар, группы и шаринг, кабинет преподавателя, оплата, мобильные приложения в сторах.

## Метрики теста

Время ввода одной фразы (цель < 20 с), доля задач без правки даты (цель ≥ 80%), доля установивших (≥ 30%), вернувшихся на следующий день (≥ 40%), нажатия «Get Plus» (проверка готовности платить).
