-- =========================================================
-- Luoma – vaihe 2: videotiedostojen lataus (ajetaan security-update.sql:n jälkeen)
-- Liitä koko tämä teksti Supabasen SQL Editoriin ja paina Run.
-- Voi ajaa useammankin kerran.
-- =========================================================
-- ---------- 1. Tallennuskansio videoille ----------
-- Julkinen, jotta videot näkyvät kaikille. Kokoraja 50 Mt (ilmaisen tason maksimi)
-- ja vain videot sekä pikkukuvat kelpaavat.
insert into storage.buckets (
        id,
        name,
        public,
        file_size_limit,
        allowed_mime_types
    )
values (
        'videos',
        'videos',
        true,
        52428800,
        array ['video/mp4', 'video/webm', 'video/quicktime', 'image/jpeg']
    ) on conflict (id) do
update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
-- ---------- 2. Kuka saa ladata ja poistaa ----------
-- Jokaisella käyttäjällä on oma kansio, jonka nimi on hänen tunnuksensa.
-- Kukin saa lisätä ja poistaa tiedostoja vain omassa kansiossaan.
drop policy if exists "Lataus omaan kansioon" on storage.objects;
create policy "Lataus omaan kansioon" on storage.objects for
insert to authenticated with check (
        bucket_id = 'videos'
        and (storage.foldername(name)) [1] = auth.uid()::text
        and array_length(storage.foldername(name), 1) = 1
        and public.uploads_enabled()
    );
drop policy if exists "Omien tiedostojen näkyminen" on storage.objects;
create policy "Omien tiedostojen näkyminen" on storage.objects for
select to authenticated using (
        bucket_id = 'videos'
        and (storage.foldername(name)) [1] = auth.uid()::text
    );
drop policy if exists "Omien tiedostojen poisto" on storage.objects;
create policy "Omien tiedostojen poisto" on storage.objects for delete to authenticated using (
    bucket_id = 'videos'
    and (storage.foldername(name)) [1] = auth.uid()::text
);
-- ---------- 3. Videotaulun uudet kentät ----------
-- storage_path = tiedoston paikka kansiossa, thumbnail_url = pikkukuvan osoite.
-- Tiedostovideon osoitteen pitää osoittaa Luoman omaan tallennuskansioon,
-- jottei videoksi voi syöttää mitä tahansa osoitetta.
alter table public.videos
add column if not exists storage_path text;
alter table public.videos
add column if not exists thumbnail_url text;
alter table public.videos drop constraint if exists videos_file_url_check;
alter table public.videos
add constraint videos_file_url_check check (
        kind <> 'file'
        or (
            url is not null
            and storage_path is not null
            and url = 'https://bemdurspadidamyhkkgc.supabase.co/storage/v1/object/public/videos/' || storage_path
            and storage_path like creator_id::text || '/%'
        )
    );
alter table public.videos drop constraint if exists videos_thumbnail_url_check;
alter table public.videos
add constraint videos_thumbnail_url_check check (
        thumbnail_url is null
        or thumbnail_url like 'https://bemdurspadidamyhkkgc.supabase.co/storage/v1/object/public/videos/' || creator_id::text || '/%'
    );
-- Tiedostopolun pitää olla lataajan omassa kansiossa
alter table public.videos drop constraint if exists videos_storage_path_check;
alter table public.videos
add constraint videos_storage_path_check check (
        storage_path is null
        or storage_path like creator_id::text || '/%'
    );
