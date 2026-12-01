-- Phân loại sự kiện do ban mục vụ tự thêm. "regular" và "outreach" là loại hệ thống
-- (outreach hiển thị ở /preachout); loại mới hiển thị ở /calendar như sinh hoạt.
create table if not exists public.event_types (
  slug text primary key check (slug ~ '^[a-z0-9_]{2,40}$'),
  label text not null check (char_length(btrim(label)) between 1 and 60),
  is_system boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create unique index if not exists event_types_label_key on public.event_types (lower(btrim(label)));

insert into public.event_types (slug, label, is_system) values
  ('regular', 'Sinh hoạt', true),
  ('outreach', 'Truyền giảng', true)
on conflict (slug) do nothing;

alter table public.event_types enable row level security;

drop policy if exists event_types_read on public.event_types;
create policy event_types_read on public.event_types for select to anon, authenticated using (true);

drop policy if exists event_types_staff_insert on public.event_types;
create policy event_types_staff_insert on public.event_types for insert to authenticated
  with check ((select public.is_staff()) and is_system = false);

alter table public.events drop constraint if exists events_event_type_check;
alter table public.events drop constraint if exists events_event_type_fkey;
alter table public.events
  add constraint events_event_type_fkey foreign key (event_type)
  references public.event_types (slug) on update cascade on delete restrict;
create index if not exists events_event_type_idx on public.events (event_type);
