-- Stage 7: `open` event (first app open per device per day) for the "came back next day" metric.
alter table public.events drop constraint if exists events_type_check;
alter table public.events
  add constraint events_type_check
  check (type in ('parse','save','edit_date','done','install','plus_click','open'));
