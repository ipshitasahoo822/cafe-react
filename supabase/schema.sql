-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.

create table if not exists reservations (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  phone       text not null,
  date        date not null,
  guests      text not null,
  status      text not null default 'pending'
              check (status in ('pending', 'confirmed', 'cancelled'))
);

create table if not exists orders (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  phone       text not null,
  order_type  text not null check (order_type in ('pickup', 'dine-in')),
  note        text not null default '',
  items       jsonb not null,
  total       integer not null,
  status      text not null default 'new'
              check (status in ('new', 'preparing', 'ready', 'completed', 'cancelled'))
);

-- Lock the tables down. With RLS on and no policies, the public (anon) key can't read
-- or write anything. Only our server functions, using the service role key, can.
alter table reservations enable row level security;
alter table orders enable row level security;