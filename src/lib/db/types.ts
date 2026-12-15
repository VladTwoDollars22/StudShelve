// Types for the tables in supabase/migrations/20261215120000_init.sql.
// Hand-written in the shape `supabase gen types` produces; keep in sync with migrations.

export const TASK_KINDS = [
  "essay",
  "lab",
  "colloquium",
  "credit",
  "exam",
  "coursework",
  "test",
  "presentation",
  "other",
] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export const EVENT_TYPES = ["parse", "save", "edit_date", "done", "install", "plus_click", "open"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Task = {
  id: string;
  user_id: string;
  subject: string;
  title: string;
  kind: TaskKind;
  /** YYYY-MM-DD or null when the date is unknown. */
  due_date: string | null;
  done: boolean;
  done_at: string | null;
  source_text: string | null;
  created_at: string;
};

/** What the app sends when creating a task. id, user_id, created_at are set by the database. */
export type NewTask = {
  subject: string;
  title: string;
  kind?: TaskKind;
  due_date?: string | null;
  source_text?: string | null;
};

export type TaskPatch = Partial<Pick<Task, "subject" | "title" | "kind" | "due_date" | "done" | "done_at">>;

export type AppEvent = {
  id: number;
  user_id: string;
  type: EventType;
  meta: Json | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: Task;
        Insert: NewTask & Partial<Pick<Task, "id" | "user_id" | "done" | "done_at" | "created_at">>;
        Update: Partial<Task>;
        Relationships: [];
      };
      events: {
        Row: AppEvent;
        Insert: { type: EventType; meta?: Json | null; user_id?: string; created_at?: string };
        Update: Partial<Omit<AppEvent, "id">>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type { Json };
