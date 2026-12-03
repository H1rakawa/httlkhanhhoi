"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { inputClassName, primaryButtonClassName, secondaryButtonClassName } from "@/com/admin/ui/AdminUi";
import { EVENT_TYPE_COLOR_KEYS, EVENT_TYPE_COLORS, type EventTypeColor } from "@/lib/events/typeColors";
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
  onSubmit: (label: string, color: EventTypeColor) => void;
  onClose: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [label, setLabel] = useState("");
  // Gợi ý màu đầu tiên chưa có phân loại nào dùng.
  const [color, setColor] = useState<EventTypeColor>(
    () => EVENT_TYPE_COLOR_KEYS.find((key) => !types.some((type) => type.color === key)) ?? "blue",
  );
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
    if (trimmed && !duplicate && !busy) onSubmit(trimmed, color);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100001] flex items-center justify-center bg-[#0f172a]/30 px-4 backdrop-blur-[2px] animate-[fadeInBackdrop_360ms_ease-out_both]"
      onClick={() => !busy && onClose()}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-event-type-title"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        className="animate-[popIn_460ms_cubic-bezier(0.22,1,0.36,1)_both] w-full max-w-md rounded-[24px] border border-white/80 bg-white p-6 shadow-[0_34px_100px_rgba(15,23,42,0.28)]"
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

        <fieldset className="mt-5">
          <legend className="text-xs font-extrabold uppercase tracking-wide text-[#667085]">Màu phân loại</legend>
          <div className="mt-2 grid grid-cols-5 gap-2.5" role="radiogroup" aria-label="Màu phân loại">
            {EVENT_TYPE_COLOR_KEYS.map((key) => {
              const swatch = EVENT_TYPE_COLORS[key];
              const selected = key === color;
              const usedBy = types.filter((type) => type.color === key).map((type) => type.label);
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={swatch.label}
                  title={usedBy.length ? `${swatch.label} · đang dùng: ${usedBy.join(", ")}` : swatch.label}
                  onClick={() => setColor(key)}
                  className={[
                    "relative flex h-11 items-center justify-center rounded-[12px] border-2 transition",
                    selected ? "border-[#0f172a]" : "border-transparent hover:border-[#d0d5dd]",
                  ].join(" ")}
                  style={{ backgroundColor: swatch.soft }}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full text-white" style={{ backgroundColor: swatch.dot }}>
                    {selected && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    )}
                  </span>
                  {usedBy.length > 0 && (
                    <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#98a2b3]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#667085]">
            Xem trước:
            <span
              className="rounded-full px-2.5 py-1 text-xs font-extrabold"
              style={{ backgroundColor: EVENT_TYPE_COLORS[color].soft, color: EVENT_TYPE_COLORS[color].text }}
            >
              {trimmed || "Tên phân loại"}
            </span>
            <span className="text-[#98a2b3]">· chấm xám: màu đã có loại dùng</span>
          </div>
        </fieldset>

        <p className="mt-4 text-xs font-semibold text-[#8a94a6]">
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
