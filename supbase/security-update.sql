-- =========================================================
-- Luoma – turvallisuuspäivitys (ajetaan schema.sql:n jälkeen)
-- Liitä koko tämä teksti Supabasen SQL Editoriin ja paina Run.
-- Voi ajaa useammankin kerran: mitään ei poistu eikä tuplaannu.
-- =========================================================
-- Oletuksena uusia videoita ja ilmoituksia ei voi julkaista. Kytke nämä
-- päälle vasta, kun julkisen palvelun suojaukset ja käsittelyprosessi ovat valmiit.
create table if not exists public.platform_settings (
    singleton boolean primary key default true check (singleton),
    uploads_enabled boolean not null default false,
    reports_enabled boolean not null default false
);
insert into public.platform_settings (singleton, uploads_enabled, reports_enabled)
values (true, false, false)
on conflict (singleton) do update
set uploads_enabled = false, reports_enabled = false;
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

drop policy if exists "Oman videon lisäys" on public.videos;
create policy "Oman videon lisäys" on public.videos for insert
with check (auth.uid() = creator_id and views = 0 and public.uploads_enabled());

-- Demo tips never enter the database; reserve writes for a trusted payment webhook.
drop policy if exists "Oma tippi" on public.tips;
revoke insert on public.tips from anon, authenticated;

-- ---------- 1. Katselukerrat: vain oikeat katselut lasketaan ----------
-- Ennen kuka tahansa pystyi kasvattamaan katselulukua loputtomasti ja
-- saamaan näin isomman osan palkintopotista. Nyt katselu lasketaan vain,
-- kun katsoja on kirjautunut, video ei ole hänen omansa ja hän katsoo
-- videota ensimmäistä kertaa tänään.
create table if not exists public.video_views (
    video_id uuid not null references public.videos (id) on delete cascade,
    viewer_id uuid not null references public.profiles (id) on delete cascade,
    viewed_on date not null default current_date,
    primary key (video_id, viewer_id, viewed_on)
);
-- Suojaus päälle ilman sääntöjä: taulua käsittelee vain alla oleva funktio
alter table public.video_views enable row level security;
drop function if exists public.increment_views(uuid);
create function public.increment_views(target_video uuid) returns boolean language plpgsql security definer
set search_path = '' as $$
declare
    viewer uuid := auth.uid();
    owner_id uuid;
    added integer;
begin
    if viewer is null then return false; end if;
    select v.creator_id into owner_id
    from public.videos as v
    where v.id = target_video;
    if owner_id is null or owner_id = viewer then return false; end if;

    insert into public.video_views (video_id, viewer_id)
    values (target_video, viewer)
    on conflict do nothing;
    get diagnostics added = row_count;
    if added <> 1 then return false; end if;

    update public.videos as v
    set views = v.views + 1
    where v.id = target_video;
    return true;
end;
$$;
revoke all on function public.increment_views(uuid) from public, anon;
grant execute on function public.increment_views(uuid) to authenticated;
-- ---------- 2. Videot: katselulukua ei voi muuttaa käsin ----------
-- Tekijä saa muokata vain otsikkoa, kuvausta, kehotetta ja työkalua.
revoke
update on public.videos
from authenticated;
grant update (title, description, prompt, tool) on public.videos to authenticated;
-- ---------- 3. Profiilit: vain nimi, kuvaus ja väri ovat muokattavia ----------
revoke
update on public.profiles
from authenticated;
grant update (channel_name, bio, hue) on public.profiles to authenticated;
alter table public.profiles drop constraint if exists profiles_hue_range;
alter table public.profiles
add constraint profiles_hue_range check (
        hue between 0 and 359
    );
-- Rekisteröityminen ei kaadu liian pitkään tai tyhjään kanavan nimeen
create or replace function public.handle_new_user() returns trigger language plpgsql security definer
set search_path = public as $$ begin
insert into public.profiles (id, channel_name, hue)
values (
        new.id,
        coalesce(
            nullif(
                left(
                    trim(new.raw_user_meta_data->>'channel_name'),
                    40
                ),
                ''
            ),
            'Uusi kanava'
        ),
        floor(random() * 360)::int
    );
return new;
end;
$$;
-- ---------- 4. Tipit: ei selaimesta kirjoitettavia rivejä ----------
-- Oikeat maksut kirjataan vasta palvelinpuolen Stripe-webhookista.
drop policy if exists "Oma tippi" on public.tips;
revoke insert on public.tips from anon, authenticated;
-- ---------- 5. Ilmoitukset (Ilmoita-painike) ----------
-- Käyttäjä voi lähettää ilmoituksen, mutta ilmoituksia ei näe kukaan
-- muu kuin ylläpito Supabasen hallintapaneelista (Table Editor → reports).
create table if not exists public.reports (
    id uuid primary key default gen_random_uuid(),
    video_id uuid not null references public.videos (id) on delete cascade,
    reporter_id uuid not null references public.profiles (id) on delete cascade,
    reason text not null default '' check (char_length(reason) <= 500),
    created_at timestamptz not null default now(),
    unique (video_id, reporter_id)
);
alter table public.reports enable row level security;
drop policy if exists "Oma ilmoitus" on public.reports;
create policy "Oma ilmoitus" on public.reports for
insert with check (auth.uid() = reporter_id and public.reports_enabled());
grant insert on public.reports to authenticated;
-- ---------- 6. Oman tilin poisto ----------
-- This RPC alone cannot remove Storage objects, so it remains unavailable to
-- browser roles until a server-side deletion endpoint safely handles both.
create or replace function public.delete_own_account() returns void language plpgsql security definer
set search_path = public as $$ begin if auth.uid() is null then raise exception 'Not logged in';
end if;
delete from auth.users
where id = auth.uid();
end;
$$;
-- Fail closed until a server-side deletion endpoint removes Storage objects
-- and the Auth user as one supported workflow. Direct RPC deletion would orphan public files.
revoke all on function public.delete_own_account() from public, anon, authenticated;
