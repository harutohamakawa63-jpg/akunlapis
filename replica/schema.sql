-- Replica Muse Multi, migrasi pertama.
-- Target: Postgres di Supabase. Jalankan sekali sebagai migrasi awal.
-- Aturan: id uuid gen_random_uuid, waktu timestamptz UTC,
-- owner user_id merujuk auth.users, RLS owner only di semua tabel.
-- Tidak ada kolom kredensial muse.ai, tidak ada cookie, tidak ada password.
-- Cookie hanya dicatat sebagai boolean cookie_stored.

create extension if not exists pgcrypto;

-- Enum status
create type account_status as enum ('new', 'active', 'expired');
create type vm_state as enum ('live', 'idle', 'expired', 'unknown');
create type probe_status as enum ('up', 'down', 'unknown');
create type task_status as enum ('pending', 'done', 'cancelled');

-- Tabel 1: akun, satu baris per profil muse.ai milik user.
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  detected_name text,
  status account_status not null default 'new',
  cookie_stored boolean not null default false,
  ram_active boolean not null default false,
  vm_state vm_state not null default 'unknown',
  vm_name text,
  expired boolean not null default false,
  unread_count integer not null default 0 check (unread_count >= 0),
  pending_approvals_count integer not null default 0 check (pending_approvals_count >= 0),
  quota_weekly_percent_used integer check (quota_weekly_percent_used is null or (quota_weekly_percent_used >= 0 and quota_weekly_percent_used <= 100)),
  quota_weekly_reset_at timestamptz,
  quota_additional_percent_used integer check (quota_additional_percent_used is null or (quota_additional_percent_used >= 0 and quota_additional_percent_used <= 100)),
  quota_additional_remaining numeric,
  quota_additional_permanent boolean not null default false,
  last_sync_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint accounts_display_name_not_empty check (length(trim(display_name)) > 0),
  constraint accounts_unique_name_per_user unique (user_id, display_name)
);

create index accounts_user_id_idx on public.accounts (user_id);
create index accounts_user_status_idx on public.accounts (user_id, status);
create index accounts_user_expired_idx on public.accounts (user_id, expired);
create index accounts_user_last_sync_idx on public.accounts (user_id, last_sync_at desc);

-- Tabel 2: sesi, satu baris per sesi workspace per akun.
-- Aturan keras: satu akun hanya boleh punya satu sesi warm.
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  warm boolean not null default false,
  current_url text,
  floating_switcher_x integer,
  floating_switcher_y integer,
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index sessions_account_id_idx on public.sessions (account_id);
create index sessions_user_last_active_idx on public.sessions (user_id, last_active_at desc);
create index sessions_user_warm_idx on public.sessions (user_id, warm);
create unique index sessions_one_warm_per_account_idx
  on public.sessions (account_id) where warm = true;

-- Tabel 3: snapshot telemetri, satu baris per pengukuran per akun.
create table public.telemetry_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  heap_mb integer check (heap_mb is null or heap_mb >= 0),
  device_ram_mb integer check (device_ram_mb is null or device_ram_mb >= 0),
  profile_storage_mb integer check (profile_storage_mb is null or profile_storage_mb >= 0),
  webview_version text,
  probe_status probe_status not null default 'unknown',
  probe_latency_ms integer check (probe_latency_ms is null or probe_latency_ms >= 0),
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index telemetry_account_id_idx on public.telemetry_snapshots (account_id);
create index telemetry_account_recorded_idx on public.telemetry_snapshots (account_id, recorded_at desc);
create index telemetry_user_recorded_idx on public.telemetry_snapshots (user_id, recorded_at desc);

-- Tabel 4: scheduled tasks, satu baris per tugas terjadwal per akun.
create table public.scheduled_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.accounts (id) on delete cascade,
  title text not null,
  status task_status not null default 'pending',
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint scheduled_tasks_title_not_empty check (length(trim(title)) > 0)
);

create index scheduled_tasks_account_id_idx on public.scheduled_tasks (account_id);
create index scheduled_tasks_account_status_due_idx on public.scheduled_tasks (account_id, status, due_at);
create index scheduled_tasks_user_due_idx on public.scheduled_tasks (user_id, due_at);

-- Row level security: owner only di semua tabel.
alter table public.accounts enable row level security;
alter table public.sessions enable row level security;
alter table public.telemetry_snapshots enable row level security;
alter table public.scheduled_tasks enable row level security;

create policy accounts_owner_only on public.accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy sessions_owner_only on public.sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy telemetry_owner_only on public.telemetry_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy scheduled_tasks_owner_only on public.scheduled_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
