-- 사진 첨부용 비공개 저장소
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 하세요. (여러 번 실행해도 안전해요)

-- 1) 비공개 버킷 (사진 1장 최대 1MB, JPEG만)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('letter-photos', 'letter-photos', false, 1048576, array['image/jpeg'])
on conflict (id) do update
  set public = false,
      file_size_limit = 1048576,
      allowed_mime_types = array['image/jpeg'];

-- 2) 누구나(로그인 없이) 배달일 전까지, 존재하는 스노우볼 폴더(<globe_id>/...)에만 올릴 수 있어요.
drop policy if exists "photos_anyone_upload" on storage.objects;
create policy "photos_anyone_upload" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'letter-photos'
    and exists (
      select 1 from public.snowglobes g
      where g.id::text = (storage.foldername(name))[1]
        and now() < g.deliver_at
    )
  );

-- 3) 읽기는 해당 스노우볼 주인만, 배달일이 지난 뒤에만.
drop policy if exists "photos_owner_read_after_delivery" on storage.objects;
create policy "photos_owner_read_after_delivery" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'letter-photos'
    and exists (
      select 1 from public.snowglobes g
      where g.id::text = (storage.foldername(name))[1]
        and g.owner_id = (select auth.uid())
        and now() >= g.deliver_at
    )
  );

-- 4) 주인은 자기 스노우볼의 사진을 지울 수 있어요(신고·정리용).
drop policy if exists "photos_owner_delete" on storage.objects;
create policy "photos_owner_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'letter-photos'
    and exists (
      select 1 from public.snowglobes g
      where g.id::text = (storage.foldername(name))[1]
        and g.owner_id = (select auth.uid())
    )
  );

-- 5) 편지에 적는 사진 경로는 자기 스노우볼 폴더 안의 것만 허용
alter table public.letters drop constraint if exists letters_photo_path_check;
alter table public.letters add constraint letters_photo_path_check
  check (photo_path is null or photo_path like globe_id::text || '/%');
