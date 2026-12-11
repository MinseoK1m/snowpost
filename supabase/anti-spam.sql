-- 스팸 방지: 편지 도배와 링크 광고를 데이터베이스에서 막아요.
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여넣고 Run 하세요. (여러 번 실행해도 안전해요)

create or replace function public.letters_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- 1) 링크가 들어간 편지는 받지 않아요 (광고·피싱 방지)
  if new.body ~* '(https?://|www\.|[a-z0-9-]+\.(com|net|kr|io|me|co|xyz|top|ly)(/|\s|$))'
     or new.sender_name ~* '(https?://|www\.)' then
    raise exception 'links_not_allowed' using errcode = 'P0001';
  end if;

  -- 2) 한 우체통에 10분 안에 편지가 20통을 넘으면 잠시 막아요 (도배 방지)
  if (
    select count(*) from public.letters l
    where l.globe_id = new.globe_id
      and l.created_at > now() - interval '10 minutes'
  ) >= 20 then
    raise exception 'too_many_letters' using errcode = 'P0001';
  end if;

  -- 3) 한 우체통의 편지는 최대 500통까지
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
