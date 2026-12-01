"use client";

import AdminRowMenu, { ROW_MENU_ICONS, type RowMenuItem } from "@/com/admin/ui/AdminRowMenu";
import type { AdminNewsPost, AdminNewsStatus } from "./adminNewsData";

type Patch = { status?: AdminNewsStatus; featured?: boolean };

const STATUS_ACTIONS: Record<AdminNewsStatus, Array<{ status: AdminNewsStatus; label: string; icon: string }>> = {
  draft: [
    { status: "published", label: "Đăng bài", icon: ROW_MENU_ICONS.publish },
    { status: "archived", label: "Lưu trữ", icon: ROW_MENU_ICONS.archive },
  ],
  published: [
    { status: "draft", label: "Chuyển về nháp", icon: ROW_MENU_ICONS.draft },
    { status: "archived", label: "Lưu trữ", icon: ROW_MENU_ICONS.archive },
  ],
  archived: [
    { status: "published", label: "Đăng lại", icon: ROW_MENU_ICONS.publish },
    { status: "draft", label: "Chuyển về nháp", icon: ROW_MENU_ICONS.draft },
  ],
};

/** Menu 3 chấm cho mỗi dòng bài viết ở /admin/news. */
export default function AdminNewsActionMenu({
  post,
  busy,
  onEdit,
  onQuick,
  onDelete,
}: {
  post: AdminNewsPost;
  busy: boolean;
  onEdit: () => void;
  onQuick: (patch: Patch) => void;
  onDelete: () => void;
}) {
  const items: RowMenuItem[] = [
    { key: "edit", label: "Chỉnh sửa", icon: ROW_MENU_ICONS.edit, onSelect: onEdit },
    ...(post.status === "published"
      ? [{ key: "view", label: "Xem trên trang", icon: ROW_MENU_ICONS.view, href: `/news/${post.slug}`, external: true }]
      : []),
    ...STATUS_ACTIONS[post.status].map((action, index) => ({
      key: action.status,
      label: action.label,
      icon: action.icon,
      divider: index === 0,
      onSelect: () => onQuick({ status: action.status }),
    })),
    {
      key: "featured",
      label: post.featured ? "Bỏ nổi bật" : "Đánh dấu nổi bật",
      icon: ROW_MENU_ICONS.star,
      onSelect: () => onQuick({ featured: !post.featured }),
    },
    {
      key: "delete",
      label: "Xoá bài viết",
      confirmLabel: "Bấm lần nữa để xoá",
      icon: ROW_MENU_ICONS.delete,
      tone: "danger",
      divider: true,
      onSelect: onDelete,
    },
  ];

  return <AdminRowMenu label={`Thao tác cho ${post.title}`} items={items} disabled={busy} />;
}
