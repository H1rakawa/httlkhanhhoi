"use client";

import AdminRowMenu, { ROW_MENU_ICONS, type RowMenuItem } from "@/com/admin/ui/AdminRowMenu";
import type { AdminEvent } from "./adminEventData";

export type EventQuickPatch = { registrationOpen?: boolean; featured?: boolean; cancelled?: boolean };

/** Menu 3 chấm cho mỗi dòng sự kiện ở /admin/events. */
export default function AdminEventActionMenu({
  event,
  busy,
  onEdit,
  onRegistrations,
  onQuick,
  onCancel,
  onDelete,
}: {
  event: AdminEvent;
  busy: boolean;
  onEdit: () => void;
  onRegistrations: () => void;
  onQuick: (patch: EventQuickPatch) => void;
  /** Mở hộp thoại xác nhận huỷ. */
  onCancel: () => void;
  onDelete: () => void;
}) {
  const finished = event.status === "ended" || event.cancelled;

  const items: RowMenuItem[] = [
    { key: "edit", label: "Chỉnh sửa", icon: ROW_MENU_ICONS.edit, onSelect: onEdit },
    {
      key: "registrations",
      label: `Danh sách đăng ký (${event.registrationCount})`,
      icon: ROW_MENU_ICONS.users,
      onSelect: onRegistrations,
    },
    ...(!finished
      ? [
          {
            key: "registration",
            label: event.registrationOpen ? "Đóng đăng ký" : "Mở đăng ký",
            icon: event.registrationOpen ? ROW_MENU_ICONS.lock : ROW_MENU_ICONS.unlock,
            onSelect: () => onQuick({ registrationOpen: !event.registrationOpen }),
          },
        ]
      : []),
    {
      key: "featured",
      label: event.featured ? "Bỏ nổi bật" : "Đánh dấu nổi bật",
      icon: ROW_MENU_ICONS.star,
      onSelect: () => onQuick({ featured: !event.featured }),
    },
    ...(!event.cancelled
      ? [
          {
            key: "view",
            label: "Xem trên trang",
            icon: ROW_MENU_ICONS.view,
            href: event.type === "outreach" ? "/preachout" : "/calendar",
            external: true,
          },
        ]
      : []),
    ...(event.cancelled
      ? [
          {
            key: "restore",
            label: "Khôi phục sự kiện",
            icon: ROW_MENU_ICONS.restore,
            divider: true,
            onSelect: () => onQuick({ cancelled: false }),
          },
        ]
      : event.status !== "ended"
        ? [
            {
              key: "cancel",
              label: "Huỷ sự kiện",
              icon: ROW_MENU_ICONS.cancel,
              tone: "danger" as const,
              divider: true,
              onSelect: onCancel,
            },
          ]
        : []),
    {
      key: "delete",
      label: "Xoá sự kiện",
      confirmLabel: "Bấm lần nữa để xoá",
      icon: ROW_MENU_ICONS.delete,
      tone: "danger",
      divider: event.status === "ended" && !event.cancelled,
      onSelect: onDelete,
    },
  ];

  return <AdminRowMenu label={`Thao tác cho ${event.title}`} items={items} disabled={busy} />;
}
