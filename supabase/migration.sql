-- ============================================================
-- Trump Cabinet Exit Market — Supabase Migration
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- 1. Officials table
create table if not exists public.officials (
  id text primary key,
  name text not null,
  role text not null,
  image_url text not null default '',
  status text not null default 'Active' check (status in ('Active', 'Fired', 'Resigned')),
  is_high_risk boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Market odds — one row per official, updated on every bet
create table if not exists public.market_odds (
  id uuid primary key default gen_random_uuid(),
  official_id text not null references public.officials(id) on delete cascade,
  leave_pool numeric not null default 0,
  stay_pool numeric not null default 0,
  current_probability numeric not null default 0.5,
  updated_at timestamptz not null default now(),
  unique (official_id)
);

-- 3. User profiles — created on first sign-in
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  balance numeric not null default 1000,
  total_winnings numeric not null default 0,
  created_at timestamptz not null default now()
);

-- 4. User bets
create table if not exists public.user_bets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  official_id text not null references public.officials(id) on delete cascade,
  amount numeric not null check (amount > 0),
  prediction text not null check (prediction in ('LEAVE', 'STAY')),
  settled boolean not null default false,
  payout numeric,
  created_at timestamptz not null default now()
);

-- 5. Leaderboard view
create or replace view public.leaderboard as
select
  p.id as user_id,
  p.username,
  p.balance,
  count(b.id)::int as total_bets,
  case
    when count(b.id) = 0 then 0
    else round(
      count(b.id) filter (where b.settled = true and b.payout > 0)::numeric
      / nullif(count(b.id) filter (where b.settled = true), 0)
      * 100
    )
  end as win_rate
from public.profiles p
left join public.user_bets b on b.user_id = p.id
group by p.id, p.username, p.balance
order by p.balance desc;

