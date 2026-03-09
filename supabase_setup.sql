-- ============================================================
-- KIDSUNITED Registration Database Setup
-- Run this once in your Supabase project → SQL Editor
-- ============================================================


-- 1. CLASS SPOTS TABLE
--    Tracks available spots per class session.
-- ------------------------------------------------------------
create table if not exists class_spots (
  class_id         text primary key,
  class_name       text not null,
  program          text not null,
  total_spots      int  not null default 10,
  available_spots  int  not null default 10,
  created_at       timestamptz default now()
);

-- Seed all 9 class sessions with 10 spots each
insert into class_spots (class_id, class_name, program, total_spots, available_spots) values
  ('kub:0', 'KUB — Morning Session',             'KUB',                10, 10),
  ('kub:1', 'KUB — Afternoon Session',           'KUB',                10, 10),
  ('kub:2', 'KUB — Weekend Session',             'KUB',                10, 10),
  ('lc:0',  'Little Champs — Morning',           'Little Champs',      10, 10),
  ('lc:1',  'Little Champs — Afternoon',         'Little Champs',      10, 10),
  ('lc:2',  'Little Champs — Weekend',           'Little Champs',      10, 10),
  ('dts:0', 'Drills to Skills Jr — Morning',     'Drills to Skills Jr',10, 10),
  ('dts:1', 'Drills to Skills Jr — Afternoon',   'Drills to Skills Jr',10, 10),
  ('dts:2', 'Drills to Skills Jr — Weekend',     'Drills to Skills Jr',10, 10)
on conflict (class_id) do nothing;


-- 2. REGISTRATIONS TABLE
--    Stores every completed registration for your records.
-- ------------------------------------------------------------
create table if not exists registrations (
  id           bigserial primary key,
  class_id     text not null references class_spots(class_id),
  class_name   text not null,
  program      text not null,
  parent_first text not null,
  parent_last  text not null,
  email        text not null,
  phone        text not null,
  child_first  text not null,
  child_last   text not null,
  registered_at timestamptz default now()
);


-- 3. ATOMIC DECREMENT FUNCTION
--    Prevents double-booking: checks availability and decrements
--    in a single database transaction.
-- ------------------------------------------------------------
create or replace function decrement_spot(p_class_id text)
returns json
language plpgsql
security definer
as $$
declare
  v_available int;
begin
  -- Lock the row for this transaction
  select available_spots
    into v_available
    from class_spots
   where class_id = p_class_id
     for update;

  if v_available is null then
    return json_build_object('success', false, 'remaining', 0);
  end if;

  if v_available <= 0 then
    return json_build_object('success', false, 'remaining', 0);
  end if;

  -- Safe to decrement
  update class_spots
     set available_spots = available_spots - 1
   where class_id = p_class_id;

  return json_build_object('success', true, 'remaining', v_available - 1);
end;
$$;


-- 4. ROW LEVEL SECURITY
--    Allow the public (anon key) to read spots and call the RPC,
--    but only your service-role key can directly modify rows.
-- ------------------------------------------------------------
alter table class_spots   enable row level security;
alter table registrations enable row level security;

-- Anyone can read spot counts (needed to display availability)
create policy "Public can read class spots"
  on class_spots for select
  using (true);

-- Anyone can insert a registration (the form submission)
create policy "Public can insert registrations"
  on registrations for insert
  with check (true);

-- Only the decrement_spot function (security definer) can update spots
-- No direct UPDATE policy needed for anon users.
