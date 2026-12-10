-- "12/25에만 열기" 제한을 없애고, 주인이 언제든 편지를 읽을 수 있게 바꿔요.
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 하세요. (여러 번 실행해도 안전해요)

-- 편지: 누구나 부치기(스노우볼이 있으면), 주인만 언제든 읽기
drop policy if exists "letters_anyone_insert" on public.letters;
create policy "letters_anyone_insert" on public.letters
  for insert to anon, authenticated
  with check (exists (select 1 from public.snowglobes g where g.id = globe_id));

drop policy if exists "letters_owner_read_after_delivery" on public.letters;
drop policy if exists "letters_owner_read" on public.letters;
create policy "letters_owner_read" on public.letters
  for select to authenticated
  using (
    exists (
      select 1 from public.snowglobes g
      where g.id = globe_id and g.owner_id = (select auth.uid())
    )
  );

-- 사진: 누구나 올리기(내 스노우볼 폴더에만), 주인만 언제든 보기
drop policy if exists "photos_anyone_upload" on storage.objects;
create policy "photos_anyone_upload" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'letter-photos'
    and exists (
      select 1 from public.snowglobes g
      where g.id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists "photos_owner_read_after_delivery" on storage.objects;
drop policy if exists "photos_owner_read" on storage.objects;
create policy "photos_owner_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'letter-photos'
    and exists (
      select 1 from public.snowglobes g
      where g.id::text = (storage.foldername(name))[1]
        and g.owner_id = (select auth.uid())
    )
  );
