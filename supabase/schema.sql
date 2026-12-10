-- 소복소복 눈꽃 우체국: 테이블과 보안 정책
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 하세요.
-- 여러 번 실행해도 안전하도록 작성했어요.

-- 1) 스노우볼 우체통 (주인 1명 = 1개)
create table if not exists public.snowglobes (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null unique references auth.users(id) on delete cascade,
  owner_name  text not null check (char_length(owner_name) between 1 and 12),
  object_id   text not null check (object_id in ('snowman','tree','cat','house','bear','moon')),
  slug        text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
  deliver_at  timestamptz not null default '2026-12-25 00:00:00+09',
  created_at  timestamptz not null default now()
);

-- 2) 편지
create table if not exists public.letters (
  id          uuid primary key default gen_random_uuid(),
  globe_id    uuid not null references public.snowglobes(id) on delete cascade,
  sender_name text not null default '익명' check (char_length(sender_name) between 1 and 12),
  body        text not null check (char_length(body) between 1 and 500),
  photo_path  text,
  created_at  timestamptz not null default now()
);
create index if not exists letters_globe_idx on public.letters (globe_id, created_at);

-- 3) 보안(RLS) 켜기
alter table public.snowglobes enable row level security;
alter table public.letters    enable row level security;

-- 4) 권한: 필요한 것만 열어요
revoke all on public.snowglobes from anon, authenticated;
revoke all on public.letters    from anon, authenticated;

grant select on public.snowglobes to anon, authenticated;
grant insert, update, delete on public.snowglobes to authenticated;
grant insert on public.letters to anon, authenticated;
grant select, delete on public.letters to authenticated;

-- 5) 스노우볼 정책
drop policy if exists "snowglobes_public_read" on public.snowglobes;
create policy "snowglobes_public_read" on public.snowglobes
  for select to anon, authenticated using (true);

drop policy if exists "snowglobes_owner_insert" on public.snowglobes;
create policy "snowglobes_owner_insert" on public.snowglobes
  for insert to authenticated with check (owner_id = (select auth.uid()));

drop policy if exists "snowglobes_owner_update" on public.snowglobes;
create policy "snowglobes_owner_update" on public.snowglobes
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

drop policy if exists "snowglobes_owner_delete" on public.snowglobes;
create policy "snowglobes_owner_delete" on public.snowglobes
  for delete to authenticated using (owner_id = (select auth.uid()));

-- 6) 편지 정책
-- 누구나(로그인 없이) 배달일 전까지 편지를 부칠 수 있어요.
drop policy if exists "letters_anyone_insert" on public.letters;
create policy "letters_anyone_insert" on public.letters
  for insert to anon, authenticated
  with check (
    exists (
      select 1 from public.snowglobes g
      where g.id = globe_id and now() < g.deliver_at
    )
  );

-- 읽기는 주인만, 그리고 배달일이 지난 뒤에만.
drop policy if exists "letters_owner_read_after_delivery" on public.letters;
create policy "letters_owner_read_after_delivery" on public.letters
  for select to authenticated
  using (
    exists (
      select 1 from public.snowglobes g
      where g.id = globe_id
        and g.owner_id = (select auth.uid())
        and now() >= g.deliver_at
    )
  );

-- 주인은 자기 우체통의 편지를 지울 수 있어요(신고·정리용).
drop policy if exists "letters_owner_delete" on public.letters;
create policy "letters_owner_delete" on public.letters
  for delete to authenticated
  using (
    exists (
      select 1 from public.snowglobes g
      where g.id = globe_id and g.owner_id = (select auth.uid())
    )
  );

-- 7) 배달 전에도 "편지 N통"은 보여줄 수 있게, 개수만 알려주는 함수
create or replace function public.letter_count(p_slug text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.letters l
  join public.snowglobes g on g.id = l.globe_id
  where g.slug = p_slug;
$$;

revoke all on function public.letter_count(text) from public;
grant execute on function public.letter_count(text) to anon, authenticated;
