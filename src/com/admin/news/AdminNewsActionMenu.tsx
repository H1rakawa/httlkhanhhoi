"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { AdminNewsPost, AdminNewsStatus } from "./adminNewsData";

const MENU_WIDTH = 228;

const ICONS = {
  edit: "M4 20h4L19 9l-4-4L4 16v4Z M13.5 6.5l4 4",
  view: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  publish: "M5 12l4 4L19 6",
  archive: "M3 5h18v4H3z M5 9v10h14V9 M10 13h4",
  draft: "M6 3h9l3 3v15H6z M14 3v4h4",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z",
  delete: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13",
};

function MenuIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

const itemClassName =
  "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left text-sm font-extrabold text-[#344054] no-underline transition hover:bg-[#f3f7fb] disabled:cursor-not-allowed disabled:opacity-50";

type StatusAction = { status: AdminNewsStatus; label: string; icon: string };

function statusActions(status: AdminNewsStatus): StatusAction[] {
  if (status === "draft") {
    return [
      { status: "published", label: "Đăng bài", icon: ICONS.publish },
      { status: "archived", label: "Lưu trữ", icon: ICONS.archive },
    ];
  }
  if (status === "published") {
    return [
      { status: "draft", label: "Chuyển về nháp", icon: ICONS.draft },
      { status: "archived", label: "Lưu trữ", icon: ICONS.archive },
    ];
  }
  return [
    { status: "published", label: "Đăng lại", icon: ICONS.publish },
    { status: "draft", label: "Chuyển về nháp", icon: ICONS.draft },
  ];
}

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
  onQuick: (patch: { status?: AdminNewsStatus; featured?: boolean }) => Promise<void>;
  onDelete: () => Promise<void>;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const close = () => {
    setOpen(false);
    setConfirmDelete(false);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const sync = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const menuHeight = menuRef.current?.offsetHeight ?? 320;
      const placeAbove = rect.bottom + 8 + menuHeight > window.innerHeight && rect.top - 8 - menuHeight > 0;
      setPosition({
        top: placeAbove ? rect.top - 8 - menuHeight : rect.bottom + 8,
        left: Math.min(Math.max(12, rect.right - MENU_WIDTH), window.innerWidth - MENU_WIDTH - 12),
      });
    };
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [open, confirmDelete]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const quick = async (patch: { status?: AdminNewsStatus; featured?: boolean }) => {
    close();
    await onQuick(patch);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        className={[
          "inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/70 hover:text-[#0f172a] disabled:opacity-50",
          open ? "bg-white/80 text-[#0f172a]" : "text-[#667085]",
        ].join(" ")}
        aria-label={`Thao tác cho ${post.title}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="5" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="12" cy="19" r="1.8" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Thao tác cho ${post.title}`}
            className="fixed z-[100000] grid gap-0.5 rounded-[18px] border border-[#e8edf5] bg-white p-1.5 text-left shadow-[0_22px_60px_rgba(15,23,42,0.18)]"
            style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
          >
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                close();
                onEdit();
              }}
              className={itemClassName}
            >
              <MenuIcon path={ICONS.edit} />
              Chỉnh sửa
            </button>
            {post.status === "published" && (
              <Link role="menuitem" href={`/news/${post.slug}`} target="_blank" className={itemClassName} onClick={close}>
                <MenuIcon path={ICONS.view} />
                Xem trên trang
              </Link>
            )}

            <hr className="my-1 border-[#eef2f6]" />
            {statusActions(post.status).map((action) => (
              <button
                key={action.status}
                role="menuitem"
                type="button"
                disabled={busy}
                onClick={() => quick({ status: action.status })}
                className={itemClassName}
              >
                <MenuIcon path={action.icon} />
                {action.label}
              </button>
            ))}
            <button
              role="menuitem"
              type="button"
              disabled={busy}
              onClick={() => quick({ featured: !post.featured })}
              className={itemClassName}
            >
              <MenuIcon path={ICONS.star} />
              {post.featured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
            </button>

            <hr className="my-1 border-[#eef2f6]" />
            <button
              role="menuitem"
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!confirmDelete) return setConfirmDelete(true);
                close();
                await onDelete();
              }}
              className={[
                itemClassName,
                confirmDelete ? "bg-[#fff1f0] text-[#b42318] hover:bg-[#ffe4e1]" : "text-[#d92d20] hover:bg-[#fff1f0]",
              ].join(" ")}
            >
              <MenuIcon path={ICONS.delete} />
              {confirmDelete ? "Bấm lần nữa để xoá" : "Xoá bài viết"}
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
