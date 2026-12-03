-- Ban ngành phụ trách sự kiện (một ban, có thể để trống; danh sách khớp src/lib/ministries.ts)
-- và màu cố định cho mỗi phân loại sự kiện (10 màu, khớp EVENT_TYPE_COLORS).

alter table public.events add column if not exists ministry text;
alter table public.events
  add constraint events_ministry_valid check (
    ministry is null or ministry in (
      'thieu_nhi', 'thieu_nien', 'thanh_nien', 'thanh_trang', 'trang_nien', 'trung_nien',
      'lao_nien', 'phu_nu', 'dan', 'am_thanh', 'may_chieu', 'giu_xe', 'cam_hoa'
    )
  );
create index if not exists events_ministry_idx on public.events (ministry);

alter table public.event_types add column if not exists color text not null default 'blue';
alter table public.event_types
  add constraint event_types_color_valid check (
    color in ('blue', 'sky', 'teal', 'green', 'lime', 'amber', 'orange', 'red', 'pink', 'violet')
  );
update public.event_types set color = 'orange' where slug = 'outreach';
update public.event_types set color = 'green' where slug = 'cong_tac_xa_hoi';
