-- Bỏ sức chứa của sự kiện (không giới hạn chỗ nữa): gỡ phần kiểm tra chỗ trong trigger rồi xoá cột.

create or replace function private.guard_event_registration()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_event public.events%rowtype;
begin
  if coalesce(auth.role(), 'service_role') not in ('anon', 'authenticated') or public.is_staff() then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.event_id <> old.event_id or new.user_id is distinct from old.user_id then
      raise exception 'Không được đổi sự kiện hoặc người đăng ký.' using errcode = '42501';
    end if;
    if new.status = 'attended' and old.status <> 'attended' then
      raise exception 'Chỉ ban tổ chức mới được điểm danh.' using errcode = '42501';
    end if;
    if new.status = 'cancelled' or (old.status <> 'cancelled' and new.attendees <= old.attendees) then
      return new;
    end if;
  elsif new.status <> 'registered' then
    raise exception 'Đăng ký mới phải ở trạng thái registered.' using errcode = '42501';
  end if;

  select * into v_event from public.events where id = new.event_id for update;

  if not found then
    raise exception 'Sự kiện không tồn tại.' using errcode = '23503';
  end if;

  if not v_event.registration_open
     or v_event.status = 'cancelled'
     or now() >= public.event_ends_at(v_event.event_time, v_event.end_time) then
    raise exception 'Sự kiện này hiện không nhận đăng ký.' using errcode = 'P0001';
  end if;

  return new;
end;
$function$;

alter table public.events drop column if exists capacity;