-- 6. Atomic place_bet function (runs in a single transaction)
create or replace function public.place_bet(
  p_user_id uuid,
  p_official_id text,
  p_amount numeric,
  p_prediction text
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_balance numeric;
  v_leave numeric;
  v_stay numeric;
  v_total numeric;
  v_prob numeric;
begin
  -- Lock the user row to prevent double-spend
  select balance into v_balance
  from public.profiles
  where id = p_user_id
  for update;

  if v_balance is null then
    return jsonb_build_object('success', false, 'error', 'User not found');
  end if;

  if p_amount > v_balance then
    return jsonb_build_object('success', false, 'error', 'Insufficient balance');
  end if;

  if p_amount <= 0 then
    return jsonb_build_object('success', false, 'error', 'Invalid amount');
  end if;

  -- Deduct from user balance
  update public.profiles
  set balance = balance - p_amount
  where id = p_user_id;

  -- Insert the bet
  insert into public.user_bets (user_id, official_id, amount, prediction)
  values (p_user_id, p_official_id, p_amount, p_prediction);

  -- Update market odds (lock the row)
  if p_prediction = 'LEAVE' then
    update public.market_odds
    set leave_pool = leave_pool + p_amount,
        current_probability = (leave_pool + p_amount) / (leave_pool + p_amount + stay_pool),
        updated_at = now()
    where official_id = p_official_id;
  else
    update public.market_odds
    set stay_pool = stay_pool + p_amount,
        current_probability = leave_pool / (leave_pool + stay_pool + p_amount),
        updated_at = now()
    where official_id = p_official_id;
  end if;

  -- Read back the new odds
  select leave_pool, stay_pool, current_probability
  into v_leave, v_stay, v_prob
  from public.market_odds
  where official_id = p_official_id;

  return jsonb_build_object(
    'success', true,
    'new_balance', v_balance - p_amount,
    'new_leave_pool', v_leave,
    'new_stay_pool', v_stay,
    'new_probability', v_prob
  );
end;
$$;

-- 7. Row-Level Security
alter table public.officials enable row level security;
alter table public.market_odds enable row level security;
alter table public.profiles enable row level security;
alter table public.user_bets enable row level security;

-- Officials: everyone can read
create policy "Officials are viewable by everyone"
  on public.officials for select using (true);

-- Market odds: everyone can read (writes go through place_bet function)
create policy "Market odds are viewable by everyone"
  on public.market_odds for select using (true);

-- Profiles: users can read all, but only update their own
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- User bets: users can read their own, insert their own
create policy "Users can view their own bets"
  on public.user_bets for select using (auth.uid() = user_id);

create policy "Users can insert their own bets"
  on public.user_bets for insert with check (auth.uid() = user_id);

-- 8. Enable Realtime on market_odds
alter publication supabase_realtime add table public.market_odds;

-- 9. Seed officials data
insert into public.officials (id, name, role, image_url, status, is_high_risk) values
  ('bondi', 'Pam Bondi', 'Attorney General', 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Pam_Bondi_official_photo_%28cropped%29.jpg/440px-Pam_Bondi_official_photo_%28cropped%29.jpg', 'Active', true),
  ('rubio', 'Marco Rubio', 'Secretary of State', 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Senator_Rubio_official_portrait_%28cropped%29.jpg/440px-Senator_Rubio_official_portrait_%28cropped%29.jpg', 'Active', false),
  ('hegseth', 'Pete Hegseth', 'Secretary of Defense', 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Pete_Hegseth_official_photo_%28cropped%29.jpg/440px-Pete_Hegseth_official_photo_%28cropped%29.jpg', 'Active', true),
  ('bessent', 'Scott Bessent', 'Secretary of the Treasury', 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Scott_Bessent_official_photo_%28cropped%29.jpg/440px-Scott_Bessent_official_photo_%28cropped%29.jpg', 'Active', false),
  ('patel', 'Kash Patel', 'FBI Director', 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Kash_Patel_official_photo_%28cropped%29.jpg/440px-Kash_Patel_official_photo_%28cropped%29.jpg', 'Active', true),
  ('lutnick', 'Howard Lutnick', 'Secretary of Commerce', 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/db/Howard_Lutnick_official_photo_%28cropped%29.jpg/440px-Howard_Lutnick_official_photo_%28cropped%29.jpg', 'Active', true),
  ('chavez-deremer', 'Lori Chavez-DeRemer', 'Secretary of Labor', 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Lori_Chavez-DeRemer_118th_Congress_portrait_%28cropped%29.jpg/440px-Lori_Chavez-DeRemer_118th_Congress_portrait_%28cropped%29.jpg', 'Active', true),
  ('noem', 'Kristi Noem', 'Secretary of Homeland Security', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Kristi_Noem_by_Gage_Skidmore_%28cropped%29.jpg/440px-Kristi_Noem_by_Gage_Skidmore_%28cropped%29.jpg', 'Active', false),
  ('kennedy', 'Robert F. Kennedy Jr.', 'Secretary of HHS', 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Robert_F._Kennedy_Jr._official_HHS_portrait_%28cropped%29.jpg/440px-Robert_F._Kennedy_Jr._official_HHS_portrait_%28cropped%29.jpg', 'Active', true),
  ('burgum', 'Doug Burgum', 'Secretary of the Interior', 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Doug_Burgum_official_photo_%28cropped%29.jpg/440px-Doug_Burgum_official_photo_%28cropped%29.jpg', 'Active', false),
  ('wright', 'Chris Wright', 'Secretary of Energy', 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Chris_Wright_official_photo_%28cropped%29.jpg/440px-Chris_Wright_official_photo_%28cropped%29.jpg', 'Active', false),
  ('ratcliffe', 'John Ratcliffe', 'CIA Director', 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/John_Ratcliffe_official_photo_%28cropped%29.jpg/440px-John_Ratcliffe_official_photo_%28cropped%29.jpg', 'Active', false),
  ('gabbard', 'Tulsi Gabbard', 'Director of National Intelligence', 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Tulsi_Gabbard_official_photo_%28cropped%29.jpg/440px-Tulsi_Gabbard_official_photo_%28cropped%29.jpg', 'Active', false),
  ('mcmahon', 'Linda McMahon', 'Secretary of Education', 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Linda_McMahon_official_photo_%28cropped%29.jpg/440px-Linda_McMahon_official_photo_%28cropped%29.jpg', 'Active', false),
  ('duffy', 'Sean Duffy', 'Secretary of Transportation', 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Sean_Duffy_official_photo_%28cropped%29.jpg/440px-Sean_Duffy_official_photo_%28cropped%29.jpg', 'Active', false)
on conflict (id) do nothing;

-- 10. Seed initial market odds
insert into public.market_odds (official_id, leave_pool, stay_pool, current_probability) values
  ('patel', 8200, 1800, 0.82),
  ('lutnick', 7100, 2900, 0.71),
  ('chavez-deremer', 6800, 3200, 0.68),
  ('hegseth', 6500, 3500, 0.65),
  ('kennedy', 5800, 4200, 0.58),
  ('bondi', 5200, 4800, 0.52),
  ('gabbard', 3500, 6500, 0.35),
  ('bessent', 2800, 7200, 0.28),
  ('noem', 2200, 7800, 0.22),
  ('ratcliffe', 2000, 8000, 0.20),
  ('wright', 1800, 8200, 0.18),
  ('mcmahon', 1600, 8400, 0.16),
  ('burgum', 1500, 8500, 0.15),
  ('duffy', 1400, 8600, 0.14),
  ('rubio', 1200, 8800, 0.12)
on conflict (official_id) do nothing;
