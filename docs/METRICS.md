# StudShelve — test metrics

Targets from `PRODUCT.md`: time to add one phrase < 20 s, ≥ 80% of tasks saved without a date edit, ≥ 30% installed, ≥ 40% came back the next day, "Get Plus" clicks (willingness to pay).

**Run all queries:** `npm run metrics` (reads the SQL blocks below, runs them over `SUPABASE_DB_URL`, prints a table). You can also paste any block into the Supabase SQL editor.

Days are counted in `Europe/Vilnius` time. A "user" is one anonymous account = one browser/device. Every query only reads `public.events` (and `public.tasks`); no personal data exists there.

Before the real test, delete agent/test data: run `Delete all my data` in each test browser.

## Events

| type | when | meta |
| --- | --- | --- |
| `open` | first app open per device per day | `standalone` (opened as installed app) |
| `parse` | phrase parsed (voice or text) | `mode`, `tasks` found, `ms` request time |
| `save` | "Save all" in the review sheet | `mode`, `count` saved, `found`, `edited_dates`, `input_ms` from first keystroke / mic tap to Save |
| `edit_date` | a task saved with a changed date | `from`, `to`, `confidence` |
| `done` | task ticked as done | `kind`, `days_left` |
| `install` | app installed (once per device) | `via` (`prompt` / `standalone`), `platform` |
| `plus_click` | "Get Plus" tapped | — |

## Queries

### Overview

```sql
-- name: overview
select
  count(distinct user_id)                                         as users,
  count(*) filter (where type = 'save')                           as saves,
  coalesce(sum((meta->>'count')::int) filter (where type = 'save'), 0) as tasks_saved,
  count(*) filter (where type = 'done')                           as tasks_done,
  count(*) filter (where type = 'parse' and meta->>'mode' = 'voice') as voice_parses,
  count(*) filter (where type = 'parse' and meta->>'mode' = 'text')  as text_parses
from public.events;
```

### Time to add one phrase (target: < 20 s)

From the first keystroke or mic tap to "Save all".

```sql
-- name: time_to_add
select
  count(*)                                                                       as saves_measured,
  round((percentile_cont(0.5) within group (order by (meta->>'input_ms')::numeric))::numeric / 1000, 1) as median_s,
  round((percentile_cont(0.9) within group (order by (meta->>'input_ms')::numeric))::numeric / 1000, 1) as p90_s,
  round(100.0 * count(*) filter (where (meta->>'input_ms')::numeric < 20000) / nullif(count(*), 0), 0) as pct_under_20s
from public.events
where type = 'save' and meta ? 'input_ms' and meta->>'input_ms' is not null;
```

### Tasks saved without a date edit (target: ≥ 80%)

```sql
-- name: no_date_edit
select
  coalesce(sum((meta->>'count')::int), 0)        as tasks_saved,
  coalesce(sum((meta->>'edited_dates')::int), 0) as dates_edited,
  round(100.0 * (1 - sum((meta->>'edited_dates')::int)::numeric / nullif(sum((meta->>'count')::int), 0)), 0) as pct_without_edit
from public.events
where type = 'save';
```

### Installed (target: ≥ 30%)

```sql
-- name: installed
with users as (select distinct user_id from public.events),
installed as (
  select distinct user_id from public.events
  where type = 'install' or (type = 'open' and (meta->>'standalone')::boolean)
)
select
  (select count(*) from users)     as users,
  (select count(*) from installed) as installed,
  round(100.0 * (select count(*) from installed) / nullif((select count(*) from users), 0), 0) as pct_installed;
```

### Came back the next day (target: ≥ 40%)

Only users whose first day is before today can be counted.

```sql
-- name: next_day_return
with days as (
  select distinct user_id, (created_at at time zone 'Europe/Vilnius')::date as day
  from public.events
),
first_day as (select user_id, min(day) as day from days group by user_id),
eligible as (
  select * from first_day where day < (now() at time zone 'Europe/Vilnius')::date
)
select
  count(*) as eligible_users,
  count(*) filter (where exists (
    select 1 from days d where d.user_id = e.user_id and d.day = e.day + 1
  )) as came_back_next_day,
  round(100.0 * count(*) filter (where exists (
    select 1 from days d where d.user_id = e.user_id and d.day = e.day + 1
  )) / nullif(count(*), 0), 0) as pct_next_day
from eligible e;
```

### "Get Plus" clicks (willingness to pay)

```sql
-- name: get_plus
select
  count(*)                                 as clicks,
  count(distinct user_id)                  as users_clicked,
  round(100.0 * count(distinct user_id) / nullif((select count(distinct user_id) from public.events), 0), 0) as pct_users
from public.events
where type = 'plus_click';
```

### Parse speed and voice vs text

```sql
-- name: parse_speed
select
  meta->>'mode'                                                               as mode,
  count(*)                                                                    as parses,
  round((percentile_cont(0.5) within group (order by (meta->>'ms')::numeric))::numeric / 1000, 1) as median_s,
  round(100.0 * count(*) filter (where (meta->>'tasks')::int = 0) / count(*), 0) as pct_no_tasks
from public.events
where type = 'parse'
group by 1
order by 1;
```
