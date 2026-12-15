-- New Supabase projects do not grant table privileges to API roles automatically.
-- Signed-in users (anonymous users have the `authenticated` role) get only what the app
-- needs; RLS policies then limit every row to its owner. The `anon` role gets nothing.

grant usage on schema public to authenticated;

grant select, insert, update, delete on public.tasks to authenticated;

-- events: no update (metrics are append-only); delete for "Delete all my data".
grant select, insert, delete on public.events to authenticated;

revoke all on public.tasks from anon;
revoke all on public.events from anon;
