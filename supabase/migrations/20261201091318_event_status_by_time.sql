-- Trạng thái sự kiện giờ tính theo thời gian (đang chuẩn bị / sắp diễn ra / đang diễn ra / đã kết thúc).
-- Cột status chỉ còn lưu việc ban mục vụ huỷ sự kiện: 'scheduled' hoặc 'cancelled'.
alter table public.events drop constraint if exists events_status_check;
update public.events set status = 'scheduled' where status <> 'cancelled';
alter table public.events alter column status set default 'scheduled';
alter table public.events
  add constraint events_status_check check (status in ('scheduled', 'cancelled'));

-- Thời điểm sự kiện kết thúc: end_time, hoặc hết ngày bắt đầu (giờ Việt Nam) nếu không có.
create or replace function public.event_ends_at(p_event_time timestamptz, p_end_time timestamptz)
returns timestamptz
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    p_end_time,
    ((date_trunc('day', p_event_time at time zone 'Asia/Ho_Chi_Minh') + interval '1 day')
      at time zone 'Asia/Ho_Chi_Minh')
  );
$$;

create or replace function private.guard_event_registration()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_event public.events%rowtype;
  v_taken integer;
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

  if v_event.capacity is not null then
    select coalesce(sum(attendees), 0) into v_taken
      from public.event_registrations
      where event_id = new.event_id
        and status <> 'cancelled'
        and (tg_op = 'INSERT' or id <> new.id);

    if v_taken + new.attendees > v_event.capacity then
      raise exception 'Sự kiện đã đủ chỗ.' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$function$;
