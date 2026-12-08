-- =========================================================
-- Luoma – tietokanta (vaihe 1)
-- Liitä koko tämä teksti Supabasen SQL Editoriin ja paina Run.
-- =========================================================
-- ---------- Profiilit (yksi jokaista käyttäjää kohden) ----------
create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    channel_name text not null check (
        char_length(channel_name) between 1 and 40
    ),
    bio text not null default '' check (char_length(bio) <= 300),
    hue integer not null default 260,
    created_at timestamptz not null default now()
);
-- Luo profiili automaattisesti, kun joku rekisteröityy
create or replace function public.handle_new_user() returns trigger language plpgsql security definer
set search_path = public as $$ begin
insert into public.profiles (id, channel_name, hue)
values (
        new.id,
        coalesce(
            nullif(new.raw_user_meta_data->>'channel_name', ''),
            'Uusi kanava'
        ),
        floor(random() * 360)::int
    );
return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after
insert on auth.users for each row execute function public.handle_new_user();
-- ---------- Videot ----------
create table if not exists public.videos (
    id uuid primary key default gen_random_uuid(),
    creator_id uuid not null references public.profiles (id) on delete cascade,
    title text not null check (
        char_length(title) between 1 and 90
    ),
    description text not null default '' check (char_length(description) <= 600),
    prompt text not null default '' check (char_length(prompt) <= 300),
    tool text not null check (
        tool in (
            'Sora',
            'Veo',
            'Runway',
            'Kling',
            'Pika',
            'Luma',
            'Hailuo',
            'Midjourney Video',
            'Muu'
        )
    ),
    kind text not null default 'link' check (kind in ('link', 'file')),
    url text check (
        url is null
        or url like 'https://%'
    ),
    seed integer not null default 100,
    duration integer not null default 0,
    views integer not null default 0,
    created_at timestamptz not null default now()
);
-- Katselukerran lisäys: kuka tahansa voi kasvattaa lukua yhdellä, mutta ei muuttaa muuta
create or replace function public.increment_views(video_id uuid) returns void language sql security definer
set search_path = public as $$
update public.videos
set views = views + 1
where id = video_id;
$$;
-- Do not expose this first-stage placeholder to browser roles. The security
-- migration installs the authenticated once-per-day implementation.
revoke all on function public.increment_views(uuid) from public, anon, authenticated;
-- ---------- Tykkäykset ----------
create table if not exists public.likes (
    user_id uuid not null references public.profiles (id) on delete cascade,
    video_id uuid not null references public.videos (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, video_id)
);
-- ---------- Tilaukset ----------
create table if not exists public.subscriptions (
    subscriber_id uuid not null references public.profiles (id) on delete cascade,
    creator_id uuid not null references public.profiles (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (subscriber_id, creator_id),
    check (subscriber_id <> creator_id)
);
-- ---------- Tipit (demo: oikeaa rahaa ei liiku vielä) ----------
create table if not exists public.tips (
    id uuid primary key default gen_random_uuid(),
    video_id uuid not null references public.videos (id) on delete cascade,
    creator_id uuid not null references public.profiles (id) on delete cascade,
    from_user uuid not null references public.profiles (id) on delete cascade,
    amount integer not null check (amount in (1, 3, 5)),
    created_at timestamptz not null default now()
);

-- Release controls are closed by default. Change these only after the backend,
-- moderation flow, and public-facing terms have been reviewed.
create table if not exists public.platform_settings (
    singleton boolean primary key default true check (singleton),
    uploads_enabled boolean not null default false,
    reports_enabled boolean not null default false
);
insert into public.platform_settings (singleton, uploads_enabled, reports_enabled)
values (true, false, false)
on conflict (singleton) do nothing;
alter table public.platform_settings enable row level security;
revoke all on public.platform_settings from anon, authenticated;

create or replace function public.uploads_enabled() returns boolean
language sql stable security definer set search_path = '' as $$
    select coalesce((select uploads_enabled from public.platform_settings where singleton), false);
$$;
create or replace function public.reports_enabled() returns boolean
language sql stable security definer set search_path = '' as $$
    select coalesce((select reports_enabled from public.platform_settings where singleton), false);
$$;
revoke all on function public.uploads_enabled() from public, anon;
revoke all on function public.reports_enabled() from public, anon;
grant execute on function public.uploads_enabled() to authenticated;
grant execute on function public.reports_enabled() to authenticated;
-- ---------- Suojaukset (Row Level Security) ----------
-- Kaikki saavat lukea. Kukin saa muuttaa vain omia tietojaan.
alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.likes enable row level security;
alter table public.subscriptions enable row level security;
alter table public.tips enable row level security;
drop policy if exists "Profiilit näkyvät kaikille" on public.profiles;
create policy "Profiilit näkyvät kaikille" on public.profiles for
select using (true);
drop policy if exists "Oman profiilin muokkaus" on public.profiles;
create policy "Oman profiilin muokkaus" on public.profiles for
update using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Videot näkyvät kaikille" on public.videos;
create policy "Videot näkyvät kaikille" on public.videos for
select using (true);
drop policy if exists "Oman videon lisäys" on public.videos;
create policy "Oman videon lisäys" on public.videos for
insert with check (
        auth.uid() = creator_id
        and views = 0
        and public.uploads_enabled()
    );
drop policy if exists "Oman videon muokkaus" on public.videos;
create policy "Oman videon muokkaus" on public.videos for
update using (auth.uid() = creator_id) with check (auth.uid() = creator_id);
drop policy if exists "Oman videon poisto" on public.videos;
create policy "Oman videon poisto" on public.videos for delete using (auth.uid() = creator_id);
drop policy if exists "Tykkäykset näkyvät kaikille" on public.likes;
create policy "Tykkäykset näkyvät kaikille" on public.likes for
select using (true);
drop policy if exists "Oma tykkäys" on public.likes;
create policy "Oma tykkäys" on public.likes for
insert with check (auth.uid() = user_id);
drop policy if exists "Oman tykkäyksen poisto" on public.likes;
create policy "Oman tykkäyksen poisto" on public.likes for delete using (auth.uid() = user_id);
drop policy if exists "Tilaukset näkyvät kaikille" on public.subscriptions;
create policy "Tilaukset näkyvät kaikille" on public.subscriptions for
select using (true);
drop policy if exists "Oma tilaus" on public.subscriptions;
create policy "Oma tilaus" on public.subscriptions for
insert with check (auth.uid() = subscriber_id);
drop policy if exists "Oman tilauksen poisto" on public.subscriptions;
create policy "Oman tilauksen poisto" on public.subscriptions for delete using (auth.uid() = subscriber_id);
drop policy if exists "Tipit näkyvät kaikille" on public.tips;
create policy "Tipit näkyvät kaikille" on public.tips for
select using (true);
drop policy if exists "Oma tippi" on public.tips;
-- Browser clients cannot create tip records. A future trusted payment webhook may.
-- ---------- Käyttöoikeudet sivulle ----------
-- Suojaussäännöt (yllä) rajaavat silti, mitä kukin saa tehdä.
grant usage on schema public to anon,
    authenticated;
grant select on public.profiles,
    public.videos,
    public.likes,
    public.subscriptions,
    public.tips to anon,
    authenticated;
grant update on public.profiles to authenticated;
grant insert,
    update,
    delete on public.videos to authenticated;
grant insert,
    delete on public.likes,
    public.subscriptions to authenticated;
revoke insert on public.tips from anon, authenticated;
