"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const MENU_WIDTH = 236;

export const ROW_MENU_ICONS = {
  edit: "M4 20h4L19 9l-4-4L4 16v4Z M13.5 6.5l4 4",
  view: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  users: "M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M21 19v-1a4 4 0 0 0-3-3.9 M16 4.1a3 3 0 0 1 0 5.8",
  lock: "M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  unlock: "M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2",
  publish: "M5 12l4 4L19 6",
  archive: "M3 5h18v4H3z M5 9v10h14V9 M10 13h4",
  draft: "M6 3h9l3 3v15H6z M14 3v4h4",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z",
  cancel: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M5.6 5.6l12.8 12.8",
  restore: "M4 12a8 8 0 1 0 2.3-5.7 M4 4v4h4",
  delete: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13",
};

export type RowMenuItem = {
  key: string;
  label: string;
  icon: string;
  /** Kẻ ngang phía trên mục này. */
  divider?: boolean;
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Bấm lần đầu đổi nhãn thành chuỗi này, bấm lần hai mới chạy. */
  confirmLabel?: string;
} & ({ href: string; external?: boolean; onSelect?: never } | { onSelect: () => void; href?: never });

const itemClassName =
  "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left text-sm font-extrabold no-underline transition disabled:cursor-not-allowed disabled:opacity-50";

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

/** Nút 3 chấm cuối dòng bảng quản trị, mở menu thao tác trắng neo dưới nút (tự lật lên khi thiếu chỗ). */
export default function AdminRowMenu({
  label,
  items,
  disabled = false,
}: {
  label: string;
  items: RowMenuItem[];
  disabled?: boolean;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const close = () => {
    setOpen(false);
    setConfirming(null);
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
  }, [open, confirming]);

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

  const select = (item: RowMenuItem) => {
    if (item.confirmLabel && confirming !== item.key) {
      setConfirming(item.key);
      return;
    }
    close();
    item.onSelect?.();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        disabled={disabled}
        className={[
          "inline-flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-white/70 hover:text-[#0f172a] disabled:cursor-not-allowed disabled:opacity-50",
          open ? "bg-white/80 text-[#0f172a]" : "text-[#667085]",
        ].join(" ")}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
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
            aria-label={label}
            className="fixed z-[100000] grid gap-0.5 rounded-[18px] border border-[#e8edf5] bg-white p-1.5 text-left shadow-[0_22px_60px_rgba(15,23,42,0.18)]"
            style={{ top: position.top, left: position.left, width: MENU_WIDTH }}
          >
            {items.map((item) => {
              const danger = item.tone === "danger";
              const armed = confirming === item.key;
              const className = [
                itemClassName,
                danger
                  ? armed
                    ? "bg-[#fff1f0] text-[#b42318] hover:bg-[#ffe4e1]"
                    : "text-[#d92d20] hover:bg-[#fff1f0]"
                  : "text-[#344054] hover:bg-[#f3f7fb]",
              ].join(" ");
              return (
                <div key={item.key} className="contents">
                  {item.divider && <hr className="my-1 border-[#eef2f6]" />}
                  {item.href ? (
                    <Link
                      role="menuitem"
                      href={item.href}
                      target={item.external ? "_blank" : undefined}
                      onClick={close}
                      className={className}
                    >
                      <MenuIcon path={item.icon} />
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      role="menuitem"
                      type="button"
                      disabled={item.disabled}
                      onClick={() => select(item)}
                      className={className}
                    >
                      <MenuIcon path={item.icon} />
                      {armed ? item.confirmLabel : item.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
