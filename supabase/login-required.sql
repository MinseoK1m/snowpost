-- 모두 카카오 로그인 + 마이페이지용 설정
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 하세요. (여러 번 실행해도 안전해요)
-- anti-spam.sql 을 먼저 실행했다면, 이 파일이 그 트리거를 새 버전으로 바꿔줘요.

-- 1) 누가 보냈는지 기록 (주인에게는 보이지 않아요. 익명으로 보내도 마이페이지에서 내 편지만 볼 수 있게 하려는 용도)
alter table public.letters
  add column if not exists sender_id uuid references auth.users(id) on delete set null;
create index if not exists letters_sender_idx on public.letters (sender_id, created_at desc);

-- 2) 편지 쓰기는 로그인한 사람만, 그리고 자기 이름으로만
revoke insert on public.letters from anon;
drop policy if exists "letters_anyone_insert" on public.letters;
drop policy if exists "letters_login_insert" on public.letters;
create policy "letters_login_insert" on public.letters
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (select 1 from public.snowglobes g where g.id = globe_id)
  );

-- 3) 주인이 편지를 읽을 때 sender_id 는 못 보게 해요 (익명 보호)
revoke select on public.letters from authenticated;
grant select (id, globe_id, sender_name, body, photo_path, created_at)
  on public.letters to authenticated;

-- 4) 내가 보낸 편지 목록 / 내가 보낸 편지 지우기
create or replace function public.my_sent_letters()
returns table (
  id uuid,
  sender_name text,
  body text,
  photo_path text,
  created_at timestamptz,
  owner_name text,
  slug text,
  object_id text
)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.sender_name, l.body, l.photo_path, l.created_at,
         g.owner_name, g.slug, g.object_id
  from public.letters l
  join public.snowglobes g on g.id = l.globe_id
  where l.sender_id = (select auth.uid())
  order by l.created_at desc;
$$;
revoke all on function public.my_sent_letters() from public, anon;
grant execute on function public.my_sent_letters() to authenticated;

create or replace function public.delete_my_letter(p_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_path text;
begin
  delete from public.letters
  where id = p_id and sender_id = (select auth.uid())
  returning photo_path into v_path;
  if not found then
    raise exception 'not_found';
  end if;
  return coalesce(v_path, '');
end;
$$;
revoke all on function public.delete_my_letter(uuid) from public, anon;
grant execute on function public.delete_my_letter(uuid) to authenticated;

-- 5) 사진: 로그인한 사람이 <스노우볼id>/<내 id>/파일 경로로만 올리고, 내가 올린 사진은 나도 볼 수 있어요
drop policy if exists "photos_anyone_upload" on storage.objects;
drop policy if exists "photos_login_upload" on storage.objects;
create policy "photos_login_upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'letter-photos'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and exists (
      select 1 from public.snowglobes g
      where g.id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists "photos_sender_read" on storage.objects;
create policy "photos_sender_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'letter-photos'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

drop policy if exists "photos_sender_delete" on storage.objects;
create policy "photos_sender_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'letter-photos'
    and (storage.foldername(name))[2] = (select auth.uid())::text
  );

-- 6) 스팸 방지 트리거 새 버전: 보낸 사람 도장을 서버가 직접 찍고, 사람별 제한도 둬요
create or replace function public.letters_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.sender_id := (select auth.uid());
  if new.sender_id is null then
    raise exception 'login_required' using errcode = 'P0001';
  end if;

  if new.body ~* '(https?://|www\.|[a-z0-9-]+\.(com|net|kr|io|me|co|xyz|top|ly)(/|\s|$))'
     or new.sender_name ~* '(https?://|www\.)' then
    raise exception 'links_not_allowed' using errcode = 'P0001';
  end if;

  -- 한 사람이 10분 안에 10통을 넘기면 잠시 막아요
  if (
    select count(*) from public.letters l
    where l.sender_id = new.sender_id
      and l.created_at > now() - interval '10 minutes'
  ) >= 10 then
    raise exception 'too_many_letters' using errcode = 'P0001';
  end if;

  -- 한 우체통에 10분 안에 편지가 30통을 넘으면 잠시 막아요
  if (
    select count(*) from public.letters l
    where l.globe_id = new.globe_id
      and l.created_at > now() - interval '10 minutes'
  ) >= 30 then
    raise exception 'too_many_letters' using errcode = 'P0001';
  end if;

  if (
    select count(*) from public.letters l where l.globe_id = new.globe_id
  ) >= 500 then
    raise exception 'mailbox_full' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists letters_guard_trg on public.letters;
create trigger letters_guard_trg
  before insert on public.letters
  for each row execute function public.letters_guard();
