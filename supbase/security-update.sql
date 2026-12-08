-- =========================================================
-- Luoma – turvallisuuspäivitys (ajetaan schema.sql:n jälkeen)
-- Liitä koko tämä teksti Supabasen SQL Editoriin ja paina Run.
-- Voi ajaa useammankin kerran: mitään ei poistu eikä tuplaannu.
-- =========================================================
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
create or replace function public.increment_views(video_id uuid) returns void language plpgsql security definer
set search_path = public as $$
declare added integer;
begin if auth.uid() is null then return;
end if;
if exists (
    select 1
    from public.videos v
    where v.id = increment_views.video_id
        and v.creator_id = auth.uid()
) then return;
end if;
insert into public.video_views (video_id, viewer_id)
values (increment_views.video_id, auth.uid()) on conflict do nothing;
get diagnostics added = row_count;
if added = 1 then
update public.videos
set views = views + 1
where id = increment_views.video_id;
end if;
end;
$$;
revoke execute on function public.increment_views(uuid)
from public,
    anon;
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
-- ---------- 4. Tipit: menevät aina videon oikealle tekijälle ----------
-- Ennen tipin pystyi ohjaamaan kenelle tahansa tai itselleen.
drop policy if exists "Oma tippi" on public.tips;
create policy "Oma tippi" on public.tips for
insert with check (
        auth.uid() = from_user
        and from_user <> creator_id
        and creator_id = (
            select v.creator_id
            from public.videos v
            where v.id = video_id
        )
    );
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
insert with check (auth.uid() = reporter_id);
grant insert on public.reports to authenticated;
-- ---------- 6. Oman tilin poisto (EU:n tietosuoja-asetus) ----------
-- Poistaa käyttäjän ja kaiken hänen tietonsa: profiilin, videot,
-- tykkäykset, tilaukset, tipit ja ilmoitukset.
create or replace function public.delete_own_account() returns void language plpgsql security definer
set search_path = public as $$ begin if auth.uid() is null then raise exception 'Not logged in';
end if;
delete from auth.users
where id = auth.uid();
end;
$$;
revoke execute on function public.delete_own_account()
from public,
    anon;
grant execute on function public.delete_own_account() to authenticated;
