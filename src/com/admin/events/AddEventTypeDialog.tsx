"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { inputClassName, primaryButtonClassName, secondaryButtonClassName } from "@/com/admin/ui/AdminUi";
import type { EventTypeOption } from "./adminEventData";

/** Hộp thoại thêm phân loại sự kiện mới (mở từ mục cuối của dropdown "Loại"). */
export default function AddEventTypeDialog({
  types,
  busy,
  onSubmit,
  onClose,
}: {
  types: EventTypeOption[];
  busy: boolean;
  onSubmit: (label: string) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [label, setLabel] = useState("");
  const trimmed = label.trim();
  const duplicate = types.some((type) => type.label.toLocaleLowerCase("vi") === trimmed.toLocaleLowerCase("vi"));

  useEffect(() => {
    inputRef.current?.focus();
    // Bắt ở pha capture để Escape chỉ đóng hộp thoại, không đóng form phía sau.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      if (!busy) onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [busy, onClose]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (trimmed && !duplicate && !busy) onSubmit(trimmed);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100001] flex items-center justify-center bg-[#0f172a]/30 px-4 backdrop-blur-[2px]"
      onClick={() => !busy && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-event-type-title"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-[24px] border border-white/80 bg-white p-6 shadow-[0_34px_100px_rgba(15,23,42,0.28)]"
      >
        <h2 id="add-event-type-title" className="text-lg font-extrabold text-[#0f172a]">
          Thêm phân loại sự kiện
        </h2>
        <p className="mt-2 text-sm font-semibold leading-6 text-[#475467]">
          Phân loại mới dùng để lọc ở trang quản trị. Sự kiện thuộc loại này hiển thị ở trang Lịch sự kiện như
          các buổi sinh hoạt.
        </p>
        <label className="mt-4 grid gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wide text-[#667085]">Tên phân loại</span>
          <input
            ref={inputRef}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            maxLength={60}
            placeholder="Ví dụ: Hội đồng, Tĩnh nguyện, Đám cưới…"
            className={inputClassName}
          />
        </label>
        {duplicate && <p className="mt-2 text-xs font-bold text-[#b42318]">Phân loại này đã có.</p>}
        <p className="mt-3 text-xs font-semibold text-[#8a94a6]">
          Hiện có: {types.map((type) => type.label).join(", ")}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className={secondaryButtonClassName}>
            Huỷ
          </button>
          <button type="submit" disabled={busy || !trimmed || duplicate} className={primaryButtonClassName}>
            {busy ? "Đang thêm…" : "Thêm phân loại"}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
